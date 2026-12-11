import { normalizeSiteUrl } from "./config.js";

const FILTER_PARAMS = new Set(["q", "family", "category", "material", "min", "max", "sort"]);

export function pagePath(file) {
  if (file === "index.html" || file === "/" || file === "") return "/";
  return `/${String(file).replace(/^\//, "")}`;
}

export function stripFilterParams(searchParams) {
  const next = new URLSearchParams(searchParams);
  FILTER_PARAMS.forEach((key) => next.delete(key));
  return next;
}

export function buildCanonical(siteUrl, file, search = "") {
  const origin = normalizeSiteUrl(siteUrl);
  if (!origin) return null;
  const url = new URL(pagePath(file), `${origin}/`);
  const params = stripFilterParams(new URLSearchParams(search.startsWith("?") ? search.slice(1) : search));
  const kept = params.toString();
  url.search = kept;
  return url.toString();
}

export function canonicalStatus(siteUrl) {
  return normalizeSiteUrl(siteUrl) ? "READY" : "PENDING_OFFICIAL_DOMAIN";
}
