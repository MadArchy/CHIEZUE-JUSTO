const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";
const STEPS = 9;

/**
 * Animates a lightweight circular product miniature along a parabolic WAAPI arc
 * toward the header bag icon and pulses the counter upon arrival.
 */
export function flyToBag({ sourceEl, targetEl, imageSrc = "", reduced = false, duration = 270 } = {}) {
  if (reduced || !targetEl || typeof Element === "undefined" || typeof Element.prototype.animate !== "function") {
    return Promise.resolve();
  }

  const originEl = sourceEl || targetEl;
  const fromRect = originEl.getBoundingClientRect();
  const toRect = targetEl.getBoundingClientRect();

  if (fromRect.width === 0 || fromRect.height === 0 || toRect.width === 0 || toRect.height === 0) {
    return Promise.resolve();
  }

  const startX = fromRect.left + fromRect.width / 2;
  const startY = fromRect.top + fromRect.height / 2;
  const endX = toRect.left + toRect.width / 2;
  const endY = toRect.top + toRect.height / 2;
  const dx = endX - startX;
  const dy = endY - startY;
  const ctrlX = dx * 0.5;
  const ctrlY = Math.min(0, dy * 0.5) - 68;

  const ghost = document.createElement("div");
  ghost.className = "bag-fly-ghost";
  ghost.setAttribute("aria-hidden", "true");
  ghost.style.left = `${startX}px`;
  ghost.style.top = `${startY}px`;

  if (imageSrc) {
    const thumb = document.createElement("img");
    thumb.src = imageSrc;
    thumb.alt = "";
    thumb.decoding = "async";
    ghost.append(thumb);
  }

  document.body.append(ghost);

  const keyframes = [];
  for (let i = 0; i <= STEPS; i += 1) {
    const t = i / STEPS;
    const inv = 1 - t;
    const x = 2 * inv * t * ctrlX + t * t * dx;
    const y = 2 * inv * t * ctrlY + t * t * dy;
    const scale = 1 - 0.62 * t;
    const opacity = 0.96 - 0.71 * t;
    keyframes.push({
      transform: `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) scale(${scale.toFixed(3)})`,
      opacity: Number(opacity.toFixed(3)),
    });
  }

  const anim = ghost.animate(keyframes, {
    duration,
    easing: EASE,
    fill: "forwards",
  });

  const safetyTimer = new Promise((resolve) => window.setTimeout(resolve, duration + 40));

  return Promise.race([anim.finished.catch(() => {}), safetyTimer]).then(() => {
    try {
      anim.cancel();
    } catch {
      /* ignore */
    }
    ghost.remove();

    try {
      const pulse = targetEl.animate(
        [
          { transform: "scale(1)" },
          { transform: "scale(1.16)" },
          { transform: "scale(1)" },
        ],
        {
          duration: 220,
          easing: EASE,
        }
      );
      pulse.finished.catch(() => {});
    } catch {
      /* ignore */
    }
  });
}
