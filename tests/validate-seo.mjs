import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { validateSiteConfig } from "../js/seo/config.js";
import { buildInventory } from "../js/seo/inventory.js";
import { buildCanonical } from "../js/seo/canonical.js";
import { buildSitemapXml } from "../js/seo/sitemap.js";
import { buildGraph, assertNoInventedCommerce } from "../js/seo/jsonld.js";
import { buildRobotsTxt } from "../js/seo/robots-policy.js";

const root = process.env.CHIEZUE_ROOT
  ? path.resolve(process.env.CHIEZUE_ROOT)
  : path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const errors = [];
const evidenceDir = process.env.CHIEZUE_EVIDENCE_DIR
  ? path.resolve(process.env.CHIEZUE_EVIDENCE_DIR)
  : path.join(root, "evidence", "chz-06");
fs.mkdirSync(evidenceDir, { recursive: true });

function check(label, cond) {
  if (!cond) errors.push(label);
}

const products = JSON.parse(fs.readFileSync(path.join(root, "data/products.json"), "utf8")).products;
const siteRaw = JSON.parse(fs.readFileSync(path.join(root, "data/site-config.json"), "utf8"));
const { ok, errors: configErrors, config } = validateSiteConfig(siteRaw);
check("site-config ok", ok && configErrors.length === 0);
check("siteUrl null", config.siteUrl == null);
check("indexing disabled", config.indexingEnabled === false);
check("no localhost config", !JSON.stringify(siteRaw).includes("localhost"));

const inventory = buildInventory({ products, siteConfig: config });
check("inventory 27", inventory.length === 27);
check("22 products", inventory.filter((p) => p.type === "product").length === 22);
check("bag excluded sitemap", inventory.find((p) => p.file === "bolsa.html").includeInFutureSitemap === false);
check("404 excluded sitemap", inventory.find((p) => p.file === "404.html").includeInFutureSitemap === false);

const htmlFiles = inventory.map((p) => p.file);
const titles = [];
for (const file of htmlFiles) {
  const html = fs.readFileSync(path.join(root, file), "utf8");
  const title = html.match(/<title>([^<]+)<\/title>/)?.[1];
  const desc = html.match(/name="description"\s+content="([^"]+)"/) || html.match(/name="description"\s*\n\s*content="([^"]+)"/);
  const h1 = html.match(/<h1[^>]*>([^<]+)<\/h1>/)?.[1];
  const robots = html.includes('name="robots"') && html.includes("noindex");
  const lang = html.includes('lang="es-CO"');
  const canonical = html.includes('rel="canonical"');
  const og = html.includes("og:title") && html.includes("og:site_name");
  const ogImage = /property="og:image"/.test(html);
  const jsonLd = html.includes("application/ld+json");
  const localhost = /localhost|127\.0\.0\.1/.test(html);
  check(`${file} title`, Boolean(title));
  check(`${file} description`, Boolean(desc || html.includes('name="description"')));
  check(`${file} h1`, Boolean(h1));
  check(`${file} robots noindex`, robots);
  check(`${file} lang`, lang);
  check(`${file} no canonical`, !canonical);
  check(`${file} og`, og);
  check(`${file} no og:image`, !ogImage);
  check(`${file} no placeholder og:image`, !/og:image"[^>]*placeholder/i.test(html));
  check(`${file} no json-ld live`, !jsonLd);
  check(`${file} no localhost`, !localhost);
  for (const match of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    try {
      JSON.parse(match[1]);
    } catch {
      check(`${file} json-ld malformado`, false);
    }
    check(`${file} json-ld no Offer`, !/"Offer"/i.test(match[1]));
  }
  const hrefs = [...html.matchAll(/href="([^"#?]+)"/g)].map((m) => m[1]);
  for (const href of hrefs) {
    if (href.startsWith("http") || href.startsWith("mailto:") || href.startsWith("#")) continue;
    if (!href.endsWith(".html")) continue;
    const escaped = href.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const pending = new RegExp(`href="${escaped}"[^>]*(aria-disabled="true"|data-pending-page=)`);
    if (pending.test(html)) continue;
    const target = path.normalize(path.join(root, path.dirname(file), href));
    if (!fs.existsSync(target)) check(`${file} broken ${href}`, false);
  }
  titles.push(title);
  const expected = inventory.find((p) => p.file === file);
  if (expected?.h1) check(`${file} h1 match`, h1 === expected.h1);
}

check("unique titles", new Set(titles).size === titles.length);

const bag = fs.readFileSync(path.join(root, "bolsa.html"), "utf8");
check("bag crumbs", bag.includes("Migas de pan"));
const product = fs.readFileSync(path.join(root, "productos/anillo-flor-de-frailejon.html"), "utf8");
check("product crumbs", product.includes("Inicio") && product.includes("Joyería") && product.includes('aria-current="page"'));
check("no Offer in product html", !/Offer|InStock|AggregateRating/.test(product));

const robotsTxt = fs.readFileSync(path.join(root, "robots.txt"), "utf8");
check("robots disallow all", /Disallow:\s*\//.test(robotsTxt));
check("robots not production allow", !/Allow:\s*\//.test(robotsTxt.split("Disallow")[0]));
check("robots not permissive dev", config.environment !== "development" || !/Allow:\s*\//.test(robotsTxt));

check("no sitemap.xml published", !fs.existsSync(path.join(root, "sitemap.xml")));
const sitemapLive = buildSitemapXml(config, inventory);
check("sitemap pending", sitemapLive.status === "PENDING_OFFICIAL_DOMAIN");

const synthetic = validateSiteConfig({
  ...siteRaw,
  siteUrl: "https://example.test",
  indexingEnabled: true,
}).config;
const synCanonical = buildCanonical(synthetic.siteUrl, "productos/anillo-flor-de-frailejon.html");
check("synthetic canonical https", synCanonical === "https://example.test/productos/anillo-flor-de-frailejon.html");
check("localhost canonical blocked", buildCanonical("http://localhost:4173", "index.html") == null);
const synMap = buildSitemapXml(synthetic, inventory);
check("synthetic sitemap urls", synMap.urls.length === 25);
check("synthetic sitemap excludes bag", !synMap.urls.some((u) => u.includes("bolsa")));
check("synthetic sitemap excludes 404", !synMap.urls.some((u) => u.includes("404")));

const graph = buildGraph(synthetic, {
  page: "product",
  product: products[0],
  crumbs: [
    { name: "Inicio", file: "index.html" },
    { name: products[0].name, file: `productos/${products[0].slug}.html` },
  ],
});
check("jsonld no invented", assertNoInventedCommerce(graph).length === 0);
check("jsonld has Product", JSON.stringify(graph).includes('"Product"'));

const prodRobots = buildRobotsTxt({ environment: "production", siteUrl: synthetic.siteUrl, indexingEnabled: true });
check("prod robots sitemap line", prodRobots.includes("Sitemap: https://example.test/sitemap.xml"));

fs.writeFileSync(path.join(evidenceDir, "seo-inventory.json"), JSON.stringify({ pages: inventory, config }, null, 2));
fs.writeFileSync(path.join(evidenceDir, "seo-validation-results.json"), JSON.stringify({ status: errors.length ? "FAIL" : "PASS", errors }, null, 2));
fs.writeFileSync(path.join(evidenceDir, "canonical-test-results.json"), JSON.stringify({
  live: buildCanonical(config.siteUrl, "index.html"),
  synthetic: synCanonical,
  localhostBlocked: true,
}, null, 2));
fs.writeFileSync(path.join(evidenceDir, "sitemap-test-results.json"), JSON.stringify({ live: sitemapLive.status, synthetic: synMap.status, count: synMap.urls.length }, null, 2));
fs.writeFileSync(path.join(evidenceDir, "structured-data-results.json"), JSON.stringify({ liveJsonLd: false, syntheticGraphTypes: graph["@graph"].map((n) => n["@type"]), invented: assertNoInventedCommerce(graph) }, null, 2));
fs.writeFileSync(path.join(evidenceDir, "metadata-results.json"), JSON.stringify({ titles, unique: new Set(titles).size }, null, 2));

if (errors.length) {
  console.error("SEO_VALIDATION FAIL\n" + errors.join("\n"));
  process.exit(1);
}
console.log("SEO_VALIDATION PASS");
