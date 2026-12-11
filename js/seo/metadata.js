export function productDescription(product, cop) {
  const bits = [`${product.name}, colección Amanecer de CHIEZUE.`];
  if (product.descriptionStatus === "documented_from_scene" && product.description) {
    bits.push(product.description);
  } else {
    bits.push("Descripción editorial pendiente de transcripción del catálogo PDF.");
  }
  if (product.materialsStatus === "documented_from_scene" && product.materials?.[0]) {
    bits.push(product.materials[0]);
  }
  bits.push(`Importe documental de lanzamiento ${cop.format(product.launchPrice)} COP. Vigencia no confirmada. Prototipo no publicable.`);
  return bits.join(" ");
}

export function socialTags({ title, description, type, locale, siteName, url, image }) {
  const lines = [
    `<meta property="og:title" content="${title}" />`,
    `<meta property="og:description" content="${description}" />`,
    `<meta property="og:type" content="${type}" />`,
    `<meta property="og:locale" content="${String(locale || "es-CO").replace("-", "_")}" />`,
    `<meta property="og:site_name" content="${siteName}" />`,
    `<meta name="twitter:card" content="summary" />`,
  ];
  if (url) lines.push(`<meta property="og:url" content="${url}" />`);
  if (image) {
    lines.push(`<meta property="og:image" content="${image}" />`);
    lines.push(`<meta name="twitter:image" content="${image}" />`);
  }
  return lines.join("\n    ");
}
