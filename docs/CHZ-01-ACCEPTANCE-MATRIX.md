# CHZ-01 — Matriz de Aceptación y Evidencia (`CHZ-01-ACCEPTANCE-MATRIX`)

- **Autorización:** `AUTHORIZE_CHZ_01_TEXT_ONLY_AUDIT`
- **Fecha:** 2026-12-11
- **Rama / HEAD:** `feat/chz-01-design` @ `f5bea55ab4aa580d8219dfa2dbb269546bbfc142` (implementación `1a98b2603e8c354640db39fad3eba65ef537789d`)

---

## 1. Criterios de Aceptación del Ticket (`docs/CHZ-01-TICKET.md`)

| Criterio | Subcriterio verificable | Tipo de prueba | Estado | Evidencia / Hallazgo |
|---|---|---|---|---|
| **C1 — Cumplimiento tecnológico (`ADR-002`)** | 100% HTML5, CSS3 nativo y JS Vanilla (ES Modules); cero frameworks/librerías prohibidas | Estática + script | **PASS** | `node tests/check-stack.mjs` (`EXIT 0`), inspección de `index.html`, `404.html`, `css/*`, `js/main.js` |
| **C1 — Cumplimiento tecnológico (`ADR-002`)** | Servicio desde servidor estático local sin paso de compilación | HTTP local | **PASS** | `127.0.0.1:4173` responde `200` en HTML/CSS/JS/WOFF2/SVG y `404` en ruta inexistente |
| **C2 — Fidelidad visual y tokens** | Paleta exacta (`#211B1E`, `#392D2D`, `#80647D`, `#C9A17E`, `#F4E8DD`) y acentos (`#526E80`, `#AD8053`) en `css/tokens.css` | Estática + script | **PASS** | `node tests/check-markup.mjs` (`EXIT 0`), `css/tokens.css:2-8` |
| **C2 — Fidelidad visual y tokens** | Tipografías `Cormorant Garamond` y `Manrope` locales (`.woff2`), 0 peticiones a Google Fonts CDN | Estática + HTTP | **PASS** | `css/base.css:1-55`, `assets/fonts/LICENSES.txt`, HTTP `200` `font/woff2` |
| **C2 — Fidelidad visual y tokens** | Placeholders etiquetados `NO PUBLICABLE` + `data-placeholder="true"`, sin símbolo alternativo del mockup | Estática | **PASS (con obs.)** | Presente en hero, header, galería y oficio; observación menor en footer (`F01-T04`) |
| **C2 — Fidelidad visual y tokens** | Evaluación estética real y fidelidad respecto a imagen aprobada (`AST-02`) | Visual / navegador | **NOT RUN** | Requiere navegador visual + `referencias/` (`F01-V01`, `F00-01`) |
| **C3 — Responsive sin overflow** | Definición CSS de breakpoints `360/389`, `767`, `1023` px, grid 12 columnas y `--tap-min: 44px` en código | Estática | **PASS (con obs.)** | `css/layout.css`, `css/pages/home.css` (`F01-T02` sobre `.footer-nav a` y `.nav-toggle`) |
| **C3 — Responsive sin overflow** | Cero overflow horizontal (`scrollWidth <= innerWidth`) en `360`, `390`, `768`, `1024`, `1440 px` en navegador real | Visual / DOM real | **NOT RUN** | Prohibido navegador y capturas en recuperación textual (`F01-V01`) |
| **C4 — Accesibilidad base** | Landmarks HTML5 (`header`, `nav`, `main`, `section`, `footer`), único `<h1>`, `prefers-reduced-motion`, `:focus-visible`, lógica de menú móvil (`aria-expanded`, `Escape`, foco) | Estática | **PASS (con obs.)** | `index.html`, `404.html`, `css/reset.css`, `css/base.css`, `js/main.js` (`F01-T02` focus trap) |
| **C4 — Accesibilidad base** | Contraste >= WCAG AA en tokens principales vs. etiqueta `.brand-note` | Cálculo estático | **PASS parcial** | `#F4E8DD`, `#D4C4B5`, `#C9A17E` pasan AA/AAA; `.brand-note` (`#80647D` sobre `#211B1E`, `3.26:1`) falla AA (`F01-T01`) |
| **C4 — Accesibilidad base** | Operación real con teclado/lector en navegador y foco visible renderizado | Interacción real | **NOT RUN** | Requiere navegador real (`F01-V01`) |
| **C5 — Higiene y seguridad** | Cero secretos en repositorio, `referencias/` ausente de `assets/`, archivos de 0 bytes = 0 | Estática + hashes | **PASS** | Auditoría de archivos, hashes SHA-256 y búsqueda de secretos/URLs externas |
| **C5 — Higiene y seguridad** | Cero errores en consola del navegador en runtime | Navegador real | **NOT RUN** | Requiere ejecución en navegador (`F01-V01`) |

---

## 2. Matriz Cruzada con `A01–A12` (`docs/06_QA_LANZAMIENTO.md`)

| ID | Prueba QA | Aplicabilidad en `CHZ-01` | Estado actual | Notas |
|---|---|---|---|---|
| `A01` | Diseño | Parcial (tokens/tipografía/composición en CSS) | **NOT RUN (visual)** | Tokens y CSS **PASS**; validación gráfica y aprobación humana **NOT RUN** (`AST-02` pendiente) |
| `A02` | Responsive | Aplicable | **NOT RUN (navegador)** | Media queries revisadas en CSS; verificación `scrollWidth <= innerWidth` en `360–1440 px` pendiente |
| `A03` | Hero y Motion Engine 1.0 | No aplicable (pertenece a `CHZ-02`) | **N/A (`CHZ-02`)** | Preparación estructural revisada (`F01-T03`) |
| `A04` | Accesibilidad | Aplicable (base estática + runtime) | **PASS parcial / NOT RUN** | Semántica, `:focus-visible` y `prefers-reduced-motion` **PASS**; `.brand-note` (`F01-T01`) y prueba en navegador **NOT RUN** |
| `A05` | Catálogo (22 fichas) | No aplicable (`CHZ-03`) | **N/A (`CHZ-03`)** | Solo precio hero en `index.html` verificado vs. `docs/07_CATALOGO.md` |
| `A06` | Consulta / Bolsa WhatsApp | No aplicable (`CHZ-03`) | **N/A (`CHZ-03`)** | Sin enlace `wa.me` activo; aviso visible de bolsa sin compra |
| `A07` | SEO | Parcial (`404.html` real + HTTP `200`) | **PASS parcial** | HTTP `200` y `404.html` real verificados; `sitemap.xml`, `robots.txt` y JSON-LD pertenecen a `CHZ-04` |
| `A08` | Rendimiento | Parcial (sin frameworks prohibidos) | **PASS parcial / NOT RUN** | Cero frameworks **PASS**; métricas LCP/INP/CLS en navegador **NOT RUN** |
| `A09` | Seguridad e higiene | Aplicable | **PASS** | Cero frameworks prohibidos, cero secretos, cero `referencias/` en `assets/` |
| `A10` | Legal | No aplicable (`CHZ-04` / `CHZ-06`) | **N/A (`CHZ-04`)** | Pendiente `DAT-04` |
| `A11` | Operación | Parcial (`check-stack`, `check-markup`, `dev-server`) | **PASS parcial** | Scripts verdes (`EXIT 0`); falta `docs/CHZ-01-IMPLEMENTATION-REPORT.md` (`F01-T05`) |
| `A12` | Social / Open Graph | No aplicable (`CHZ-04` / `CHZ-06`) | **N/A (`CHZ-04`)** | Pendiente `DAT-03` |

---

## 3. Evidencia Ejecutada en Esta Sesión

| Verificación | Comando / Método | Resultado |
|---|---|---|
| Stack prohibido | `node tests/check-stack.mjs` | `EXIT 0` — `OK. 8 archivos sin rastros de frameworks prohibidos.` |
| Marcado y tokens | `node tests/check-markup.mjs` | `EXIT 0` — `OK. Marcado y tokens de CHZ-01 verificados en archivos.` |
| Servidor HTTP local | `Invoke-WebRequest -Method Head` contra `http://127.0.0.1:4173` | `200` en `/`, `/index.html`, `/404.html`, 5 CSS, `/js/main.js`, 7 `.woff2`, 3 `.svg`; `404` en `/ruta-inexistente-prueba` |
| Integridad de archivos y hashes | `Get-ChildItem` + `Get-FileHash -Algorithm SHA256` | 10 activos (7 `.woff2`, 3 `.svg`), `0` archivos de 0 bytes |

---

## 4. Pruebas Pendientes de Ejecución Posterior

1. Capturas reales y revisión visual en `1440x900`, `1024x768`, `768x1024`, `390x844` y `360x800`.
2. Comprobación en runtime de `document.documentElement.scrollWidth <= window.innerWidth` en los 5 viewports.
3. Prueba interactiva en navegador del menú móvil (apertura, tabulación, cierre con `Escape`, restauración de foco), `.gallery-scroller` y consola libre de errores.
4. Validación estética frente a `referencias/diseno-aprobado.*` (`AST-02`) una vez provista por el Responsable Humano.
