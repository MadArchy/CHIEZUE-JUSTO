# CHZ-01-R1 — Matriz de Aceptación

Estados usados: `PASS` | `FAIL` | `NOT RUN` | `NOT_VERIFIABLE` | `PENDING`

| ID | Criterio | Estado | Evidencia |
|---|---|---|---|
| C1 | HTML5 / CSS3 / JS Vanilla, sin frameworks prohibidos | PASS | `node tests/check-stack.mjs` |
| C2 | Tokens de paleta y fuentes locales | PASS | `css/tokens.css`, `node tests/check-markup.mjs` |
| C3 | Overflow de documento en 360–1920 | PASS | `evidence/chz-01-r1/browser-results.json` |
| C4 | Landmarks, un h1, foco, menú teclado, contraste `.brand-note` | PASS | HTML + CDP menú + tokens `#C9A17E` / `#211B1E` 7.16:1 |
| C5 | Sin secretos; placeholders `NO PUBLICABLE` | PASS | HTML `data-placeholder="true"` |
| F01-T01 | Contraste marca provisional | RESOLVED | `.brand-note` accent 0.75rem |
| F01-T02 | Nav, grid-column, footer 44px, overlay | RESOLVED | `css/layout.css`, `js/main.js`, captura menú |
| F01-T03 | Contratos de escena y capas | RESOLVED | `data-layer`, `data-scene-*`, `var(--scene-glow)` |
| F01-T04 | Placeholders consistentes | RESOLVED | logo SVG referenciado, footer `data-placeholder` |
| F01-T05 | Informe + tests ampliados | RESOLVED | este ciclo de docs y `tests/*` |
| F01-T06 | Bogotá y enlaces futuros | RESOLVED | «Colombia.»; `aria-disabled` + preventDefault |
| F01-T07 | Procesos residuales | RESOLVED | servidor PID 17616 reutilizado; ajenos no tocados |
| F01-V01 | QA navegador | PASS | Chrome CDP |
| AST-02 | Fidelidad vs diseño aprobado | NOT_VERIFIABLE | no existe `referencias/` |
| Precios flor de frailejón | Integridad 417568 / 469177 | PASS | `index.html` + formateo `es-CO` |
| HTTP 200 recursos | index, 404, css, js, woff2, svg | PASS | Invoke-WebRequest |
| 404 real | ruta inexistente | PASS | status 404 |
| Sintaxis JS | `node --check js/main.js` | PASS | EXIT 0 |
| CHZ-02 | No iniciado | BLOCKED_PENDING_AUTHORIZATION | — |
