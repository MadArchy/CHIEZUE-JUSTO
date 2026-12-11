export function buildInventory({ products = [], siteConfig } = {}) {
  const future = siteConfig?.indexingEnabled && siteConfig?.siteUrl ? "index, follow" : "noindex, nofollow";
  const pages = [
    page("index.html", "home", "A", true, {
      title: "CHIEZUE — Joyería de autor · Colección Amanecer",
      h1: "Amanecer",
    }),
    page("joyeria.html", "catalog", "A", true, {
      title: "Joyería Amanecer — 22 piezas | CHIEZUE",
      h1: "Joyería",
    }),
    page("colecciones.html", "collections", "A", true, {
      title: "Colecciones Amanecer — ocho familias | CHIEZUE",
      h1: "Colecciones",
    }),
    page("bolsa.html", "bag", "B", false, {
      title: "Bolsa de consulta — CHIEZUE",
      h1: "Tu selección",
      futureRobots: "noindex, nofollow",
    }),
    page("404.html", "error", "B", false, {
      title: "Página no encontrada — CHIEZUE",
      h1: "Esta página aún no existe",
      futureRobots: "noindex, nofollow",
    }),
  ];
  for (const product of products) {
    pages.push(page(`productos/${product.slug}.html`, "product", "A", true, {
      title: `${product.name} — Colección Amanecer | CHIEZUE`,
      h1: product.name,
      productId: product.id,
    }));
  }
  return pages.map((item) => ({
    ...item,
    currentRobots: "noindex, nofollow",
    futureRobots: item.futureRobots || future,
    canonicalStatus: siteConfig?.siteUrl ? "READY" : "PENDING_OFFICIAL_DOMAIN",
    publicationStatus: "prototype_not_publicable",
    assetStatus: "placeholder",
  }));

  function page(file, type, classLetter, includeInFutureSitemap, extra) {
    return {
      file,
      route: `/${file === "index.html" ? "" : file}`,
      type,
      class: classLetter,
      includeInFutureSitemap,
      futureIndexable: classLetter === "A",
      ...extra,
    };
  }
}
