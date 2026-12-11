export function createParallax({ hero, layers, preferences }) {
  let frame = 0;
  let targetX = 0;
  let targetY = 0;
  let currentX = 0;
  let currentY = 0;
  let active = false;
  let heroVisible = true;
  let observer = null;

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
    const prefs = preferences.snapshot();
    return prefs.finePointer && prefs.visible && !prefs.reducedMotion && heroVisible && active;
  }

  function apply(x, y) {
    Object.entries(layers).forEach(([name, node]) => {
      if (!node) return;
      const max = limits[name] || 4;
      node.style.transform = `translate3d(${(x * max).toFixed(2)}px, ${(y * max).toFixed(2)}px, 0)`;
    });
  }

  function tick() {
    frame = 0;
    currentX += (targetX - currentX) * 0.12;
    currentY += (targetY - currentY) * 0.12;
    apply(currentX, currentY);
    if (Math.abs(targetX - currentX) > 0.01 || Math.abs(targetY - currentY) > 0.01) {
      frame = window.requestAnimationFrame(tick);
    }
  }

  function onMove(event) {
    if (!allowed()) return;
    const rect = hero.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const nx = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = ((event.clientY - rect.top) / rect.height) * 2 - 1;
    targetX = Math.max(-1, Math.min(1, nx));
    targetY = Math.max(-1, Math.min(1, ny));
    if (!frame) frame = window.requestAnimationFrame(tick);
  }

  function reset() {
    targetX = 0;
    targetY = 0;
    if (!frame) frame = window.requestAnimationFrame(tick);
  }

  function onVisibility() {
    if (!preferences.snapshot().visible || preferences.snapshot().reducedMotion) {
      reset();
      if (frame) {
        window.cancelAnimationFrame(frame);
        frame = 0;
      }
      apply(0, 0);
    }
  }

  function pause() {
    active = false;
    reset();
  }

  function resume() {
    active = true;
  }

  function init() {
    if (!hero) return { destroy() {} };
    active = true;
    hero.addEventListener("pointermove", onMove, { passive: true });
    hero.addEventListener("pointerleave", reset);
    document.addEventListener("visibilitychange", onVisibility);
    observer = new IntersectionObserver((entries) => {
      heroVisible = entries.some((entry) => entry.isIntersecting);
      if (!heroVisible) reset();
    }, { threshold: 0.12 });
    observer.observe(hero);
    return { pause, resume, destroy };
  }

  const api = init();

  return {
    pause: api.pause,
    resume: api.resume,
    destroy() {
      active = false;
      hero?.removeEventListener("pointermove", onMove);
      hero?.removeEventListener("pointerleave", reset);
      document.removeEventListener("visibilitychange", onVisibility);
      observer?.disconnect();
      if (frame) window.cancelAnimationFrame(frame);
      apply(0, 0);
    },
  };
}
