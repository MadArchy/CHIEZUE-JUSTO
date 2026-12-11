import { CHOREOGRAPHY, wait, clearWaits } from "./timeline.js";

const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

function canAnimate(el) {
  return Boolean(el && typeof el.animate === "function");
}

export function createTransitions() {
  const running = [];

  function track(animation) {
    if (!animation) return Promise.resolve();
    running.push(animation);
    return animation.finished.catch(() => {});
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
  }

  function play(el, keyframes, options = {}) {
    const { duration, delay = 0, fillMode = "none" } = options;
    if (!canAnimate(el)) return Promise.resolve();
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
    const hero = nodes.hero;
    hero?.classList.add("is-transitioning");

    const jewel = nodes.frame || nodes.product || nodes.stage;
    if (reduced || !canAnimate(jewel)) {
      sync();
      hero?.classList.remove("is-transitioning");
      return;
    }

    const axis = direction === "prev" ? 10 : -10;
    const layers = [
      nodes.background,
      nodes.depth,
      nodes.landscape,
      nodes.light,
      nodes.texture,
      nodes.ambient,
    ].filter(Boolean);

    play(jewel, [
      { opacity: 1, transform: "translate3d(0,0,0) scale(1)" },
      { opacity: 0, transform: `translate3d(0, ${axis}px, 0) scale(0.985)` },
    ], { ...CHOREOGRAPHY.jewelOut, fillMode: "forwards" });

    layers.forEach((layer) => {
      play(layer, [{ opacity: 1 }, { opacity: 0.55 }, { opacity: 1 }], CHOREOGRAPHY.atmosphere);
    });
    if (nodes.light) {
      play(nodes.light, [{ opacity: 0.7 }, { opacity: 1 }], CHOREOGRAPHY.lighting);
    }

    await wait(Math.min(280, CHOREOGRAPHY.jewelOut.duration));
    if (!isCurrent(id)) return;

    sync();

    play(jewel, [
      { opacity: 0, transform: `translate3d(0, ${-axis}px, 0) scale(0.985)` },
      { opacity: 1, transform: "translate3d(0,0,0) scale(1)" },
    ], { duration: CHOREOGRAPHY.jewelIn.duration, delay: 0 });

    play(nodes.narrative, [{ opacity: 0.65 }, { opacity: 1 }], { duration: CHOREOGRAPHY.typeIn.duration });
    play(nodes.copy, [{ opacity: 0.55 }, { opacity: 1 }], { duration: CHOREOGRAPHY.commerceIn.duration });

    await wait(CHOREOGRAPHY.settle - 280);
    if (!isCurrent(id)) return;
    hero?.classList.remove("is-transitioning");
  }

  return { transition, cancel };
}
