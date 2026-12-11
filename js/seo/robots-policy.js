export function buildRobotsTxt({ environment = "development", siteUrl = null, indexingEnabled = false } = {}) {
  if (environment === "production" && indexingEnabled && siteUrl) {
    return `# CHIEZUE — production (solo con AUTHORIZE_CHZ_PRODUCTION_DEPLOY)
User-agent: *
Allow: /
Disallow: /bolsa.html
Disallow: /docs/
Disallow: /tests/
Disallow: /evidence/
Disallow: /referencias/
Disallow: /.git/
Sitemap: ${siteUrl.replace(/\/$/, "")}/sitemap.xml
`;
  }
  if (environment === "private-preview") {
    return `# CHIEZUE — validación privada
# robots.txt no es control de acceso. Exigir autenticación en el alojamiento.
User-agent: *
Disallow: /
`;
  }
  return `# CHIEZUE — development / NO_PUBLICABLE
# robots.txt no impide que un buscador ignore Disallow.
# Todas las páginas HTML llevan noindex, nofollow.
User-agent: *
Disallow: /
`;
}
