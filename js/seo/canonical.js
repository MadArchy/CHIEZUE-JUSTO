import { normalizeSiteUrl } from "./config.js";

const FILTER_PARAMS = new Set(["q", "family", "category", "material", "min", "max", "sort"]);
const TRACKING_PARAMS = /^(utm_|fbclid$|gclid$|msclkid$)/i;

export function pagePath(file) {
  if (file === "index.html" || file === "/" || file === "") return "/";
  return `/${String(file).replace(/^\//, "")}`;
}

export function stripFilterParams(searchParams) {
  const next = new URLSearchParams();
  for (const [key, value] of new URLSearchParams(searchParams)) {
    if (FILTER_PARAMS.has(key) || TRACKING_PARAMS.test(key)) continue;
    next.append(key, value);
  }
  return next;
}

export function buildCanonical(siteUrl, file, search = "") {
  const origin = normalizeSiteUrl(siteUrl);
  if (!origin) return null;
  const url = new URL(pagePath(file), `${origin}/`);
  url.search = "";
  return url.toString();
}

export function canonicalStatus(siteUrl) {
  return normalizeSiteUrl(siteUrl) ? "READY" : "PENDING_OFFICIAL_DOMAIN";
}
