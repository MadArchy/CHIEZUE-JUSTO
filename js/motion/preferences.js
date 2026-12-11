export function createPreferences() {
  const reducedQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
  const listeners = new Set();

  function snapshot() {
    return {
      reducedMotion: reducedQuery.matches,
      finePointer: finePointer.matches,
      visible: document.visibilityState !== "hidden",
    };
  }

  function notify() {
    const prefs = snapshot();
    listeners.forEach((fn) => fn(prefs));
  }

  reducedQuery.addEventListener("change", notify);
  finePointer.addEventListener("change", notify);
  document.addEventListener("visibilitychange", notify);

  return {
    snapshot,
    subscribe(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    destroy() {
      listeners.clear();
      reducedQuery.removeEventListener("change", notify);
      finePointer.removeEventListener("change", notify);
      document.removeEventListener("visibilitychange", notify);
    },
  };
}
