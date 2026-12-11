# CHIEZUE — CHZ-05 Audit Report

**Proyecto:** CHIEZUE — Immersive Jewelry Experience 1.0  
**Fase:** `CHZ-05` — Bolsa de consulta local y flujo de cotización WhatsApp  
**Autorización:** `AUTHORIZE_CHZ_05_INDEPENDENT_TEXTUAL_AUDIT`  
**Rol:** Antigravity — Arquitecto principal y auditor independiente técnico y comercial  
**Modalidad:** Auditoría exclusivamente textual (sin abrir imágenes, videos, PDF ni navegador integrado)

---

## 1. SHA Auditado

| Concepto | Valor verificado |
|---|---|
| **Rama autorizada** | `feat/chz-05-shopping-bag-whatsapp` |
| **SHA base aceptado (`CHZ-04`)** | `f2513631bc62aa0cfe47c5844f134b0422725598` |
| **SHA documental (`CHZ-04`)** | `a614b8401d28730223a86424a00cec329a835f21` |
| **SHA de implementación (`CHZ-05`)** | `0e348e2637b24b049ba739ed663f557a0c9cd9ca` |
| **HEAD documental auditado** | `3b90460bc043aa0472516fa10af0153249eaf5a2` |

- `git show --stat 3b90460` confirma que el commit posterior a `0e348e2` modificó **exclusivamente** tres archivos documentales (`docs/CHZ-05-ACCEPTANCE-MATRIX.md`, `docs/CHZ-05-IMPLEMENTATION-REPORT.md` y `docs/status.md`, `4` inserciones y `1` eliminación), sin alterar código de aplicación ni pruebas.

---

## 2. Estado Git y Preservación Histórica

- **`git status --short` al inicio de la auditoría:** limpio (sin cambios sin commitear).
- **`git remote -v`:** vacío (sin remotos configurados; sin `push` ni `merge` a `main`).
- **Informes previos (`docs/CHZ-01-*` a `docs/CHZ-04-*`):** preservados íntegramente.
- **Evidencia histórica preservada:** `evidence/chz-03-r1/` y `evidence/chz-04/` permanecen intactos; `evidence/chz-04/product-desktop.png` conserva sus metadatos originales (`31423 B`, `390x844`, SHA-256 `826192D8FFCF6CC0A075BE4E5FFC377F19D9A7AF8D1C096C7CEDD269B7916DE5`).
- **Archivos de cero bytes en el repositorio (excluyendo `.git/`):** ninguno (`NONE`).
- **Carpeta `referencias/`:** ausente (`False`).
- **Stack nativo (`ADR-002`):** confirmado por `node tests/check-stack.mjs` (`EXIT 0`); HTML5, CSS3 nativo y JavaScript Vanilla ES Modules sin frameworks prohibidos.

---

## 3. Hallazgos Heredados de `CHZ-04` (`F04-01`–`F04-06`)

Cada hallazgo de `CHZ-04` fue verificado directamente en código, diffs `f251363..HEAD`, scripts y metadatos PNG (sin abrir imágenes):

| ID | Estado | Verificación directa de Antigravity |
|---|---|---|
| **F04-01** | **RATIFIED_RESOLVED** | `tests/browser-qa-chz04.mjs` restaura `1440x900` antes de capturar la ficha. La evidencia histórica `evidence/chz-04/product-desktop.png` permanece sin sobrescribir (`390x844`) y `evidence/chz-05/product-desktop-corrected.png` registra dimensión IHDR verificada de `1440x900` (`101422 B`, SHA-256 `1A0341E5052293A350AF96BD81171556FA1CA6A9C286EAF0652DFC07BA401468`). |
| **F04-02** | **RATIFIED_RESOLVED** | `tests/validate-catalog.mjs:91,120-129` valida explícitamente `colecciones.html` (8 bloques `.family-block` y 22 `data-product-id`), `data-regular` en `joyeria.html` y `name="robots"` + `noindex` en las 22 fichas; `tests/validate-catalog.negative.mjs` detecta los 3 nuevos casos negativos (`colecciones incompletas`, `ficha sin noindex`, `joyeria sin data-regular`). |
| **F04-03** | **RATIFIED_RESOLVED** | `js/catalog/catalog-page.js:63-80` elimina `q`, `family`, `category`, `material`, `min`, `max`, `sort` con `history.replaceState` preservando otros parámetros (`utm_source=audit`); la bolsa hidrata precios canónicos exclusivamente desde `data/products.json` (`js/commerce/quote-builder.js`). |
| **F04-04** | **RATIFIED_RESOLVED** | `joyeria.html:75` actualiza la opción a `"Todas"`, `css/pages/catalog.css:28-32,64-72` aplica `min-height: var(--tap-min)` a `.family-nav a, .crumb a` y fondo explícito `var(--color-bg-elevated)` / `#392d2d` a `<select>` y `<option>`. |
| **F04-05** | **RATIFIED_RESOLVED** | `docs/status.md` sincroniza SHAs y estados de fase; `README.md` documenta `node scripts/generate-catalog-pages.mjs` como herramienta local de regeneración (no compilación obligatoria). |
| **F04-06** | **RATIFIED_RESOLVED** | `tests/browser-qa-chz04.mjs` automatiza `price-desc`, `name`, rango `400000..500000`, `xss` y preservación de `utm_source` tras reset, con resultados ratificados en `evidence/chz-05/catalog-regression/browser-results.json`. |

---

## 4. Integridad Comercial y Fuente Única

Verificado mediante inspección directa y script aislado Node sobre `data/products.json`, `data/commerce-config.json` y `js/commerce/quote-builder.js`:

- **`products.json`:** exactamente `22` productos, `8` familias artísticas, `22` fichas HTML en `productos/*.html`.
- **Fuente única de precios:** la bolsa almacena únicamente `{ productId, quantity, variantId: null, size: null }` y `hydrateLines()` resuelve `unitPrice: product.launchPrice` y `regularPrice: product.regularPrice` directamente desde `data/products.json`. No existe una segunda lista de precios en el módulo de bolsa.
- **Matriz documental:** las `22` parejas `launchPrice / regularPrice` coinciden al `100 %` con la matriz autorizada (`COP` enteros), `promotionStatus: "unconfirmed"`, `availability: "unknown"` y `sizes: []`.
- **Tratamiento comercial en UI:** `bolsa.html`, el drawer lateral y el texto de cotización etiquetan explícitamente los importes como **"Subtotal documental"** / **"Subtotal documental estimado"**, incluyen `priceDisclaimer` (*"Precios en COP según inventario documental de Amanecer. La vigencia de la tarifa de lanzamiento no está confirmada. Esta selección no equivale a una compra ni garantiza stock."*) y no afirman compra completada, pago procesado, reserva ni envío confirmado.
- **Origen documental PDF:** continúa ausente (`ORIGINAL_SOURCE_VERIFICATION: NOT_VERIFIABLE`).

---

## 5. Resultados de Cálculos Monetarios

Verificados directamente por Antigravity tanto en módulo Node aislado (`js/bag/calculator.js`, `js/commerce/quote-builder.js`) como en flujo vivo sobre Chrome Headless CDP (`bolsa.html`):

| Caso / Prueba | Resultado observado | Verificación |
|---|---|---|
| **Caso A:** Flor de frailejón (`417568`) × 1 + Luna llena (`389642`) × 1 | **`807210` COP** (`$ 807.210`) | Node + CDP vivo |
| **Caso B:** Flor de frailejón × 2 (`835136`) + Luna llena × 1 (`389642`) | **`1224778` COP** (`$ 1.224.778`) | Node + CDP vivo |
| **Caso C:** Eliminar Flor de frailejón (queda Luna llena × 1) | **`389642` COP** (`$ 389.642`) | Node + CDP vivo |
| **Caso D:** Vaciar bolsa | **`0` unidades / `0` COP** (`"Sin subtotal. La selección está vacía."`) | Node + CDP vivo |
| **Máximo por línea (`maxLineQuantity = 20`)** sobre Brazalete jardín de plata (`619097`) | **`12381940` COP** | Node aislado |
| **22 piezas × 20 unidades simultáneas** | **`145025900` COP** (`Number.isSafeInteger === true`) | Node aislado |
| **Overflow `lineAmount(Number.MAX_SAFE_INTEGER, 2)`** | Lanza `Error: line amount exceeds safe integer range` | Node aislado |
| **Cantidad negativa `lineAmount(1000, -1)`** | Lanza `Error: quantity is not a safe integer` | Node aislado |
| **Importes `NaN` / `Infinity` en `subtotal()`** | Lanza `Error: unitPrice is not a safe integer` | Node aislado |
| **Precio manipulado en `LocalStorage` (`price: 1, launchPrice: 1`)** | Ignorado; hidratado a `417568 COP` | Node aislado |

---

## 6. Persistencia Local (`chiezue:bag:v1`)

Contrato verificado en `js/bag/store.js` y reproducido en entorno Node aislado (13 casos):

- **Esquema persistido:** `{ version: 1, items: [{ productId, quantity, variantId: null, size: null }] }`. No almacena precios, nombres personales, teléfonos, direcciones ni datos de pago.
- **Casos reproducidos directamente por Antigravity:**
  1. JSON corrupto (`"{broken"`) → recuperación segura a selección vacía (`items: []`).
  2. Esquema inválido (`version: 2`, `items: "bad"`) → recuperación a `items: []`.
  3. `productId` inexistente (`"pieza-inventada"`) → excluido al hidratar con advertencia en `warnings`.
  4. Cantidades negativas (`-3`), cero (`0`), decimales (`1.5`), excesivas (`25`), `"abc"` y `null` → descartadas (`items: []`).
  5. Líneas repetidas del mismo producto (`12 + 15`) → fusionadas y acotadas a `maxLineQuantity = 20`.
  6. Producto eliminado de `products.json` → excluido al hidratar con advertencia legible.
  7. Precio manipulado + propiedades extra (`price`, `launchPrice`, `email`, `address`) → precio ignorado y propiedades inesperadas eliminadas al leer y al reescribir.
  8. Fallo de acceso a `LocalStorage` (`SecurityError` / `QuotaExceeded`) → fallback en memoria (`store.add(..., 2)` → `count() === 2`) sin lanzar excepción no controlada. **Limitación documentada:** el fallback en memoria vive únicamente en la instancia de pestaña actual y **no persiste** entre recargas de página ni entre pestañas.
  9. Intento de inyección HTML en `store.add("<script>...", 1)` → rechazado (`{ ok: false, reason: "invalid-id" }`). *Nota menor (`F05-02`):* `readRaw()` (`js/bag/store.js:57`) no filtra `/[<>]/` al leer directamente del JSON almacenado; aun así, `hydrateLines()` descarta todo `productId` ausente del catálogo y la UI usa `textContent`, impidiendo ejecución HTML.

---

## 7. Sincronización Entre Pestañas

Reproducido directamente por Antigravity mediante **dos pestañas independientes** en Chrome Headless CDP sobre `http://127.0.0.1:4173`:

1. **Pestaña 1 (`joyeria.html`):** tras limpiar `localStorage`, se agregaron 2 unidades (`anillo-flor-de-frailejon` + `anillo-luna-llena`) → contador global **`2`**.
2. **Pestaña 2 (`bolsa.html`):** abrió leyendo contador inicial **`2`**.
3. **Pestaña 2 (`bolsa.html`):** incrementó Flor de frailejón → Pestaña 1 actualizó su contador a **`3`** automáticamente vía evento `storage` (`window.addEventListener("storage", ...)`).
4. **Pestaña 1 (drawer en `joyeria.html`):** eliminó Luna llena → Pestaña 2 actualizó automáticamente a **`2` unidades**, **`1` línea** y **`Subtotal documental estimado: $ 835.136`**.

- **Alcance real:** `LocalStorage` + evento `storage` entre documentos del mismo origen provee sincronización observable en operación normal entre pestañas; no ofrece bloqueo transaccional ni atomicidad ante escrituras estrictamente simultáneas en dos pestañas (limitación inherente a `Web Storage API`).

---

## 8. Accesibilidad (`<dialog>`, Foco y Menú Móvil)

Reproducido directamente en Chrome Headless CDP a `1440x900` y `390x844`:

- **Drawer modal (`<dialog data-bag-drawer>`):** se abre mediante `showModal()`, traslada el foco inicial al botón de cierre (`[data-bag-close]`) dentro del diálogo, se cierra con el botón `"Cerrar"` o la tecla `Escape`, y restaura el foco al disparador cuando este recibió foco previo (`focusBackToBtn: true` tras `b.focus(); b.click()`).
  - *Observación `F05-03` (`P2`):* `init.js:246` usa `openDrawer(document.activeElement)` al pulsar `"Añadir a consulta"`. En navegadores/clics donde un `<button>` no adquiere `document.activeElement` antes del `click`, `lastFocus` apunta a `document.body` (explicando `afterEsc.focus: false` en el reporte previo de Cursor). Conviene pasar el botón disparador explícitamente (`openDrawer(button)`).
- **Conflicto menú móvil vs bolsa lateral (`390x844`):**
  1. Al abrir el menú móvil (`navOpen: true`, `main.inert = true`) y pulsar `[data-bag-link]`, `init.js` y `main.js` cierran limpiamente el menú (`navOpen: false`, `nav.is-open: false`, `main.inert: false`) antes de abrir `<dialog>` (`drawerOpen: true`).
  2. Al cerrar `<dialog>` con `Escape`, `drawerOpen: false`, `main.inert: false` y el foco vuelve a `[data-bag-link]`.
  3. Al abrir el menú móvil con el drawer abierto, `main.js:56-57` cierra el drawer antes de abrir el menú; al cerrar el menú no queda ni `nav-open` ni `inert` bloqueados.
- **Accesibilidad básica en `bolsa.html` y catálogo:** controles nativos `<button>`/`<a>`/`<input type="number">` con `aria-label`, regiones `aria-live="polite"`, sin captura de datos personales.

---

## 9. Pruebas Negativas, Seguridad e Integridad ante Fallos

### 9.1 Pruebas de terminal ejecutadas directamente por Antigravity
- `node tests/check-stack.mjs` → **PASS (`EXIT 0`)**.
- `node tests/check-markup.mjs` → **PASS (`EXIT 0`)**.
- `node tests/validate-catalog.mjs` → **PASS (`EXIT 0`)**.
- `node tests/validate-catalog.negative.mjs` → **PASS (`EXIT 0`)**, `9/9` mutaciones detectadas.
  - **Explicación de diferencia (`9` vs `11` de `CHZ-04`):** la suite versionada `validate-catalog.negative.mjs` amplió sus casos base de `6` a **`9`** incorporando los `3` casos de `F04-02` (`colecciones incompletas`, `ficha sin noindex`, `joyeria sin data-regular`). En la auditoría `CHZ-04`, Antigravity había ejecutado adicionalmente `5` mutaciones externas en `os.tmpdir()` (`familia inexistente`, `relacionado inválido`, `moneda USD`, `discrepancia HTML vs JSON` y `alteración idéntica contra expectedPrices`), totalizando `6 + 5 = 11` en aquel informe. Son conjuntos distintos, no pérdida de cobertura.
- `node --check` sobre los **`18` módulos JS** (`js/main.js`, `js/bag/*.js`, `js/catalog/*.js`, `js/commerce/*.js`, `js/motion/*.js`, `js/scenes/controller.js`) → **PASS (`EXIT 0`)**.

### 9.2 Seguridad y fallos inducidos (reproducidos en Node y CDP)
- **Escaneo estático (`js/bag/*`, `js/commerce/*`):** cero usos de `eval`, `new Function`, `innerHTML`, `outerHTML` o `insertAdjacentHTML`; la única URL externa es la plantilla controlada `https://wa.me/${config.whatsappNumber}?text=...` en `js/commerce/whatsapp.js:16` condicionada a `isWhatsAppEnabled(config)`.
- **Inyección HTML en vivo via `localStorage` (`bolsa.html` en CDP):** se inyectó `productId: '<img src=x onerror="window.__xss=1">'`; resultado: `lines: 0`, `injectedImgs: 0`, advertencia controlada *"Una pieza de la selección ya no figura en el catálogo vigente."* sin ejecución de script.
- **Fallo inducido de red (`Fetch.failRequest` en CDP):**
  - Fallo de `products.json` en `bolsa.html`: muestra advertencia legible, subtotal `"Sin subtotal. La selección está vacía."`, `quote-preview` sin cotización falsa, `[data-quote-copy].disabled === true`, `[data-whatsapp-link][aria-disabled="true"]` y navegación intacta (`5` enlaces).
  - Fallo de `commerce-config.json` en `bolsa.html`: WhatsApp permanece `aria-disabled="true"` con `href: null` y navegación intacta.

---

## 10. Estado de `B19` — Copia al Portapapeles

- **Evidencia previa de Cursor (ratificada como caso negativo sin permiso):** en `evidence/chz-05/browser-results.json`, sin concesión de permisos en headless, `navigator.clipboard.writeText` rechazó la promesa y la interfaz mostró el error real `"No fue posible copiar. Seleccione el texto de la solicitud."` sin falsos positivos (`copyStatus: "NOT VERIFIABLE"`).
- **Reproducción directa de Antigravity en CDP con contexto seguro (`http://localhost:4173/bolsa.html`, `isSecureContext: true`):**
  1. Se concedieron permisos CDP `Browser.grantPermissions(["clipboardReadWrite", "clipboardSanitizedWrite"])` para `http://localhost:4173`.
  2. Se desplazó `[data-quote-copy]` al viewport y se envió un clic real de ratón (`Input.dispatchMouseEvent` pressed/released) para satisfacer activación de usuario.
  3. **Resultado observado:** `[data-quote-status]` mostró **`"Solicitud copiada."`** y `await navigator.clipboard.readText()` devolvió `417` caracteres frente a los `404` de `[data-quote-preview]` (diferencia exclusiva de `13` saltos normalizados a CRLF `\r\n` por el portapapeles de Windows; **`normalizedMatch: true`**).
- **Alternativa manual:** el bloque `<pre class="quote-preview" data-quote-preview>` presenta `user-select: auto` y texto completo legible y seleccionable manualmente si `Clipboard API` falla o el contexto no es seguro.
- **Clasificación final:** **`B19: PASS`** (verificado en entorno local `localhost` con activación de usuario y permisos CDP; caso negativo sin permiso ratificado sin éxito falso).

---

## 11. Adaptador WhatsApp y Canal Comercial

Verificado en `data/commerce-config.json`, `js/commerce/whatsapp.js` y `js/bag/init.js`:

- **Configuración viva (`data/commerce-config.json`):** `whatsappNumber: null`, `whatsappConfirmed: false`, `whatsappEnabled: false`. No existe número ficticio ni enlace activo hacia `wa.me` o terceros (`aria-disabled="true"`, `href: null` en vivo).
- **Pruebas sintéticas aisladas en Node (`buildWhatsAppUrl`, `validateWhatsAppNumber`):**
  - Número válido `573001112233` + `whatsappEnabled: true` + `whatsappConfirmed: true` + acentos y saltos de línea → genera `https://wa.me/573001112233?text=...` con `%C3%B3` (`frailejón`) y `%0A` codificados mediante `encodeURIComponent`.
  - Bloquea (`null`) cuando `whatsappConfirmed: false`, `whatsappEnabled: false`, número con inyección (`573001112233?evil=1`), prefijo `+` (`+573001112233`), longitud fuera de `10..15` dígitos (`5712345`, `5730011122334455`) o mensaje vacío `""`.
  - *Nota menor (`F05-04` P3):* `buildWhatsAppUrl(cfg, "   ")` devuelve URL con espacios en blanco si se invoca directamente sin `trim()`; en la UI real `init.js` pasa el texto no vacío de `buildQuoteText()`, por lo que no se manifiesta en uso normal.
- **Estado:** `WHATSAPP_ADAPTER: IMPLEMENTATION_RATIFIED`, `WHATSAPP_LIVE_CHANNEL: DISABLED_PENDING_CONFIGURATION`.

---

## 12. Regresiones (Catálogo y Motion Engine) y Evidencias Multimedia

### 12.1 Regresión obligatoria de Motion Engine (`index.html`) — Reproducida directamente en CDP
- **Inicialización:** `html.js-motion === true`, `data-motion-status === "ready"`, `data-motion-attached === "true"`.
- **Animación WAAPI real a `120 ms` de pulsar `[data-scene-next]`:** `document.getAnimations()` devolvió `7` animaciones activas (`playState: "running"`): `jewel-frame` con `opacity: "0.133349"` y `transform: "matrix(0.987, 0, 0, 0.987, 0, -8.6665)"`, más las `6` capas ambientales (`bg`, `depth`, `landscape`, `texture`, `ambient`, `light`) con opacidades `0.905103` y `0.944794`.
- **Estado final tras transición:** `.hero.is-transitioning === false`, `opacity: "1"`, `Anillo espejo de laguna` sincronizado.
- **Sincronización de 4 escenas:** `0` Frailejón (`417568`, `opacity: "1"`), `1` Espejo de laguna (`406219`, `opacity: "1"`), `2` Luna llena (`389642`, `opacity: "1"`), `3` Sol de sabana (`421132`, `opacity: "1"`).
- **CTA `[data-add-scene-to-bag]` desde hero:** agrega la escena confirmada sin bloquear ni interferir con el hero (`drawerOpen: true`, subtotal actualizado).
- **Estabilidad y módulos:** `rapid10` (`leftover: 0`, `opacity: "1"`, última escena `"Dije sol de sabana"`), `A08` swipe táctil CDP (`Anillo flor de frailejón` → `Anillo espejo de laguna`, `opacity: "1"`), `A11` scroll reveal (`4/4` elementos con `.is-revealed` y `opacity: "1"`), `prefers-reduced-motion: reduce` (`anims: 0`, `status: "ready"`, escena actualizada), `consoleErrors: []`, `failedRequests: []`.

### 12.2 Regresión del catálogo y rutas HTTP
- Ratificada en JSON (`evidence/chz-05/catalog-regression/browser-results.json`, `regression-results.json`): `22` tarjetas, `8` familias, búsqueda, filtros combinados, ordenamiento (`price-asc`, `price-desc`, `name`), rango `400000..500000`, `22` fichas sin `missingPages`, menú móvil, `consoleErrors: []`, `failed: 0`.
- HTTP verificado directamente (`fetch` local): `200` en `/bolsa.html`, `/css/pages/bag.css`, `/data/commerce-config.json`, `/js/bag/store.js`, `/js/bag/calculator.js`, `/js/bag/init.js`, `/js/commerce/quote-builder.js`, `/js/commerce/whatsapp.js`; `404` en `/ruta-inexistente-audit`.

### 12.3 Metadatos de evidencias (existencia, tamaño, IHDR PNG y SHA-256 — sin abrir imágenes)
- **`evidence/chz-05/`:**
  - `bag-drawer-desktop.png` (`115541 B`, `1440x900`, `3955C7EF777A04E8423ECD686A4D5EB4DFD7201386A905957D898AF6F075B7EE`)
  - `bag-drawer-mobile.png` (`49511 B`, `390x844`, `FCAD38BB5C6C16F95F1023FDDDF6BBAC582247D17D7ABF8B2BA1FC4FA34A6C99`)
  - `bag-empty-desktop.png` (`90366 B`, `1440x900`, `6F7A8E1BB1132517F9253F003A3BDD0EDD36A04F2D41422E0E752A3D4A01EB42`)
  - `bag-page-desktop.png` (`93713 B`, `1440x900`, `FA72454C1FECEA97A29A537467B2D89DB55C9B3C62B83A0C6BFB3566CD7191B8`)
  - `bag-page-mobile.png` (`44644 B`, `390x844`, `0BF74FC972E7DA6A34D7E251650A386D1ED48D47BD8A5EF73E6126B06D8FB5A4E`)
  - `product-desktop-corrected.png` (`101422 B`, `1440x900`, `1A0341E5052293A350AF96BD81171556FA1CA6A9C286EAF0652DFC07BA401468`)
  - `quote-preview.png` (`77255 B`, `1440x900`, `A90E2E5F8B04A5459B9F2251650BAD262452B4E54C23B2E3A43A46764D7BC8B4`)
- **`evidence/chz-05/catalog-regression/` (`7` PNG):** todos `1440x900` (desktop) y `390x844` (móvil), sin archivos de cero bytes.
- **`evidence/chz-05/motion-regression/` (`8` PNG):** `desktop-*.png` en `1440x900`, `mobile-*.png` en `390x844`, más `browser-results.json`, `concurrency-results.json`, `fallback-results.json`, `gesture-results.json`, `initialization-results.json`, `motion-results.json`, `scroll-reveal-results.json`.

---

## 13. Hallazgos de `CHZ-05` por Severidad (`0 P0`, `1 P1`, `2 P2`, `3 P3`)

| ID | Sev. | Archivo / Línea | Descripción verificada en auditoría | Remediación / Acción |
|---|---|---|---|---|
| **F05-01** | **P1 (Alto — Bloqueante)** | `css/pages/bag.css:31-44`, `tests/browser-qa-chz05.mjs` | **Overflow horizontal responsive en bolsa poblada:** `.bag-line` usa `display: flex` sin `flex-wrap: wrap` ni apilamiento móvil; al tener piezas cargadas, `bolsa.html` desborda horizontalmente en **`360 px` (`scrollWidth: 518 px`)**, **`390 px` (`518 px`)** y **`430 px` (`518 px`)** por `.bag-line-side` (`right: 518`), y el diálogo `.bag-drawer` desborda internamente tanto en **`360 px` (`scrollWidth: 518 > clientWidth: 322`)** como en **`1440 px` (`scrollWidth: 525 > clientWidth: 448`)**, recortando el importe y el botón `"Eliminar"`. Según `AGENTS.md` §5, el overflow responsive tiene severidad **Alto** e impide aprobación. La suite `browser-qa-chz05.mjs` dio falso verde porque vació la bolsa antes de medir `overflow` y no midió `drawer.scrollWidth > drawer.clientWidth`. | **CHZ-05-R1 obligatorio:** permitir `flex-wrap: wrap` (o layout apilado/`grid` en móvil y dentro de `.bag-drawer`), `min-width: 0` en hijos flex y probar `overflowX` con bolsa poblada en `bolsa.html` (`360–1920 px`) y dentro de `.bag-drawer`. |
| **F05-02** | **P2** | `js/bag/store.js:57` | `add()` rechaza `/[<>]/.test(productId)`, pero `readRaw()` acepta cualquier string no vacío desde `LocalStorage` (mitigado por búsqueda en `products.json` y renderizado por `textContent`). | Añadir rechazo de `/[<>]/` también en `readRaw()`. |
| **F05-03** | **P2** | `js/bag/init.js:241-247` | `addProduct()` llama `openDrawer(document.activeElement)` en lugar de recibir el botón disparador explícitamente; si un clic no enfoca primero el botón (observado en el reporte de Cursor), `Escape` no devuelve el foco al botón. | Pasar `button` explícito desde `bindAdds()` a `addProduct(id, button)`. |
| **F05-04** | **P3** | `js/commerce/whatsapp.js:15` | `buildWhatsAppUrl(config, "   ")` devuelve URL cuando el texto es solo espacios en blanco (`!message` es `false`). En la UI está mitigado por `buildQuoteText()`. | Cambiar guarda a `typeof message !== "string" || !message.trim()`. |
| **F05-05** | **P3** | `tests/browser-qa-chz05.mjs:211-213` | El script QA solo registra `Runtime.exceptionThrown` (sin `Log.entryAdded` de nivel `error`) ni automatiza `Fetch.failRequest` para `products.json` / `commerce-config.json`. | Incorporar en `browser-qa-chz05.mjs` / `CHZ-07`. |
| **F05-06** | **P3** | `js/commerce/quote-builder.js`, `index.html`, `404.html` | Nota de alcance para `CHZ-06`/`CHZ-07`: evaluar si mostrar subtotal regular junto al de lanzamiento mientras `promotionStatus === "unconfirmed"`, y definir manejo explícito de `robots`/`noindex` durante `CHZ-06`. | Evaluar en diseño de `CHZ-06` y `CHZ-07`. |

---

## 14. Matriz de Aceptación `B01–B31` Ratificada

| ID | Criterio | Estado final | Origen de evidencia |
|---|---|---|---|
| **B01** | Arquitectura nativa (`ADR-002`) | **PASS** | Ejecución directa (`check-stack.mjs`, 18 módulos `node --check`) |
| **B02** | Fuente comercial única (`products.json`) | **PASS** | Verificación directa Node (22 precios COP intactos) |
| **B03** | Selección desde catálogo | **PASS** | Reproducido directo CDP (`joyeria.html` → drawer `count: 1`) |
| **B04** | Selección desde fichas | **PASS** | Reproducido directo CDP (`anillo-luna-llena.html` → `count: 2`) |
| **B05** | Cantidades validadas (`1..20`) | **PASS** | Reproducido directo Node (negativos, `0`, decimales, `25`, `"abc"`, `null`) |
| **B06** | Productos repetidos | **PASS** | Reproducido directo Node (fusión y tope `20`) + CDP |
| **B07** | Eliminar y vaciar | **PASS** | Reproducido directo CDP (`remove` → Caso C, `clear` → Caso D) |
| **B08** | Persistencia local y recarga | **PASS** | Reproducido directo CDP (`bolsa.html` recarga mantiene 2 líneas) |
| **B09** | JSON corrupto / esquema inválido | **PASS** | Reproducido directo Node + CDP XSS en `LocalStorage` |
| **B10** | Sin `LocalStorage` (fallback memoria en pestaña) | **PASS** | Reproducido directo Node (`ThrowingStorage` no falla; no persiste entre recargas) |
| **B11** | Subtotales exactos COP | **PASS** | Reproducido directo Node + CDP (Casos A, B, C, D y overflow) |
| **B12** | Precios documentales identificados | **PASS** | Reproducido directo CDP (`priceDisclaimer` + "Subtotal documental") |
| **B13** | Bolsa lateral accesible (`<dialog>`) | **PASS** | Reproducido directo CDP (`showModal`, `Escape`, retorno de foco) |
| **B14** | Página resumen `bolsa.html` | **PASS** | Reproducido directo CDP + HTTP `200` |
| **B15** | Contador global en header | **PASS** | Reproducido directo CDP (`hidden` en 0, `1 → 2 → 3`) |
| **B16** | Persistencia entre páginas | **PASS** | Reproducido directo CDP (`joyeria` → ficha → `bolsa` → `index`) |
| **B17** | Sincronización entre pestañas | **PASS** | Reproducido directo CDP en 2 pestañas reales (`storage` event bidireccional) |
| **B18** | Generador de solicitud de cotización | **PASS** | Reproducido directo Node + CDP (acentos, saltos, advertencia legal) |
| **B19** | Copia al portapapeles | **PASS** | Reproducido directo CDP en `localhost` con permisos + caso negativo de Cursor sin falsos positivos + `<pre>` seleccionable |
| **B20** | Adaptador WhatsApp (`wa.me`) | **PASS** | Reproducido directo Node con configuración sintética válida e inválida |
| **B21** | Canal WhatsApp real deshabilitado | **PASS** | Verificado directo en `commerce-config.json` y CDP (`aria-disabled="true"`, `href: null`) |
| **B22** | Sin datos personales en almacenamiento | **PASS** | Reproducido directo Node (solo `{ productId, quantity, variantId, size }`) |
| **B23** | Pruebas negativas y fallos inducidos | **PASS** | Reproducido directo Node (13 casos) + CDP (`Fetch.failRequest` y XSS) |
| **B24** | Regresión catálogo (`CHZ-04`) | **PASS** | Ejecución directa (`validate-catalog`, `negative` 9/9) + evidencia ratificada `evidence/chz-05/catalog-regression/` |
| **B25** | Regresión Motion Engine (`CHZ-03`) | **PASS** | Reproducido directo CDP (WAAPI mid `0.133349`, A08, A11, reduced, rapid10) + `motion-regression/` |
| **B26** | Responsive sin overflow horizontal | **FAIL** | **Reproducido directo CDP (`F05-01`):** `bolsa.html` poblada desborda en `360/390/430 px` (`518 px`) y `.bag-drawer` desborda en móvil (`518 > 322`) y desktop (`525 > 448`). (`NOT RUN`: verificación visual estética de PNGs). |
| **B27** | Navegación y foco entre overlays | **PASS** | Reproducido directo CDP a `390x844` (menú móvil ↔ drawer sin `inert` ni `nav-open` trabados) |
| **B28** | Cierre de hallazgos `F04-01`–`F04-06` | **PASS** | Verificación directa de diffs, validadores y metadatos PNG (`1440x900` corregido) |
| **B29** | `noindex` en fichas y `bolsa.html` | **PASS** | Verificación directa (`25/27` HTML con `noindex`; ver §15 para `CHZ-06`) |
| **B30** | Sin merge, push ni publicación | **PASS** | Verificación directa Git (`status` limpio, sin remotos, `NO_PUBLICABLE`) |
| **B31** | Control de alcance MVP | **PASS** | Sin pasarela de pago, cuentas, backend ni número WhatsApp inventado |

---

## 15. Riesgos Pendientes, Activos Heredados y Preparación para `CHZ-06` (SEO)

### 15.1 Hallazgos heredados abiertos (bloquean producción `CHZ-08`, no bloquean desarrollo local tras remediar `F05-01`)
- `F00-01`, `F00-04`, `F02-04 (f)`, PDF original ausente (`ORIGINAL_SOURCE_VERIFICATION: NOT_VERIFIABLE`), referencias visuales ausentes (`VISUAL_REFERENCE_FIDELITY: NOT_VERIFIABLE`), aprobación visual humana pendiente (`VISUAL_APPROVAL: PENDING_HUMAN_REVIEW`), fotografías oficiales pendientes, materiales de `18` piezas pendientes, categoría de `3` piezas pendiente, tallas, stock, vigencia promocional, número oficial de WhatsApp, dominio oficial y textos legales.
- Pruebas diferidas a **`CHZ-07`** / entorno físico (`NOT RUN`): medición real de `FPS`, prueba integral de `visibilitychange` en pestaña oculta y validación en teléfonos físicos.

### 15.2 Diagnóstico de preparación para `CHZ-06` (SEO y Search Readiness)
Inventario medido directamente sobre los **`27` archivos HTML** existentes (`index.html`, `joyeria.html`, `colecciones.html`, `bolsa.html`, `404.html` y `22` fichas `productos/*.html`):
- **`<title>` único y `<h1>` único:** `27 / 27` páginas.
- **`<meta name="description">`:** `26 / 27` páginas (solo falta en `404.html`, comportamiento estándar).
- **`<meta name="robots" content="noindex, nofollow">`:** presente en **`25 / 27`** páginas (`joyeria.html`, `colecciones.html`, `bolsa.html` y `22` fichas). **`index.html` y `404.html` no tienen `noindex` actualmente** (importante en `CHZ-06`: mientras no exista dominio oficial ni activos publicables, mantener protección de no-indexación si se previsualiza externamente y no publicar `sitemap.xml`/`robots.txt` productivos con dominio inventado).
- **Pendientes estructurales para `CHZ-06`:** `rel="canonical"` (`0 / 27`), datos estructurados JSON-LD `Product`/`Organization`/`BreadcrumbList` (`0 / 27`), `sitemap.xml` (`false`), `robots.txt` (`false`), Open Graph y definición de URL base oficial cuando el Responsable Humano provea el dominio.

---

## 16. Decisión Técnica Final y Correcciones Mínimas para `CHZ-05-R1`

Debido al hallazgo **`F05-01` (P1 / Alto — `B26: FAIL`)**, la implementación actual `0e348e2637b24b049ba739ed663f557a0c9cd9ca` / `3b90460bc043aa0472516fa10af0153249eaf5a2` **no puede aprobarse ni avanzar a `CHZ-06`** hasta corregir el desbordamiento horizontal de `.bag-line` en móvil y dentro de `.bag-drawer`.

### Alcance mínimo quirúrgico requerido para `CHZ-05-R1`
1. **`css/pages/bag.css`:** permitir ajuste de línea (`flex-wrap: wrap` o `grid`) en `.bag-line` y `.bag-line > div` (`min-width: 0`) para que ni `bolsa.html` (`360–430 px`) ni `.bag-drawer` (`360 px` y `1440 px`) excedan el ancho disponible (`scrollWidth <= clientWidth`), además de corregir `F05-02` (`store.js`) y `F05-03` (`init.js`) en el mismo commit focalizado si se desea.
2. **`tests/browser-qa-chz05.mjs`:** medir `overflow` de `bolsa.html` en los `7` viewports **con piezas de nombre extenso cargadas** (no con bolsa vacía) y verificar `drawer.scrollWidth <= drawer.clientWidth` con `.bag-drawer` poblado en móvil (`360 px`) y desktop (`1440 px`); almacenar evidencias de remediación en `evidence/chz-05-r1/` preservando `evidence/chz-05/`.

```text
CHZ-05: FAIL_REMEDIATION_REQUIRED
BLOCKING_FINDINGS: F05-01 (P1/Alto, B26 responsive overflow on populated bolsa.html and .bag-drawer)
SHOPPING_BAG: CORE_FLOW_VERIFIED_WITH_RESPONSIVE_OVERFLOW_DEFECT
QUOTE_WORKFLOW: RATIFIED
B19_CLIPBOARD: PASS
BAG_VALIDATION: PASS
CATALOG_REGRESSION: PASS
MOTION_ENGINE_REGRESSION: PASS
BROWSER_QA: FAIL_ON_B26
WHATSAPP_ADAPTER: IMPLEMENTATION_RATIFIED
WHATSAPP_LIVE_CHANNEL: DISABLED_PENDING_CONFIGURATION
VISUAL_APPROVAL: PENDING_HUMAN_REVIEW
VISUAL_REFERENCE_FIDELITY: NOT_VERIFIABLE
ORIGINAL_SOURCE_VERIFICATION: NOT_VERIFIABLE
PRODUCTION_STATUS: NO_PUBLICABLE
CHZ-06: BLOCKED_PENDING_CHZ_05_R1_REMEDIATION
```
