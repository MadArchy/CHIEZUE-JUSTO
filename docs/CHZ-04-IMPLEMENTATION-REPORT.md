# CHZ-04 — Informe de implementación (catálogo comercial)

```text
CHZ-04: IMPLEMENTED_AWAITING_AUDIT
CATALOG: 22_PRODUCTS_IMPLEMENTED
PRODUCT_PAGES: 22_IMPLEMENTED
CATALOG_VALIDATION: PASS
MOTION_ENGINE_REGRESSION: PASS
BROWSER_QA: PASS
VISUAL_APPROVAL: PENDING_HUMAN_REVIEW
VISUAL_REFERENCE_FIDELITY: NOT_VERIFIABLE
PRODUCTION_STATUS: NO_PUBLICABLE
CHZ-05: BLOCKED_PENDING_AUTHORIZATION
```

- **Autorización:** `AUTHORIZE_CHZ_04_COMMERCIAL_CATALOG_IMPLEMENTATION`
- **Rama:** `feat/chz-04-commercial-catalog`
- **SHA CHZ-03-R1 ratificado:** `b11eba732f6c08cc5e48ff400e3565065ec22e47`
- **SHA documental ratificación:** `85cfa7a9bae2782deaa4a3bcee782e08043f9709`
- **Fecha:** 2026-12-11

`referencias/` y `catalogo-amanecer.pdf` no existen. Inventario tomado de `docs/07_CATALOGO.md`. No se afirma fidelidad fotográfica.

## Entrega

- `data/products.json` — 22 piezas, precios COP documentales
- `data/collections.json` — 8 familias
- `joyeria.html` — catálogo semántico + búsqueda/filtros/orden
- `colecciones.html` — navegación por familias
- `productos/<slug>.html` — 22 fichas
- `js/catalog/*` — filtro local, hidratación de escenas
- `css/pages/catalog.css`
- `tests/validate-catalog.mjs` + pruebas negativas aisladas
- `tests/browser-qa-chz04.mjs`
- Adaptación mínima del controlador: `hydrate-scene.js` + `data-scene-product-link`

## Limitaciones abiertas

- PDF ausente: descripciones/materiales de 18 piezas pendientes
- Categorías de peces y monstera pendientes
- Promoción no confirmada
- Placeholders NO PUBLICABLE
- WhatsApp y bolsa: CHZ-05
- sitemap/JSON-LD comercial: CHZ-06

## Pruebas

| Comando | Resultado |
|---|---|
| `node tests/validate-catalog.mjs` | PASS |
| `node tests/validate-catalog.negative.mjs` | PASS |
| `node tests/check-stack.mjs` | PASS |
| `node tests/check-markup.mjs` | PASS |
| `node tests/browser-qa.mjs` | PASS |
| `node tests/browser-qa-chz02.mjs` | PASS |
| `node tests/browser-qa-chz03.mjs` | PASS |
| `node tests/browser-qa-chz04.mjs` | PASS |

## Local

```powershell
node tests/dev-server.mjs
# http://127.0.0.1:4173/joyeria.html
node tests/validate-catalog.mjs
node tests/browser-qa-chz04.mjs
```

No merge. No push. No CHZ-05.
