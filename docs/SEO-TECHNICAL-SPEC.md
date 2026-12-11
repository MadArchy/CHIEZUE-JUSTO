# Especificación SEO técnica — CHIEZUE

**Fase:** `CHZ-06`  
**INDEXING_STATUS:** `DISABLED`  
**CANONICAL_STATUS:** `PENDING_OFFICIAL_DOMAIN`  
**SITEMAP_STATUS:** `PENDING_OFFICIAL_DOMAIN`  
**Configuración:** `data/site-config.json`

No hay dominio oficial. `siteUrl` es `null`. No se usan `localhost` ni dominios inventados en metadatos productivos.

## Inventario

27 HTML: portada, joyería, colecciones, 22 fichas, bolsa, 404.  
Clase A (candidatas futuras): portada, catálogo, colecciones, 22 fichas.  
Clase B (nunca en sitemap): `bolsa.html`, `404.html`, `docs/`, `tests/`, `evidence/`, `referencias/`.

Las páginas editoriales `nuestro-oficio.html`, `la-marca.html` y `contacto.html` **no existen**; no se crearon para inflar URLs.

## Query params

`q`, `family`, `category`, `material`, `min`, `max`, `sort` solo refinan `joyeria.html`. No son páginas indexables. `resetAll()` las elimina y conserva parámetros ajenos.

## Canonical y sitemap

`js/seo/canonical.js` y `js/seo/sitemap.js` generan URLs HTTPS absolutas solo con `siteUrl` válido e `indexingEnabled: true`. Pruebas sintéticas usan `https://example.test` en memoria. `scripts/generate-sitemap.mjs` no escribe `sitemap.xml` en este prototipo.

## JSON-LD

No se emite en HTML mientras la indexación está deshabilitada. El grafo sintético incluye Organization, WebSite, BreadcrumbList y Product **sin** `Offer`, SKU, GTIN, reseñas ni disponibilidad.

## Open Graph

`og:title`, `og:description`, `og:type`, `og:locale`, `og:site_name`, `twitter:card=summary`. Sin `og:url` ni `og:image` (placeholders no son fotos sociales oficiales).

## robots.txt

Política de desarrollo: `Disallow: /`. No es control de acceso. Todas las páginas llevan `noindex, nofollow`.

## Hipótesis editorial (no es investigación de demanda)

Términos descriptivos respaldados por el catálogo: joyería de autor, colección Amanecer, anillos, aretes, dijes, brazaletes, argollas, amatista, topacio azul, plata ley 900 (solo en piezas documentadas). No hay volúmenes de búsqueda ni afirmaciones geográficas de fabricación.

## Contratos públicos

| Módulo | Función |
|---|---|
| `js/seo/config.js` | Validar `site-config` |
| `js/seo/canonical.js` | Canonical condicionado |
| `js/seo/sitemap.js` | XML condicionado |
| `js/seo/jsonld.js` | Grafo Schema.org |
| `js/seo/inventory.js` | Inventario de rutas |
| `js/seo/robots-policy.js` | Políticas por entorno |
| `js/seo/metadata.js` | Descripciones y OG |
