import { buildCanonical } from "./canonical.js";
import { canEmitAbsoluteUrls } from "./config.js";

export function buildOrganization(config) {
  const node = {
    "@type": "Organization",
    name: config.siteName || "CHIEZUE",
  };
  if (canEmitAbsoluteUrls(config)) node.url = config.siteUrl;
  if (config.logoUrl && !String(config.logoUrl).includes("placeholder")) node.logo = config.logoUrl;
  if (Array.isArray(config.socialProfiles) && config.socialProfiles.length) {
    node.sameAs = config.socialProfiles;
  }
  return node;
}

export function buildWebSite(config) {
  const node = {
    "@type": "WebSite",
    name: config.siteName || "CHIEZUE",
    inLanguage: config.locale || "es-CO",
  };
  if (canEmitAbsoluteUrls(config)) node.url = config.siteUrl;
  return node;
}

export function buildBreadcrumbList(config, crumbs) {
  if (!canEmitAbsoluteUrls(config)) return null;
  return {
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((crumb, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: crumb.name,
      item: buildCanonical(config.siteUrl, crumb.file),
    })),
  };
}

export function buildProductNode(config, product) {
  const node = {
    "@type": "Product",
    name: product.name,
    brand: { "@type": "Brand", name: "CHIEZUE" },
  };
  if (product.descriptionStatus === "documented_from_scene" && product.description) {
    node.description = product.description;
  }
  if (product.categoryStatus === "confirmed" && product.categoryId) {
    node.category = product.categoryId;
  }
  if (product.materialsStatus === "documented_from_scene" && product.materials?.[0]) {
    node.material = product.materials[0];
  }
  if (canEmitAbsoluteUrls(config)) {
    node.url = buildCanonical(config.siteUrl, `productos/${product.slug}.html`);
  }
  return node;
}

export function buildGraph(config, { page, product, crumbs } = {}) {
  if (!config) return null;
  const graph = [buildOrganization(config), buildWebSite(config)];
  const breadcrumb = crumbs ? buildBreadcrumbList(config, crumbs) : null;
  if (breadcrumb) graph.push(breadcrumb);
  if (page === "product" && product) graph.push(buildProductNode(config, product));
  if (page === "catalog" || page === "collections") {
    graph.push({
      "@type": "CollectionPage",
      name: page === "catalog" ? "Joyería Amanecer" : "Colecciones Amanecer",
    });
  }
  return {
    "@context": "https://schema.org",
    "@graph": graph,
  };
}

export function assertNoInventedCommerce(node) {
  const text = JSON.stringify(node);
  const forbidden = ["AggregateRating", "Review", "gtin", "sku", "InStock", "offers", "Offer"];
  return forbidden.filter((key) => new RegExp(`"${key}"`, "i").test(text));
}
