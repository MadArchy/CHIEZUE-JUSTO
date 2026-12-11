export function createScrollReveal(root, preferences) {
  const nodes = [...root.querySelectorAll("[data-scroll-reveal]")];
  let observer = null;
  let destroyed = false;

  function reveal(node) {
    node.classList.add("is-revealed");
  }

  function revealAll() {
    nodes.forEach(reveal);
  }

  if (!nodes.length) {
    return { destroy() {} };
  }

  if (typeof IntersectionObserver !== "function" || preferences.snapshot().reducedMotion) {
    revealAll();
    return { destroy() {} };
  }

  observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        reveal(entry.target);
        observer?.unobserve(entry.target);
      });
    },
    { threshold: 0.08, rootMargin: "48px 0px" }
  );

  function scan() {
    if (destroyed) return;
    nodes.forEach((node) => {
      if (node.classList.contains("is-revealed")) return;
      const rect = node.getBoundingClientRect();
      if (rect.bottom > 24 && rect.top < window.innerHeight - 24) {
        reveal(node);
        observer?.unobserve(node);
      }
    });
  }

  function onPrefChange(prefs) {
    if (prefs.reducedMotion) revealAll();
  }

  const unsub = preferences.subscribe(onPrefChange);
  nodes.forEach((node) => observer.observe(node));
  scan();
  window.addEventListener("scroll", scan, { passive: true });
  window.addEventListener("resize", scan);

  return {
    destroy() {
      if (destroyed) return;
      destroyed = true;
      observer?.disconnect();
      observer = null;
      unsub();
      window.removeEventListener("scroll", scan);
      window.removeEventListener("resize", scan);
    },
  };
}
