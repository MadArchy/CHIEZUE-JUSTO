import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const errors = [];

class MemoryStorage {
  constructor(initial = {}) {
    this.map = new Map(Object.entries(initial));
  }
  getItem(key) {
    return this.map.has(key) ? this.map.get(key) : null;
  }
  setItem(key, value) {
    this.map.set(key, String(value));
  }
  removeItem(key) {
    this.map.delete(key);
  }
}

const { createBagStore, BAG_STORAGE_KEY } = await import(pathToFileURL(path.join(root, "js/bag/store.js")).href);
const { lineAmount, subtotal, MAX_LINE_QUANTITY } = await import(pathToFileURL(path.join(root, "js/bag/calculator.js")).href);
const { hydrateLines, buildQuoteText } = await import(pathToFileURL(path.join(root, "js/commerce/quote-builder.js")).href);
const { buildWhatsAppUrl, isWhatsAppEnabled, validateWhatsAppNumber } = await import(pathToFileURL(path.join(root, "js/commerce/whatsapp.js")).href);

const products = JSON.parse(fs.readFileSync(path.join(root, "data/products.json"), "utf8")).products;
const config = JSON.parse(fs.readFileSync(path.join(root, "data/commerce-config.json"), "utf8"));

function check(label, cond) {
  if (!cond) errors.push(label);
}

const empty = createBagStore({ storage: new MemoryStorage() });
check("empty", empty.count() === 0 && empty.getState().items.length === 0);

empty.add("anillo-flor-de-frailejon", 1);
check("add", empty.count() === 1);
empty.add("anillo-flor-de-frailejon", 1);
check("repeat increments", empty.getState().items[0].quantity === 2);
empty.add("anillo-luna-llena", 1);
check("several", empty.count() === 3);
empty.setQuantity("anillo-luna-llena", 3);
check("increment set", empty.getState().items.find((i) => i.productId === "anillo-luna-llena").quantity === 3);
empty.setQuantity("anillo-luna-llena", 1);
check("decrement set", empty.getState().items.find((i) => i.productId === "anillo-luna-llena").quantity === 1);
empty.remove("anillo-luna-llena");
check("remove", empty.count() === 2);
const calc = hydrateLines(empty.getState().items, products);
check("calc 2x frailejon", calc.subtotal === 417568 * 2);
empty.clear();
check("clear", empty.count() === 0);

const persist = new MemoryStorage();
const a = createBagStore({ storage: persist });
a.add("dije-sol-de-sabana", 1);
const b = createBagStore({ storage: persist });
check("persist", b.count() === 1 && b.getState().items[0].productId === "dije-sol-de-sabana");

const corrupt = createBagStore({ storage: new MemoryStorage({ [BAG_STORAGE_KEY]: "{not-json" }) });
check("corrupt", corrupt.count() === 0);

check("neg qty", empty.add("anillo-flor-de-frailejon", -1).ok === false);
check("excess qty", empty.add("anillo-flor-de-frailejon", MAX_LINE_QUANTITY + 1).ok === false);
empty.add("no-existe", 1);
const missing = hydrateLines(empty.getState().items, products);
check("missing product", missing.lines.length === 0 && missing.warnings.length > 0);

const tampered = hydrateLines([{ productId: "anillo-flor-de-frailejon", quantity: 1 }], products);
check("price from catalog", tampered.lines[0].unitPrice === 417568);

check("lineAmount", lineAmount(417568, 2) === 835136);
check("subtotal", subtotal([{ unitPrice: 100, quantity: 2 }, { unitPrice: 50, quantity: 1 }]) === 250);

const quote = buildQuoteText(hydrateLines([{ productId: "anillo-flor-de-frailejon", quantity: 1 }], products));
check("quote name", quote.includes("Anillo flor de frailejón"));
check("quote not order", quote.includes("no equivale a una compra"));
check("quote regular labeled", quote.includes("Importe regular documental") && quote.includes("no es oferta vigente"));
check("regular subtotal", hydrateLines([{ productId: "anillo-flor-de-frailejon", quantity: 1 }], products).regularSubtotal === 469177);

check("wa disabled", isWhatsAppEnabled(config) === false);
check("wa url null", buildWhatsAppUrl(config, quote) === null);
check("wa invalid", validateWhatsAppNumber("12 34") === false);
check("wa digits", validateWhatsAppNumber("573001112233") === true);
const synthetic = buildWhatsAppUrl({ whatsappEnabled: true, whatsappConfirmed: true, whatsappNumber: "573001112233" }, "hola <script>");
check("wa encoded", synthetic.includes("text=hola%20%3Cscript%3E"));
check("empty quote wa", buildWhatsAppUrl({ whatsappEnabled: true, whatsappConfirmed: true, whatsappNumber: "573001112233" }, "") === null);
check("blank quote wa", buildWhatsAppUrl({ whatsappEnabled: true, whatsappConfirmed: true, whatsappNumber: "573001112233" }, "   ") === null);

const htmlInject = createBagStore({ storage: new MemoryStorage({
  [BAG_STORAGE_KEY]: JSON.stringify({ version: 1, items: [{ productId: "<img src=x onerror=alert(1)>", quantity: 1 }] }),
}) });
const injected = hydrateLines(htmlInject.getState().items, products);
check("html id rejected as product", injected.lines.length === 0);
check("html storage rejected", htmlInject.count() === 0);
check("html add rejected", empty.add("<img src=x onerror=alert(1)>", 1).ok === false);

const pricedStorage = new MemoryStorage({
  [BAG_STORAGE_KEY]: JSON.stringify({
    version: 1,
    items: [{ productId: "anillo-flor-de-frailejon", quantity: 1, unitPrice: 1, launchPrice: 1 }],
  }),
});
const priced = createBagStore({ storage: pricedStorage });
const hydratedPriced = hydrateLines(priced.getState().items, products);
check("stored price ignored", hydratedPriced.lines[0].unitPrice === 417568);

const foreign = hydrateLines([{ productId: "anillo-flor-de-frailejon", quantity: 1 }], [{ ...products[0], id: "anillo-flor-de-frailejon", currency: "USD", launchPrice: 417568 }]);
check("currency skip", foreign.lines.length === 0 && foreign.warnings.length > 0);

const unknownVariant = hydrateLines([{ productId: "anillo-flor-de-frailejon", quantity: 1, variantId: "gold" }], products);
check("unknown variant", unknownVariant.lines.length === 0);

const unknownSize = hydrateLines([{ productId: "anillo-flor-de-frailejon", quantity: 1, size: "7" }], products);
check("unknown size", unknownSize.lines.length === 0);

const failedCatalog = hydrateLines([{ productId: "anillo-flor-de-frailejon", quantity: 1 }], []);
check("catalog load fail", failedCatalog.lines.length === 0 && buildQuoteText(failedCatalog) === "");

class ThrowingStorage {
  getItem() { throw new Error("blocked"); }
  setItem() { throw new Error("blocked"); }
  removeItem() { throw new Error("blocked"); }
}
const memoryBag = createBagStore({ storage: new ThrowingStorage() });
check("storage throw empty", memoryBag.count() === 0);
memoryBag.add("anillo-flor-de-frailejon", 1);
check("storage throw memory add", memoryBag.count() === 1);

check("zero qty remove", (() => {
  const s = createBagStore({ storage: new MemoryStorage() });
  s.add("anillo-luna-llena", 1);
  s.setQuantity("anillo-luna-llena", 0);
  return s.count() === 0;
})());

check("decimal qty", empty.add("anillo-flor-de-frailejon", 1.5).ok === false);
check("nan qty", empty.add("anillo-flor-de-frailejon", Number.NaN).ok === false);
check("inf qty", empty.add("anillo-flor-de-frailejon", Number.POSITIVE_INFINITY).ok === false);

const unconfirmedWa = buildWhatsAppUrl({
  whatsappEnabled: true,
  whatsappConfirmed: false,
  whatsappNumber: "573001112233",
}, quote);
check("unconfirmed wa blocked", unconfirmedWa === null);

const evidenceDir = path.join(root, "evidence", "chz-05");
fs.mkdirSync(evidenceDir, { recursive: true });
const results = { status: errors.length ? "FAIL" : "PASS", errors, maxLineQuantity: MAX_LINE_QUANTITY, storageKey: BAG_STORAGE_KEY };
fs.writeFileSync(path.join(evidenceDir, "bag-validation-results.json"), JSON.stringify(results, null, 2));
fs.writeFileSync(path.join(evidenceDir, "negative-tests-results.json"), JSON.stringify({
  status: errors.length ? "FAIL" : "PASS",
  cases: [
    "corrupt JSON",
    "negative quantity",
    "excess quantity",
    "missing product",
    "manipulated stored price",
    "incompatible currency",
    "unknown variant",
    "unknown size",
    "HTML injection id",
    "WhatsApp disabled",
    "WhatsApp invalid number",
    "empty quote WhatsApp",
    "catalog empty",
    "storage throw",
    "decimal/NaN/Infinity quantity",
  ],
  errors,
}, null, 2));

if (errors.length) {
  console.error("BAG_VALIDATION FAIL\n" + errors.join("\n"));
  process.exit(1);
}
console.log("BAG_VALIDATION PASS");
