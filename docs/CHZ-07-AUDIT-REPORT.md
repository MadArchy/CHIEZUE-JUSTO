# CHIEZUE — CHZ-07 Independent Integral QA, Security & Performance Audit

**Proyecto:** CHIEZUE — Immersive Jewelry Experience 1.0  
**Fase:** `CHZ-07` — QA integral, seguridad, rendimiento y empaquetado público  
**Autorización:** `AUTHORIZE_CHZ_07_INDEPENDENT_TEXTUAL_AUDIT`  
**Rol:** Antigravity — Arquitecto principal y auditor independiente  
**Modalidad:** Auditoría exclusivamente textual (sin abrir imágenes, videos, PDF ni navegador integrado)

---

## 1. SHA Auditado

| Concepto | Valor verificado |
|---|---|
| **Rama autorizada** | `feat/chz-07-integral-qa-security-performance` |
| **SHA base ratificado (`CHZ-06`)** | `cd882c1c34f553d7daeb347b7631e677fd8f88c2` |
| **SHA documental (`CHZ-06`)** | `4abba8f16e0039dc9f3d4a6713203da0439fd19e` |
| **HEAD / SHA final `CHZ-07` auditado** | `1fb49c649d226d5c92fb0ec646dd07a875bca933` |

---

## 2. Estado Git, Documentación y Preservación Histórica

- **`git status --short` al inicio:** limpio (sin archivos modificados ni sin seguimiento).
- **`git remote -v`:** vacío (sin remotos, sin `push`, sin `merge` a `main`, sin publicación).
- **Preservación histórica:** `git diff cd882c1..1fb49c6 -- evidence/chz-03-r1/ evidence/chz-04/ evidence/chz-05/ evidence/chz-05-r1/ evidence/chz-06/` devolvió `0` líneas.
- **Documentación revisada:** presentes `AGENTS.md`, `docs/ADR-002.md`, `docs/status.md`, `docs/ROADMAP.md`, `docs/ASSET-MANIFEST.md`, `docs/PUBLICATION-READINESS.md`, `docs/PUBLIC-PACKAGE-SPEC.md`, `docs/CHZ-06-AUDIT-REPORT.md`, `docs/CHZ-06-FINAL-ACCEPTANCE.md`, `docs/CHZ-07-IMPLEMENTATION-REPORT.md`, `docs/CHZ-07-ACCEPTANCE-MATRIX.md`, `docs/CHZ-07-SECURITY-REPORT.md`, `docs/CHZ-07-PERFORMANCE-REPORT.md`, `docs/CHZ-07-REGRESSION-REPORT.md`, `docs/VISUAL-REVIEW-CHECKLIST.md` y `docs/PHYSICAL-DEVICE-QA.md`.
- **Metadatos de `evidence/chz-07/` (verificados sin abrir imágenes):**
  - JSONs de evidencia: `accessibility-notes.json`, `asset-inventory.json`, `browser-results.json`, `canonical-test-results.json`, `fetch-fail-results.json`, `metadata-results.json`, `motion-fps.json`, `performance-initial.json`, `public-package-manifest.json`, `public-package-results.json`, `publication-readiness-negative.json`, `publication-readiness-results.json`.
  - Regresiones copiadas en `regression-chz03/`, `regression-chz04/`, `regression-chz05/` y `regression-chz06/`, más `visual/` (`home-desktop.png` `1440x900`, `bag-populated-desktop.png` `1440x900`, `home-mobile.png` `780x1688` `DPR 2`, `bag-populated-360.png` `1920x1080` — ver `F07-03`).

---

## 3. Hallazgos Heredados Ratificados (`F05-05`, `F06-01`–`F06-04`)

| ID | Estado | Verificación directa en código y pruebas |
|---|---|---|
| **F05-05** | **RATIFIED_RESOLVED** | `tests/browser-qa-chz07.mjs` automatiza `Fetch.failRequest` para `products.json` / `commerce-config.json` y `scenes.json`, y registra `Log.entryAdded` de nivel `error`; reproducido independientemente por Antigravity sobre el paquete QA autónomo. |
| **F06-01** | **RATIFIED_RESOLVED** | `js/seo/publication-guard.js:112` deriva `PUBLICATION_READINESS_STATUS` dinámicamente (`unique.length === 0 ? "READY" : "BLOCKED"`), escanea las `27` páginas para `data-placeholder="true"`/`NO PUBLICABLE` y verifica `promotionStatus`, `whatsappConfirmed`, `visualApproval`, `chz07Complete`, `qaComplete` y `candidateFingerprint`. |
| **F06-02** | **RATIFIED_RESOLVED** | `tests/validate-seo.negative.mjs` ahora muta archivos reales en `os.tmpdir()` para los `20` casos requeridos (`json-ld malformado`, `oferta no autorizada json-ld`, `placeholder como imagen social` en `<meta og:image>`, `robots.txt permisivo en desarrollo`, `sitemap inconsistente`, `enlaces inexistentes`, etc.), saliendo con `EXIT 0`. |
| **F06-03** | **RATIFIED_RESOLVED** | `scripts/build-public-package.mjs` y `js/packaging/public-package.js` implementan empaquetado QA/publicación, filtrado de exclusiones, validación de rutas y generación de manifiesto SHA-256 (`tests/validate-public-package.mjs`). |
| **F06-04** | **RATIFIED_RESOLVED** | `js/seo/canonical.js:4,10-26` añade filtro de tracking (`utm_*`, `fbclid`, `gclid`, `msclkid`) y limpia `url.search = ""` en `buildCanonical()`. |

---

## 4. Seguridad de Aplicación y Cabeceras de Laboratorio

- **Validación de aplicación (`tests/validate-security.mjs` → `EXIT 0`):** rechaza `<img src=x>` / `<script>` en `store.add()` y `readRaw()`, descarta cantidades negativas y excesivas (`> 20`), ignora precios o nombres inyectados en `LocalStorage` hidratando siempre desde `data/products.json`, captura overflow en `lineAmount(MAX_SAFE_INTEGER, 3)`, trata búsqueda XSS como texto plano (`normalizeText`), deshabilita WhatsApp real (`whatsappNumber: null`, `whatsappEnabled: false`, `whatsappConfirmed: false`), rechaza números inválidos en sintético y no persiste PII, credenciales ni pagos.
- **Cabeceras de seguridad en laboratorio (`tests/dev-server.mjs` con `CHIEZUE_SECURITY_HEADERS=1`):** verificadas directamente vía `fetch` sobre el paquete QA autónomo (`http://127.0.0.1:4191/index.html`):
  - `Content-Security-Policy`: `default-src 'self'; img-src 'self' data:; style-src 'self'; script-src 'self'; connect-src 'self'; font-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'`
  - `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `X-Frame-Options: DENY`, `Permissions-Policy: camera=(), microphone=(), geolocation=()`.
- **Prueba viva en CDP bajo CSP estricto:** flujo E2E completo ejecutado sobre el paquete QA servido con esas cabeceras con **`0` errores CSP y `0` errores de consola** (`cspOrConsoleErrors: []`).
- **Distinción obligatoria:** estas cabeceras corresponden exclusivamente al **servidor local de laboratorio** (`dev-server.mjs`); el alojamiento productivo (`CHZ-08`) aún no existe y deberá aplicarlas junto con **HSTS sobre HTTPS**.

---

## 5. Fallos Inducidos de Red (`F05-05`)

Reproducidos directamente por Antigravity en CDP con `Fetch.failRequest` sobre el paquete QA autónomo:
- **Fallo simultáneo de `products.json` + `commerce-config.json` en `bolsa.html`:**
  - `sub`: `"Sin subtotal. El catálogo no está disponible."`
  - `quote`: `"No hay solicitud para copiar. Agregue piezas desde el catálogo."`
  - `copyDisabled: true`, `waHref: null`, `waDisabled: "true"`, navegación intacta (`navCount: 5`), `0` importes inventados.
- **Fallo de `scenes.json` en `index.html`:**
  - `h1: "Amanecer"`, `motionStatus: "ready"`, fallback seguro a escena HTML inicial `"Anillo flor de frailejón"`, navegación intacta (`navCount: 5`).
- *(Nota: `collections.json` se consume en generación estática offline de `colecciones.html`, no mediante `fetch` en tiempo de ejecución).*

---

## 6. Empaquetado Público (`F06-03`) y Fingerprint Completo

- **Reproducción independiente de Antigravity en `os.tmpdir()` (`buildPublicPackage` modo `qa`):**
  - **Archivos empaquetados:** **`74`** archivos (exacto a `evidence/chz-07/public-package-manifest.json`).
  - **Fingerprint SHA-256 completo:** **`57e3bac56397f3bc6a06fefc651bb0cdcc037b6dbfd8eed4bf70bf0993d63e1e`** (calculado como `sha256` del texto concatenado `file:sha256` separado por `\n`). Coincidencia exacta carácter por carácter con el manifiesto de Cursor y `74/74` hashes verificados tras copiar.
- **Modo `--publish` sobre el workspace real (`scripts/build-public-package.mjs --publish --dest=...`):**
  - **Salida:** `EXIT 1`, `stderr: "PACKAGE_PUBLISH REJECTED PUBLICATION_READINESS_BLOCKED"`, **directorio destino no creado** (`destCreated: false`), sin habilitar indexación, modificar datos comerciales ni abrir conexiones externas.

---

## 7. Resultados de Exclusión, Seguridad de Rutas y Paquete QA Autónomo

- **Prueba independiente con señuelos en copia aislada (`os.tmpdir()`):**
  - `.env`, `.env.custom`, `referencias/catalogo.pdf`, `docs/`, `tests/`, `scripts/`, `evidence/`, `js/seo/`, `js/packaging/`, y archivos `*.pdf`, `*.mp4`, `*.log`, `*.md` colocados incluso dentro de `assets/` fueron **excluidos (`100 %`)**.
  - *Hallazgo `F07-01` (`P2` pre-producción):* `assets/unexpected.bak` sí fue copiado dentro de `assets/` porque `public-package.js` filtra por lista negra de extensiones (`DENY_EXT`) y no por lista blanca estricta de extensiones permitidas (`svg/png/jpg/webp/avif/woff2/...`), y en producción (`CHZ-08`) `package-manifest.json` y `sitemap.xml` requerirán ajuste explícito en `collectRuntimeFiles`/reglas de salida.
- **Seguridad de rutas (`resolveSafe` + `lstat`):**
  - `../secret.txt` → rechazado (`"unsafe relative path: ../secret.txt"`).
  - `index.html\0.txt` → rechazado (`"unsafe relative path: index.html\0.txt"`).
  - `C:\Windows\win.ini` → rechazado (`"source outside workspace"`).
  - **Windows Directory Junction (`assets/junction-dir` → directorio secreto externo en `%TEMP%`):** creada y **rechazada en vivo** tanto por `resolveSafe` (`"symlink rejected: assets/junction-dir"`) como por `walk()` (`junctionSkippedInPkg: true`, `secret.txt` no copiado).
- **Verificación HTTP independiente sirviendo EXCLUSIVAMENTE el paquete QA temporal (`127.0.0.1:4191`):**
  - **`200`:** `/index.html`, `/joyeria.html`, `/colecciones.html`, `/bolsa.html`, `/productos/anillo-flor-de-frailejon.html`, `/css/tokens.css`, `/js/main.js`, `/data/products.json`.
  - **`404`:** `/docs/status.md`, `/tests/validate-seo.mjs`, `/scripts/build-public-package.mjs`, `/js/seo/config.js`, `/js/packaging/public-package.js`, `/ruta-inexistente`.

---

## 8. Control de Publicación (`F06-01`), `11` Bloqueos Exactos y Pruebas Negativas

### 8.1 Inventario exacto de los `11` bloqueos activos en `tests/check-publication-readiness.mjs`
1. `OFFICIAL_DOMAIN` (`siteUrl: null`).
2. `HUMAN_PUBLICATION_APPROVAL` (`publicationApproved: false`).
3. `VISUAL_APPROVAL` (`visualApproval: false`).
4. `CHZ-07_INCOMPLETE` (`chz07Complete: false`).
5. `QA_INCOMPLETE` (`qaComplete: false`).
6. `WHATSAPP` (`whatsappNumber: null`, `whatsappEnabled: false`, `whatsappConfirmed: false`).
7. `OFFICIAL_PHOTOGRAPHY` (`imageStatus: "placeholder"` en los `22` productos).
8. `OFFICIAL_LOGO` (`assets/icons/logo-chiezue.svg` ausente).
9. `ORIGINAL_REFERENCES` (`referencias/` ausente).
10. `LEGAL_POLICIES` (`legal/` ausente).
11. `PLACEHOLDER_ASSETS` (`data-placeholder="true"` / `NO PUBLICABLE` en `27/27` páginas HTML).

*(Explicación respecto a `CHZ-06` que reportaba `9` bloqueos: el guard endurecido en `publication-guard.js` añadió `4` verificaciones nuevas antes ausentes —`VISUAL_APPROVAL`, `CHZ-07_INCOMPLETE`, `QA_INCOMPLETE`, `OFFICIAL_PHOTOGRAPHY`— mientras que `INDEXING_DISABLED` dejó de ser bloqueo autónomo frente a `HUMAN_PUBLICATION_APPROVAL` y `SITEMAP_UNPUBLISHED` pasó a exigirse cuando `indexingEnabled === true`, resultando `11` bloqueos reales comprobables.)*

### 8.2 Pruebas negativas de publicación
- **`tests/validate-publication-readiness.negative.mjs` (`EXIT 0`):** valida `16` casos incluyendo árbol sintético completo aislado con `PUBLICATION_READINESS_STATUS === "READY"` y detección de `STALE_APPROVAL_FINGERPRINT` sin contaminar `data/`.
- **Prueba independiente de booleanos:** activar únicamente los booleanos (`publicationApproved: true`, `indexingEnabled: true`, `visualApproval: true`, `chz07Complete: true`, `qaComplete: true`, `siteUrl: "https://example.test"`) sigue devolviendo **`BLOCKED`** con `6` bloqueos (`OFFICIAL_PHOTOGRAPHY`, `OFFICIAL_LOGO`, `ORIGINAL_REFERENCES`, `LEGAL_POLICIES`, `SITEMAP_UNPUBLISHED`, `PLACEHOLDER_ASSETS`).
- **Observación `F07-02` (`P2` pre-producción):** `publication-guard.js:60-66` acepta cualquier string no vacío como `whatsappNumber` sin validar `validateWhatsAppNumber()` ni verifica con `fs.existsSync` los archivos de fotografías declarados `official`. No bloquea `CHZ-07`, pero debe endurecerse antes de `CHZ-08`.

---

## 9. Rendimiento, FPS, `visibilitychange` y Estabilidad

- **Carga inicial (`evidence/chz-07/performance-initial.json`):** ratificado en condiciones de laboratorio (`Windows 10`, `Chrome/159` headless, `Ryzen 5 5600X`, `localhost`, caché deshabilitada, placeholders SVG):
  - Portada desktop (`3` ejecuciones): LCP `148 ms`, `60 ms`, `64 ms`; FCP `132 / 60 / 64 ms`; CLS `0.015`; TTFB `14 / 2 / 2.3 ms`; `36–37` recursos.
  - Ficha Frailejón: LCP `28 ms`, CLS `~0.0002`; Bolsa: LCP `68 ms`, CLS `0.067`; Móvil `CPU×4 + 3G`: LCP `640 ms`, FCP `632 ms`, TTFB `~152 ms`.
  - Estado: `PERFORMANCE_VALIDATION: LAB_MEASUREMENTS_RATIFIED`, `PRODUCTION_PERFORMANCE: PENDING_FINAL_ASSETS_AND_HOSTING`, `FIELD_INP: NOT_MEASURED`.
- **FPS del Motion Engine:**
  - Cursor (`90` deltas rAF en Chrome headless): `~61.25 FPS`, frame medio `16.33 ms`, `p95: 16.7 ms`, `0` frames `> 20 ms`.
  - Antigravity (reproducción independiente sobre paquete QA, `60` deltas rAF): **`~60.5 FPS`**, frame medio `16.53 ms`, `0` frames `> 20 ms`.
  - Limitación: `rAF` en Chrome headless mide cadencia del bucle de animación, no refresco físico de pantalla ni dispositivos móviles reales (`MOTION_FPS_VALIDATION: PASS_LAB_HEADLESS`).
- **`visibilitychange`:** Cursor y Antigravity verificaron transición real de `document.visibilityState` a `"hidden"` vía CDP (`Page.setWebLifecycleState`), pero en modo headless el retorno a `"active"` mantuvo `document.visibilityState === "hidden"`, por lo que la recuperación visual en pestaña real queda con reserva (`VISIBILITYCHANGE_VALIDATION: PASS_WITH_LIMITATION`).
- **Estabilidad y memoria (`stability-results.json`):** tras `~40` cambios de escena y `20` ciclos de drawer, heap JS pasó de `3.06 MB` (`3,06 MB`) a `3.48 MB` (`+419 KB`) con `7` animaciones activas. Se registra la limitación metodológica: una sola corrida acotada no garantiza ausencia universal de fugas de memoria.

---

## 10. Accesibilidad, Dispositivos Físicos y Activos

- **Accesibilidad (`ACCESSIBILITY_VALIDATION: PARTIAL`):** `skip-link`, `1` único `<h1>`, etiquetas de controles, `<dialog>` modal, `Escape`, foco inicial/restauración, navegación por teclado y `prefers-reduced-motion` verificados. No se declara conformidad WCAG 2.1/2.2 completa por automatización.
- **Dispositivos físicos (`PHYSICAL_DEVICE_QA: PENDING_HUMAN_TESTING`):** ejecutado únicamente en Chrome headless (`Chrome/159`); Edge, Firefox, Safari, Android e iOS físicos permanecen `NOT RUN` / `PENDING_HUMAN_TESTING` (`docs/PHYSICAL-DEVICE-QA.md`).
- **Activos y referencias (`ASSET_COMPLETENESS: INCOMPLETE`):** `tests/inventory-assets.mjs` (`EXIT 0`) confirma `placeholders=7`, `officialPhotos=0`, `referencias=false`. Ausentes PDF original, diseño aprobado, videos, fotos oficiales, logo SVG oficial, materiales de `18` piezas, categorías de `3` piezas y textos legales → `VISUAL_APPROVAL: PENDING_HUMAN_REVIEW`, `VISUAL_REFERENCE_FIDELITY: NOT_VERIFIABLE`, `ORIGINAL_SOURCE_VERIFICATION: NOT_VERIFIABLE`.

---

## 11. Regresiones, E2E y Validación Comercial / SEO / Responsive

- **Todas las suites ejecutadas directamente por Antigravity (`18` suites, usando `%TEMP%` para no tocar `evidence/`):**
  - `check-stack.mjs` (`0`), `check-markup.mjs` (`0`), `validate-catalog.mjs` (`0`), `validate-catalog.negative.mjs` (`0`, `9/9`), `validate-bag.mjs` (`0`), `validate-seo.mjs` (`0`), `validate-seo.negative.mjs` (`0`, `20` detecciones), `check-publication-readiness.mjs` (`0`, `BLOCKED` / `11` bloques), `validate-security.mjs` (`0`), `validate-publication-readiness.negative.mjs` (`0`, `16` casos), `inventory-assets.mjs` (`0`), `browser-qa-chz03.mjs` (`0`), `browser-qa-chz04.mjs` (`0`), `browser-qa-chz05.mjs` (`0`), `browser-qa-chz06.mjs` (`0`), `browser-qa-chz07.mjs` (`0`), más reproducción directa de `buildPublicPackage` y `performance`/FPS en paquete autónomo.
- **Flujo E2E integral reproducido en CDP sobre paquete QA autónomo bajo CSP estricto:**
  - Portada (`jsMotion: true`, `ready`, `attached="true"`, `noindex: true`) → transición WAAPI (`midOpacity: 0.133225 → 1`, `"Anillo espejo de laguna"`) → ficha (`h1: "Anillo espejo de laguna"`, `noindex: true`) → catálogo búsqueda `"frailejon"` (`visible: 1`) → agregar Frailejón + Luna llena → `bolsa.html`:
    - **Caso A:** `$ 807.210` lanzamiento / `$ 906.977` regular (`waDisabled: "true"`, `waHref: null`).
    - **Caso B:** `$ 1.224.778` / `$ 1.376.154`.
    - **Caso C:** `$ 389.642` / `$ 437.800`.
    - **Caso D:** `"Sin subtotal. La selección está vacía."`, `0` líneas.
  - **`B19_CLIPBOARD: PASS`:** `"Solicitud copiada."`, `match: true` en `localhost` sobre paquete QA autónomo.
- **Responsive (`7` viewports + estrés `22` piezas):** `evidence/chz-07/browser-results.json` verifica `0` overflow en `360–1920 px` (`hits: []`) con bolsa de `22` ítems; el cierre de `F05-01` permanece intacto.

---

## 12. Hallazgos de `CHZ-07` (`0 P0`, `0 P1`, `2 P2` pre-producción, `1 P3`)

| ID | Sev. | Ubicación | Descripción verificada | Acción recomendada |
|---|---|---|---|---|
| **F07-01** | **P2** | `js/packaging/public-package.js:17,54-74` | `collectRuntimeFiles` usa lista negra de extensiones (`DENY_EXT`), permitiendo incluir archivos inesperados como `assets/unexpected.bak`; además `collectRuntimeFiles` no incluye todavía `sitemap.xml` cuando exista en `CHZ-08`, y `package-manifest.json` se escribe en la raíz `dest` (fuera del paquete antes de subir). | Antes de `CHZ-08`, cambiar a **lista blanca estricta de extensiones** por carpeta de runtime, contemplar `sitemap.xml` solo en `--publish` y omitir `package-manifest.json` del artifact final subido al hosting. |
| **F07-02** | **P2** | `js/seo/publication-guard.js:60-66` | `evaluatePublicationReadiness` verifica presencia de `whatsappNumber`, pero no invoca `validateWhatsAppNumber()` (`10–15` dígitos), ni comprueba `fs.existsSync` para rutas de imágenes oficiales cuando `imageStatus === "official"`. | Endurecer ambos checks en `CHZ-08` antes de liberar `--publish`. |
| **F07-03** | **P3** | `evidence/chz-07/accessibility-notes.json`, `evidence/chz-07/visual/bag-populated-360.png` | Sonda `searchLabel: false` tomada en `index.html` en lugar de `joyeria.html` (ya documentado por Cursor); además `bag-populated-360.png` tiene dimensiones PNG `1920x1080` en IHDR (posiblemente por no resetear viewport tras la captura de `1920x1080` en `browser-qa-chz07.mjs`). | Reajustar viewport móvil antes de capturar evidencia visual móvil en `CHZ-08` si se regeneran capturas. |

---

## 13. Matriz de Aceptación `Q01–Q42` Ratificada

| ID | Criterio | Estado final | Evidencia / Nota |
|---|---|---|---|
| **Q01** | Arquitectura nativa (`ADR-002`) | **PASS** | `check-stack.mjs` `EXIT 0` |
| **Q02** | Inventario de activos | **PASS** | `inventory-assets.mjs` `EXIT 0` (`placeholders=7`, `officialPhotos=0`) |
| **Q03** | Procedencia documentada | **PASS** | `ASSET-MANIFEST.md`; ausentes marcados pendientes |
| **Q04** | Placeholders etiquetados `NO PUBLICABLE` | **PASS** | `27/27` HTML verificados |
| **Q05** | Flujo E2E completo | **PASS** | Reproducido CDP en paquete QA autónomo bajo CSP |
| **Q06** | `27` rutas HTTP `200` + `404` real | **PASS** | `browser-qa-chz07` + paquete QA HTTP |
| **Q07** | Catálogo y precios documentales | **PASS** | `validate-catalog` + `negative` `9/9` |
| **Q08** | Bolsa sin regresión | **PASS** | `validate-bag` + `browser-qa-chz05` `EXIT 0` |
| **Q09** | Cálculos Casos A–D | **PASS** | Reproducidos E2E en CDP (`807210/906977` ... `0`) |
| **Q10** | Solicitud de cotización coherente | **PASS** | Verificado Caso A sin compra confirmada ni descuento |
| **Q11** | `B19` portapapeles | **PASS** | Reproducido `localhost` en paquete QA autónomo (`match: true`) |
| **Q12** | Siete resoluciones `360–1920 px` | **PASS** | `browser-qa-chz07` (`overflowX: false`, `hits: []`) |
| **Q13** | Bolsa poblada `22` piezas sin overflow | **PASS** | `browser-qa-chz07` + `browser-qa-chz05` |
| **Q14** | Drawer poblado sin overflow (`F05-01`) | **PASS** | `browser-qa-chz05` `EXIT 0` |
| **Q15** | Accesibilidad automática + manual parcial | **PASS *(PARTIAL)*** | Automática + teclado/modal OK; sin claim WCAG completo |
| **Q16** | Compatibilidad de navegadores | **PASS *(PARCIAL: Chrome headless)*** | Edge/Firefox/Safari `NOT RUN` |
| **Q17** | `F05-05` `Fetch.failRequest` | **PASS** | Reproducido CDP (`products.json`, `commerce-config.json`, `scenes.json`) |
| **Q18** | `F06-01` Guard dinámico | **PASS** | `publication-guard.js` + pruebas independientes |
| **Q19** | `F06-02` `20` negativos SEO en `tmpdir` | **PASS** | `validate-seo.negative.mjs` `EXIT 0` |
| **Q20** | `F06-03` Empaquetador público | **PASS** | `build-public-package.mjs` `EXIT 0` (`F07-01` P2 pre-prod) |
| **Q21** | Guard endurecido (`11` bloqueos reales) | **PASS** | `check-publication-readiness.mjs` `BLOCKED` |
| **Q22** | `16` negativos de publicación + sintético `READY` | **PASS** | `validate-publication-readiness.negative.mjs` `EXIT 0` |
| **Q23** | CLI empaquetador QA y bloqueo `--publish` | **PASS** | Reproducido `--publish` `EXIT 1`, `destCreated: false` |
| **Q24** | Exclusión de archivos privados y señuelos | **PASS** | Reproducido `.env`, `referencias/`, `docs/`, `tests/`, `.pdf/.mp4` |
| **Q25** | Seguridad de rutas (traversal, null, Windows junction) | **PASS** | Reproducido `resolveSafe` + Windows junction rechazados |
| **Q26** | Manifiesto y fingerprint SHA-256 | **PASS** | Exacto `57e3bac56397f3bc6a06fefc651bb0cdcc037b6dbfd8eed4bf70bf0993d63e1e` |
| **Q27** | Paquete QA autónomo funcional bajo CSP | **PASS** | Servidor aislado `:4191`, HTTP `200`/`404`, E2E `0` errores CSP |
| **Q28** | Seguridad de aplicación (`validate-security.mjs`) | **PASS** | `EXIT 0`; XSS, overflow numérico, precios manipulados, WhatsApp |
| **Q29** | Motion Engine activo (`WAAPI`, `4` escenas, `A08`, `A11`) | **PASS** | `browser-qa-chz03` `EXIT 0` + E2E `0.133225 → 1` |
| **Q30** | FPS de animaciones en laboratorio Chrome headless | **PASS *(LAB_HEADLESS)*** | Cursor `61.3 FPS` / Antigravity `60.5 FPS` (`0` > 20 ms) |
| **Q31** | `visibilitychange` real CDP | **PASS *(WITH_LIMITATION)*** | Transición a `hidden` real; recuperación `visible` limitada en headless |
| **Q32** | Estabilidad de memoria acotada | **PASS *(acotada)*** | `+419 KB` (`3.06 → 3.48 MB`), sin declarar ausencia universal de fugas |
| **Q33** | Rendimiento de carga en `localhost` | **PASS *(LAB_MEASURED)*** | `performance-initial.json` (LCP `60–148 ms` desktop, `640 ms` 3G móvil) |
| **Q34** | Regresión SEO (`validate-seo` + `qa06`) | **PASS** | `EXIT 0` |
| **Q35** | `noindex, nofollow` en las `27` páginas | **PASS** | Verificado |
| **Q36** | WhatsApp real deshabilitado | **PASS** | `null` / `false` / `href: null` / `aria-disabled="true"` |
| **Q37** | Inventario de `11` bloqueos de publicación | **PASS** | `PUBLICATION-READINESS.md` + `publication-readiness-results.json` |
| **Q38** | Guía visual humana (`VISUAL-REVIEW-CHECKLIST.md`) | **PENDING** *(guía lista)* | `VISUAL_APPROVAL: PENDING_HUMAN_REVIEW` |
| **Q39** | QA en dispositivos físicos (`PHYSICAL-DEVICE-QA.md`) | **PENDING** | `PHYSICAL_DEVICE_QA: PENDING_HUMAN_TESTING` |
| **Q40** | Sin publicación ni despliegue | **PASS** | `PRODUCTION_STATUS: NO_PUBLICABLE` |
| **Q41** | Sin `merge` ni `push` | **PASS** | Git limpio, sin remotos |
| **Q42** | Control de alcance (`sin CHZ-08`) | **PASS** | Cumplido |

---

## 14. Condiciones de Cierre Técnico, Publicación (`CHZ-08`) y Responsables

| Bloqueo / Pendiente | Naturaleza | Responsable | Requisito para cierre |
|---|---|---|---|
| **Cierre técnico `CHZ-07`** | Ingeniería QA | Antigravity / Cursor | **Completado** en SHA `1fb49c649d226d5c92fb0ec646dd07a875bca933` (`0 P0`, `0 P1`). |
| **`F07-01`, `F07-02`, cabeceras CSP + HSTS en hosting** | Pre-producción `CHZ-08` | Cursor (bajo autorización) + Hosting | Lista blanca de extensiones y `sitemap.xml` en empaquetador; `validateWhatsAppNumber` y `existsSync` de fotos en `publication-guard.js`; configurar cabeceras HTTP reales en servidor destino. |
| **Dominio oficial, `Search Console`, políticas legales (`legal/`)** | Negocio / Legal | Responsable Humano | Proveer dominio HTTPS oficial, textos legales (privacidad, términos, retracto/garantías) y autorizar `CHZ-08`. |
| **Activos oficiales (`PDF`, referencias visuales, fotos reales, logo SVG, `18` materiales, `3` categorías, tallas, stock, promoción, WhatsApp)** | Activos y Datos | Responsable Humano | Incorporar activos reales en reemplazo de placeholders `NO PUBLICABLE` y confirmar datos comerciales en `products.json` / `commerce-config.json`. |
| **Aprobación visual (`VISUAL_APPROVAL`) y QA físico (`PHYSICAL-DEVICE-QA`)** | Validación humana | Responsable Humano | Revisar `VISUAL-REVIEW-CHECKLIST.md`, probar en Android/iPhone/Safari/Edge/Firefox y emitir `AUTHORIZE_CHZ_PRODUCTION_DEPLOY`. |
| **Auditoría final de paquete publicable (`--publish`)** | Gate técnico final | Antigravity | Auditar el nuevo SHA previo a `APPROVE_CHZ_08_MERGE` / `AUTHORIZE_CHZ_PRODUCTION_DEPLOY`. |

---

## 15. Decisión Técnica Final

```text
CHZ-07: TECHNICALLY_ACCEPTED
MVP_CORE: TECHNICALLY_RATIFIED
TECHNICAL_QA: PASS
SECURITY_VALIDATION: RATIFIED_PASS
PUBLIC_PACKAGE_QA: RATIFIED_PASS
PUBLICATION_GUARD: HARDENING_RATIFIED
CATALOG_REGRESSION: PASS
SHOPPING_BAG_REGRESSION: PASS
MOTION_ENGINE_REGRESSION: PASS
SEO_REGRESSION: PASS
BROWSER_QA: EVIDENCE_RATIFIED
PERFORMANCE_VALIDATION: LAB_MEASUREMENTS_RATIFIED
PRODUCTION_PERFORMANCE: PENDING_FINAL_ASSETS_AND_HOSTING
FIELD_INP: NOT_MEASURED
MOTION_FPS_VALIDATION: PASS_LAB_HEADLESS
VISIBILITYCHANGE_VALIDATION: PASS_WITH_LIMITATION
ACCESSIBILITY_VALIDATION: PARTIAL
PHYSICAL_DEVICE_QA: PENDING_HUMAN_TESTING
ASSET_COMPLETENESS: INCOMPLETE
VISUAL_APPROVAL: PENDING_HUMAN_REVIEW
VISUAL_REFERENCE_FIDELITY: NOT_VERIFIABLE
ORIGINAL_SOURCE_VERIFICATION: NOT_VERIFIABLE
OFFICIAL_DOMAIN: PENDING
WHATSAPP_LIVE_CHANNEL: DISABLED_PENDING_CONFIGURATION
INDEXING_STATUS: DISABLED
PUBLICATION_READINESS: BLOCKED
PRODUCTION_STATUS: NO_PUBLICABLE
CHZ-08: BLOCKED_PENDING_PUBLICATION_PREREQUISITES_AND_HUMAN_AUTHORIZATION
```
