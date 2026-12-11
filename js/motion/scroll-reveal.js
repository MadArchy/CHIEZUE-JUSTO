export function createScrollReveal(root, preferences) {
  const nodes = [...root.querySelectorAll("[data-scroll-reveal]")];
  if (!nodes.length) {
    return { destroy() {} };
  }

  if (preferences.snapshot().reducedMotion) {
    nodes.forEach((node) => node.classList.add("is-revealed"));
    return { destroy() {} };
  }

  function reveal(node) {
    node.classList.add("is-revealed");
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        reveal(entry.target);
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.08, rootMargin: "48px 0px" }
  );

  function scan() {
    nodes.forEach((node) => {
      if (node.classList.contains("is-revealed")) return;
      const rect = node.getBoundingClientRect();
      if (rect.bottom > 24 && rect.top < window.innerHeight - 24) {
        reveal(node);
        observer.unobserve(node);
      }
    });
  }

  nodes.forEach((node) => observer.observe(node));
  scan();
  window.addEventListener("scroll", scan, { passive: true });
  window.addEventListener("resize", scan);

  return {
    destroy() {
      observer.disconnect();
      window.removeEventListener("scroll", scan);
      window.removeEventListener("resize", scan);
    },
  };
}
