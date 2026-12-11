# CHZ-01-R1 — QA de Navegador

- **Fecha:** 2026-12-11
- **Herramienta:** Google Chrome headless + CDP (`C:\Program Files\Google\Chrome\Application\chrome.exe`)
- **Guion:** `tests/browser-qa.mjs`
- **Servidor:** `http://127.0.0.1:4173/` (`node.exe` PID `17616`, `tests/dev-server.mjs`, reutilizado)
- **Referencia visual `referencias/`:** ausente → `VISUAL_REFERENCE_FIDELITY: NOT_VERIFIABLE`
- **Resultado:** `BROWSER_QA: PASS`

No se usaron capturas artificiales. PNG reales en `evidence/chz-01-r1/`.

---

## 1. Mediciones de overflow (página, no galería)

| Viewport | innerWidth × innerHeight | scrollWidth | clientWidth | Overflow horizontal de documento | Overflow de `.gallery-scroller` |
|---|---|---|---|---|---|
| 360 × 800 | 360 × 800 | 360 | 360 | no | sí (intencional) |
| 390 × 844 | 390 × 844 | 390 | 390 | no | sí (intencional) |
| 430 × 932 | 430 × 932 | 430 | 430 | no | sí (intencional) |
| 768 × 1024 | 768 × 1024 | 753 | 753 | no | sí (intencional) |
| 1024 × 768 | 1024 × 768 | 1009 | 1009 | no | sí (intencional) |
| 1440 × 900 | 1440 × 900 | 1425 | 1425 | no | no |
| 1920 × 1080 | 1920 × 1080 | 1905 | 1905 | no | no |

`scrollWidth <= clientWidth + 1` en todos los viewports de documento. La galería usa `overflow-x: auto` a propósito.

Archivo canónico: `evidence/chz-01-r1/browser-results.json`.

## 2. Observación visual por captura

| Archivo | Observación |
|---|---|
| `desktop-1440.png` / `desktop-1920.png` | Hero de 3 columnas, wordmark, ficha y controles visibles. |
| `desktop-1024.png` | Escritorio mínimo; hero a 3 columnas. |
| `tablet-768.png` | Joya central, texto debajo, menú hamburguesa visible. |
| `mobile-430.png` / `mobile-390.png` / `mobile-360.png` | Nombre, joya, precio y CTA apilados; sin overflow de página. |
| `mobile-menu-open.png` | Panel a ancho completo, fondo sólido, enlaces pendientes visibles. |

Hero: `jewelNaturalWidth = 150` (SVG placeholder válido, no fotografía). `h1` = «Amanecer» en todos los tamaños.

## 3. Interacciones

| Prueba | Resultado | Evidencia |
|---|---|---|
| Apertura de menú móvil | PASS | `menu.opened=true`, `aria-expanded=true`, captura `mobile-menu-open.png` |
| Escape | PASS | `escapeClosed=true` |
| Restauración de foco | PASS | `focusRestored=true` |
| Enlaces pendientes no navegan | PASS | `pendingLinksStayOnPage=true` |
| Controles de escena deshabilitados | PASS | botones `disabled` en snapshot/CDP |
| `prefers-reduced-motion` | PASS | emulación CDP `matches=true` |
| Errores de consola | PASS | `consoleErrors: []` en la corrida final |
| Solicitudes fallidas | PASS | `failedRequests: []` |

## 4. Procedimiento si el automatismo no existiera

1. `node tests/dev-server.mjs`
2. Abrir Chrome o Edge en `http://127.0.0.1:4173/`
3. DevTools → dispositivo: 360, 390, 430, 768, 1024, 1440, 1920
4. En consola: `document.documentElement.scrollWidth` y `clientWidth`
5. Abrir menú, Tab, Escape, comprobar foco en el botón
6. Guardar PNG en `evidence/chz-01-r1/`

## 5. Aprobación estética

`VISUAL_APPROVAL: PENDING_HUMAN_REVIEW`  
`PRODUCTION_STATUS: NO_PUBLICABLE`
