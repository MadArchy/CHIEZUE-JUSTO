export function createParallax({ hero, layers, preferences }) {
  let frame = 0;
  let targetX = 0;
  let targetY = 0;
  let currentX = 0;
  let currentY = 0;
  let active = false;
  let heroVisible = true;
  let observer = null;
  let destroyed = false;
  let bound = false;

  const limits = {
    background: 4,
    landscape: 8,
    product: 12,
    depth: 6,
    lighting: 5,
    texture: 3,
    ambient: 2,
  };

  function allowed() {
    if (destroyed || !active) return false;
    const prefs = preferences.snapshot();
    return prefs.finePointer && prefs.visible && !prefs.reducedMotion && heroVisible;
  }

  function apply(x, y) {
    Object.entries(layers).forEach(([name, node]) => {
      if (!node) return;
      const max = limits[name] || 4;
      node.style.setProperty("--parallax-x", `${(x * max).toFixed(2)}px`);
      node.style.setProperty("--parallax-y", `${(y * max).toFixed(2)}px`);
    });
  }

  function clearMotion() {
    Object.values(layers).forEach((node) => {
      if (!node) return;
      node.style.removeProperty("--parallax-x");
      node.style.removeProperty("--parallax-y");
    });
  }

  function stopFrame() {
    if (!frame) return;
    window.cancelAnimationFrame(frame);
    frame = 0;
  }

  function tick() {
    frame = 0;
    if (destroyed || !active) return;
    currentX += (targetX - currentX) * 0.12;
    currentY += (targetY - currentY) * 0.12;
    apply(currentX, currentY);
    if (Math.abs(targetX - currentX) > 0.01 || Math.abs(targetY - currentY) > 0.01) {
      frame = window.requestAnimationFrame(tick);
    }
  }

  function onMove(event) {
    if (!allowed() || !hero) return;
    const rect = hero.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const nx = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = ((event.clientY - rect.top) / rect.height) * 2 - 1;
    targetX = Math.max(-1, Math.min(1, nx));
    targetY = Math.max(-1, Math.min(1, ny));
    if (!frame) frame = window.requestAnimationFrame(tick);
  }

  function onLeave() {
    targetX = 0;
    targetY = 0;
    if (destroyed || !active) return;
    if (!frame) frame = window.requestAnimationFrame(tick);
  }

  function onVisibility() {
    const prefs = preferences.snapshot();
    if (!prefs.visible || prefs.reducedMotion) pause();
  }

  function pause() {
    active = false;
    targetX = 0;
    targetY = 0;
    currentX = 0;
    currentY = 0;
    stopFrame();
    clearMotion();
  }

  function resume() {
    if (destroyed || !hero) return;
    active = true;
  }

  function destroy() {
    if (destroyed) return;
    destroyed = true;
    active = false;
    stopFrame();
    if (bound && hero) {
      hero.removeEventListener("pointermove", onMove);
      hero.removeEventListener("pointerleave", onLeave);
    }
    document.removeEventListener("visibilitychange", onVisibility);
    observer?.disconnect();
    observer = null;
    bound = false;
    clearMotion();
  }

  function init() {
    if (!hero) {
      return {
        pause() {},
        resume() {},
        destroy() {},
      };
    }

    active = true;
    bound = true;
    hero.addEventListener("pointermove", onMove, { passive: true });
    hero.addEventListener("pointerleave", onLeave);
    document.addEventListener("visibilitychange", onVisibility);

    if (typeof IntersectionObserver === "function") {
      observer = new IntersectionObserver((entries) => {
        heroVisible = entries.some((entry) => entry.isIntersecting);
        if (!heroVisible) pause();
      }, { threshold: 0.12 });
      observer.observe(hero);
    }

    return { pause, resume, destroy };
  }

  return init();
}
