import { CHOREOGRAPHY } from "./timeline.js";

const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

function canAnimate(el) {
  return Boolean(el && typeof el.animate === "function");
}

export function createTransitions() {
  const running = [];
  const waitIds = new Set();
  const waitResolvers = new Map();
  let heroEl = null;

  function wait(ms) {
    return new Promise((resolve) => {
      const id = window.setTimeout(() => {
        waitIds.delete(id);
        waitResolvers.delete(id);
        resolve();
      }, ms);
      waitIds.add(id);
      waitResolvers.set(id, resolve);
    });
  }

  function clearWaits() {
    waitIds.forEach((id) => {
      window.clearTimeout(id);
      waitResolvers.get(id)?.();
    });
    waitIds.clear();
    waitResolvers.clear();
  }

  function track(animation) {
    if (!animation) return null;
    running.push(animation);
    animation.finished.catch(() => {});
    return animation;
  }

  function cancelAnimation(animation) {
    if (!animation) return;
    try {
      animation.cancel();
    } catch {
      /* already finished */
    }
    const index = running.indexOf(animation);
    if (index >= 0) running.splice(index, 1);
  }

  function cancel() {
    clearWaits();
    running.splice(0).forEach((animation) => {
      try {
        animation.cancel();
      } catch {
        /* already finished */
      }
    });
    heroEl?.classList.remove("is-transitioning");
  }

  function play(el, keyframes, options = {}) {
    const { duration, delay = 0, fillMode = "none" } = options;
    if (!canAnimate(el)) return null;
    return track(
      el.animate(keyframes, {
        duration,
        delay,
        easing: EASE,
        fill: fillMode,
      })
    );
  }

  async function transition({ nodes, direction, reduced, id, isCurrent, sync }) {
    cancel();
    heroEl = nodes.hero;
    heroEl?.classList.add("is-transitioning");

    const jewel = nodes.frame || nodes.product || nodes.stage;
    if (reduced || !canAnimate(jewel)) {
      sync();
      heroEl?.classList.remove("is-transitioning");
      return;
    }

    const axis = direction === "prev" ? 10 : -10;
    const atmosphere = [
      nodes.background,
      nodes.depth,
      nodes.landscape,
      nodes.texture,
      nodes.ambient,
    ].filter(Boolean);

    const jewelOut = play(jewel, [
      { opacity: 1, transform: "translate3d(0,0,0) scale(1)" },
      { opacity: 0, transform: `translate3d(0, ${axis}px, 0) scale(0.985)` },
    ], { duration: CHOREOGRAPHY.jewelOut.duration, fillMode: "forwards" });

    atmosphere.forEach((layer) => {
      play(layer, [{ opacity: 1 }, { opacity: 0.55 }, { opacity: 1 }], CHOREOGRAPHY.atmosphere);
    });
    if (nodes.light) {
      play(nodes.light, [
        { opacity: 1 },
        { opacity: 0.72 },
        { opacity: 1 },
      ], {
        delay: CHOREOGRAPHY.atmosphere.delay,
        duration: CHOREOGRAPHY.lighting.delay + CHOREOGRAPHY.lighting.duration - CHOREOGRAPHY.atmosphere.delay,
      });
    }

    await wait(Math.min(280, CHOREOGRAPHY.jewelOut.duration));
    if (!isCurrent(id)) return;

    cancelAnimation(jewelOut);
    sync();

    play(jewel, [
      { opacity: 0, transform: `translate3d(0, ${-axis}px, 0) scale(0.985)` },
      { opacity: 1, transform: "translate3d(0,0,0) scale(1)" },
    ], { duration: CHOREOGRAPHY.jewelIn.duration, fillMode: "none" });

    const elapsed = 280;
    play(nodes.narrative, [{ opacity: 0.65 }, { opacity: 1 }], {
      delay: Math.max(0, CHOREOGRAPHY.typeIn.delay - elapsed),
      duration: CHOREOGRAPHY.typeIn.duration,
    });
    play(nodes.copy, [{ opacity: 0.55 }, { opacity: 1 }], {
      delay: Math.max(0, CHOREOGRAPHY.commerceIn.delay - elapsed),
      duration: CHOREOGRAPHY.commerceIn.duration,
    });

    await wait(CHOREOGRAPHY.settle - elapsed);
    if (!isCurrent(id)) return;

    jewel.getAnimations?.().forEach((animation) => cancelAnimation(animation));
    heroEl?.classList.remove("is-transitioning");
  }

  return { transition, cancel };
}
