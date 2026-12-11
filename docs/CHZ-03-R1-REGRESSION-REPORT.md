# CHZ-03-R1 — Informe de regresión

## Suites

| Suite | Resultado | Notas |
|---|---|---|
| `tests/check-stack.mjs` | PASS | ADR-002 |
| `tests/check-markup.mjs` | PASS | index + 404 |
| `tests/regression-f03-01.mjs` | PASS | original lanza; actual `destroy/pause/resume` |
| `tests/browser-qa.mjs` | PASS | CHZ-01-R1, puerto 9223, `evidence/chz-01-r1/` (no se reescribe chz-03) |
| `tests/browser-qa-chz02.mjs` | PASS | controlador/hero, puerto 9224 |
| `tests/browser-qa-chz03.mjs` | PASS | motor runtime, `evidence/chz-03-r1/` |

## Controlador vs motor

El PASS de `evidence/chz-03/` quedó **invalidado** para el Motion Engine. Tras R1, `html.js-motion` y `data-motion-status=ready` se exigen **antes** de las pruebas de comportamiento.

## Concurrencia

| Secuencia | Nombre | Precio | Opacity | leftover |
|---|---|---|---|---|
| 10 clics siguiente | Anillo luna llena | 389642 | 1 | 0 |
| 30 clics siguiente | Anillo flor de frailejón | 417568 | 1 | 0 |
| Alternar prev/next | Anillo flor de frailejón | 417568 | 1 | — |
| Misma escena | Anillo flor de frailejón | — | 1 | — |
| Resize 768 durante transición | Anillo espejo de laguna | — | 1 | — |

Precios documentales no modificados.

## Accesibilidad conservada

Prev, ArrowLeft/Right, Home, End, menú móvil, Escape y foco: PASS en `motion-results.json` / menú en la suite R1.

## No ejecutado

- FPS
- `visibilitychange` integral
- Grabación de transiciones
- Pinch-zoom en dispositivo físico (CSS `pinch-zoom` declarado; **NOT RUN** en hardware)

## Evidencia histórica

`evidence/chz-03/` no se sobrescribió.
