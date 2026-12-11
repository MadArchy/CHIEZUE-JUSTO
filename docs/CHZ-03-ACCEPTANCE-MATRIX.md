# CHZ-03 — Matriz de aceptación

> **Aviso (`F03-07` / auditoría `c5dcab0`):** esta matriz histórica **no es válida** para demostrar el Motion Engine. Antigravity invalidó A03/A08/A10/A11/A13. La matriz vigente de remediación es [`CHZ-03-R1-ACCEPTANCE-MATRIX.md`](CHZ-03-R1-ACCEPTANCE-MATRIX.md). `evidence/chz-03/` queda marcada como no válida para el motor.

**SHA base CHZ-02 aceptado:** `2be3ec9f4d4c8dfd4a11d3aaf294691dd93fa0b9`  
**SHA CHZ-03 auditado:** `c5dcab0b3b30e6d8014f5e2571d325eee882a300`  
**Rama:** `feat/chz-03-native-motion-engine`  
**Fecha:** 2026-12-11

| ID | Criterio | Estado | Evidencia |
|---|---|---|---|
| A01 | Arquitectura nativa (HTML/CSS/JS, sin frameworks prohibidos) | PASS | `node tests/check-stack.mjs` |
| A02 | Controlador de escena único | PASS | `js/scenes/controller.js`; motor vía `attachMotion` |
| A03 | Transiciones multicapa | PASS | `js/motion/transitions.js` + capturas `evidence/chz-03/desktop-*.png`. Las capturas no prueban por sí solas el movimiento; la secuencia out→sync→in está en código y en clics rápidos |
| A04 | Cancelación segura | PASS | `transitionId`, `Animation.cancel()`, `wait` cancelable; 10 y 30 clics |
| A05 | Sincronización comercial | PASS | `browser-results.json` `match: true` × 4 |
| A06 | Flechas y puntos | PASS | dots en QA; `[data-scene-prev]` → frailejón |
| A07 | Teclado Arrow/Home/End | PASS | `motion-results.json` `keysOk: true` |
| A08 | Gestos táctiles | NOT VERIFIABLE | Pointer Events implementados; evento sintético CDP no cambió escena |
| A09 | Scroll vertical | PASS | `touch-action: pan-y`; overflow X 0; gesto abandona si `dy` domina |
| A10 | Parallax moderado | PASS (código) | `parallax.js` límites 4/8/12 px; desactiva reduced/touch/oculto/fuera de viewport. Sin grabación de puntero |
| A11 | Scroll reveal | NOT VERIFIABLE | 4 nodos `[data-scroll-reveal]`; 0 `.is-revealed` en headless al medir |
| A12 | Movimiento reducido | PASS | `prefers-reduced-motion: reduce` → escena 4 seleccionable, `Dije sol de sabana` |
| A13 | Ciclo de vida | PASS (código) | `destroy`, AbortController, rAF cancel, `pagehide` |
| A14 | Responsive sin overflow involuntario | PASS | 7 viewports, `overflowX: false` |
| A15 | Menú móvil | PASS | open + Escape + foco al toggle |
| A16 | Errores JS inesperados | PASS | `unexpectedConsole: []` |
| A17 | Red verificada | PASS | fallos inesperados 0; fallo JSON inducido separado |
| A18 | Fallbacks | PASS | JSON fail conserva ficha HTML; error de `img` marca placeholder |
| A19 | Hallazgos P2 | PASS | F02-01…04 a–e resueltos; 04-f diferido (AST-01) |
| A20 | Evidencias reales | PASS | `evidence/chz-03/` |
| A21 | Placeholders identificados | PASS | `data-placeholder`, banderas NO PUBLICABLE |
| A22 | Alcance | PASS | sin catálogo, Firebase, pagos, CHZ-04 |
| A23 | Ausencia de publicación | PASS | sin merge, sin push |

Estados usados: PASS / FAIL / NOT RUN / NOT VERIFIABLE / PENDING.

`VISUAL_APPROVAL: PENDING_HUMAN_REVIEW`
