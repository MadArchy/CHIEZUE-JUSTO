# CHZ-03 — Dictamen de Aceptación y Remediación Requerida (`CHZ-03-FINAL-ACCEPTANCE`)

- **Autorización:** `AUTHORIZE_CHZ_03_INDEPENDENT_TEXTUAL_AUDIT`
- **Fecha:** 2026-12-11
- **Auditor:** Antigravity (Arquitecto Principal y Auditor Independiente)
- **Rama:** `feat/chz-03-native-motion-engine`
- **SHA base `CHZ-02`:** `2be3ec9f4d4c8dfd4a11d3aaf294691dd93fa0b9`
- **SHA documental `CHZ-02`:** `88e67c7796961c5039858e86a74b3ef42580eb86`
- **SHA auditado (`CHZ-03`):** `c5dcab0b3b30e6d8014f5e2571d325eee882a300`

---

## 1. Decisión Ejecutiva

```text
CHZ-03: FAIL_REMEDIATION_REQUIRED
MOTION_ENGINE: DEFECT_P0_BLOCKING
BROWSER_QA: EVIDENCE_INVALIDATED_FOR_MOTION_ENGINE
A08_TOUCH_GESTURES: NOT_VERIFIABLE
A11_SCROLL_REVEAL: NOT_VERIFIABLE
FPS_METRICS: NOT_RUN
VISUAL_APPROVAL: PENDING_HUMAN_REVIEW
VISUAL_REFERENCE_FIDELITY: NOT_VERIFIABLE
PRODUCTION_STATUS: NO_PUBLICABLE
CHZ-04: BLOCKED_PENDING_CHZ_03_REMEDIATION
```

El controlador base (`js/scenes/controller.js`) y el cumplimiento nativo (`ADR-002`) son sólidos, pero la auditoría independiente detectó un defecto **`P0` (`F03-01`: `ReferenceError: destroy is not defined` en `js/motion/parallax.js:92`)** que impidió por completo la inicialización del Motion Engine en navegador, acompañado de **`F03-02` (`P1`: `fillMode: "forwards"` en `jewelOut` oculta la joya tras concluir la transición)** y **`F03-03` (`P1`: `catch {}` silencioso y falso `PASS` en `browser-qa-chz03.mjs`)**. El avance a `CHZ-04` permanece **bloqueado** hasta completar la remediación mínima **`CHZ-03-R1`**.

---

## 2. Matriz de Aceptación Real (Auditada)

| ID | Criterio | Estado Auditado | Origen / Sustento |
|---|---|---|---|
| `A01` | Arquitectura nativa (`ADR-002`) | **PASS** | Reproducido por Antigravity (`check-stack.mjs`, `node --check`, HTTP `200`) |
| `A02` | Controlador de escena único (`controller.js`) | **PASS** | Verificado en código + `evidence/chz-03/browser-results.json` (`motion` fue `null` en runtime) |
| `A03` | Transiciones multicapa WAAPI | **FAIL (`F03-01`, `F03-02`)** | Nunca se ejecutaron por `F03-01` y `jewelOut` deja `opacity: 0` por `F03-02` |
| `A04` | Cancelación segura (`transitionId` en controlador) | **PASS parcial** | Validado en `controller.js` (`10`/`30` clics); cancelación WAAPI sin ejecutar por `F03-01` |
| `A05` | Sincronización comercial (`4` escenas) | **EVIDENCE_RATIFIED** | `match: true` × 4 en `browser-results.json` |
| `A06` | Flechas y puntos (`prev`, `next`, `dots`) | **EVIDENCE_RATIFIED** | `prevReturnsFrailejon: true`, `4` dots verificados en `motion-results.json` |
| `A07` | Teclado (`ArrowLeft/Right`, `Home`, `End`) | **EVIDENCE_RATIFIED** | `keysOk: true` en `motion-results.json` |
| `A08` | Gestos táctiles (`js/motion/gestures.js`) | **NOT VERIFIABLE / BLOCKED (`F03-01`)** | Bloqueado por crash de `parallax.js`; requiere prueba CDP `Input.dispatchTouchEvent` |
| `A09` | Scroll vertical | **PASS parcial** | `overflowX: false` ratificado; `touch-action: pan-y pinch-zoom` pendiente (`F03-06`) |
| `A10` | Parallax moderado (`js/motion/parallax.js`) | **FAIL (`F03-01`)** | Reproducido en Node: `ReferenceError: destroy is not defined` en línea `92` |
| `A11` | Scroll reveal (`js/motion/scroll-reveal.js`) | **NOT VERIFIABLE / BLOCKED (`F03-01`)** | Bloqueado por `F03-01`; requiere prueba secuencial con `scrollIntoView({ behavior: "instant" })` |
| `A12` | Movimiento reducido | **PASS parcial** | `controller.js` + CSS OK; rama `reduced` de `transitions.js` y `scroll-reveal.js` sin ejecutar por `F03-01` |
| `A13` | Ciclo de vida y limpieza | **FAIL (`F03-01`)** | Fuga listeners antes de línea `92`; `TypeError` si `!hero` (`404.html`) |
| `A14`–`A18` | Responsive, menú móvil, errores JS, red, fallback JSON | **EVIDENCE_RATIFIED (controlador)** | `overflowX: false` (7 viewports), menú + `Escape`, `failedRequests: []`, `jsonFallback` OK (`F03-03` ocultó error del motor) |
| `A19` | Hallazgos heredados `F02-01`–`F02-05` | **PARTIAL** | `F02-01`, `04(a,c,d,e)`, `05` resueltos; `F02-02` bloqueado; `F02-03` parcial; `F02-04(f)` diferido |
| `FPS` / `visibility` | Rendimiento FPS y pestaña oculta | **NOT RUN** | Documentado como `NOT RUN` en `performance-results.json` y `motion-results.json` |
| `F00-01` / `F00-04` | Referencias y activos reales | **OPEN (`NO_PUBLICABLE`)** | `VISUAL_REFERENCE_FIDELITY: NOT_VERIFIABLE`, `PRODUCTION_STATUS: NO_PUBLICABLE` |

---

## 3. Plan de Remediación Mínima para Cursor (`CHZ-03-R1`)

Sin reconstruir el Motion Engine ni iniciar `CHZ-04`, ejecutar exclusivamente estas correcciones puntuales sobre `feat/chz-03-native-motion-engine`:

1. **`js/motion/parallax.js` (`F03-01` + `F03-04`):**
   - Declarar `destroy()` al mismo nivel que `pause()` y `resume()` para que `init()` devuelva referencias válidas (sin `ReferenceError`), e incluir `pause() {}, resume() {}` en el retorno temprano cuando `!hero`.
   - En `apply(0, 0)` / `destroy()`, usar `node.style.removeProperty("transform")` en lugar de `translate3d(0.00px, 0.00px, 0)` para no pisar `.hero-layer--depth`.
   - En `pause()`, cancelar `frame` sin agendar un `requestAnimationFrame` adicional.
2. **`js/motion/transitions.js` (`F03-02` + `F03-05`):**
   - Eliminar `fillMode: "forwards"` de `jewelOut` una vez ejecutado `sync()` (o cancelar explícitamente `jewelOut` antes de `jewelIn`) para garantizar que `jewel` finalice visible (`opacity: 1`).
   - Asegurar que `cancel()` remueva `hero?.classList.remove("is-transitioning")` y unificar animación de `nodes.light` sin doble animación superpuesta.
3. **`js/main.js`, `css/motion.css`, `js/motion/engine.js` y `js/motion/scroll-reveal.js` (`F03-03` + `F03-06`):**
   - En `js/main.js`: invocar `initMotionEngine` solo si existe `[data-scene]` y registrar `console.error` si falla la inicialización (sin ocultar errores en QA).
   - En `css/motion.css`: `touch-action: pan-y pinch-zoom;`.
   - En `js/motion/engine.js`: permitir gestos swipe también bajo `reducedMotion` (el cambio será inmediato sin animación).
   - En `js/motion/scroll-reveal.js`: añadir guarda `if (typeof IntersectionObserver === "undefined")`.
4. **`tests/browser-qa-chz03.mjs` (`F03-03` + `A08` + `A11`):**
   - Exigir `document.documentElement.classList.contains("js-motion") === true`.
   - Verificar que tras completar una transición WAAPI (`~1200 ms`) `getComputedStyle(document.querySelector(".jewel-frame")).opacity === "1"` y `is-transitioning` se haya limpiado.
   - Validar **`A08`** con `Emulation.setTouchEmulationEnabled` + `Input.dispatchTouchEvent` (horizontal cambia escena; vertical no cambia escena).
   - Validar **`A11`** con `scrollIntoView({ behavior: "instant", block: "center" })` secuencial esperando por cada nodo (`revealed === 4` y `opacity === "1"`).

---

## 4. Cierre de Puerta

No se ejecuta `merge`, `push` ni inicio de `CHZ-04`. La próxima acción es ejecutar la remediación mínima **`CHZ-03-R1`** en `feat/chz-03-native-motion-engine` y someter el nuevo SHA a ratificación de Antigravity antes de emitir `AUTHORIZE_CHZ_04_COMMERCIAL_CATALOG_IMPLEMENTATION`.
