import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { validateSiteConfig, canEmitAbsoluteUrls, canEmitOfficialImage } from "../js/seo/config.js";
import { buildCanonical } from "../js/seo/canonical.js";
import { buildGraph } from "../js/seo/jsonld.js";
import { productDescription, socialTags } from "../js/seo/metadata.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const products = JSON.parse(fs.readFileSync(path.join(root, "data/products.json"), "utf8")).products;
const families = JSON.parse(fs.readFileSync(path.join(root, "data/collections.json"), "utf8")).families;
const siteConfig = validateSiteConfig(JSON.parse(fs.readFileSync(path.join(root, "data/site-config.json"), "utf8"))).config;
const familyById = Object.fromEntries(families.map((item) => [item.id, item]));
const productById = Object.fromEntries(products.map((item) => [item.id, item]));

const cop = new Intl.NumberFormat("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 });

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function header(prefix, current) {
  const href = (file) => `${prefix}${file}`;
  const nav = (file, label, key) => {
    const active = current === key ? ' aria-current="page"' : "";
    return `<a href="${href(file)}"${active}>${label}</a>`;
  };
  return `<header class="site-header">
      <div class="header-inner">
        <a class="brand" href="${href("index.html")}" data-placeholder="true">
          <img class="brand-logo" src="${href("assets/icons/logo-chiezue.placeholder.svg")}" width="220" height="36" alt="CHIEZUE" data-placeholder="true" />
          <span class="brand-note">Identidad provisional · NO PUBLICABLE</span>
        </a>
        <nav class="site-nav" id="navegacion-principal" data-nav aria-label="Principal">
          <ul class="nav-list">
            <li>${nav("colecciones.html", "Colecciones", "colecciones")}</li>
            <li>${nav("joyeria.html", "Joyería", "joyeria")}</li>
            <li><a href="${href("nuestro-oficio.html")}" aria-disabled="true" data-pending-page="Nuestro oficio">Nuestro oficio</a></li>
            <li><a href="${href("la-marca.html")}" aria-disabled="true" data-pending-page="La marca">La marca</a></li>
            <li><a href="${href("contacto.html")}" aria-disabled="true" data-pending-page="Contacto">Contacto</a></li>
          </ul>
        </nav>
        <div class="header-actions">
          <a class="bag-link" href="${href("bolsa.html")}" data-bag-link>Bolsa <span class="bag-count" data-bag-count hidden>0</span></a>
          <button class="nav-toggle" type="button" data-nav-toggle aria-controls="navegacion-principal" aria-expanded="false" aria-label="Abrir menú">
            <span class="nav-toggle-bars" aria-hidden="true"></span>
          </button>
        </div>
      </div>
    </header>`;
}

function footer(prefix) {
  const href = (file) => `${prefix}${file}`;
  return `<footer class="site-footer" data-nav-inert>
      <div class="footer-grid">
        <div class="footer-brand" data-placeholder="true">
          <p class="brand-mark">Chiezue</p>
          <p>Joyería de autor. Colección Amanecer. Colombia.</p>
          <p class="placeholder-flag">Logo oficial SVG pendiente · NO PUBLICABLE</p>
        </div>
        <nav class="footer-nav" aria-label="Pie de página">
          <h2>Explorar</h2>
          <a href="${href("index.html")}">Portada</a>
          <a href="${href("colecciones.html")}">Colecciones</a>
          <a href="${href("joyeria.html")}">Joyería</a>
          <a href="${href("nuestro-oficio.html")}" aria-disabled="true" data-pending-page="Nuestro oficio">Nuestro oficio</a>
          <a href="${href("la-marca.html")}" aria-disabled="true" data-pending-page="La marca">La marca</a>
          <a href="${href("contacto.html")}" aria-disabled="true" data-pending-page="Contacto">Contacto</a>
          <a href="${href("bolsa.html")}">Bolsa de consulta</a>
        </nav>
        <div class="footer-meta">
          <h2>Consulta</h2>
          <p>La bolsa local no equivale a una compra ni garantiza stock. El canal de WhatsApp permanece cerrado hasta contar con número oficial.</p>
        </div>
        <p class="footer-copy">CHIEZUE. Prototipo local. Contenido provisional no publicable.</p>
      </div>
    </footer>`;
}

function shell({ title, description, prefix, current, extraCss, extraJs, body, ogType = "website", file, crumbs, jsonLdPage, product }) {
  const css = extraCss.map((item) => `    <link rel="stylesheet" href="${prefix}${item}" />`).join("\n");
  const js = extraJs.map((item) => `    <script type="module" src="${prefix}${item}"></script>`).join("\n");
  const abs = canEmitAbsoluteUrls(siteConfig);
  const canonical = abs ? buildCanonical(siteConfig.siteUrl, file) : null;
  const image = abs && canEmitOfficialImage(siteConfig) ? siteConfig.defaultSocialImage : null;
  const social = socialTags({
    title: escapeHtml(title),
    description: escapeHtml(description),
    type: ogType,
    locale: siteConfig.locale,
    siteName: siteConfig.siteName,
    url: canonical,
    image,
  });
  const canonicalTag = canonical ? `\n    <link rel="canonical" href="${escapeHtml(canonical)}" />` : "";
  const graph = abs ? buildGraph(siteConfig, { page: jsonLdPage, product, crumbs }) : null;
  const jsonLd = graph
    ? `\n    <script type="application/ld+json">${JSON.stringify(graph)}</script>`
    : "";
  return `<!DOCTYPE html>
<html lang="es-CO">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${escapeHtml(title)}</title>
    <meta name="description" content="${escapeHtml(description)}" />
    <meta name="robots" content="noindex, nofollow" />${canonicalTag}
    ${social}
    <link rel="icon" href="${prefix}assets/icons/logo-chiezue.placeholder.svg" type="image/svg+xml" />
    <link rel="stylesheet" href="${prefix}css/tokens.css" />
    <link rel="stylesheet" href="${prefix}css/reset.css" />
    <link rel="stylesheet" href="${prefix}css/base.css" />
    <link rel="stylesheet" href="${prefix}css/layout.css" />
${css}${jsonLd}
  </head>
  <body data-asset-prefix="${prefix}">
    <a class="skip-link" href="#contenido" data-nav-inert>Saltar al contenido</a>
    <p class="visually-hidden" data-pending-live aria-live="polite"></p>
    ${header(prefix, current)}
    ${body}
    ${footer(prefix)}
    <script type="module" src="${prefix}js/main.js"></script>
${js}
  </body>
</html>
`;
}

function card(product, prefix) {
  const family = familyById[product.familyId];
  const image = product.images[0];
  const src = `${prefix}${image.src}`;
  const category = product.categoryStatus === "confirmed" ? product.categoryId : "pendiente";
  const material = product.materials[0] || "";
  return `<article class="product-card" data-product-card data-product-id="${product.id}" data-slug="${product.slug}" data-name="${escapeHtml(product.name)}" data-family="${product.familyId}" data-category="${category}" data-category-status="${product.categoryStatus}" data-material="${escapeHtml(material)}" data-launch="${product.launchPrice}" data-regular="${product.regularPrice}" data-order="${product.catalogOrder}">
        <a class="product-card-link" href="${prefix}productos/${product.slug}.html">
          <div class="product-card-media">
            <img src="${src}" width="${image.width}" height="${image.height}" alt="${escapeHtml(image.alt)}" data-placeholder="true" loading="lazy" />
          </div>
          <p class="eyebrow">${escapeHtml(family.title)}</p>
          <h2>${escapeHtml(product.name)}</h2>
          <p class="product-card-material">${material ? escapeHtml(material) : "Material pendiente de transcripción."}</p>
          <p class="price-launch" data-price-cop="${product.launchPrice}">${cop.format(product.launchPrice)}</p>
          <p class="price-regular" data-price-cop="${product.regularPrice}">${cop.format(product.regularPrice)}</p>
        </a>
        <button class="btn btn--ghost" type="button" data-add-to-bag data-product-id="${product.id}">Añadir a consulta</button>
      </article>`;
}

function joyeria() {
  const cards = products.map((item) => card(item, "")).join("\n");
  const familyOptions = families.map((item) => `<option value="${item.id}">${escapeHtml(item.title)}</option>`).join("");
  const body = `<main id="contenido" class="catalog-page" data-nav-inert>
      <nav class="crumbs" aria-label="Migas de pan">
        <ol>
          <li><a href="index.html">Inicio</a></li>
          <li aria-current="page">Joyería</li>
        </ol>
      </nav>
      <section class="catalog-intro">
        <p class="eyebrow">Colección Amanecer</p>
        <h1>Joyería</h1>
        <p>Veintidós piezas documentales en ocho familias artísticas. Los precios están en COP y su vigencia promocional no está confirmada. Las fotografías son marcadores NO PUBLICABLE. La búsqueda y los filtros solo refinan esta página; no crean URLs indexables adicionales.</p>
      </section>
      <nav class="family-nav" aria-label="Familias artísticas">
        ${families.map((item) => `<a href="joyeria.html?family=${item.id}">${escapeHtml(item.title)}</a>`).join("\n        ")}
      </nav>
      <form class="catalog-toolbar" data-catalog-form>
        <p class="visually-hidden" id="catalog-help">La búsqueda y los filtros refinan el listado ya presente en la página.</p>
        <div class="field">
          <label for="catalog-search">Buscar</label>
          <input id="catalog-search" name="q" type="search" autocomplete="off" data-catalog-search />
        </div>
        <div class="field">
          <label for="catalog-family">Familia</label>
          <select id="catalog-family" name="family" data-catalog-family>
            <option value="">Todas</option>
            ${familyOptions}
          </select>
        </div>
        <div class="field">
          <label for="catalog-category">Categoría</label>
          <select id="catalog-category" name="category" data-catalog-category>
            <option value="">Todas</option>
            <option value="anillos">Anillos</option>
            <option value="aretes">Aretes</option>
            <option value="dijes">Dijes</option>
            <option value="brazaletes">Brazaletes</option>
            <option value="argollas">Argollas</option>
          </select>
        </div>
        <div class="field">
          <label for="catalog-material">Material</label>
          <select id="catalog-material" name="material" data-catalog-material>
            <option value="">Todos los documentados</option>
            <option value="amatista">Amatista</option>
            <option value="topacio">Topacio azul</option>
            <option value="plata ley 900">Plata ley 900</option>
            <option value="rodio dorado">Rodio dorado</option>
          </select>
        </div>
        <div class="field">
          <label for="catalog-min">Precio mínimo documental</label>
          <input id="catalog-min" name="min" type="number" inputmode="numeric" min="0" step="1" data-catalog-min />
        </div>
        <div class="field">
          <label for="catalog-max">Precio máximo documental</label>
          <input id="catalog-max" name="max" type="number" inputmode="numeric" min="0" step="1" data-catalog-max />
        </div>
        <div class="field">
          <label for="catalog-sort">Orden</label>
          <select id="catalog-sort" name="sort" data-catalog-sort>
            <option value="original">Orden de la colección</option>
            <option value="price-asc">Precio ascendente</option>
            <option value="price-desc">Precio descendente</option>
            <option value="name">Nombre</option>
          </select>
        </div>
        <button class="btn btn--ghost" type="reset" data-catalog-reset>Restablecer</button>
      </form>
      <p class="catalog-count" data-catalog-count aria-live="polite">22 piezas</p>
      <div class="product-grid" data-catalog-grid>
        ${cards}
      </div>
      <p class="catalog-empty" data-catalog-empty hidden>No hay piezas para esa búsqueda. <button type="button" class="btn btn--ghost" data-catalog-reset>Limpiar filtros</button></p>
    </main>`;
  return shell({
    title: "Joyería Amanecer — 22 piezas | CHIEZUE",
    description: "Catálogo documental de 22 piezas de la colección Amanecer. Ocho familias artísticas. Filtros locales; las combinaciones de consulta no son páginas indexables. Prototipo no publicable.",
    prefix: "",
    current: "joyeria",
    extraCss: ["css/pages/catalog.css", "css/pages/bag.css"],
    extraJs: ["js/catalog/catalog-page.js"],
    body,
    file: "joyeria.html",
    jsonLdPage: "catalog",
    crumbs: [
      { name: "Inicio", file: "index.html" },
      { name: "Joyería", file: "joyeria.html" },
    ],
  });
}

function colecciones() {
  const sections = families.map((family) => {
    const items = products.filter((item) => item.familyId === family.id);
    return `<section class="family-block" id="${family.id}">
        <p class="eyebrow">Familia ${String(family.order).padStart(2, "0")}</p>
        <h2>${escapeHtml(family.title)}</h2>
        <p>Descripción editorial pendiente de transcripción desde el catálogo PDF. ${items.length} piezas documentales.</p>
        <p><a class="btn btn--ghost" href="joyeria.html?family=${family.id}">Ver en el catálogo</a></p>
        <div class="product-grid product-grid--compact">
          ${items.map((item) => card(item, "")).join("\n")}
        </div>
      </section>`;
  }).join("\n");
  const body = `<main id="contenido" class="catalog-page" data-nav-inert>
      <nav class="crumbs" aria-label="Migas de pan">
        <ol>
          <li><a href="index.html">Inicio</a></li>
          <li aria-current="page">Colecciones</li>
        </ol>
      </nav>
      <section class="catalog-intro">
        <p class="eyebrow">Colección Amanecer</p>
        <h1>Colecciones</h1>
        <p>Ocho familias artísticas. La categoría comercial se mantiene distinta de la familia. Tres piezas tienen categoría pendiente de confirmación. Las descripciones de familia permanecen pendientes del PDF original.</p>
      </section>
      ${sections}
    </main>`;
  return shell({
    title: "Colecciones Amanecer — ocho familias | CHIEZUE",
    description: "Ocho familias artísticas de la colección Amanecer. Las descripciones de familia permanecen pendientes del PDF original. Prototipo no publicable.",
    prefix: "",
    current: "colecciones",
    extraCss: ["css/pages/catalog.css", "css/pages/bag.css"],
    extraJs: [],
    body,
    file: "colecciones.html",
    jsonLdPage: "collections",
    crumbs: [
      { name: "Inicio", file: "index.html" },
      { name: "Colecciones", file: "colecciones.html" },
    ],
  });
}

function productPage(product) {
  const family = familyById[product.familyId];
  const image = product.images[0];
  const related = product.relatedProductIds.map((id) => productById[id]).filter(Boolean);
  const categoryLabel = product.categoryStatus === "confirmed" ? product.categoryId : "Categoría pendiente de confirmación";
  const description = product.description || "Descripción pendiente de transcripción desde el catálogo PDF (referencias/catalogo-amanecer.pdf no disponible).";
  const material = product.materials[0] || "Material y técnica pendientes de transcripción.";
  const extraControlsDisabled = product.images.length < 2 ? " disabled" : "";
  const body = `<main id="contenido" class="product-page" data-nav-inert data-product-id="${product.id}">
      <nav class="crumbs" aria-label="Migas de pan">
        <ol>
          <li><a href="../index.html">Inicio</a></li>
          <li><a href="../joyeria.html">Joyería</a></li>
          <li aria-current="page">${escapeHtml(product.name)}</li>
        </ol>
      </nav>
      <article class="product-sheet">
        <div class="product-gallery" data-product-gallery>
          <figure>
            <img src="../${image.src}" width="${image.width}" height="${image.height}" alt="${escapeHtml(image.alt)}" data-placeholder="true" data-product-image />
            <figcaption class="placeholder-flag">Fotografía oficial pendiente · NO PUBLICABLE</figcaption>
          </figure>
          <div class="gallery-controls">
            <button type="button" class="scene-arrow" data-gallery-prev aria-label="Imagen anterior"${extraControlsDisabled}>‹</button>
            <button type="button" class="scene-arrow" data-gallery-next aria-label="Imagen siguiente"${extraControlsDisabled}>›</button>
          </div>
        </div>
        <div class="product-info">
          <p class="eyebrow">${escapeHtml(family.title)}</p>
          <h1>${escapeHtml(product.name)}</h1>
          <p class="product-category">${escapeHtml(categoryLabel)}</p>
          <p>${escapeHtml(description)}</p>
          <p class="product-card-material">${escapeHtml(material)}</p>
          <div class="price-block">
            <span class="price-launch" data-price-cop="${product.launchPrice}">${cop.format(product.launchPrice)}</span>
            <span class="price-regular" data-price-cop="${product.regularPrice}">${cop.format(product.regularPrice)}</span>
            <p class="price-note">Precios documentales en COP. Promoción no confirmada. No equivale a una oferta vigente.</p>
          </div>
          <p>Disponibilidad: no confirmada. Tallas: sin datos autorizados.</p>
          <div class="hero-actions">
            <button class="btn" type="button" data-add-to-bag data-product-id="${product.id}">Añadir a consulta</button>
            <a class="btn btn--ghost" href="../joyeria.html">Volver al catálogo</a>
          </div>
        </div>
      </article>
      <section class="related" aria-labelledby="related-title">
        <h2 id="related-title">Otras piezas de la misma lectura</h2>
        <p>Relaciones por familia y, si está confirmada, por categoría. No son recomendaciones personalizadas.</p>
        <div class="product-grid product-grid--compact">
          ${related.map((item) => card(item, "../")).join("\n") || "<p>No hay piezas relacionadas documentadas.</p>"}
        </div>
      </section>
    </main>`;
  return shell({
    title: `${product.name} — Colección Amanecer | CHIEZUE`,
    description: productDescription(product, cop),
    prefix: "../",
    current: "joyeria",
    extraCss: ["css/pages/catalog.css", "css/pages/bag.css"],
    extraJs: ["js/catalog/product-page.js"],
    body,
    ogType: "product",
    file: `productos/${product.slug}.html`,
    jsonLdPage: "product",
    product,
    crumbs: [
      { name: "Inicio", file: "index.html" },
      { name: "Joyería", file: "joyeria.html" },
      { name: product.name, file: `productos/${product.slug}.html` },
    ],
  });
}

function bolsa() {
  const body = `<main id="contenido" class="bag-page" data-nav-inert>
      <nav class="crumbs" aria-label="Migas de pan">
        <ol>
          <li><a href="index.html">Inicio</a></li>
          <li aria-current="page">Bolsa de consulta</li>
        </ol>
      </nav>
      <p class="eyebrow">Consulta</p>
      <h1>Tu selección</h1>
      <p>Esta selección no equivale a una compra ni garantiza stock. Los importes son documentales en COP y la vigencia de la tarifa de lanzamiento no está confirmada.</p>
      <p data-bag-drawer-warnings></p>
      <div data-bag-page-list></div>
      <p class="bag-subtotal" data-bag-page-subtotal></p>
      <p class="price-note" data-bag-page-regular></p>
      <p class="price-note" data-bag-page-note></p>
      <p class="price-note">Tallas y disponibilidad: por confirmar mediante atención humana.</p>
      <pre class="quote-preview" data-quote-preview></pre>
      <p data-quote-status aria-live="polite"></p>
      <div class="hero-actions">
        <button class="btn" type="button" data-quote-copy>Copiar solicitud</button>
        <a class="btn btn--ghost" data-whatsapp-link aria-disabled="true">WhatsApp pendiente de número oficial</a>
        <button class="btn btn--ghost" type="button" data-bag-clear>Vaciar selección</button>
        <a class="btn btn--ghost" href="joyeria.html">Continuar explorando</a>
      </div>
      <p data-bag-empty-actions><a class="btn" href="joyeria.html">Ver joyería</a></p>
    </main>`;
  return shell({
    title: "Bolsa de consulta — CHIEZUE",
    description: "Selección local para solicitar cotización. No es una compra ni una reserva de inventario. Excluida de indexación.",
    prefix: "",
    current: "bolsa",
    extraCss: ["css/pages/catalog.css", "css/pages/bag.css"],
    extraJs: [],
    body,
    file: "bolsa.html",
  });
}

fs.writeFileSync(path.join(root, "joyeria.html"), joyeria());
fs.writeFileSync(path.join(root, "colecciones.html"), colecciones());
fs.writeFileSync(path.join(root, "bolsa.html"), bolsa());
fs.mkdirSync(path.join(root, "productos"), { recursive: true });
for (const product of products) {
  fs.writeFileSync(path.join(root, "productos", `${product.slug}.html`), productPage(product));
}
console.log(`Generated joyeria.html, colecciones.html, bolsa.html and ${products.length} product pages`);
