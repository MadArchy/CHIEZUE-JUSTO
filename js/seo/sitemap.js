import { buildCanonical } from "./canonical.js";
import { canEmitAbsoluteUrls } from "./config.js";

export const SITEMAP_EXCLUSIONS = new Set(["bolsa.html", "404.html"]);

export function sitemapCandidates(inventory) {
  return inventory.filter((page) => page.futureIndexable && page.includeInFutureSitemap && !SITEMAP_EXCLUSIONS.has(page.file));
}

export function buildSitemapXml(config, inventory) {
  if (!canEmitAbsoluteUrls(config)) {
    return { status: "PENDING_OFFICIAL_DOMAIN", xml: null, urls: [] };
  }
  const urls = [];
  const seen = new Set();
  for (const page of sitemapCandidates(inventory)) {
    const loc = buildCanonical(config.siteUrl, page.file);
    if (!loc) continue;
    if (seen.has(loc)) return { status: "FAIL", error: "duplicate loc", xml: null, urls };
    seen.add(loc);
    urls.push(loc);
  }
  const body = urls
    .map((loc) => `  <url>\n    <loc>${escapeXml(loc)}</loc>\n  </url>`)
    .join("\n");
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`;
  return { status: "READY", xml, urls };
}

function escapeXml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}
