const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

function prefersReducedMotion() {
  return Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches);
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

/**
 * Adds/removes `.is-scrolled` on `.site-header` once scrolled past 24px.
 */
export function initHeaderScroll(root = document) {
  const header = root.querySelector?.(".site-header");
  if (!header) return { destroy() {} };

  const controller = new AbortController();
  const { signal } = controller;
  let lastScrolled = null;

  function sync() {
    const next = window.scrollY > 24;
    if (next === lastScrolled) return;
    lastScrolled = next;
    header.classList.toggle("is-scrolled", next);
  }

  sync();
  window.addEventListener("scroll", sync, { signal, passive: true });
  window.addEventListener("resize", sync, { signal, passive: true });

  return {
    destroy() {
      controller.abort();
      header.classList.remove("is-scrolled");
    },
  };
}

/**
 * Gently staggers `.product-card` and `.gallery-card` entrance using WAAPI
 * without hiding cards via CSS opacity so catalog filtering and CLS remain unaffected.
 */
export function initCardStagger(root = document) {
  const cards = [...(root.querySelectorAll?.(".product-card, .gallery-card") || [])];
  if (!cards.length || prefersReducedMotion() || typeof IntersectionObserver !== "function" || typeof Element.prototype.animate !== "function") {
    return { destroy() {} };
  }

  const seen = new WeakSet();
  const animations = [];

  const observer = new IntersectionObserver(
    (entries) => {
      const entering = entries
        .filter((entry) => entry.isIntersecting && !seen.has(entry.target) && !entry.target.hidden)
        .map((entry) => entry.target);

      entering.forEach((card, batchIndex) => {
        seen.add(card);
        observer.unobserve(card);
        const anim = card.animate(
          [
            { opacity: 0.82, transform: "translate3d(0, 10px, 0)" },
            { opacity: 1, transform: "translate3d(0, 0, 0)" },
          ],
          {
            duration: 340,
            delay: Math.min(batchIndex, 4) * 38,
            easing: EASE,
            fill: "backwards",
          }
        );
        anim.finished.catch(() => {});
        animations.push(anim);
      });
    },
    { threshold: 0.08, rootMargin: "32px 0px" }
  );

  cards.forEach((card) => observer.observe(card));

  return {
    destroy() {
      observer.disconnect();
      animations.splice(0).forEach((anim) => {
        try {
          anim.cancel();
        } catch {
          /* ignore */
        }
      });
    },
  };
}

/**
 * Adds smooth desktop-only pointer zoom to PDP hero product figures.
 */
export function initProductZoom(root = document) {
  const figure = root.querySelector?.("[data-product-gallery] figure");
  const img = figure?.querySelector("[data-product-image]");
  const fineQuery = typeof window !== "undefined" ? window.matchMedia?.("(pointer: fine)") : null;
  if (!figure || !img || !fineQuery?.matches || prefersReducedMotion()) {
    return { destroy() {} };
  }

  const controller = new AbortController();
  const { signal } = controller;
  figure.classList.add("has-zoom");

  function resetZoom() {
    figure.classList.remove("is-zoomed");
    figure.style.removeProperty("--zoom-x");
    figure.style.removeProperty("--zoom-y");
  }

  function onPointerMove(event) {
    if (prefersReducedMotion() || event.pointerType === "touch") {
      resetZoom();
      return;
    }
    const rect = figure.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    const xPct = clamp(((event.clientX - rect.left) / rect.width) * 100, 10, 90);
    const yPct = clamp(((event.clientY - rect.top) / rect.height) * 100, 10, 90);

    figure.style.setProperty("--zoom-x", `${xPct.toFixed(1)}%`);
    figure.style.setProperty("--zoom-y", `${yPct.toFixed(1)}%`);
    figure.classList.add("is-zoomed");
  }

  figure.addEventListener("pointermove", onPointerMove, { signal, passive: true });
  figure.addEventListener("pointerleave", resetZoom, { signal, passive: true });
  figure.addEventListener("pointercancel", resetZoom, { signal, passive: true });
  window.addEventListener("blur", resetZoom, { signal });

  return {
    destroy() {
      resetZoom();
      figure.classList.remove("has-zoom");
      controller.abort();
    },
  };
}

/**
 * Floating "back to top" button shown after scrolling past 520px.
 */
export function initBackToTop(root = document) {
  const body = root.body || document.body;
  if (!body) return { destroy() {} };

  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "back-to-top";
  btn.setAttribute("aria-label", "Volver arriba");
  btn.textContent = "↑";
  body.append(btn);

  const controller = new AbortController();
  const { signal } = controller;
  let lastVisible = null;

  function sync() {
    const visible = window.scrollY > 520;
    if (visible === lastVisible) return;
    lastVisible = visible;
    btn.classList.toggle("is-visible", visible);
  }

  btn.addEventListener(
    "click",
    () => {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? "auto" : "smooth" });
    },
    { signal }
  );

  sync();
  window.addEventListener("scroll", sync, { signal, passive: true });

  return {
    destroy() {
      controller.abort();
      btn.remove();
    },
  };
}
