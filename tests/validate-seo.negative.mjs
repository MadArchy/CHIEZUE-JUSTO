import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { validateSiteConfig } from "../js/seo/config.js";
import { buildCanonical } from "../js/seo/canonical.js";
import { buildSitemapXml } from "../js/seo/sitemap.js";
import { buildInventory } from "../js/seo/inventory.js";
import { assertNoInventedCommerce } from "../js/seo/jsonld.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const products = JSON.parse(fs.readFileSync(path.join(root, "data/products.json"), "utf8")).products;
const siteRaw = JSON.parse(fs.readFileSync(path.join(root, "data/site-config.json"), "utf8"));
const { config } = validateSiteConfig(siteRaw);
const inventory = buildInventory({ products, siteConfig: config });

const cases = [];

function record(label, detected) {
  cases.push({ label, detected });
}

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "chiezue-seo-neg-"));
function runValidator(mutate) {
  const dir = fs.mkdtempSync(path.join(tmp, "case-"));
  for (const name of ["index.html", "404.html", "joyeria.html", "colecciones.html", "bolsa.html", "data", "js", "productos", "robots.txt"]) {
    const src = path.join(root, name);
    const dest = path.join(dir, name);
    if (fs.statSync(src).isDirectory()) copyDir(src, dest);
    else {
      fs.mkdirSync(path.dirname(dest), { recursive: true });
      fs.copyFileSync(src, dest);
    }
  }
  mutate(dir);
  const result = spawnSync(process.execPath, [path.join(root, "tests/validate-seo.mjs")], {
    cwd: dir,
    encoding: "utf8",
    env: { ...process.env, CHIEZUE_ROOT: dir, CHIEZUE_EVIDENCE_DIR: path.join(dir, "evidence-tmp") },
  });
  return { status: result.status, output: `${result.stdout}\n${result.stderr}` };
}

function copyDir(src, dest) {
  fs.mkdirSync(dest, { recursive: true });
  for (const child of fs.readdirSync(src, { withFileTypes: true })) {
    const from = path.join(src, child.name);
    const to = path.join(dest, child.name);
    if (child.isDirectory()) copyDir(from, to);
    else fs.copyFileSync(from, to);
  }
}

record("canonical inválido", !buildCanonical("ftp://example.test", "index.html"));
record("canonical localhost", buildCanonical("http://localhost:4173", "index.html") == null);
record("canonical 127.0.0.1", buildCanonical("https://127.0.0.1", "index.html") == null);
record("indexación sin dominio", validateSiteConfig({ ...siteRaw, indexingEnabled: true }).ok === false);

const dup = buildSitemapXml(
  validateSiteConfig({ ...siteRaw, siteUrl: "https://example.test", indexingEnabled: true }).config,
  [...inventory, { ...inventory[0], file: "index.html", futureIndexable: true, includeInFutureSitemap: true }],
);
record("url duplicada sitemap", dup.status === "FAIL" || dup.urls.filter((u) => u.endsWith("/")).length > 1);

const withBag = inventory.map((p) => (p.file === "bolsa.html" ? { ...p, includeInFutureSitemap: true, futureIndexable: true } : p));
const bagMap = buildSitemapXml(validateSiteConfig({ ...siteRaw, siteUrl: "https://example.test", indexingEnabled: true }).config, withBag);
record("bolsa en sitemap", !bagMap.urls.some((u) => u.includes("bolsa.html")));

const with404 = inventory.map((p) => (p.file === "404.html" ? { ...p, includeInFutureSitemap: true, futureIndexable: true } : p));
const map404 = buildSitemapXml(validateSiteConfig({ ...siteRaw, siteUrl: "https://example.test", indexingEnabled: true }).config, with404);
record("404 en sitemap", !map404.urls.some((u) => u.includes("404")));

record("json-ld offer inventada", assertNoInventedCommerce({ offers: { "@type": "Offer", price: "1" } }).includes("offers") || assertNoInventedCommerce({ Offer: true }).length > 0);

const missingTitle = runValidator((dir) => {
  const file = path.join(dir, "index.html");
  fs.writeFileSync(file, fs.readFileSync(file, "utf8").replace(/<title>[^<]+<\/title>/, "<title></title>"));
});
record("title faltante", missingTitle.status !== 0);

const dupTitle = runValidator((dir) => {
  const file = path.join(dir, "joyeria.html");
  fs.writeFileSync(file, fs.readFileSync(file, "utf8").replace(/<title>[^<]+<\/title>/, "<title>CHIEZUE — Joyería de autor · Colección Amanecer</title>"));
});
record("title duplicado", dupTitle.status !== 0);

const missingDesc = runValidator((dir) => {
  const file = path.join(dir, "404.html");
  fs.writeFileSync(file, fs.readFileSync(file, "utf8").replace(/<meta name="description"[^>]*>/, ""));
});
record("meta description faltante", missingDesc.status !== 0);

const h1bad = runValidator((dir) => {
  const file = path.join(dir, "joyeria.html");
  fs.writeFileSync(file, fs.readFileSync(file, "utf8").replace("<h1>Joyería</h1>", "<h1>Otro</h1>"));
});
record("h1 inconsistente", h1bad.status !== 0);

const indexingFile = runValidator((dir) => {
  const file = path.join(dir, "data/site-config.json");
  const json = JSON.parse(fs.readFileSync(file, "utf8"));
  json.indexingEnabled = true;
  fs.writeFileSync(file, JSON.stringify(json, null, 2));
});
record("activación prematura indexación", indexingFile.status !== 0);

const canonicalLive = runValidator((dir) => {
  const file = path.join(dir, "index.html");
  fs.writeFileSync(file, fs.readFileSync(file, "utf8").replace(
    '<meta name="robots" content="noindex, nofollow" />',
    '<link rel="canonical" href="https://example.test/" />\n    <meta name="robots" content="noindex, nofollow" />',
  ));
});
record("canonical inválido en html", canonicalLive.status !== 0);

const jsonLdMalformed = runValidator((dir) => {
  const file = path.join(dir, "index.html");
  fs.writeFileSync(file, fs.readFileSync(file, "utf8").replace(
    "</head>",
    '<script type="application/ld+json">{not-json</script></head>',
  ));
});
record("json-ld malformado", jsonLdMalformed.status !== 0);

const jsonLdOffer = runValidator((dir) => {
  const file = path.join(dir, "productos/anillo-flor-de-frailejon.html");
  fs.writeFileSync(file, fs.readFileSync(file, "utf8").replace(
    "</head>",
    '<script type="application/ld+json">{"@type":"Offer","price":"1"}</script></head>',
  ));
});
record("oferta no autorizada json-ld", jsonLdOffer.status !== 0);

const ogPlaceholder = runValidator((dir) => {
  const file = path.join(dir, "index.html");
  fs.writeFileSync(file, fs.readFileSync(file, "utf8").replace(
    "</head>",
    '<meta property="og:image" content="assets/images/productos/pieza.placeholder.svg" /></head>',
  ));
});
record("placeholder como imagen social", ogPlaceholder.status !== 0);

const robotsPermissive = runValidator((dir) => {
  fs.writeFileSync(path.join(dir, "robots.txt"), "User-agent: *\nAllow: /\n");
});
record("robots.txt permisivo en desarrollo", robotsPermissive.status !== 0);

const sitemapInconsistent = runValidator((dir) => {
  fs.writeFileSync(path.join(dir, "sitemap.xml"), '<?xml version="1.0"?><urlset><url><loc>https://example.test/bolsa.html</loc></url></urlset>');
});
record("sitemap inconsistente", sitemapInconsistent.status !== 0);

const brokenHref = runValidator((dir) => {
  const file = path.join(dir, "index.html");
  fs.writeFileSync(file, fs.readFileSync(file, "utf8").replace(
    "</body>",
    '<a href="pagina-inexistente-chz07.html">roto</a></body>',
  ));
});
record("enlaces inexistentes", brokenHref.status !== 0);

const executed = cases.filter((c) => c.detected).length;
const required = [
  "canonical inválido",
  "canonical localhost",
  "indexación sin dominio",
  "bolsa en sitemap",
  "404 en sitemap",
  "title faltante",
  "title duplicado",
  "meta description faltante",
  "h1 inconsistente",
  "activación prematura indexación",
  "json-ld malformado",
  "oferta no autorizada json-ld",
  "placeholder como imagen social",
  "robots.txt permisivo en desarrollo",
  "sitemap inconsistente",
  "enlaces inexistentes",
];
const missing = required.filter((label) => !cases.find((c) => c.label === label && c.detected));
const status = missing.length === 0 ? "PASS" : "FAIL";
const out = process.env.CHIEZUE_EVIDENCE_DIR
  ? path.resolve(process.env.CHIEZUE_EVIDENCE_DIR)
  : path.join(root, "evidence", "chz-07");
fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(path.join(out, "seo-negative-results.json"), JSON.stringify({ status, executed, cases, missing }, null, 2));
try { fs.rmSync(tmp, { recursive: true, force: true }); } catch { /* ignore */ }
if (status !== "PASS") {
  console.error("SEO_NEGATIVE FAIL", missing);
  process.exit(1);
}
console.log(`SEO_NEGATIVE PASS (${executed} detections)`);
