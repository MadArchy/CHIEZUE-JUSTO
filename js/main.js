import { createSceneController } from "./scenes/controller.js";
import { initMotionEngine } from "./motion/engine.js";
import { createMagnetic } from "./motion/magnetic.js";
import { initHeaderScroll, initCardStagger, initProductZoom, initBackToTop } from "./motion/page-polish.js";
import { initBag } from "./bag/init.js";

const nav = document.querySelector("[data-nav]");
const toggle = document.querySelector("[data-nav-toggle]");
const inertTargets = document.querySelectorAll("[data-nav-inert]");

function isNavOpen() {
  return Boolean(nav?.classList.contains("is-open"));
}

function focusableInNav() {
  if (!nav || !toggle) return [];
  return [toggle, ...nav.querySelectorAll("a, button")].filter((el) => {
    if (el.hasAttribute("disabled")) return false;
    if (el.getAttribute("tabindex") === "-1") return false;
    return true;
  });
}

function onKeydown(event) {
  if (!isNavOpen()) return;

  if (event.key === "Escape") {
    closeNav();
    return;
  }

  if (event.key !== "Tab") return;
  const items = focusableInNav();
  if (items.length === 0) return;
  const first = items[0];
  const last = items[items.length - 1];
  const active = document.activeElement;

  if (event.shiftKey && active === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && active === last) {
    event.preventDefault();
    first.focus();
  }
}

function onDocumentClick(event) {
  if (!isNavOpen()) return;
  if (event.target.closest("[data-nav]") || event.target.closest("[data-nav-toggle]")) {
    return;
  }
  closeNav();
}

function openNav() {
  if (!nav || !toggle) return;
  const drawer = document.querySelector("[data-bag-drawer]");
  if (drawer?.open && typeof drawer.close === "function") drawer.close();
  nav.classList.add("is-open");
  document.body.classList.add("nav-open");
  toggle.setAttribute("aria-expanded", "true");
  toggle.setAttribute("aria-label", "Cerrar menú");
  nav.setAttribute("aria-modal", "true");
  inertTargets.forEach((node) => {
    node.inert = true;
  });
  const firstLink = nav.querySelector("a");
  firstLink?.focus();
  document.addEventListener("keydown", onKeydown);
  document.addEventListener("click", onDocumentClick);
}

function closeNav(restoreFocus = true) {
  if (!nav || !toggle) return;
  const wasOpen = isNavOpen();
  nav.classList.remove("is-open");
  document.body.classList.remove("nav-open");
  toggle.setAttribute("aria-expanded", "false");
  toggle.setAttribute("aria-label", "Abrir menú");
  nav.removeAttribute("aria-modal");
  inertTargets.forEach((node) => {
    node.inert = false;
  });
  document.removeEventListener("keydown", onKeydown);
  document.removeEventListener("click", onDocumentClick);
  if (wasOpen && restoreFocus) {
    toggle.focus();
  }
}

function initNav() {
  if (!nav || !toggle) return;

  toggle.addEventListener("click", (event) => {
    event.stopPropagation();
    if (toggle.getAttribute("aria-expanded") === "true") {
      closeNav();
    } else {
      openNav();
    }
  });

  nav.querySelectorAll("a:not([aria-disabled='true'])").forEach((link) => {
    link.addEventListener("click", () => closeNav(false));
  });

  window.addEventListener("resize", () => {
    if (window.matchMedia("(min-width: 1024px)").matches) {
      closeNav(false);
    }
  });
}

function formatPrices() {
  const formatter = new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    maximumFractionDigits: 0,
  });

  document.querySelectorAll("[data-price-cop]").forEach((node) => {
    const value = Number(node.getAttribute("data-price-cop"));
    if (!Number.isFinite(value) || value <= 0) return;
    node.textContent = formatter.format(value);
  });
}

const heroScenes = createSceneController(document);

function initPendingLinks() {
  const status = document.querySelector("[data-pending-live]");
  document.querySelectorAll("[data-pending-page]").forEach((link) => {
    link.addEventListener("click", (event) => {
      event.preventDefault();
      if (status) {
        status.textContent = `La página ${link.getAttribute("data-pending-page")} aún no está publicada en este prototipo.`;
      }
    });
  });
}

initNav();
formatPrices();
initPendingLinks();

const galleryNext = document.querySelector("[data-gallery-next]");
const galleryScroller = document.querySelector("[data-gallery-scroller]");
galleryNext?.addEventListener("click", () => {
  if (!galleryScroller) return;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  galleryScroller.scrollBy({ left: 320, behavior: reduced ? "auto" : "smooth" });
});

let motionEngine = null;
let pageMagnetic = null;
const html = document.documentElement;
html.dataset.motionStatus = html.dataset.motionStatus || "idle";

if (document.querySelector("[data-scene]")) {
  try {
    motionEngine = initMotionEngine({ root: document, controller: heroScenes });
  } catch (error) {
    html.classList.remove("js-motion");
    html.dataset.motionStatus = "failed";
    html.dataset.motionAttached = "false";
    console.error("CHIEZUE Motion Engine unavailable; scene controller remains active.", error);
  }
} else {
  html.dataset.motionStatus = "idle";
  html.dataset.motionAttached = "false";
  pageMagnetic = createMagnetic({ root: document });
}

heroScenes.init();
initBag({ controller: heroScenes });
const headerScroll = initHeaderScroll(document);
const cardStagger = initCardStagger(document);
const productZoom = initProductZoom(document);
const backToTop = initBackToTop(document);
window.addEventListener("pagehide", () => {
  motionEngine?.destroy();
  pageMagnetic?.destroy();
  headerScroll.destroy();
  cardStagger.destroy();
  productZoom.destroy();
  backToTop.destroy();
}, { once: true });
