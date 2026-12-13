const DEFAULT_SELECTOR = ".hero-explore, .btn-circle, [data-add-scene-to-bag], [data-add-to-bag]";

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

/**
 * Adds a subtle desktop-only magnetic hover attraction to primary interactive CTAs.
 * Automatically disables itself for coarse pointers and prefers-reduced-motion.
 */
export function createMagnetic({
  root = document,
  selector = DEFAULT_SELECTOR,
  strength = 0.16,
  maxShift = 6,
  preferences = null,
} = {}) {
  const fineQuery = typeof window !== "undefined" ? window.matchMedia?.("(pointer: fine)") : null;
  if (!fineQuery?.matches) {
    return { destroy() {} };
  }

  const controller = new AbortController();
  const { signal } = controller;
  let activeEl = null;

  function isReduced() {
    if (preferences) return Boolean(preferences.snapshot()?.reducedMotion);
    return Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches);
  }

  function clearActive() {
    if (!activeEl) return;
    activeEl.style.removeProperty("--mag-x");
    activeEl.style.removeProperty("--mag-y");
    activeEl.classList.remove("is-magnetic-active");
    activeEl = null;
  }

  function onPointerMove(event) {
    if (isReduced() || (event.pointerType && event.pointerType === "touch")) {
      clearActive();
      return;
    }

    const target = event.target?.closest?.(selector);
    if (!target || target.hasAttribute("disabled") || target.getAttribute("aria-disabled") === "true") {
      clearActive();
      return;
    }

    if (activeEl && activeEl !== target) {
      clearActive();
    }
    activeEl = target;

    const rect = target.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    const offsetX = clamp((event.clientX - (rect.left + rect.width / 2)) * strength, -maxShift, maxShift);
    const offsetY = clamp((event.clientY - (rect.top + rect.height / 2)) * strength, -maxShift, maxShift);

    target.classList.add("is-magnetic-active");
    target.style.setProperty("--mag-x", `${offsetX.toFixed(2)}px`);
    target.style.setProperty("--mag-y", `${offsetY.toFixed(2)}px`);
  }

  function onPointerOut(event) {
    if (!activeEl) return;
    const next = event.relatedTarget;
    if (next && activeEl.contains(next)) return;
    clearActive();
  }

  const eventTarget = root || document;
  eventTarget.addEventListener("pointermove", onPointerMove, { signal, passive: true });
  eventTarget.addEventListener("pointerout", onPointerOut, { signal, passive: true });
  window.addEventListener("blur", clearActive, { signal });
  window.addEventListener("scroll", clearActive, { signal, passive: true });

  return {
    destroy() {
      clearActive();
      controller.abort();
    },
  };
}
