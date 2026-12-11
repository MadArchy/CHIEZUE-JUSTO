const nav = document.querySelector("[data-nav]");
const toggle = document.querySelector("[data-nav-toggle]");
const closeOnEscape = (event) => {
  if (event.key === "Escape") {
    closeNav();
  }
};

function openNav() {
  if (!nav || !toggle) return;
  nav.classList.add("is-open");
  document.body.classList.add("nav-open");
  toggle.setAttribute("aria-expanded", "true");
  toggle.setAttribute("aria-label", "Cerrar menú");
  const firstLink = nav.querySelector("a");
  firstLink?.focus();
  document.addEventListener("keydown", closeOnEscape);
}

function closeNav(restoreFocus = true) {
  if (!nav || !toggle) return;
  const wasOpen = nav.classList.contains("is-open");
  nav.classList.remove("is-open");
  document.body.classList.remove("nav-open");
  toggle.setAttribute("aria-expanded", "false");
  toggle.setAttribute("aria-label", "Abrir menú");
  document.removeEventListener("keydown", closeOnEscape);
  if (wasOpen && restoreFocus) {
    toggle.focus();
  }
}

function initNav() {
  if (!nav || !toggle) return;

  toggle.addEventListener("click", () => {
    const expanded = toggle.getAttribute("aria-expanded") === "true";
    if (expanded) {
      closeNav();
    } else {
      openNav();
    }
  });

  nav.querySelectorAll("a").forEach((link) => {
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

function initSceneControls() {
  const live = document.querySelector("[data-scene-live]");
  if (!live) return;
  live.textContent = "Escena 1 de 4: Flor de frailejón. El cambio de escenas se activará en una fase posterior.";
}

initNav();
formatPrices();
initSceneControls();
