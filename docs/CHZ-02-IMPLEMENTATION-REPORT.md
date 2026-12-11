# CHZ-02 — Informe de implementación (hero cinematográfico)

```text
CHZ-02: IMPLEMENTED_AWAITING_AUDIT
BROWSER_QA: PASS
VISUAL_APPROVAL: PENDING_HUMAN_REVIEW
VISUAL_REFERENCE_FIDELITY: NOT_VERIFIABLE
PRODUCTION_STATUS: NO_PUBLICABLE
CHZ-03: BLOCKED_PENDING_AUTHORIZATION
```

- **Autorización:** `AUTHORIZE_CHZ_02_CINEMATIC_HERO_IMPLEMENTATION`
- **Rama:** `feat/chz-02-cinematic-hero`
- **Base ratificada:** `245be07f3b00dc945fe84a68659df9566084a8b8`
- **Commit documental previo:** `56a2638` (`docs: archive CHZ-01 final technical ratification`)
- **Fecha:** 2026-12-11

`referencias/` no existe. Prototipo estructural con placeholders `NO PUBLICABLE`. No se afirma fidelidad al diseño aprobado.

## Alcance

Se añadió cambio manual de 4 escenas con CSS/WAAPI discreto (`transform`/`opacity`), manifiesto `data/scenes.json` y capas cinematográficas. **No** se implementó el Motion Engine completo (`parallax.js`, `gestures.js`, `scroll-reveal.js`, autoplay). Esa capa queda para una autorización posterior (en ROADMAP figuraba como CHZ-02; este ticket la reserva a CHZ-03).

## Archivos principales

- `data/scenes.json` — origen, reflejo, cosmos, luz
- `js/scenes/controller.js` — `activeScene` único, cancelación de animaciones, teclado
- `index.html` — capas depth/texture, material, picture/AVIF-WebP listos
- `css/pages/home.css`, `css/tokens.css`
- Placeholders SVG por escena (no son fotografías de producto)
- `tests/browser-qa-chz02.mjs`, `evidence/chz-02/`

## Precios documentales usados

| Escena | Pieza | Lanzamiento | Regular |
|---|---|---:|---:|
| Origen | Anillo flor de frailejón | 417568 | 469177 |
| Reflejo | Anillo espejo de laguna | 406219 | 456426 |
| Cosmos | Anillo luna llena | 389642 | 437800 |
| Luz | Dije sol de sabana | 421132 | 473182 |

Materiales según el mandato de esta autorización. No se tratan como promoción vigente.

## Pruebas

| Prueba | Resultado |
|---|---|
| `node tests/check-stack.mjs` | PASS |
| `node tests/check-markup.mjs` | PASS |
| `node --check js/main.js` / `controller.js` | PASS |
| HTTP 200 `data/scenes.json` y SVG | PASS |
| `node tests/browser-qa-chz02.mjs` | PASS |

Clics rápidos (10× siguiente): estado coherente (`laguna` / 406219 / indicador `1`). Overflow de documento: 0 fallos en 360–1920. Consola: ver JSON de evidencia.

## Activos pendientes

Fotografías reales de las 4 piezas, fondos de paisaje, logo oficial, PDF de catálogo, videos de referencia, WhatsApp. Sustitución futura: cambiar `productImage.src` / `avif` / `webp` en `scenes.json` sin reescribir el controlador.

## Visualización local

```powershell
node tests/dev-server.mjs
```

Abrir `http://127.0.0.1:4173/`. Cambiar escenas con flechas, puntos o teclado (`ArrowLeft`, `ArrowRight`, `Home`, `End` con foco en el selector).
