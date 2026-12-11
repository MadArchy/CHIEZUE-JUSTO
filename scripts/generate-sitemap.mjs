import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { validateSiteConfig } from "../js/seo/config.js";
import { buildInventory } from "../js/seo/inventory.js";
import { buildSitemapXml } from "../js/seo/sitemap.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const products = JSON.parse(fs.readFileSync(path.join(root, "data/products.json"), "utf8")).products;
const siteRaw = JSON.parse(fs.readFileSync(path.join(root, "data/site-config.json"), "utf8"));
const { config } = validateSiteConfig(siteRaw);
const inventory = buildInventory({ products, siteConfig: config });
const result = buildSitemapXml(config, inventory);

if (result.status !== "READY") {
  console.log(`SITEMAP_STATUS: ${result.status}`);
  if (result.error) console.error(result.error);
  process.exit(0);
}

const out = path.join(root, "sitemap.xml");
fs.writeFileSync(out, result.xml);
console.log(`Wrote sitemap.xml with ${result.urls.length} URLs`);
