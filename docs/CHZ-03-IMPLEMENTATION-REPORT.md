# CHZ-03 — Informe de implementación (Motion Engine nativo)

```text
CHZ-03: IMPLEMENTED_AWAITING_AUDIT
MOTION_ENGINE: IMPLEMENTED
BROWSER_QA: PASS
VISUAL_APPROVAL: PENDING_HUMAN_REVIEW
VISUAL_REFERENCE_FIDELITY: NOT_VERIFIABLE
PRODUCTION_STATUS: NO_PUBLICABLE
CHZ-04: BLOCKED_PENDING_AUTHORIZATION
```

- **Autorización:** `AUTHORIZE_CHZ_03_NATIVE_MOTION_ENGINE_IMPLEMENTATION`
- **Agente:** Cursor (implementador)
- **Rama:** `feat/chz-03-native-motion-engine`
- **SHA técnicamente aceptado CHZ-02:** `2be3ec9f4d4c8dfd4a11d3aaf294691dd93fa0b9`
- **Commit documental CHZ-02 (auditoría):** `88e67c7796961c5039858e86a74b3ef42580eb86`
- **Fecha:** 2026-12-11

`referencias/` no existe. Placeholders `NO PUBLICABLE`. No se afirma fidelidad al diseño aprobado.

## 1. Alcance

Extensión modular del controlador de escenas existente. No se reconstruyó la aplicación. No se implementó el catálogo (CHZ-04).

El motor coordina transiciones cinematográficas, atmósfera, iluminación por capas, revelación tipográfica y comercial, parallax, gestos, scroll reveal, cancelación, preferencias de movimiento, visibilidad y limpieza.

## 2. Contratos públicos

| Módulo | Responsabilidad | No hace |
|---|---|---|
| `js/scenes/controller.js` | Fuente única de escena: `requestedScene`, `confirmedScene`, `isTransitioning`, `transitionId`. `sync()` único para nombre, material, precios y fuentes de imagen. | Parallax, gestos, reveal |
| `js/motion/engine.js` | Orquesta módulos y `attachMotion({ play, cancel })` | Duplicar estado de escena |
| `js/motion/transitions.js` | Coreografía WAAPI: salida → `sync()` → entrada | Mutar datos comerciales por su cuenta |
| `js/motion/timeline.js` | Tiempos y `wait` cancelable | Estado de escena |
| `js/motion/parallax.js` | Desplazamiento suave de capas (escritorio, pointer fino) | Controles y textos |
| `js/motion/gestures.js` | Swipe horizontal en `[data-layer=product]` | Bloquear scroll vertical |
| `js/motion/scroll-reveal.js` | Intersection Observer en `[data-scroll-reveal]` | Nuevas secciones comerciales |
| `js/motion/preferences.js` | `prefers-reduced-motion`, visibilidad, pointer fino | Navegación |

Estado conceptual expuesto por `controller.getState()` / `engine.getState()`:

- escena confirmada / solicitada
- transición activa e id monotónico
- preferencia de movimiento reducido
- visibilidad de documento

La última solicitud válida incrementa `transitionId`. `sync()` y el cierre de transición se ignoran si el id ya no es actual.

## 3. Hallazgos heredados F02-01 a F02-05

| ID | Sev. original | Descripción original | Corrección | Evidencia | Estado |
|---|---|---|---|---|---|
| **F02-01** | P2 | `destroy()` no removía clicks anónimos; `init()` sin guarda | `AbortController` en `bind()`; `started` idempotente | `js/scenes/controller.js` | **RESOLVED** |
| **F02-02** | P2 | `out` e `in` en el mismo tick; WAAPI con reduced motion | `transitions.js`: salida → espera 280 ms → `sync()` → entrada; reduced = `sync()` inmediato | `js/motion/transitions.js`; clics rápidos 10 y 30 en `evidence/chz-03/motion-results.json` | **RESOLVED** |
| **F02-03** | P2 | QA CHZ-02 sin prev, teclado, menú, `loadingFailed`, perfil tmp | `tests/browser-qa-chz03.mjs` cubre prev, Arrow/Home/End, menú+Escape, red cancelada vs fallida, `rmSync` del perfil | `BROWSER_QA_CHZ03 PASS` | **RESOLVED** |
| **F02-04** | P2 | (a) `will-change` permanente (b) sin `touch-action: pan-y` (c) dots activos con 1 escena (d) `--scene-glow` inline (e) `aria-pressed`+`aria-current` (f) cotejo AST-01 | (a–e) corregidos en CSS/controlador. (f) diferido: no hay `referencias/` ni PDF AST-01 | `css/motion.css`, `controller.js` | **RESOLVED** (a–e). **DEFERRED** (f) |
| **F02-05** | P3 | Copy CHZ-01, SHA no literal, falta ticket | Copy editorial actualizado; SHA CHZ-02 literal en `docs/status.md`; `docs/CHZ-03-TICKET.md` creado. Ticket histórico CHZ-02 no se inventó a posteriori | `index.html`, `status.md`, `CHZ-03-TICKET.md` | **RESOLVED** (copy, SHA, ticket CHZ-03). Ticket CHZ-02 histórico: **DEFERRED** (no reescribir historia) |

**F02-04 (f) / materiales AST-01:** se mantiene diferido. Sin `referencias/` no hay cotejo posible. No se inventan materiales.

## 4. Pruebas

| Prueba | Resultado |
|---|---|
| `node tests/check-stack.mjs` | PASS |
| `node tests/check-markup.mjs` | PASS |
| `node --check` módulos `js/**/*.js` | PASS |
| `node tests/browser-qa-chz03.mjs` | PASS |
| `tests/browser-qa.mjs` / `browser-qa-chz02.mjs` | Preservados, no reejecutados en este ticket |
| FPS | NOT RUN (sin muestreo de rAF; no se inventan métricas) |
| Pestaña oculta | NOT RUN (headless no emula de forma fiable) |
| Grabación de transiciones | NOT RUN |
| Swipe sintético CDP `PointerEvent` | no cambió la escena (`before === after`); código de gestos presente. Tratar como **NOT VERIFIABLE** en headless |
| Scroll reveal (`is-revealed`) | 4 nodos `[data-scroll-reveal]`; clase `.is-revealed` = 0 en headless CDP tras `scrollIntoView` → **NOT VERIFIABLE** en ese entorno. El HTML no se oculta sin `.js-motion` |
| Fallback JSON (`Fetch.failRequest` de `scenes.json`) | nombre comercial persistente `Anillo flor de frailejón`; fallo de red intencional separado de `failedRequests` inesperados |

Red: `failedRequests` inesperados = 0. Canceladas = 0 en la ventana previa al fallo JSON intencional. El log `net::ERR_FAILED` del fallo inducido se clasifica aparte (`unexpectedConsole`).

Resoluciones overflow X (documento): 360, 390, 430, 768, 1024, 1440, 1920 — 0 fallos.

Sincronización de las 4 escenas (nombre + `data-price-cop` de lanzamiento): PASS.

Clics: 10× siguiente → `Anillo luna llena` / 389642 / índice 2. 30× siguiente → `Anillo flor de frailejón` / 417568 / índice 0.

## 5. Activos

Placeholders SVG por escena. `productImage.status = placeholder`. Sustitución futura: actualizar `data/scenes.json` sin cambiar el controlador.

## 6. Visualización local

```powershell
node tests/dev-server.mjs
# http://127.0.0.1:4173/
node tests/check-stack.mjs
node tests/check-markup.mjs
node tests/browser-qa-chz03.mjs
```

No merge. No push. No publicación.
