# CHZ-06 — Matriz de aceptación

**SHA base ratificado:** `1d371f9af6db3c56c7d8ac2037f5860906d822cb`  
**Rama:** `feat/chz-06-seo-search-readiness`

| ID | Criterio | Estado | Evidencia |
|---|---|---|---|
| S01 | Arquitectura nativa | PASS | `check-stack.mjs` |
| S02 | Inventario de rutas | PASS | 27 páginas en `seo-inventory.json` |
| S03 | Títulos únicos | PASS | `validate-seo.mjs` |
| S04 | Metadescripciones | PASS | validador |
| S05 | Encabezados | PASS | un h1 por página |
| S06 | 22 fichas | PASS | titles/descriptions/crumbs |
| S07 | Configuración central | PASS | `data/site-config.json` |
| S08 | noindex coherente | PASS | 27 HTML + index/404 |
| S09 | Bolsa excluida | PASS | inventario + sitemap |
| S10 | Canonical sin dominio ficticio | PASS | ausente en HTML; sintético `example.test` |
| S11 | robots.txt por entorno | PASS | desarrollo Disallow; plantilla producción en módulo |
| S12 | Sitemap generable | PASS | PENDING en vivo; READY sintético 25 URLs |
| S13 | Exclusiones sitemap | PASS | bolsa y 404 |
| S14 | JSON-LD cuando corresponda | PASS | omitido en prototipo; sintético válido |
| S15 | Sin datos inventados | PASS | sin Offer/SKU/reseñas |
| S16 | Metadatos sociales | PASS | OG sin imagen placeholder |
| S17 | Breadcrumbs | PASS | joyería, colecciones, fichas, bolsa |
| S18 | Placeholders identificados | PASS | `data-placeholder` |
| S19 | Enlaces internos | PASS | HTTP 200 páginas válidas |
| S20 | HTTP 404 | PASS | `ruta-inexistente-chz06` → 404 |
| S21 | Validador SEO | PASS | `validate-seo.mjs` |
| S22 | Negativos | PASS | 15 detecciones |
| S23 | Publication readiness | PASS | BLOCKED esperado |
| S24 | Search Console docs | PASS | `SEARCH-CONSOLE-SETUP.md` |
| S25 | Regresión catálogo | PASS | validate + browser-qa-chz04 |
| S26 | Regresión bolsa | PASS | validate-bag + browser-qa-chz05 |
| S27 | Regresión motion | PASS | browser-qa-chz03 |
| S28 | Responsive | PASS | 7 viewports |
| S29 | Hallazgos heredados | PASS | F05-05 PARTIAL/CHZ-07; F05-06 resuelto en bolsa |
| S30 | Directorio público | PASS | `PUBLICATION-READINESS.md` |
| S31 | Sin publicación | PASS | sin merge/push |
| S32 | Alcance | PASS | sin Analytics, GSC, GBP, CHZ-07 |
