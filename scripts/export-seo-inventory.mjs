import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { validateSiteConfig } from "../js/seo/config.js";
import { buildInventory } from "../js/seo/inventory.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const products = JSON.parse(fs.readFileSync(path.join(root, "data/products.json"), "utf8")).products;
const { config } = validateSiteConfig(JSON.parse(fs.readFileSync(path.join(root, "data/site-config.json"), "utf8")));
const inventory = buildInventory({ products, siteConfig: config });
const outDir = path.join(root, "evidence", "chz-06");
fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(path.join(outDir, "seo-inventory.json"), JSON.stringify({
  generatedAt: "local-only",
  indexingStatus: config.indexingStatus,
  canonicalStatus: config.canonicalStatus,
  sitemapStatus: config.sitemapStatus,
  pages: inventory,
}, null, 2));
console.log(`SEO inventory ${inventory.length} pages`);
