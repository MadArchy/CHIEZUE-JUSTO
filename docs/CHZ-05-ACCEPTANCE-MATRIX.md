# CHZ-05 — Matriz de aceptación

**SHA base aceptado:** `f2513631bc62aa0cfe47c5844f134b0422725598`  
**SHA documental CHZ-04:** `a614b8401d28730223a86424a00cec329a835f21`  
**SHA implementación CHZ-05:** `0e348e2637b24b049ba739ed663f557a0c9cd9ca`  
**Rama:** `feat/chz-05-shopping-bag-whatsapp`

| ID | Criterio | Estado | Evidencia |
|---|---|---|---|
| B01 | Arquitectura nativa | PASS | `tests/check-stack.mjs` |
| B02 | Fuente comercial única | PASS | bolsa lee `products.json`; 22 precios intactos |
| B03 | Selección desde catálogo | PASS | `afterCatalogAdd.count = 1` |
| B04 | Selección desde fichas | PASS | `pageState.lines = 2` |
| B05 | Cantidades validadas | PASS | `validate-bag.mjs` |
| B06 | Productos repetidos | PASS | incremento de línea |
| B07 | Eliminar y vaciar | PASS | `cleared = 0` |
| B08 | Persistencia local | PASS | recarga vacía tras `clear` |
| B09 | JSON corrupto | PASS | store → vacío |
| B10 | Sin LocalStorage | PASS | fallback memoria (unitario) |
| B11 | Subtotales exactos | PASS | 417568 + 389642 = 807210 |
| B12 | Precios documentales identificados | PASS | `bolsa.html` + `priceDisclaimer` |
| B13 | Bolsa lateral accesible | PASS | `<dialog>`, Escape cierra |
| B14 | Página resumen | PASS | `bolsa.html` |
| B15 | Contador global | PASS | badge 1 → 2 → 3 |
| B16 | Persistencia entre páginas | PASS | catálogo → ficha → bolsa |
| B17 | Sincronización entre pestañas | PASS | `tabSync.before 2 after 3` |
| B18 | Solicitud generada | PASS | `quote: true` |
| B19 | Copia de solicitud | NOT VERIFIABLE | headless: Clipboard API rechazada; UI muestra fallo real |
| B20 | Adaptador WhatsApp | PASS | sintético `wa.me` + `encodeURIComponent` |
| B21 | Canal real deshabilitado | PASS | `whatsappEnabled: false`, `aria-disabled` |
| B22 | Sin datos personales | PASS | esquema solo `productId`/`quantity` |
| B23 | Pruebas negativas | PASS | `negative-tests-results.json` |
| B24 | Regresión catálogo | PASS | `catalog-regression/` + validadores |
| B25 | Regresión Motion Engine | PASS | `motion-regression/` `BROWSER_QA_CHZ03 PASS` |
| B26 | Responsive | PASS | R1: bolsa poblada 360–1920 y drawer 360/1440 sin overflow (`evidence/chz-05-r1/`) |
| B27 | Navegación y foco | PASS | overlays no simultáneos; Escape |
| B28 | Hallazgos F04 | PASS | `CHZ-05-INHERITED-FINDINGS.md` |
| B29 | noindex | PASS | `bolsa.html` y fichas |
| B30 | Sin publicación | PASS | sin merge/push |
| B31 | Alcance | PASS | sin pagos, sin CHZ-06, sin número inventado |
