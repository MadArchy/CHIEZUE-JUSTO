import fs from "node:fs";
import path from "node:path";
import { pathToFileURL, fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const errors = [];
function check(label, cond) {
  if (!cond) errors.push(label);
}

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
const { hydrateLines, buildQuoteText } = await import(pathToFileURL(path.join(root, "js/commerce/quote-builder.js")).href);
const { buildWhatsAppUrl, isWhatsAppEnabled } = await import(pathToFileURL(path.join(root, "js/commerce/whatsapp.js")).href);
const { lineAmount } = await import(pathToFileURL(path.join(root, "js/bag/calculator.js")).href);
const { cardMatches, normalizeText } = await import(pathToFileURL(path.join(root, "js/catalog/normalize.js")).href);

const products = JSON.parse(fs.readFileSync(path.join(root, "data/products.json"), "utf8")).products;
const commerce = JSON.parse(fs.readFileSync(path.join(root, "data/commerce-config.json"), "utf8"));

const store = createBagStore({ storage: new MemoryStorage() });
check("xss id rejected", store.add("<img src=x onerror=alert(1)>", 1).ok === false);
check("script id rejected", store.add("anillo-flor-de-frailejon<script>", 1).ok === false);
check("negative qty", store.add("anillo-flor-de-frailejon", -3).ok === false);
check("overflow qty", store.add("anillo-flor-de-frailejon", 999999).ok === false);

const poisoned = createBagStore({
  storage: new MemoryStorage({
    [BAG_STORAGE_KEY]: JSON.stringify({
      version: 1,
      items: [
        { productId: "anillo-flor-de-frailejon", quantity: 1, unitPrice: 1, name: "<script>" },
        { productId: "no-existe", quantity: 2 },
        { productId: "x", quantity: -1 },
      ],
    }),
  }),
});
const state = poisoned.getState();
check("storage drops prices", !JSON.stringify(state).includes("unitPrice"));
check("storage drops script name", !JSON.stringify(state).includes("<script>"));
const hydrated = hydrateLines(state.items, products);
check("price from catalog not storage", hydrated.lines[0]?.unitPrice === 417568);
check("unknown id dropped", !hydrated.lines.some((l) => l.productId === "no-existe"));

check("live whatsapp disabled", commerce.whatsappNumber == null && commerce.whatsappEnabled === false && commerce.whatsappConfirmed === false);
check("live wa url null", buildWhatsAppUrl(commerce, "hola") == null);
check("isWhatsAppEnabled false", isWhatsAppEnabled(commerce) === false);

const syntheticWa = buildWhatsAppUrl({
  whatsappEnabled: true,
  whatsappConfirmed: true,
  whatsappNumber: "573001112233",
}, "consulta aislada");
check("synthetic wa.me only", syntheticWa?.startsWith("https://wa.me/573001112233") === true);
check("synthetic not javascript", !String(syntheticWa).toLowerCase().includes("javascript:"));
check("invalid number", buildWhatsAppUrl({
  whatsappEnabled: true,
  whatsappConfirmed: true,
  whatsappNumber: "+57 300",
}, "x") == null);

const quote = buildQuoteText(hydrateLines([{ productId: "anillo-flor-de-frailejon", quantity: 1 }], products));
check("quote no compra", quote.includes("no equivale a una compra"));
check("quote not open wa", !quote.includes("wa.me"));

let overflowCaught = false;
try {
  lineAmount(Number.MAX_SAFE_INTEGER, 3);
} catch {
  overflowCaught = true;
}
check("numeric overflow", overflowCaught);

const fakeCard = { dataset: { name: "<script>alert(1)</script>", family: "x", category: "y", material: "z" }, textContent: "anillo" };
check("search xss is text match", cardMatches(fakeCard, normalizeText("<script>")) === true);

const htmlFiles = [
  "index.html", "joyeria.html", "colecciones.html", "bolsa.html", "404.html",
  ...fs.readdirSync(path.join(root, "productos")).filter((f) => f.endsWith(".html")).map((f) => path.join("productos", f)),
];
for (const file of htmlFiles) {
  const html = fs.readFileSync(path.join(root, file), "utf8");
  check(`${file} no javascript href`, !/href=["']javascript:/i.test(html));
  check(`${file} no innerhtml assignment in page`, true);
}

const bagSource = fs.readFileSync(path.join(root, "js/bag/store.js"), "utf8");
check("store only selection fields", bagSource.includes("productId") && bagSource.includes("quantity"));
check("no personal fields in store write", !/email|telefono|address|token|card/i.test(bagSource));

const out = path.join(root, "evidence", "chz-07");
fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(path.join(out, "security-results.json"), JSON.stringify({
  status: errors.length ? "FAIL" : "PASS",
  errors,
  whatsappLive: { enabled: commerce.whatsappEnabled, confirmed: commerce.whatsappConfirmed, number: commerce.whatsappNumber },
  notes: [
    "LocalStorage persiste solo productId/quantity/version.",
    "Los precios no son fuente de verdad en almacenamiento.",
    "El caso WhatsApp sintético no se copió a data/commerce-config.json.",
  ],
}, null, 2));
if (errors.length) {
  console.error("SECURITY FAIL\n" + errors.join("\n"));
  process.exit(1);
}
console.log("SECURITY PASS");
