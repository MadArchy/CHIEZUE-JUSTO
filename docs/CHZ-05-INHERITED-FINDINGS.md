# CHZ-05 — Registro de hallazgos heredados de CHZ-04

Fuente: [`CHZ-04-AUDIT-REPORT.md`](CHZ-04-AUDIT-REPORT.md). No se inventó el texto original.

## F04-01 — P2 — Evidencia de ficha desktop tomada a 390 px

**Descripción original:** `product-desktop.png` se capturó sin restaurar el viewport desde `390x844` móvil, produciendo un archivo idéntico (`826192D8…`) a `product-mobile.png`.

**Corrección:** `tests/browser-qa-chz04.mjs` restaura `1440×900` antes de la captura histórica futura. La evidencia equivocada **no se sobrescribió**. Nueva captura: `evidence/chz-05/product-desktop-corrected.png` (viewport observado `1440`).

**Evidencia:** `evidence/chz-05/browser-results.json` → `productViewport: 1440`.

**Estado final:** `RESOLVED` (evidencia corregida en CHZ-05; archivo histórico conservado).

## F04-02 — P2 — Cobertura incompleta de `validate-catalog.mjs`

**Descripción original:** no validaba `colecciones.html`, `data-regular` en `joyeria.html` ni `robots noindex, nofollow` por ficha.

**Corrección:** aserciones añadidas en `tests/validate-catalog.mjs`. Negativos: colecciones incompletas, ficha sin noindex, joyería sin `data-regular`.

**Evidencia:** `node tests/validate-catalog.mjs` → PASS; `validate-catalog.negative.mjs` → 9 casos detectados.

**Estado final:** `RESOLVED`.

## F04-03 — P2 — `resetAll()` y precios en CTA

**Descripción original:** `resetAll()` no limpia query params (`?family=…`); el CTA «Añadir a consulta» no incluye `data-regular-price` (la bolsa debe leer precios desde `products.json`).

**Corrección:** el reset elimina `q|family|category|material|min|max|sort` y conserva parámetros ajenos (`utm_source` verificado). La bolsa hidrata `launchPrice`/`regularPrice` solo desde `products.json`.

**Evidencia:** `catalog-regression/browser-results.json` → `resetUrl.family == null`, `utm == audit`; `validate-bag.mjs` «stored price ignored».

**Estado final:** `RESOLVED`.

## F04-04 — P2 — Etiqueta de categoría, contraste de `<select>`, tap de familias

**Descripción original:** opción «Todas las confirmadas» aunque incluye las 22 piezas; `background: transparent` en desplegables; `.family-nav a` sin `min-height` 44 px en móvil.

**Corrección:** etiqueta «Todas»; fondo explícito en `select`/`option`; `min-height: var(--tap-min)` en filtros de familia.

**Evidencia:** `joyeria.html` option Todas; `css/pages/catalog.css`.

**Estado final:** `RESOLVED`.

## F04-05 — P3 — SHA en status y README del generador

**Descripción original:** `docs/status.md` no incluye el SHA literal `f251363…`; `README.md` no documenta `scripts/generate-catalog-pages.mjs`.

**Corrección:** README ya documenta el generador. `status.md` registra SHA base `f2513631bc62aa0cfe47c5844f134b0422725598`, SHA documental `a614b8401d28730223a86424a00cec329a835f21` y SHA de implementación CHZ-05.

**Estado final:** `RESOLVED`.

## F04-06 — P3 — Huecos del browser QA de catálogo

**Descripción original:** CHZ-04 no automatizó `price-desc`, `name`, rango min/max, filtros combinados ni XSS (sí ejecutados por Antigravity).

**Corrección:** incorporado en `tests/browser-qa-chz04.mjs` y ejecutado hacia `evidence/chz-05/catalog-regression/` para no pisar evidencias históricas.

**Evidencia:** `sortedDesc`, `sortedName`, `range`, `xss.injected === false`, status PASS.

**Estado final:** `RESOLVED`.
