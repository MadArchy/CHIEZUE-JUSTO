# CHZ-04 — Matriz de aceptación

**SHA base ratificado:** `b11eba732f6c08cc5e48ff400e3565065ec22e47`  
**Rama:** `feat/chz-04-commercial-catalog`

| ID | Criterio | Estado | Evidencia |
|---|---|---|---|
| C01 | 22 productos | PASS | `validate-catalog.mjs` |
| C02 | 8 familias | PASS | `collections.json` + `colecciones.html` |
| C03 | IDs únicos | PASS | validador |
| C04 | Fuente central | PASS | `data/products.json` |
| C05 | Precios documentales | PASS | cotejo con `07_CATALOGO.md` |
| C06 | Categorías ambiguas | PASS | 3 `pending_confirmation` |
| C07 | Promoción no confirmada | PASS | `promotionStatus: unconfirmed` |
| C08 | Catálogo semántico | PASS | 22 `article` en `joyeria.html` |
| C09 | Búsqueda | PASS | `frailejon` → 1 pieza |
| C10 | Filtros | PASS | familia Flores = 3 |
| C11 | Orden | PASS | price-asc 181736… |
| C12 | Vacío | PASS | `catalog-empty-results.png` |
| C13 | 22 fichas | PASS | `productos/*.html` |
| C14 | JSON/HTML | PASS | validador |
| C15 | Enlaces | PASS | index, catálogo, fichas |
| C16 | Galerías | PASS | un placeholder; controles disabled |
| C17 | Relacionados | PASS | 3 en ficha frailejón |
| C18 | Escenas→fichas | PASS | `data-scene-product-link` |
| C19 | Motion Engine | PASS | `browser-qa-chz03` + hero `ready` |
| C20 | Menú/a11y | PASS | menú en catálogo móvil |
| C21 | Responsive | PASS | 7 viewports overflow X 0 |
| C22 | Validador detecta fallos | PASS | 6 casos negativos |
| C23 | Negativos verificados | PASS | `validate-catalog.negative.mjs` |
| C24 | SEO estructural | PASS | title, h1, meta, `noindex` |
| C25 | Placeholders | PASS | `data-placeholder` |
| C26 | Arquitectura nativa | PASS | `check-stack.mjs` |
| C27 | Sin publicación | PASS | sin merge/push |
| C28 | Alcance | PASS | sin bolsa/WhatsApp/pagos |
