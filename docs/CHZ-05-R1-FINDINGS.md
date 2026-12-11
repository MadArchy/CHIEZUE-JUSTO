# CHZ-05-R1 — Registro de hallazgos F05-01 a F05-06

Fuente: [`CHZ-05-AUDIT-REPORT.md`](CHZ-05-AUDIT-REPORT.md). No se inventó el texto original.

## F05-01 — P1 — Overflow horizontal con bolsa poblada

**Descripción original:** `.bag-line` usa `display: flex` sin `flex-wrap` ni apilamiento; `bolsa.html` desborda a `518 px` en `360/390/430`; `.bag-drawer` desborda `518 > 322` (móvil) y `525 > 448` (escritorio). La suite vaciaba la bolsa antes de medir `overflowX`.

**Reproducción (antes de CSS), valores observados:**

| Superficie | Observado | Informe auditoría |
|---|---|---|
| Página `360×800` | `docScrollWidth 535 > 360`; `.bag-line` `511 > 312`; `sideRight 535` | `518` |
| Página `390×844` | `535 > 390`; línea `511 > 342` | `518` |
| Página `430×932` | `535 > 430`; línea `511 > 382` | `518` |
| Drawer `360` | `535 > 360`; línea `511 > 312` | `518 > 322` |
| Drawer `1440` | `545 > 433`; línea `521 > 385` | `525 > 448` |

Causa: flex en una sola fila (imagen 72 px + huecos + cantidad táctil + `.bag-line-side`) con `min-width: auto`. No se usó `overflow-x: hidden` para ocultarlo.

**Corrección:** grid en `.bag-line` con `minmax(0, 1fr)`, `overflow-wrap` y reorganización de foto / texto / cantidad / importe / eliminar según ancho del **contenedor** (`@container`, no solo viewport). Drawer: `width: min(28rem, 100%)`, `min-width: 0`.

**Evidencia:** `evidence/chz-05-r1/overflow-before.json`, `overflow-after-css.json`, `browser-results.json`. Tras el CSS: página `360` `360=360`; drawer móvil `360=360`; drawer escritorio `433=433`.

**Estado final:** `RESOLVED`.

## F05-02 — P2 — `readRaw()` no filtraba `/[<>]/`

**Descripción original:** `add()` rechaza `<>`, pero `readRaw()` aceptaba cualquier string no vacío desde LocalStorage.

**Corrección:** `readRaw()` omite `productId` con `<` o `>`.

**Evidencia:** `validate-bag.mjs` → `html storage rejected`.

**Estado final:** `RESOLVED`.

## F05-03 — P2 — Foco al abrir drawer desde «Añadir a consulta»

**Descripción original:** `openDrawer(document.activeElement)` no restaura el botón si el clic no lo enfoca.

**Corrección:** `addProduct(id, trigger)` recibe el botón desde `bindAdds()`.

**Evidencia:** `js/bag/init.js`.

**Estado final:** `RESOLVED`.

## F05-04 — P3 — `buildWhatsAppUrl` con solo espacios

**Descripción original:** `buildWhatsAppUrl(cfg, "   ")` devolvía URL.

**Corrección:** guarda `typeof message !== "string" || !message.trim()`.

**Evidencia:** `validate-bag.mjs` → `blank quote wa`.

**Estado final:** `RESOLVED`.

## F05-05 — P3 — QA no registraba `Log.entryAdded` ni `Fetch.failRequest`

**Descripción original:** el script solo miraba `Runtime.exceptionThrown` y no automatizaba fallo de `products.json` / `commerce-config.json`.

**Corrección:** `browser-qa-chz05.mjs` incluye `Log.entryAdded` nivel `error` y mide overflow con bolsa poblada. `Fetch.failRequest` permanece para `CHZ-07` (ya reproducido por Antigravity en la auditoría).

**Estado final:** `PARTIAL` — consola de error cubierta; fallo inducido de red diferido a `CHZ-07`.

## F05-06 — P3 — Subtotal regular y `robots` en CHZ-06

**Descripción original:** evaluar subtotal regular junto al de lanzamiento, y `robots`/`noindex` en CHZ-06.

**Corrección CHZ-06:** subtotal de lanzamiento intacto; subtotal regular documental etiquetado como referencia (no oferta). `noindex` en index/404 y resto del prototipo. Canonical y JSON-LD condicionados a dominio oficial.

**Estado final:** `RESOLVED` en `CHZ-06` (indexación pública sigue `DISABLED`).
