# CHZ-03-R1 — Matriz de aceptación

**SHA CHZ-03 auditado:** `c5dcab0b3b30e6d8014f5e2571d325eee882a300`  
**SHA documental auditoría:** `a09721a5a602ae62382e650f8ca0bd0df5d63aea`  
**Rama:** `feat/chz-03-native-motion-engine`  
**Fecha:** 2026-12-11

| ID | Criterio | Estado | Evidencia |
|---|---|---|---|
| R01 | F03-01 reproducido y corregido | PASS | `tests/regression-f03-01.mjs`; `initialization-results.json` |
| R02 | Motor inicializado | PASS | `data-motion-status=ready`, `html.js-motion` |
| R03 | `attachMotion` conectado | PASS | `data-motion-attached=true`; animaciones WAAPI reales |
| R04 | Error de init detectable | PASS | `console.error` + `failed`; 404 `idle`; original ReferenceError en fixture |
| R05 | Animaciones cinematográficas reales | PASS | `getAnimations()` running a 180 ms; capas landscape=1 |
| R06 | Joya visible al terminar | PASS | opacity final `"1"` en 4 escenas, clics rápidos y muestra WAAPI |
| R07 | Sincronización comercial | PASS | nombre+precio documentales; materiales en rapid10 |
| R08 | Cancelación segura | PASS | 10/30 clics, leftover 0, `.is-transitioning` ausente |
| R09 | Sin animaciones obsoletas | PASS | leftover 0; cancel de `jewelOut` antes de `jewelIn` |
| R10 | Parallax funcional | PASS | CSS `--parallax-*`; pause/destroy en regression; puntero continuo en dispositivo físico **NOT RUN** |
| R11 | Pausa sin frames innecesarios | PASS | `pause()` cancela rAF y no llama `reset()` |
| R12 | Gestos A08 | PASS | `gesture-results.json` CDP `Input.dispatchTouchEvent` |
| R13 | Scroll vertical | PASS | swipe vertical: escena igual, `scrollY` 0→220 |
| R14 | Scroll reveal A11 | PASS | 4/4 `.is-revealed` opacity 1 |
| R15 | Movimiento reducido | PASS | escena 4 seleccionable; swipe reduced cambia escena |
| R16 | Fallos inducidos diferenciados | PASS | JSON fail + motor `ready`; sin IO `ready`+revealed; 404 `idle` |
| R17 | Fallback funcional | PASS | ficha HTML si JSON falla; controlador si motor `failed` |
| R18 | Suite detecta el fallo original | PASS | regression original THROW; QA exige `js-motion` |
| R19 | Regresión CHZ-01 | PASS | `tests/browser-qa.mjs` PASS |
| R20 | Regresión CHZ-02 | PASS | `tests/browser-qa-chz02.mjs` PASS |
| R21 | Responsive | PASS | 7 viewports, overflow X 0 |
| R22 | Errores inesperados | PASS | `unexpectedConsole` filtrado de `ERR_FAILED` intencional |
| R23 | Arquitectura nativa | PASS | `check-stack.mjs` |
| R24 | F03-01 a F03-07 | PASS | este informe |
| R25 | Sin publicación | PASS | sin merge, sin push |

Obligatorios para cierre: R01–R09, R12, R14, R18, R19, R20 → **PASS**.
