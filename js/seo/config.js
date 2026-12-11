const HOST_OK = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/i;

export function normalizeSiteUrl(value) {
  if (value == null || value === "") return null;
  if (typeof value !== "string") return null;
  let parsed;
  try {
    parsed = new URL(value);
  } catch {
    return null;
  }
  if (parsed.protocol !== "https:") return null;
  const host = parsed.hostname.toLowerCase();
  if (host === "localhost" || host === "127.0.0.1" || host === "[::1]") return null;
  if (!HOST_OK.test(host)) return null;
  parsed.hash = "";
  parsed.search = "";
  parsed.pathname = parsed.pathname.replace(/\/+$/, "") || "";
  return parsed.origin + parsed.pathname;
}

export function validateSiteConfig(raw = {}) {
  const errors = [];
  const siteUrl = normalizeSiteUrl(raw.siteUrl);
  if (raw.siteUrl != null && raw.siteUrl !== "" && !siteUrl) {
    errors.push("siteUrl inválido");
  }
  const indexingEnabled = raw.indexingEnabled === true;
  const publicationApproved = raw.publicationApproved === true;
  if (indexingEnabled && !siteUrl) errors.push("indexingEnabled requiere siteUrl HTTPS oficial");
  if (publicationApproved && !siteUrl) errors.push("publicationApproved requiere dominio oficial");
  if (Array.isArray(raw.socialProfiles) === false && raw.socialProfiles != null) {
    errors.push("socialProfiles debe ser un arreglo");
  }
  return {
    ok: errors.length === 0,
    errors,
    config: {
      siteName: raw.siteName || "CHIEZUE",
      locale: raw.locale || "es-CO",
      language: raw.language || "es",
      currency: raw.currency || "COP",
      siteUrl,
      environment: raw.environment || "development",
      indexingEnabled,
      publicationApproved,
      canonicalStatus: siteUrl ? "READY" : "PENDING_OFFICIAL_DOMAIN",
      sitemapStatus: siteUrl && indexingEnabled ? "READY" : "PENDING_OFFICIAL_DOMAIN",
      indexingStatus: indexingEnabled ? "ENABLED" : "DISABLED",
      logoUrl: raw.logoUrl || null,
      defaultSocialImage: raw.defaultSocialImage || null,
      socialProfiles: Array.isArray(raw.socialProfiles) ? raw.socialProfiles : [],
      searchConsole: raw.searchConsole || "NOT_CONFIGURED",
    },
  };
}

export function canEmitAbsoluteUrls(config) {
  return Boolean(config?.siteUrl && config.indexingEnabled);
}

export function canEmitOfficialImage(config) {
  return Boolean(config?.defaultSocialImage && !String(config.defaultSocialImage).includes("placeholder"));
}
