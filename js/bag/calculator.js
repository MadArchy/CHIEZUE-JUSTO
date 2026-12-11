export const MAX_LINE_QUANTITY = 20;

export function assertSafeInteger(value, label = "value") {
  if (!Number.isInteger(value) || value < 0 || value > Number.MAX_SAFE_INTEGER) {
    throw new Error(`${label} is not a safe integer`);
  }
  return value;
}

export function lineAmount(unitPrice, quantity) {
  const unit = assertSafeInteger(unitPrice, "unitPrice");
  const qty = assertSafeInteger(quantity, "quantity");
  if (qty === 0) return 0;
  if (unit > 0 && qty > Number.MAX_SAFE_INTEGER / unit) {
    throw new Error("line amount exceeds safe integer range");
  }
  return unit * qty;
}

export function subtotal(lines) {
  return lines.reduce((sum, line) => {
    const amount = lineAmount(line.unitPrice, line.quantity);
    if (sum > Number.MAX_SAFE_INTEGER - amount) {
      throw new Error("subtotal exceeds safe integer range");
    }
    return sum + amount;
  }, 0);
}

export function formatCop(value) {
  return new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    maximumFractionDigits: 0,
  }).format(value);
}
