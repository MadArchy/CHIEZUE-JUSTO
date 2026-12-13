import { createBagStore, BAG_STORAGE_KEY } from "./store.js";
import { formatCop, lineAmount, MAX_LINE_QUANTITY } from "./calculator.js";
import { buildQuoteText, hydrateLines } from "../commerce/quote-builder.js";
import { buildWhatsAppUrl, isWhatsAppEnabled } from "../commerce/whatsapp.js";
import { flyToBag } from "../motion/fly-to-bag.js";

function assetPrefix() {
  return document.body?.dataset.assetPrefix || "";
}

async function loadJson(rel) {
  const response = await fetch(`${assetPrefix()}${rel}`, { cache: "no-cache" });
  if (!response.ok) throw new Error(`${rel} missing`);
  return response.json();
}

function el(tag, attrs = {}, children = []) {
  const node = document.createElement(tag);
  Object.entries(attrs).forEach(([key, value]) => {
    if (value == null || value === false) return;
    if (key === "className") node.className = value;
    else if (key === "text") node.textContent = value;
    else if (key.startsWith("on") && typeof value === "function") node.addEventListener(key.slice(2).toLowerCase(), value);
    else node.setAttribute(key, value === true ? "" : String(value));
  });
  children.forEach((child) => node.append(child));
  return node;
}

export async function initBag({ controller } = {}) {
  const store = createBagStore();
  let products = [];
  let config = {
    whatsappEnabled: false,
    whatsappConfirmed: false,
    whatsappNumber: null,
    priceDisclaimer: "Importes documentales. No constituyen una compra.",
  };
  let lastFocus = null;
  let catalogFailed = false;

  try {
    const payload = await loadJson("data/products.json");
    products = payload.products || [];
  } catch {
    catalogFailed = true;
  }
  try {
    config = { ...config, ...(await loadJson("data/commerce-config.json")) };
  } catch {
    config.whatsappEnabled = false;
  }

  ensureDrawer();
  bindChrome();
  bindAdds();
  bindPage();
  render();

  window.addEventListener("storage", (event) => {
    if (event.key === BAG_STORAGE_KEY) {
      store.reload();
      render();
    }
  });
  store.subscribe(() => render());

  function hydrate() {
    const { lines, warnings, subtotal, regularSubtotal } = hydrateLines(store.getState().items, products);
    return { lines, warnings, subtotal, regularSubtotal, count: lines.reduce((sum, line) => sum + line.quantity, 0) };
  }

  function render() {
    const data = hydrate();
    document.querySelectorAll("[data-bag-count]").forEach((node) => {
      node.textContent = String(data.count);
      node.hidden = data.count === 0;
    });
    document.querySelectorAll("[data-bag-link]").forEach((node) => {
      node.setAttribute("aria-label", data.count ? `Bolsa, ${data.count} piezas` : "Bolsa vacía");
    });
    renderDrawer(data);
    renderPage(data);
  }

  function renderLines(target, data, { compact } = {}) {
    target.replaceChildren();
    if (!data.lines.length) {
      target.append(el("p", { className: "bag-empty-copy", text: "Aún no hay piezas en su selección." }));
      return;
    }
    data.lines.forEach((line) => {
      const amount = lineAmount(line.unitPrice, line.quantity);
      const media = el("img", {
        src: `${assetPrefix()}${line.image?.src || "assets/images/productos/pieza.placeholder.svg"}`,
        alt: line.image?.alt || line.name,
        width: "80",
        height: "96",
        "data-placeholder": line.image?.status === "placeholder" ? "true" : null,
      });
      const qty = el("input", {
        type: "number",
        min: "1",
        max: String(MAX_LINE_QUANTITY),
        value: String(line.quantity),
        "aria-label": `Cantidad de ${line.name}`,
      });
      qty.addEventListener("change", () => {
        const next = Number(qty.value);
        if (next <= 0) store.remove(line.productId);
        else store.setQuantity(line.productId, next);
      });
      const item = el("article", { className: "bag-line" }, [
        media,
        el("div", { className: "bag-line-body" }, [
          el("h3", { text: line.name }),
          el("p", { text: "Talla por confirmar · Disponibilidad por confirmar" }),
          el("p", { text: `${formatCop(line.unitPrice)} documental / unidad` }),
          compact ? qty : el("div", { className: "bag-qty" }, [
            el("button", { type: "button", text: "−", "aria-label": "Disminuir", onClick: () => store.setQuantity(line.productId, line.quantity - 1) }),
            qty,
            el("button", { type: "button", text: "+", "aria-label": "Aumentar", onClick: () => store.setQuantity(line.productId, line.quantity + 1) }),
          ]),
        ]),
        el("div", { className: "bag-line-side" }, [
          el("p", { className: "price-launch", text: formatCop(amount) }),
          el("button", { type: "button", className: "btn btn--ghost", text: "Eliminar", onClick: () => store.remove(line.productId) }),
        ]),
      ]);
      target.append(item);
    });
  }

  function renderDrawer(data) {
    const list = document.querySelector("[data-bag-drawer-list]");
    const sub = document.querySelector("[data-bag-drawer-subtotal]");
    const note = document.querySelector("[data-bag-drawer-note]");
    const warn = document.querySelector("[data-bag-drawer-warnings]");
    if (!list) return;
    renderLines(list, data, { compact: false });
    if (sub) sub.textContent = data.lines.length ? `Subtotal documental: ${formatCop(data.subtotal)}` : "";
    if (note) note.textContent = config.priceDisclaimer || "";
    if (warn) warn.textContent = data.warnings.join(" ");
  }

  function renderPage(data) {
    const list = document.querySelector("[data-bag-page-list]");
    if (!list) return;
    renderLines(list, data);
    const sub = document.querySelector("[data-bag-page-subtotal]");
    const preview = document.querySelector("[data-quote-preview]");
    const copyBtn = document.querySelector("[data-quote-copy]");
    const wa = document.querySelector("[data-whatsapp-link]");
    const emptyActions = document.querySelector("[data-bag-empty-actions]");
    const quote = data.lines.length && !catalogFailed ? buildQuoteText(data) : "";
    if (sub) {
      if (catalogFailed) sub.textContent = "Sin subtotal. El catálogo no está disponible.";
      else sub.textContent = data.lines.length ? `Subtotal documental estimado (base lanzamiento): ${formatCop(data.subtotal)}` : "Sin subtotal. La selección está vacía.";
    }
    const regular = document.querySelector("[data-bag-page-regular]");
    if (regular) {
      regular.textContent = catalogFailed || !data.lines.length
        ? ""
        : `Subtotal regular documental de referencia: ${formatCop(data.regularSubtotal)}. No es una oferta vigente.`;
    }
    const pageNote = document.querySelector("[data-bag-page-note]");
    if (pageNote) {
      pageNote.textContent = catalogFailed
        ? "No fue posible cargar el catálogo. No se confirman importes ni se habilita cotización."
        : (config.priceDisclaimer || "");
    }
    if (preview) preview.textContent = quote || "No hay solicitud para copiar. Agregue piezas desde el catálogo.";
    if (copyBtn) copyBtn.disabled = !quote;
    if (emptyActions) emptyActions.hidden = data.lines.length > 0;
    if (wa) {
      const url = quote ? buildWhatsAppUrl(config, quote) : null;
      if (url) {
        wa.hidden = false;
        wa.setAttribute("href", url);
        wa.removeAttribute("aria-disabled");
      } else {
        wa.hidden = false;
        wa.removeAttribute("href");
        wa.setAttribute("aria-disabled", "true");
        wa.textContent = isWhatsAppEnabled(config)
          ? "WhatsApp no disponible para esta selección"
          : "WhatsApp pendiente de número oficial";
      }
    }
    document.querySelectorAll("[data-bag-clear]").forEach((node) => {
      node.disabled = data.lines.length === 0;
    });
  }

  function ensureDrawer() {
    if (document.querySelector("[data-bag-drawer]")) return;
    const drawer = el("dialog", { className: "bag-drawer", "data-bag-drawer": true, "aria-labelledby": "bag-drawer-title" }, [
      el("div", { className: "bag-drawer-head" }, [
        el("h2", { id: "bag-drawer-title", text: "Tu selección" }),
        el("button", { type: "button", className: "btn btn--ghost", "data-bag-close": true, text: "Cerrar" }),
      ]),
      el("p", { "data-bag-drawer-warnings": true }),
      el("div", { "data-bag-drawer-list": true }),
      el("p", { className: "bag-subtotal", "data-bag-drawer-subtotal": true }),
      el("p", { className: "price-note", "data-bag-drawer-note": true }),
      el("div", { className: "hero-actions" }, [
        el("a", { className: "btn", href: `${assetPrefix()}bolsa.html`, text: "Ver resumen" }),
        el("a", { className: "btn btn--ghost", href: `${assetPrefix()}joyeria.html`, text: "Continuar explorando" }),
      ]),
    ]);
    document.body.append(drawer);
  }

  function openDrawer(trigger) {
    const drawer = document.querySelector("[data-bag-drawer]");
    if (!drawer) return;
    lastFocus = trigger || document.activeElement;
    if (!drawer.open) {
      if (typeof drawer.showModal === "function") drawer.showModal();
      else drawer.setAttribute("open", "");
    }
    drawer.querySelector("[data-bag-close]")?.focus();
  }

  function closeDrawer() {
    const drawer = document.querySelector("[data-bag-drawer]");
    if (!drawer) return;
    if (typeof drawer.close === "function" && drawer.open) drawer.close();
    else drawer.removeAttribute("open");
    lastFocus?.focus?.();
  }

  function bindChrome() {
    document.querySelectorAll("[data-bag-link]").forEach((link) => {
      link.addEventListener("click", (event) => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        openDrawer(link);
      });
    });
    document.addEventListener("click", (event) => {
      if (event.target.closest("[data-bag-close]")) closeDrawer();
    });
    document.querySelector("[data-bag-drawer]")?.addEventListener("cancel", () => {
      queueMicrotask(() => lastFocus?.focus?.());
    });
    document.addEventListener("keydown", (event) => {
      if (event.key !== "Escape") return;
      const drawer = document.querySelector("[data-bag-drawer]");
      if (drawer?.open) {
        event.stopPropagation();
        closeDrawer();
      }
    });
  }

  function resolveFlySource(productId, trigger) {
    let imgEl = null;
    if (trigger?.hasAttribute?.("data-add-scene-to-bag")) {
      imgEl = document.querySelector("[data-scene-product]");
    } else if (trigger) {
      const scope = trigger.closest(".product-card, .pdp-grid, .product-hero, main");
      imgEl = scope?.querySelector("img") || null;
    }
    const product = products.find((item) => item.id === productId);
    const fallbackSrc = product?.image?.src ? `${assetPrefix()}${product.image.src}` : "";
    const imageSrc = imgEl?.currentSrc || imgEl?.getAttribute("src") || fallbackSrc;
    return {
      sourceEl: imgEl || trigger,
      imageSrc,
    };
  }

  function addProduct(productId, trigger) {
    if (!productId) return;
    if (catalogFailed) return;
    if (!products.some((item) => item.id === productId)) return;
    store.add(productId, 1);

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const targetEl = document.querySelector("[data-bag-link]");
    if (reduced || !targetEl) {
      openDrawer(trigger);
      return;
    }

    const { sourceEl, imageSrc } = resolveFlySource(productId, trigger);
    flyToBag({
      sourceEl,
      targetEl,
      imageSrc,
      reduced,
      duration: 250,
    }).then(() => {
      openDrawer(trigger);
    });
  }

  function bindAdds() {
    document.addEventListener("click", (event) => {
      const button = event.target.closest("[data-add-to-bag]");
      if (!button) return;
      event.preventDefault();
      addProduct(button.getAttribute("data-product-id"), button);
    });
    document.querySelector("[data-add-scene-to-bag]")?.addEventListener("click", (event) => {
      event.preventDefault();
      const trigger = event.currentTarget;
      const state = controller?.getState?.();
      if (!state) return;
      const scene = state.scenes?.[state.confirmedScene] || state.scene;
      if (document.querySelector(".hero")?.classList.contains("is-transitioning")) {
        addProduct(state.scenes?.[state.confirmedScene]?.productId, trigger);
        return;
      }
      addProduct(scene?.productId, trigger);
    });
  }

  function bindPage() {
    let copyTimerId = 0;
    document.querySelector("[data-bag-clear]")?.addEventListener("click", () => store.clear());
    const copyBtn = document.querySelector("[data-quote-copy]");
    copyBtn?.addEventListener("click", async () => {
      const data = hydrate();
      const text = buildQuoteText(data);
      const status = document.querySelector("[data-quote-status]");
      if (!text) {
        if (status) {
          status.classList.remove("is-confirmed");
          status.textContent = "No hay solicitud para copiar.";
        }
        return;
      }
      try {
        await navigator.clipboard.writeText(text);
        if (status) {
          status.textContent = "Solicitud copiada.";
          status.classList.add("is-confirmed");
          if (!window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches && typeof status.animate === "function") {
            status.animate(
              [
                { opacity: 0.4, transform: "translate3d(0, 4px, 0)" },
                { opacity: 1, transform: "translate3d(0, 0, 0)" },
              ],
              { duration: 240, easing: "cubic-bezier(0.22, 1, 0.36, 1)" }
            ).finished.catch(() => {});
          }
        }
        copyBtn.classList.add("is-copied");
        window.clearTimeout(copyTimerId);
        copyTimerId = window.setTimeout(() => {
          copyBtn.classList.remove("is-copied");
          status?.classList.remove("is-confirmed");
        }, 1800);
      } catch {
        if (status) {
          status.classList.remove("is-confirmed");
          status.textContent = "No fue posible copiar. Seleccione el texto de la solicitud.";
        }
      }
    });
  }
}
