# Ticket de Implementación — CHZ-01 (Actualizado CHZ-00-R1)

| Campo | Valor |
|---|---|
| **ID** | `CHZ-01` |
| **Título** | Estructura base, sistema visual CSS3 nativo y prototipo estático responsive de portada aprobada |
| **Estado** | `AWAITING_HUMAN_AUTHORIZATION` *(requiere `AUTHORIZE_CHZ_01_IMPLEMENTATION`)* |
| **Arquitectura vigente** | [`docs/ADR-002.md`](ADR-002.md) — **HTML5 semántico + CSS3 nativo + JavaScript Vanilla (ES Modules)** |
| **Responsable** | Cursor (Ingeniero Implementador) |
| **Auditor** | Antigravity (Arquitecto Principal / Auditor Técnico) |
| **Rama Git** | `feat/chz-01-design` *(crear desde `main` tras commit base documental)* |
| **Dependencias** | `CHZ-00-R1` en estado `PASS`; autorización humana `AUTHORIZE_CHZ_01_IMPLEMENTATION`; idealmente imagen aprobada y logo SVG en `referencias/` |

---

## 1. Objetivo

Implementar exclusivamente con **HTML5 semántico, CSS3 nativo y JavaScript Vanilla (ES Modules)** la base modular del repositorio, el sistema visual aprobado (tokens cromáticos, tipografía local, grid de 12 columnas y espaciado) y el **prototipo estático responsive de la portada aprobada (`index.html`)** junto con `404.html`, sin frameworks frontend, sin compilación obligatoria y sin animaciones complejas de `CHZ-02`.

---

## 2. Alcance Permitido (Tareas)

1. **Base del repositorio (`ADR-002`):**
   - Crear `.gitignore` (excluyendo `node_modules/`, archivos temporales del sistema, `.env*` y binarios pesados si aplica) y `README.md` raíz con instrucciones de ejecución local (servidor HTTP estático simple, sin paso de build obligatorio).
   - Crear la estructura base de directorios permitidos: `css/`, `css/pages/`, `js/`, `assets/fonts/`, `assets/icons/`, `assets/images/`.
   - **Nunca** copiar archivos de `referencias/` dentro de `assets/`.
2. **Sistema visual CSS3 nativo:**
   - `css/tokens.css`: definir CSS Custom Properties exactas:
     - `--color-bg: #211B1E` (carbón profundo)
     - `--color-surface: #392D2D` (marrón mineral)
     - `--color-amethyst: #80647D` (amatista)
     - `--color-accent: #C9A17E` (champaña)
     - `--color-text: #F4E8DD` (marfil)
     - Acentos de escena adicionales: `--color-scene-blue: #526E80`, `--color-scene-sun: #AD8053`
     - Escala de espaciado `8 / 16 / 24 / 40 / 64 / 96 px`, ancho máximo `1440 px`, márgenes fluidos `24–80 px`.
   - `css/reset.css` y `css/base.css`: normalización accesible, carga local `@font-face` de **Cormorant Garamond** (titulares 44–104 px fluidos) y **Manrope** (cuerpo 16–18 px) desde `assets/fonts/` (sin peticiones a Google Fonts CDN), estilos de foco visible WCAG AA y soporte base `@media (prefers-reduced-motion: reduce)`.
   - `css/layout.css`: grid nativo de 12 columnas (`CSS Grid`), header discreto, navegación móvil accesible, footer sobrio y breakpoints responsive (`360`, `390`, `768`, `1024`, `1440 px`).
   - `css/pages/home.css`: estilos específicos de la portada de 3 columnas, banda de categorías lineales y galería horizontal con scroll nativo (`overflow-x: auto`, `scroll-snap-type`).
3. **Prototipo estático responsive (`index.html` y `404.html`):**
   - **Header discreto:** Logo oficial SVG en `assets/icons/` (si ya fue provisto) o marcador tipográfico sobrio etiquetado `NO PUBLICABLE` con `data-placeholder="true"` (**prohibido copiar el símbolo alternativo del mockup**). Enlaces semánticos hacia `colecciones.html`, `joyeria.html`, `nuestro-oficio.html`, `la-marca.html`, `contacto.html`, `bolsa.html`.
   - **Menú móvil accesible (`js/main.js` — ES Module nativo):** Toggle con `aria-expanded`, `aria-controls`, cierre con tecla `Escape` y restauración de foco.
   - **Hero estático (Escena 1 por defecto — *Flor de frailejón*):**
     - **Escritorio (≥ 1024 px):** 3 columnas — izquierda (relato *Amanecer*), centro (~45% ancho, contenedor escultórico de joya con foto real o placeholder marcado `NO PUBLICABLE` y `data-placeholder="true"`), derecha (ficha breve: nombre, precio formateado en COP y CTA).
     - **Tablet (768 px):** Imagen central y texto compacto.
     - **Móvil (360–390 px):** Nombre, joya, precio y CTA visibles sin desbordamiento horizontal; controles táctiles ≥ `44 x 44 px`.
     - Controles estáticos accesibles del selector de 4 escenas (flechas y 4 puntos) preparados para conectarse al Motion Engine en `CHZ-02`.
   - **Banda de categorías lineales** (Anillos, Aretes, Dijes, Brazaletes) y **galería horizontal** con scroll nativo accesible.
   - **`404.html`:** Página de error real alineada al sistema visual con retorno claro a `index.html`.

---

## 3. Archivos Permitidos

- `index.html`, `404.html`, `README.md`, `.gitignore`
- `css/tokens.css`, `css/reset.css`, `css/base.css`, `css/layout.css`, `css/pages/home.css`
- `js/main.js`
- `assets/fonts/*` (WOFF2 locales de Cormorant Garamond y Manrope)
- `assets/icons/*` (solo logo oficial SVG autorizado o placeholder SVG propio marcado `NO PUBLICABLE`)
- `assets/images/*` (solo fotografías autorizadas o placeholders SVG/PNG marcados `NO PUBLICABLE`)
- `tests/` (solo scripts auxiliares opcionales de verificación responsive/HTML en Node, sin dependencias de frameworks)
- `docs/status.md` (actualización de rama, SHA y evidencias al concluir)

---

## 4. Fuera de Alcance y Prohibiciones Estrictas

- ❌ **Tecnologías prohibidas (`ADR-002`):** Next.js, React, Vue, Angular, TypeScript, Tailwind CSS, Bootstrap, jQuery, GSAP, ScrollTrigger, JSX, frameworks de animación externos o bundlers obligatorios.
- ❌ **CHIEZUE Motion Engine 1.0 (`js/motion/*`):** Transiciones de 4 escenas, parallax, gestos y scroll-reveal pertenecen a `CHZ-02`.
- ❌ **Catálogo completo y bolsa WhatsApp:** Las 22 fichas `productos/*.html`, `data/products.json`, filtros y `bolsa.html` pertenecen a `CHZ-03`.
- ❌ **SEO avanzado / legales / analítica:** `sitemap.xml`, `robots.txt`, JSON-LD completo, `legal/*.html` y GA4 pertenecen a `CHZ-04`.
- ❌ **Servicios y publicación:** No configurar Firebase, no crear cuentas, no desplegar, no inventar datos comerciales ni fotografías.

---

## 5. Criterios de Aceptación Verificables

| ID | Ref. QA | Condición de PASS |
|---|---|---|
| **C1 — Cumplimiento tecnológico (`ADR-002`)** | `A09` | 100% HTML5, CSS3 nativo y JS Vanilla (ES Modules). Cero rastros de frameworks/librerías prohibidas. El sitio funciona directamente desde un servidor estático simple sin paso de compilación. |
| **C2 — Fidelidad visual y tokens** | `A01` | Paleta exacta (`#211B1E`, `#392D2D`, `#80647D`, `#C9A17E`, `#F4E8DD`) en `css/tokens.css`; fuentes `Cormorant Garamond` y `Manrope` cargadas localmente (0 peticiones externas a Google Fonts); composición de 3 columnas en escritorio; sin símbolo alternativo del mockup; placeholders marcados `NO PUBLICABLE` + `data-placeholder="true"`. |
| **C3 — Responsive sin overflow** | `A02` | Cero overflow horizontal (`scrollWidth <= innerWidth`) en `360`, `390`, `768`, `1024` y `1440 px`. Controles táctiles ≥ `44 x 44 px` en móvil. |
| **C4 — Accesibilidad base** | `A04` | Landmarks HTML5 (`header`, `nav`, `main`, `section`, `footer`), un único `<h1>`, navegación completa por teclado con foco visible, menú móvil operable con teclado y `Escape`, contraste ≥ WCAG AA y soporte base `prefers-reduced-motion`. |
| **C5 — Higiene y seguridad** | `A09` | Sin secretos en repositorio, sin archivos de `referencias/` copiados a `assets/`, cero errores en consola del navegador. |

---

## 6. Pruebas y Evidencia Requerida para Auditoría

Cursor deberá ejecutar y adjuntar evidencia real de:
1. **Commit SHA** en rama `feat/chz-01-design` y resumen de cambios (`git status`, `git diff --stat`).
2. **Verificación de servidor local estático** (ej. `npx --yes serve .` o servidor HTTP nativo de Node) confirmando HTTP `200` en `/index.html`, `/404.html`, `css/*`, `js/main.js` y `assets/fonts/*`, con cero errores de consola y cero peticiones externas a fuentes/CDNs.
3. **Verificación responsive y capturas reales** en `1440x900`, `1024x768`, `768x1024`, `390x844` y `360x800`, comprobando `document.documentElement.scrollWidth <= window.innerWidth`.
4. **Confirmación explícita** de qué activos son reales vs. placeholders `NO PUBLICABLE`.
5. Actualización de `docs/status.md` con rama, SHA y estado `IMPLEMENTED`.

---

## 7. Plan de Rollback

Todo el desarrollo permanece aislado en `feat/chz-01-design` sin alterar `main`. Si existen hallazgos críticos o rechazo, se descarta o revierte la rama (`git checkout main && git branch -D feat/chz-01-design`) sin afectar la línea base documental.

---

## 8. Autorización Humana Requerida

Cursor **NO** puede iniciar este ticket hasta que el Responsable Humano emita explícitamente:

```text
AUTHORIZE_CHZ_01_IMPLEMENTATION
```
