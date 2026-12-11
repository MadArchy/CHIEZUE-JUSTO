import { formatCop, lineAmount, subtotal } from "../bag/calculator.js";

export function hydrateLines(items, products) {
  const warnings = [];
  const lines = [];
  for (const item of items) {
    const product = products.find((entry) => entry.id === item.productId);
    if (item.variantId != null && item.variantId !== "") {
      warnings.push("Variante desconocida excluida de la cotización.");
      continue;
    }
    if (item.size != null && item.size !== "") {
      warnings.push("Talla no confirmada excluida de la cotización.");
      continue;
    }
    if (!product) {
      warnings.push("Una pieza de la selección ya no figura en el catálogo vigente.");
      continue;
    }
    if (product.currency !== "COP") {
      warnings.push(`Moneda no compatible: ${product.id}`);
      continue;
    }
    lines.push({
      productId: product.id,
      name: product.name,
      slug: product.slug,
      quantity: item.quantity,
      unitPrice: product.launchPrice,
      regularPrice: product.regularPrice,
      currency: product.currency,
      image: product.images?.[0] || null,
      availability: product.availability,
      size: item.size,
    });
  }
  return { lines, warnings, subtotal: subtotal(lines.map((line) => ({ unitPrice: line.unitPrice, quantity: line.quantity }))) };
}

export function buildQuoteText(hydrated) {
  if (!hydrated.lines.length) return "";
  const rows = hydrated.lines.map((line, index) => {
    const amount = lineAmount(line.unitPrice, line.quantity);
    return `${index + 1}. ${line.name}
   Cantidad: ${line.quantity}
   Talla: por confirmar
   Importe documental: ${formatCop(amount)} COP`;
  });
  return `Hola, CHIEZUE.

Me gustaría solicitar una cotización de las siguientes piezas de la colección Amanecer:

${rows.join("\n\n")}

Subtotal documental estimado: ${formatCop(hydrated.subtotal)} COP.

Por favor, confirmar precios vigentes, tallas, disponibilidad y condiciones de entrega.

Esta solicitud no equivale a una compra ni garantiza stock.`;
}
