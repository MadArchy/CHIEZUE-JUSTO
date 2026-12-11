# CHZ-03-R1 — Informe de remediación del Motion Engine

```text
CHZ-03-R1: REMEDIATION_COMPLETE_AWAITING_AUDIT
MOTION_ENGINE: RUNTIME_VERIFIED
BROWSER_QA: PASS
A08_TOUCH_GESTURES: PASS
A11_SCROLL_REVEAL: PASS
VISUAL_APPROVAL: PENDING_HUMAN_REVIEW
VISUAL_REFERENCE_FIDELITY: NOT_VERIFIABLE
PRODUCTION_STATUS: NO_PUBLICABLE
CHZ-04: BLOCKED_PENDING_FINAL_RATIFICATION
```

- **Autorización:** `AUTHORIZE_CHZ_03_R1_CRITICAL_MOTION_REMEDIATION`
- **Rama:** `feat/chz-03-native-motion-engine`
- **SHA CHZ-03 auditado:** `c5dcab0b3b30e6d8014f5e2571d325eee882a300`
- **SHA documental de auditoría:** `a09721a5a602ae62382e650f8ca0bd0df5d63aea`
- **Commit de remediación:** `fix(chz-03): restore motion engine lifecycle and enforce runtime QA`
- **Fecha:** 2026-12-11

`evidence/chz-03/` se conserva e identifica como **no válida** para el Motion Engine (`evidence/chz-03/INVALIDATED-FOR-MOTION-ENGINE.md`). Evidencia nueva: `evidence/chz-03-r1/`.

---

## Reproducción de F03-01 (antes de corregir)

| Campo | Valor |
|---|---|
| Archivo | `js/motion/parallax.js` línea 92 (`init()` retorna `{ pause, resume, destroy }` con `destroy` aún no declarado) |
| Error | `ReferenceError: destroy is not defined` |
| Stack | `init` → `createParallax` (`tests/fixtures/parallax.f03-01-original.js:92`) |
| Condiciones | Node con shim de `window`/`document`/`IntersectionObserver`; `createParallax()` ejecuta `init()` de inmediato |
| Controlador | permanece usable (CHZ-02) porque `js/main.js` tragaba el error |
| Motor | no inicializado (`motion === null`, sin `attachMotion`) |
| Prueba | `node tests/regression-f03-01.mjs` — original **FAIL** reproducido; implementación corregida **PASS** |

---

## Hallazgos

### F03-01 P0 — `destroy is not defined`

- **Causa raíz:** `init()` referenciaba `destroy` antes de que existiera en el ámbito.
- **Código:** `js/motion/parallax.js`.
- **Corrección:** `pause`, `resume` y `destroy` al mismo nivel; `destroy` idempotente; retorno `!hero` incluye `pause`/`resume`/`destroy` vacíos seguros.
- **Antes:** regression `current.threw=true`.
- **Después:** `currentFixed=true`; runtime `data-motion-status=ready`.
- **Estado:** RESOLVED.

### F03-02 P1 — joya `opacity: 0` al terminar

- **Causa raíz:** `jewelOut` con `fill: forwards` seguía vigente cuando `jewelIn` (`fill: none`) terminaba.
- **Código:** `js/motion/transitions.js`.
- **Corrección:** cancelar `jewelOut` antes de `sync()` y `jewelIn`; `jewelIn` sin fill persistente; al settle se cancelan animaciones de la joya.
- **Evidencia:** muestra intermedia `opacity` 0.046 con `playState: running`; final `opacity: "1"`, `transform: none`, sin leftover.
- **Estado:** RESOLVED.

### F03-03 P1 — error silenciado y falso PASS

- **Causa raíz:** `catch {}` y QA que no exigía motor activo.
- **Código:** `js/main.js`, `tests/browser-qa-chz03.mjs`.
- **Corrección:** `data-motion-status` / `data-motion-attached`; `js-motion` solo si `ready`; `console.error` si falla; la suite **falla** si el motor no está `ready`, si no hay animaciones reales, si la joya no queda visible, o si A08/A11 fallan.
- **Estado:** RESOLVED.

### F03-04 P2 — parallax pisa `scale(1.04)` y rAF al pausar

- **Causa raíz:** `style.transform = translate3d(0,0,0)` y `pause()` → `reset()` → rAF.
- **Código:** `js/motion/parallax.js`, `css/motion.css`.
- **Corrección:** `--parallax-x` / `--parallax-y`; `.hero-layer--depth` conserva `scale(1.04)`; `pause()` cancela el frame y limpia variables, sin agendar rAF.
- **Estado:** RESOLVED.

### F03-05 P2 — animaciones duplicadas y cancelación

- **Causa raíz:** `nodes.light` en atmosphere + lighting; `cancel()` no quitaba `.is-transitioning`; waits globales.
- **Código:** `js/motion/transitions.js`.
- **Corrección:** una animación de luz; waits por instancia; `cancel()` retira `.is-transitioning`; `finished` capturado.
- **Estado:** RESOLVED.

### F03-06 P2 — gestos, zoom, reveal

- **Causa raíz:** `touch-action: pan-y` bloquea pinch-zoom; swipe desactivado en reduced motion; sin guarda de `IntersectionObserver`.
- **Código:** `css/motion.css`, `js/motion/engine.js`, `js/motion/scroll-reveal.js`.
- **Corrección:** `pan-y pinch-zoom`; swipe habilitado siempre; IO ausente revela el contenido.
- **Evidencia A08:** `Input.dispatchTouchEvent` 0→1 y 1→0; vertical no cambia escena (`scrollY` 0→220); reduced swipe espejo→luna.
- **Evidencia A11:** 4 secciones `.is-revealed` y `opacity: 1`.
- **Estado:** RESOLVED.

### F03-07 P3 — 404 y documentación

- **Causa raíz:** `initMotionEngine` en 404; SHA/status ambiguos; matriz CHZ-03 declaraba PASS del motor.
- **Corrección:** sin `[data-scene]` → `data-motion-status=idle`; aviso en la matriz histórica; SHA literales en `status.md`.
- **Evidencia:** 404 `status: idle`, `jsMotion: false`.
- **Estado:** RESOLVED.

---

## Contratos de estado

| Valor `data-motion-status` | Significado |
|---|---|
| `initializing` | arranque |
| `ready` | motor completo + `attachMotion` + `html.js-motion` |
| `degraded` | reservado (no usado en esta remediación) |
| `failed` | excepción de init; controlador básico sigue |
| `idle` | sin `[data-scene]` (p. ej. 404) |
| `destroyed` | teardown |

---

## Pruebas

| Comando | Resultado |
|---|---|
| `node tests/regression-f03-01.mjs` | PASS (original falla, actual pasa) |
| `node tests/check-stack.mjs` | PASS |
| `node tests/check-markup.mjs` | PASS |
| `node tests/browser-qa.mjs` | PASS |
| `node tests/browser-qa-chz02.mjs` | PASS |
| `node tests/browser-qa-chz03.mjs` | PASS |
| FPS / pestaña oculta | NOT RUN |

## Local

```powershell
node tests/dev-server.mjs
node tests/regression-f03-01.mjs
node tests/browser-qa-chz03.mjs
```

No merge. No push. No CHZ-04.
