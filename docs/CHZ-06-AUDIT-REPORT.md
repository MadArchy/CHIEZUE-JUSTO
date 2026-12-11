# CHIEZUE — CHZ-06 Independent SEO & Search Readiness Audit Report

**Proyecto:** CHIEZUE — Immersive Jewelry Experience 1.0  
**Fase:** `CHZ-06` — SEO técnico y preparación para buscadores (`Search Readiness`)  
**Autorización:** `AUTHORIZE_CHZ_06_INDEPENDENT_TEXTUAL_AUDIT`  
**Rol:** Antigravity — Arquitecto principal y auditor independiente de SEO técnico  
**Modalidad:** Auditoría exclusivamente textual (sin abrir imágenes, videos, PDF ni navegador integrado)

---

## 1. SHA Auditado

| Concepto | Valor verificado |
|---|---|
| **Rama autorizada** | `feat/chz-06-seo-search-readiness` |
| **SHA base ratificado (`CHZ-05-R1`)** | `1d371f9af6db3c56c7d8ac2037f5860906d822cb` |
| **SHA documental (`CHZ-05-R1`)** | `49488f67a01d833ad994f14fdcc4f5d918f2fe84` |
| **HEAD / SHA final `CHZ-06` auditado** | `cd882c1c34f553d7daeb347b7631e677fd8f88c2` |

---

## 2. Estado Git, Documentación y Preservación Histórica

- **`git status --short` al inicio:** limpio (sin cambios sin commitear).
- **`git remote -v`:** vacío (sin remotos, sin `push`, sin `merge` a `main`, sin publicación).
- **Preservación histórica:** `git diff 1d371f9..cd882c1 -- evidence/chz-03-r1/ evidence/chz-04/ evidence/chz-05/ evidence/chz-05-r1/` devolvió `0` líneas.
- **Documentación solicitada revisada:** presentes y leídos `AGENTS.md`, `docs/ADR-002.md`, `docs/status.md`, `docs/ROADMAP.md`, `docs/04_PUBLICACION_SEO.md`, `docs/06_QA_LANZAMIENTO.md`, `docs/ASSET-MANIFEST.md`, `docs/SEO-TECHNICAL-SPEC.md`, `docs/SEARCH-CONSOLE-SETUP.md`, `docs/PUBLICATION-READINESS.md`, `docs/CHZ-05-R1-FINAL-RATIFICATION.md`, `docs/CHZ-06-IMPLEMENTATION-REPORT.md` y `docs/CHZ-06-ACCEPTANCE-MATRIX.md` (sin documentos faltantes respecto al alcance implementado).
- **Metadatos de `evidence/chz-06/` (verificados sin abrir imágenes):**
  - Raíz `evidence/chz-06/`: `browser-results.json`, `canonical-test-results.json`, `metadata-results.json`, `publication-readiness-results.json`, `regression-results.json`, `seo-inventory.json`, `seo-negative-results.json`, `seo-validation-results.json`, `sitemap-test-results.json`, `structured-data-results.json`.
  - Subdirectorios de regresión con PNGs verificados por existencia, bytes, cabecera IHDR (`1440x900` desktop, `390x844` / `360x800` móvil, `1920x1080` populated) y SHA-256: `bag-regression/` (`10` PNG + `browser-results.json`), `catalog-regression/` (`7` PNG + `browser-results.json`) y `motion-regression/` (`8` PNG + `7` archivos de resultados).

---

## 3. Inventario de `27` Páginas HTML

Verificada correspondencia exacta `1:1` entre los archivos HTML reales en disco (excluyendo `docs/`, `tests/`, `evidence/`, `referencias/`) y `buildInventory()` (`js/seo/inventory.js`):

| Tipo de página | Cantidad | Rutas / Archivos | Clase / Sitemap futuro |
|---|---|---|---|
| **Inicio** | `1` | `index.html` | Clase A (`25` candidatas futuras) |
| **Catálogo** | `1` | `joyeria.html` | Clase A |
| **Colecciones** | `1` | `colecciones.html` | Clase A |
| **Fichas individuales** | `22` | `productos/*.html` | Clase A |
| **Bolsa de consulta** | `1` | `bolsa.html` | Clase B (**excluida permanentemente**) |
| **Página de error** | `1` | `404.html` | Clase B (**excluida permanentemente**) |
| **Total** | **`27`** | Exactamente `27` archivos HTML reales | **`25` candidatas / `2` excluidas** |

- Confirmado expresamente que no se crearon `nuestro-oficio.html`, `la-marca.html` ni `contacto.html` para inflar artificialmente el inventario.

---

## 4. Resultados SEO y Auditoría de Metadatos (`27` Páginas)

Inspección exhaustiva ejecutada directamente por Antigravity sobre los `27` HTML y vía `fetch` HTTP sobre `http://127.0.0.1:4173`:

- `<meta charset="utf-8" />`, `<meta name="viewport" ...>` y `lang="es-CO"`: **`27 / 27` PASS**.
- `<title>` presente y único: **`27 / 27` únicos**.
- `<meta name="description">` específica y única: **`27 / 27` únicas** (sin afirmaciones comerciales inventadas ni texto oculto para manipular buscadores).
- `<h1>` único por página y coherente con el inventario visible: **`27 / 27` PASS**.
- Enlaces internos no deshabilitados verificados en disco: **`0` enlaces rotos** (`brokenInternalLinks: []`).
- **Disponibilidad HTTP local:** **`27 / 27` HTML → HTTP `200`**, `/robots.txt` → **HTTP `200`**, ruta inexistente `/ruta-inexistente-audit-chz06` → **HTTP `404`**.
- **Contenido visible sin JavaScript:** confirmado en `browser-qa-chz06.mjs` (`withoutJs: true`; `index.html` y las `22` fichas contienen `<h1`, contenido editorial y precios documentales en el HTML estático).
- *Nota:* el cumplimiento técnico de metadatos no garantiza posicionamiento en buscadores.

---

## 5. Configuración Centralizada (`data/site-config.json`) y Canonical

- **`data/site-config.json`:** `siteName: "CHIEZUE"`, `locale: "es-CO"`, `currency: "COP"`, `siteUrl: null`, `environment: "development"`, `indexingEnabled: false`, `publicationApproved: false`, `canonicalStatus: "PENDING_OFFICIAL_DOMAIN"`, `sitemapStatus: "PENDING_OFFICIAL_DOMAIN"`, `indexingStatus: "DISABLED"`, `logoUrl: null`, `defaultSocialImage: null`, `socialProfiles: []`, `searchConsole: "NOT_CONFIGURED"`.
- **HTML en vivo:** `0` etiquetas `<link rel="canonical">` emitidas y `0` apariciones de `localhost`, `127.0.0.1` o `example.test` en los `27` HTML.
- **Prueba sintética aislada (`https://example.test/`):** `validateSiteConfig` normaliza eliminando barra final a `https://example.test`, rechaza `http://`, `ftp://`, `localhost` y `127.0.0.1`; `buildCanonical("https://example.test", "joyeria.html", "?family=flores-del-paramo&q=anillo&sort=price-asc")` devuelve `https://example.test/joyeria.html` (eliminando parámetros de consulta locales) y coincide `100 %` con las rutas del sitemap sintético.
- **Coherencia con `commerce-config.json`:** ambos bloquean activación unilateral sin confirmación humana; cambiar solo `siteUrl` en `validateSiteConfig()` mantiene `indexingDisabled: true`, `pubApproved: false` y `canEmitAbsoluteUrls: false`.
- **Estado:** `CANONICAL_STATUS: PENDING_OFFICIAL_DOMAIN`.

---

## 6. Sitemap XML (`scripts/generate-sitemap.mjs` y `js/seo/sitemap.js`)

- **Prototipo en vivo:** no existe `sitemap.xml` en disco; ejecutar `node scripts/generate-sitemap.mjs` devuelve `SITEMAP_STATUS: PENDING_OFFICIAL_DOMAIN` (`EXIT 0`) sin crear ningún archivo.
- **Reproducción sintética aislada (`https://example.test` + `indexingEnabled: true`):**
  - Genera exactamente **`25` URLs** y **`25` URLs únicas** (`status: "READY"`).
  - Incluye portada (`https://example.test/`), catálogo (`/joyeria.html`), colecciones (`/colecciones.html`) y las `22` fichas `/productos/*.html`.
  - Excluye `bolsa.html`, `404.html`, `docs/`, `tests/`, `evidence/`, `referencias/`, parámetros de filtros `?` y fechas `<lastmod>` inventadas.
- **Estado:** `SITEMAP_STATUS: PENDING_OFFICIAL_DOMAIN`.

---

## 7. Robots.txt y Control de Indexación

- **`robots.txt` actual:** política de desarrollo (`User-agent: * / Disallow: /`) con comentarios explícitos indicando que `robots.txt` **no** es un mecanismo de control de acceso ni sustituye `noindex`.
- **Control de indexación en los `27` HTML:** **`27 / 27`** páginas —incluyendo **`index.html` y `404.html`** (cerrando el hueco observado en `CHZ-05`)— incorporan `<meta name="robots" content="noindex, nofollow" />`.
- **Políticas en `js/seo/robots-policy.js`:** verificadas las tres variantes (`development`, `private-preview` y `production` con `Allow: /`, `Disallow:` para `/bolsa.html`, `/docs/`, `/tests/`, `/evidence/`, `/referencias/`, `/.git/` y línea `Sitemap:`).
- **Distinción conceptual:** `docs/SEO-TECHNICAL-SPEC.md` y `docs/PUBLICATION-READINESS.md` distinguen adecuadamente rastreo, indexación, publicación y control de acceso (exigiendo autenticación en entorno privado y exclusión física del despliegue, nunca solo `robots.txt`).

---

## 8. JSON-LD (`js/seo/jsonld.js`)

- **En vivo (prototipo):** `0` bloques `<script type="application/ld+json">` presentes en los `27` HTML (`jsonLdCount: 0`).
- **Verificación sintética aislada (`25` grafos: `home`, `catalog`, `collections`, `22` `product`):**
  - Validez sintáctica JSON + `@context: "https://schema.org"`: **`25 / 25` PASS**.
  - Coherencia semántica: `Organization` + `WebSite` + `BreadcrumbList` + `CollectionPage` / `Product` (`name`, `brand` y solo `description`/`category`/`material` cuando están respaldados documentalmente; en piezas sin material confirmado no se inventa `material`).
  - `assertNoInventedCommerce()`: **`0`** apariciones de `Offer`, `offers`, `price`, `InStock`, `sku`, `gtin`, `Review`, `AggregateRating`, imágenes placeholder, teléfonos ni direcciones ficticias.
- **Distinción obligatoria:** se verificó (1) validez sintáctica y (2) coherencia semántica documental; (3) no se declara elegibilidad comercial para resultados enriquecidos (al no emitirse `Offer`/precio/disponibilidad) ni (4) indexación efectiva.

---

## 9. Open Graph y Metadatos Sociales

- **En los `27 / 27` HTML:** presentes `og:title`, `og:description`, `og:type`, `og:locale` (`es_CO`), `og:site_name` (`CHIEZUE`) y `twitter:card` (`summary`).
- **Ausencia de activos prematuros:** `ogImageCount: 0`, `ogUrlCount: 0`, `canEmitOfficialImage({ defaultSocialImage: "...placeholder.svg" }) === false`.
- **Distinción obligatoria:** metadatos sociales básicos preparados en HTML, pero **no** constituyen vistas previas sociales operativas hasta contar con dominio oficial e imágenes reales autorizadas.

---

## 10. Breadcrumbs (Migas de Pan)

Verificados en **`25 / 25`** páginas aplicables (`joyeria.html`, `colecciones.html`, `bolsa.html` y `22` fichas `productos/*.html`) en análisis estático y Chrome Headless CDP a `360 × 800`:

- Marcado `<nav class="crumbs" aria-label="Migas de pan">` con `<ol>`, enlaces reales existentes en disco (`index.html` / `../index.html`, `../joyeria.html`) y elemento final con `aria-current="page"`.
- Prueba móvil CDP a `360 × 800` sobre `joyeria.html`, `colecciones.html`, `bolsa.html` y la ficha con título largo `productos/candongas-espiral-de-agua-grande.html`: **`docOverflow: false` y `navOverflow: false` en todos los casos**.

---

## 11. Validador SEO y Pruebas Negativas (`15` Casos)

- **`node tests/validate-seo.mjs` (copia aislada en `%TEMP%`):** **`EXIT 0` (`SEO_VALIDATION PASS`)**. Comprueba configuración, inventario de `27` páginas, `titles` únicos, `descriptions`, `h1`, `lang="es-CO"`, `robots noindex`, OG, ausencia de canonical/JSON-LD/localhost, breadcrumbs, `robots.txt` de desarrollo, generación sintética `example.test` (canonical, `25` URLs en sitemap, grafo JSON-LD sin inventos) y `robots.txt` productivo.
- **`node tests/validate-seo.negative.mjs` (copia aislada en `%TEMP%`):** **`EXIT 0` (`SEO_NEGATIVE PASS (15 detections)`)**.
  - **Transparencia de auditoría (`F06-02` P2):** de los `15` ítems listados en `seo-negative-results.json`, **`12`** ejecutan mutaciones negativas o validaciones de rechazo directas sobre funciones/copias temporales (incluido el caso `activación prematura indexación` mutando `site-config.json`), mientras que **`2`** (`placeholder como imagen social` y `referencia editorial inexistente`) evalúan el estado actual del repositorio sin inyectar una imagen placeholder o enlace roto sintético en disco, y `url duplicada sitemap` / `json-ld offer inventada` prueban directamente las utilidades JS en memoria. En `CHZ-07` conviene añadir mutación en archivo temporal también para `JSON-LD malformado` en HTML, `og:image` con `.placeholder` en HTML y `robots.txt` permisivo en desarrollo.

---

## 12. Control de Preparación para Publicación (`check-publication-readiness.mjs`) y `8` Casos Sintéticos

- **Ejecución viva aislada:** `EXIT 0`, **`PUBLICATION_READINESS BLOCKED`**, **`SEO_IMPLEMENTATION_STATUS PASS`**, listando `9` bloqueos activos (`OFFICIAL_DOMAIN`, `HUMAN_PUBLICATION_APPROVAL`, `INDEXING_DISABLED`, `ORIGINAL_REFERENCES`, `OFFICIAL_LOGO`, `WHATSAPP`, `LEGAL_POLICIES`, `SITEMAP_UNPUBLISHED`, `PLACEHOLDER_ASSETS`).
- **Evaluación de los `8` escenarios de la sección 19 (sin modificar archivos productivos):**
  1. Dominio sin autorización: `validateSiteConfig` conserva `indexingEnabled: false` y `publicationApproved: false` (`canEmitAbsoluteUrls === false`).
  2. Autorización sin dominio: `validateSiteConfig({ publicationApproved: true, siteUrl: null })` falla (`ok: false`, `"publicationApproved requiere dominio oficial"`).
  3. Indexación con placeholders: `validateSiteConfig` no lee el HTML, pero `check-publication-readiness.mjs:21` bloquea por `data-placeholder="true"` en `index.html`.
  4. Publicación aprobada sin políticas legales: bloqueada por ausencia de `legal/` (`LEGAL_POLICIES`).
  5. WhatsApp habilitado con número nulo: `commerce-config.json` mantiene `whatsappEnabled: false`, `whatsappNumber: null` y `isWhatsAppEnabled()` rechaza números nulos/no confirmados.
  6. Promoción no confirmada: los `22` productos mantienen `promotionStatus: "unconfirmed"`.
  7. QA integral pendiente: **brecha detectada (`F06-01` P2)** — `check-publication-readiness.mjs:26` fija literalmente `PUBLICATION_READINESS_STATUS: "BLOCKED"` en lugar de derivarlo dinámicamente de `blocks.length === 0`, y aún no comprueba explícitamente `promotionStatus`, `whatsappConfirmed`, `VISUAL_APPROVAL` ni el estado `CHZ-07`, además de escanear placeholders solo en `index.html` (no en todas las `27` páginas).
  8. Activos no aprobados: bloqueados por `PLACEHOLDER_ASSETS` y `canEmitOfficialImage()`.

---

## 13. Seguridad del Futuro Directorio Público

- `docs/PUBLICATION-READINESS.md` y `tests/check-publication-readiness.mjs:32-35` definen la lista blanca (`index.html`, `joyeria.html`, `colecciones.html`, `bolsa.html`, `404.html`, `productos/`, `css/`, `js/`, `assets/`, `data/`, `robots.txt`) y las exclusiones expresas (`.git`, `docs/`, `tests/`, `evidence/`, `referencias/`, `scripts/`, `*.md`, credenciales y videos de referencia).
- **Verificación conforme a sección 20:** actualmente existe únicamente la **especificación documental y declarativa en `PUBLICATION-READINESS.md` / `check-publication-readiness.mjs`**, y **no existe aún un script ejecutable de empaquetado** en `scripts/` (`publicDirPackagerScripts: []`). Por lo tanto, no puede declararse probada mediante código una exclusión que todavía no se ejecuta (`F06-03` **P2** para implementar y validar antes de `CHZ-08`, idealmente en `CHZ-07`).

---

## 14. Estado de `F05-05`, `F05-06`, WhatsApp, Search Console y Google Business Profile

### 14.1 `F05-06` — Subtotal regular documental (`RATIFIED_RESOLVED`)
- **Implementación:** `hydrateLines()` (`js/commerce/quote-builder.js:34-42`) calcula `subtotal` (base `launchPrice`) y `regularSubtotal` (base `regularPrice`) directamente desde `data/products.json`; `bolsa.html:62` y `js/bag/init.js:155-161` muestran `"Subtotal documental estimado (base lanzamiento)"` y `"Subtotal regular documental de referencia: ... No es una oferta vigente."`; `buildQuoteText()` incluye ambas cifras aclarando *"La diferencia no se presenta como descuento vigente. promotionStatus permanece unconfirmed."* y *"Esta solicitud no equivale a una compra ni garantiza stock."*
- **Casos reproducidos directamente por Antigravity en Node y confirmados en UI CDP (`bolsa.html` Caso A):**
  - **Caso A** (`1 × Frailejón` + `1 × Luna llena`): lanzamiento **`807210` COP** / regular **`906977` COP** — **PASS** (`UI` mostró `$ 807.210` y `$ 906.977`).
  - **Caso B** (`2 × Frailejón` + `1 × Luna llena`): lanzamiento **`1224778` COP** / regular **`1376154` COP** — **PASS**.
  - **Caso C** (`1 × Luna llena`): lanzamiento **`389642` COP** / regular **`437800` COP** — **PASS**.
  - **Caso D** (bolsa vacía): `0` líneas / **`0` COP** / **`0` COP** — **PASS**.

### 14.2 `F05-05`, WhatsApp, Search Console y GBP
- **`F05-05`:** permanece **`PARTIALLY_RESOLVED`** con `Fetch.failRequest` registrado para `CHZ-07`.
- **WhatsApp:** `whatsappNumber: null`, `whatsappEnabled: false`, `whatsappConfirmed: false` (`WHATSAPP_LIVE_CHANNEL: DISABLED_PENDING_CONFIGURATION`).
- **Search Console y GBP:** `SEARCH_CONSOLE: NOT_CONFIGURED`; `docs/SEARCH-CONSOLE-SETUP.md` y `docs/PUBLICATION-READINESS.md` no ejecutan altas, DNS ni verificación, y distinguen correctamente elegibilidad física de GBP de la indexación web sin inventar domicilios ni contratar servicios.

---

## 15. Regresiones Obligatorias (Catálogo, Bolsa y Motion Engine)

Todas las suites ejecutadas directamente por Antigravity en `cd882c1` (usando copias/rutas temporales para no sobrescribir `evidence/`):

| Suite / Verificación | Modo | Salida | Resultado observable |
|---|---|---|---|
| `node tests/check-stack.mjs` | Directa repo | `EXIT 0` | Sin frameworks prohibidos |
| `node tests/check-markup.mjs` | Directa repo | `EXIT 0` | Marcado y tokens CHZ-01 intactos |
| `node tests/validate-catalog.mjs` | Directa repo | `EXIT 0` | `CATALOG_VALIDATION PASS` (22 productos, 8 familias, 22 fichas) |
| `node tests/validate-catalog.negative.mjs` | Directa repo | `EXIT 0` | `9/9` mutaciones detectadas |
| `node --check` (`25` archivos `js/**/*.js`) | Directa repo | `EXIT 0` | `JS_COUNT:25 FAIL:0` |
| `node tests/validate-bag.mjs` | Copia aislada `%TEMP%` | `EXIT 0` | `BAG_VALIDATION PASS` |
| `node tests/validate-seo.mjs` | Copia aislada `%TEMP%` | `EXIT 0` | `SEO_VALIDATION PASS` |
| `node tests/validate-seo.negative.mjs` | Copia aislada `%TEMP%` | `EXIT 0` | `SEO_NEGATIVE PASS (15 detections)` |
| `node tests/check-publication-readiness.mjs` | Copia aislada `%TEMP%` | `EXIT 0` | `PUBLICATION_READINESS BLOCKED / SEO_IMPLEMENTATION_STATUS PASS` |
| `node tests/browser-qa-chz03.mjs` | `CHIEZUE_EVIDENCE_DIR` `%TEMP%` | `EXIT 0` | `BROWSER_QA_CHZ03 PASS` (WAAPI, A08, A11, reduced) |
| `node tests/browser-qa-chz04.mjs` | `CHIEZUE_EVIDENCE_DIR` `%TEMP%` | `EXIT 0` | `BROWSER_QA_CHZ04 PASS` |
| `node tests/browser-qa-chz05.mjs` | `CHIEZUE_EVIDENCE_DIR` `%TEMP%` | `EXIT 0` | `BROWSER_QA_CHZ05 PASS` (sin regresión `F05-01`) |
| `node tests/browser-qa-chz06.mjs` | `CHIEZUE_EVIDENCE_DIR` `%TEMP%` | `EXIT 0` | `BROWSER_QA_CHZ06 PASS` |
| **Verificación CDP directa de Antigravity** | Chrome Headless CDP | `OK` | Breadcrumbs `360px` `4/4` sin overflow; `bolsa.html` y `.bag-drawer` poblados `0 px` overflow (`360/1440`); `B19` `normalizedMatch: true` con `469.177` regular; Motion Engine `jsMotion: true`, `ready`, `attached="true"`, WAAPI `jewel-frame` running `0.133464 → 1` (`Anillo espejo de laguna`). |

---

## 16. Hallazgos por Severidad (`0 P0`, `0 P1`, `3 P2`, `3 P3`)

No existen defectos **`P0`** ni **`P1`** bloqueantes para iniciar `CHZ-07`. Las mejoras quedan asignadas a **`CHZ-07`** (QA integral, seguridad y preparación de paquete público):

| ID | Sev. | Ubicación | Descripción verificada | Acción recomendada (`CHZ-07`) |
|---|---|---|---|---|
| **F06-01** | **P2** | `tests/check-publication-readiness.mjs:20-26`, `js/seo/config.js` | `PUBLICATION_READINESS_STATUS` está fijado literalmente como `"BLOCKED"` en lugar de derivarse de `blocks.length === 0`; además no verifica explícitamente `promotionStatus === "unconfirmed"`, `whatsappConfirmed`, `VISUAL_APPROVAL`, `CHZ-07` ni los `27` HTML (solo `index.html`) para `data-placeholder="true"`. | Derivar el estado dinámicamente, escanear los `27` HTML e incluir comprobación de `promotionStatus`, `whatsappConfirmed` y aprobación humana en `CHZ-07`. |
| **F06-02** | **P2** | `tests/validate-seo.negative.mjs:74-75,109-110` | `12/15` casos mutan copias o entradas directamente, pero `placeholder como imagen social` y `referencia editorial inexistente` inspeccionan el estado actual en disco en vez de mutar HTML/config temporal, y faltan mutaciones temporales explícitas para JSON-LD malformado en HTML y `robots.txt` permisivo en desarrollo. | Convertir todos los casos negativos SEO a mutaciones explícitas en `os.tmpdir()` dentro de `CHZ-07`. |
| **F06-03** | **P2** | `scripts/`, `docs/PUBLICATION-READINESS.md` | Existe especificación declarativa `publicDirectoryAllow`/`Deny`, pero no un script ejecutable de empaquetado de directorio público que permita probar físicamente el filtrado de archivos internos fuera de la lista blanca. | Crear el script reproducible de staging público y validarlo con archivos sintéticos excluidos en `CHZ-07` antes de `CHZ-08`. |
| **F06-04** | **P3** | `js/seo/canonical.js:3,10-14` | `stripFilterParams()` elimina los `7` parámetros locales del catálogo, pero conserva parámetros de campaña (`utm_*`, `fbclid`, `gclid`) en la canonical si se invoca con query strings externos. | Evaluar permitir lista blanca estricta de parámetros canonicalizables (o ninguno en fichas/catálogo) en `CHZ-07`. |
| **F06-05** | **P3** | `js/seo/config.js:18-19` | `normalizeSiteUrl("https://example.test/")` devuelve `"https://example.test"` en `buildCanonical`, mientras `validateSiteConfig` también normaliza bien, pero `robots-policy.js` repite `.replace(/\/$/, "")` defensivo. | Mantener coherencia verificada en `CHZ-07`. |
| **F06-06** | **P3** | `docs/CHZ-06-ACCEPTANCE-MATRIX.md` | Marca `S10`/`S12`/`S14` como `PASS` global por el prototipo; conviene mantener explícito en informes ejecutivos que `canonical` y `sitemap` productivos permanecen `PENDING_OFFICIAL_DOMAIN`. | Ya reflejado en el bloque formal de decisión y en `status.md`. |

---

## 17. Matriz de Aceptación `S01–S32` Ratificada

| ID | Criterio | Estado final | Evidencia |
|---|---|---|---|
| **S01** | Arquitectura nativa (`ADR-002`) | **PASS** | `check-stack.mjs` `EXIT 0` + 25 JS `node --check` |
| **S02** | Inventario exacto `27` páginas | **PASS** | Coincidencia `1:1` disco ↔ `buildInventory()` (`25` A + `2` B) |
| **S03** | `27` títulos únicos | **PASS** | Verificado directo (`titlesUnique: 27`) |
| **S04** | `27` metadescripciones específicas | **PASS** | Verificado directo (`descriptionsUnique: 27`) |
| **S05** | Un `<h1>` coherente por página | **PASS** | Verificado directo (`h1Count === 1` en `27/27`) |
| **S06** | `22` fichas con metadatos y breadcrumbs | **PASS** | Verificado directo + CDP ficha larga |
| **S07** | Configuración central `data/site-config.json` | **PASS** | `siteUrl: null`, `indexingEnabled: false`, `publicationApproved: false` |
| **S08** | `noindex, nofollow` en `27/27` HTML | **PASS** | Verificado directo incluyendo `index.html` y `404.html` |
| **S09** | Bolsa y `404` excluidas del sitemap | **PASS** | `bolsa.html` y `404.html` Clase B, excluidas en sintético `example.test` |
| **S10** | Canonical sin dominio ficticio en vivo | **PASS** *(en vivo `PENDING_OFFICIAL_DOMAIN`)* | `0` canonical en HTML; sintético `example.test` verificado |
| **S11** | `robots.txt` por entorno | **PASS** | `robots.txt` dev `Disallow: /`; plantillas `private-preview`/`production` verificadas |
| **S12** | Sitemap generable condicionado | **PASS** *(en vivo `PENDING_OFFICIAL_DOMAIN`)* | `sitemap.xml` ausente; sintético `25` URLs exactas |
| **S13** | Exclusiones completas del sitemap | **PASS** | Excluye bolsa, `404`, `docs/`, `tests/`, `evidence/`, `referencias/`, `?` |
| **S14** | Contrato JSON-LD sin emisión prematura | **PASS** | `0` en HTML vivo; `25` grafos sintéticos válidos |
| **S15** | Sin `Offer`/SKU/reseñas/precios inventados | **PASS** | `assertNoInventedCommerce()` = `[]` en `25` grafos |
| **S16** | Open Graph sin imágenes placeholder | **PASS** | `og:*` base en `27/27`; `0` `og:image` / `og:url` |
| **S17** | Breadcrumbs reales accesibles y sin overflow | **PASS** | `25/25` páginas + CDP `360×800` `navOverflow: false` |
| **S18** | Placeholders e inventario documental intactos | **PASS** | `data-placeholder="true"`, `22` precios COP intactos |
| **S19** | Enlaces internos existentes + HTTP `200` | **PASS** | `brokenInternalLinks: []`; `27/27` HTML + `robots.txt` HTTP `200` |
| **S20** | HTTP `404` real para ruta inexistente | **PASS** | `fetch` directo → HTTP `404` |
| **S21** | Validador SEO (`validate-seo.mjs`) | **PASS** | Ejecutado aislado → `EXIT 0` |
| **S22** | Pruebas negativas SEO (`15` detecciones) | **PASS** *(con reserva `F06-02`)* | Ejecutado aislado → `EXIT 0` (`12` mutaciones/rechazos + `3` checks disco/utilidad) |
| **S23** | Guard de publicación (`PUBLICATION_READINESS`) | **PASS** *(bloqueo esperado, mejora `F06-01`)* | Ejecutado aislado → `BLOCKED` con `9` bloqueos |
| **S24** | Documentación Search Console y GBP | **PASS** | `NOT_CONFIGURED`, sin DNS, sin ficha comercial ni dirección inventada |
| **S25** | Regresión catálogo (`CHZ-04`) | **PASS** | `validate-catalog`, `negative` `9/9`, `browser-qa-chz04.mjs` `EXIT 0` |
| **S26** | Regresión bolsa + `F05-01` + `F05-06` | **PASS** | `validate-bag`, `browser-qa-chz05` `EXIT 0`, CDP `360/1440` `0` overflow, `B19` `PASS` |
| **S27** | Regresión Motion Engine (`CHZ-03`) | **PASS** | `browser-qa-chz03` `EXIT 0` + CDP WAAPI `0.133464 → 1` |
| **S28** | Responsive `7` resoluciones `360–1920 px` | **PASS** *(estética visual `NOT RUN`)* | `browser-qa-chz06` `0` overflow + breadcrumbs CDP `360×800` |
| **S29** | Hallazgos heredados `F05-05` y `F05-06` | **PASS** | `F05-06: RATIFIED_RESOLVED` (Casos A/B/C/D); `F05-05: PARTIALLY_RESOLVED` |
| **S30** | Inventario de directorio público futuro | **PASS** *(especificación documental; script ejecutable en `CHZ-07`)* | `PUBLICATION-READINESS.md` + `F06-03` |
| **S31** | Sin merge, push ni publicación | **PASS** | Git limpio, sin remotos, `NO_PUBLICABLE` |
| **S32** | Control de alcance | **PASS** | Sin Search Console, sin GBP, sin Analytics, sin número WhatsApp inventado |

---

## 18. Riesgos Pendientes y Activos Heredados

- **Bloqueantes exclusivamente para publicación (`CHZ-08`):** `OFFICIAL_DOMAIN` (`DAT-02`), `HUMAN_PUBLICATION_APPROVAL`, `F00-01`, `F00-04`, `F02-04 (f)`, PDF original y referencias visuales ausentes (`ORIGINAL_SOURCE_VERIFICATION: NOT_VERIFIABLE`, `VISUAL_REFERENCE_FIDELITY: NOT_VERIFIABLE`), aprobación visual humana (`VISUAL_APPROVAL: PENDING_HUMAN_REVIEW`), fotografías oficiales y logo SVG definitivo, materiales de 18 piezas y categorías de 3 piezas confirmados, tallas, stock, vigencia promocional, WhatsApp oficial (`DAT-01`), políticas legales (`DAT-04`), sitemap definitivo y activación controlada de indexación.
- **Pendientes de medición integral (`CHZ-07`):** `FPS`, `visibilitychange` integral, validación en dispositivos físicos (`NOT RUN`), automatización `Fetch.failRequest` (`F05-05`) y los hallazgos `F06-01`–`F06-05`.

---

## 19. Preparación para `CHZ-07` (QA Integral, Seguridad y Rendimiento)

`CHZ-06` deja preparada la arquitectura SEO nativa (`js/seo/*`, `data/site-config.json`, metadatos en las `27` páginas y `noindex, nofollow` íntegro) sin introducir regresiones en catálogo, bolsa ni Motion Engine. El alcance de **`CHZ-07`** debe cubrir:
1. Endurecer `check-publication-readiness.mjs` (`F06-01`) y las mutaciones negativas SEO en `os.tmpdir()` (`F06-02`).
2. Implementar y validar con prueba negativa el script de empaquetado/filtrado del directorio público (`F06-03`).
3. Automatizar `Fetch.failRequest` de JSONs críticos (`F05-05`) y ejecutar auditoría integral de seguridad, rendimiento (`FPS`, `visibilitychange`, pesos/activos) y pruebas de flujo completo E2E.

---

## 20. Decisión Técnica Final

```text
CHZ-06: TECHNICALLY_ACCEPTED
SEO_TECHNICAL: IMPLEMENTATION_RATIFIED
SEO_VALIDATION: PASS
SEO_NEGATIVE_TESTS: PASS
SEARCH_READINESS: PREPARED
PUBLICATION_GUARD: RATIFIED
CATALOG_REGRESSION: PASS
SHOPPING_BAG_REGRESSION: PASS
MOTION_ENGINE_REGRESSION: PASS
BROWSER_QA: EVIDENCE_RATIFIED
OFFICIAL_DOMAIN: PENDING
CANONICAL_STATUS: PENDING_OFFICIAL_DOMAIN
SITEMAP_STATUS: PENDING_OFFICIAL_DOMAIN
INDEXING_STATUS: DISABLED
SEARCH_CONSOLE: NOT_CONFIGURED
WHATSAPP_LIVE_CHANNEL: DISABLED_PENDING_CONFIGURATION
VISUAL_APPROVAL: PENDING_HUMAN_REVIEW
VISUAL_REFERENCE_FIDELITY: NOT_VERIFIABLE
ORIGINAL_SOURCE_VERIFICATION: NOT_VERIFIABLE
PUBLICATION_READINESS: BLOCKED
PRODUCTION_STATUS: NO_PUBLICABLE
CHZ-07: READY_PENDING_HUMAN_AUTHORIZATION
```

La siguiente autorización independiente será:

`AUTHORIZE_CHZ_07_INTEGRAL_QA_SECURITY_AND_PERFORMANCE`
