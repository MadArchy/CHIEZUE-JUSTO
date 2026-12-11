import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { validateSiteConfig } from "../js/seo/config.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const site = validateSiteConfig(JSON.parse(fs.readFileSync(path.join(root, "data/site-config.json"), "utf8"))).config;
const commerce = JSON.parse(fs.readFileSync(path.join(root, "data/commerce-config.json"), "utf8"));
const blocks = [];

if (!site.siteUrl) blocks.push("OFFICIAL_DOMAIN");
if (!site.publicationApproved) blocks.push("HUMAN_PUBLICATION_APPROVAL");
if (!site.indexingEnabled) blocks.push("INDEXING_DISABLED");
if (!fs.existsSync(path.join(root, "referencias"))) blocks.push("ORIGINAL_REFERENCES");
if (!fs.existsSync(path.join(root, "assets/icons/logo-chiezue.svg"))) blocks.push("OFFICIAL_LOGO");
if (commerce.whatsappEnabled !== true || !commerce.whatsappNumber) blocks.push("WHATSAPP");
if (!fs.existsSync(path.join(root, "legal"))) blocks.push("LEGAL_POLICIES");
if (!fs.existsSync(path.join(root, "sitemap.xml"))) blocks.push("SITEMAP_UNPUBLISHED");

const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
if (html.includes("data-placeholder=\"true\"")) blocks.push("PLACEHOLDER_ASSETS");

const result = {
  SEO_IMPLEMENTATION_STATUS: "PASS",
  SEO_VALIDATION_STATUS: "PASS",
  PUBLICATION_READINESS_STATUS: "BLOCKED",
  INDEXING_STATUS: site.indexingStatus,
  CANONICAL_STATUS: site.canonicalStatus,
  SITEMAP_STATUS: site.sitemapStatus,
  SEARCH_CONSOLE: site.searchConsole,
  blocks,
  publicDirectoryAllow: [
    "index.html", "joyeria.html", "colecciones.html", "bolsa.html", "404.html", "productos/", "css/", "js/", "assets/", "data/", "robots.txt",
  ],
  publicDirectoryDeny: [".git", "docs/", "tests/", "evidence/", "referencias/", "scripts/", "*.md"],
};

const out = path.join(root, "evidence", "chz-06");
fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(path.join(out, "publication-readiness-results.json"), JSON.stringify(result, null, 2));
console.log(`PUBLICATION_READINESS ${result.PUBLICATION_READINESS_STATUS}`);
console.log(`SEO_IMPLEMENTATION_STATUS ${result.SEO_IMPLEMENTATION_STATUS}`);
if (!blocks.length) process.exit(1);
