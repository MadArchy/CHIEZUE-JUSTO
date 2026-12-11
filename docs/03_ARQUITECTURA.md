# Arquitectura técnica y datos

**Versión:** 1.1 (Rectificado en `CHZ-00-R1` — **sustituye propuesta preliminar v1.0**)

> **Registro de sustitución:** La versión 1.0 de este documento proponía Next.js, React, TypeScript, Tailwind CSS y GSAP (`ADR-001`). Por decisión vinculante del Responsable Humano (`AUTHORIZE_CHZ_00_R1_ARCHITECTURE_CORRECTION`), dicha propuesta fue revocada y sustituida por [`docs/ADR-002.md`](ADR-002.md).

## Decisión vigente (`ADR-002`)
Desarrollo **100% nativo** con **HTML5 semántico + CSS3 nativo (`CSS Custom Properties`, `Grid`, `Flexbox`, `Keyframes`) + JavaScript Vanilla (`ES Modules`) + APIs nativas del navegador (`WAAPI`, `Intersection Observer`, `Pointer Events`, `LocalStorage`) + SVG + JSON**.

- **Prohibido:** Next.js, React, Vue, Angular, TypeScript, Tailwind CSS, Bootstrap, jQuery, GSAP, ScrollTrigger, JSX y frameworks de animación externos.
- **Sin compilación obligatoria:** El sitio debe ejecutarse directamente desde cualquier servidor estático HTTPS. Node.js/npm se usan únicamente como herramientas auxiliares locales (servidor de pruebas, validadores y QA).
- **Servicios opcionales:** Firebase Hosting/Auth/Firestore, GitHub, Search Console, Google Business Profile (según elegibilidad), Google Analytics, WhatsApp Business y redes oficiales quedan sujetos a autorización humana; el MVP funciona de forma autónoma como sitio estático.

## Estructura del repositorio
Ver árbol completo en [`docs/ADR-002.md`](ADR-002.md#3-estructura-definitiva-del-repositorio): `index.html`, `colecciones.html`, `joyeria.html`, `nuestro-oficio.html`, `la-marca.html`, `contacto.html`, `bolsa.html`, `404.html`, `productos/`, `css/`, `js/`, `assets/`, `data/`, `legal/`, `tests/`, `docs/`, `referencias/`, `sitemap.xml`, `robots.txt`, `AGENTS.md`, `README.md`, `.gitignore`.

## Modelo producto (`data/products.json`) y coherencia HTML
`id`, `slug`, `url`, `name`, `collection`, `family`, `category`, `description`, `material`, `technique`, `stone`, `images[]` (`src`, `alt`, `width`, `height`), `regularPriceCOP`, `launchPriceCOP`, `promotionEndsAt`, `availability` (`unknown`/`available`/`on_request`/`unavailable`), `sizes[]`, `featured`, `published`.

- Precios enteros COP, formateados con `Intl.NumberFormat('es-CO')`.
- Promoción del PDF hasta 31 de diciembre sin año explícito; confirmar año, zona `America/Bogota` y vigencia antes de publicar.
- Cada una de las 22 piezas posee su propia ficha HTML5 indexable en `productos/<slug>.html`.
- Validación automática en `tests/validate-catalog.mjs` (en `CHZ-03`) para garantizar coherencia exacta de nombres, precios, disponibilidad, imágenes y JSON-LD entre `data/products.json` y `productos/*.html`.

## Flujo comercial
Ficha (`productos/<slug>.html`) → selección de talla si aplica → añadir a bolsa (`LocalStorage`, sin datos sensibles) → revisión en `bolsa.html` → enlace `https://wa.me/<numero>?text=<mensaje codificado>` → confirmación humana de stock, entrega y pago. Indicar explícitamente que la solicitud **no equivale a compra ni garantiza stock**. Bloquear CTA comercial de producción si falta número oficial.

## Seguridad y QA
Sin secretos en repositorio; cabeceras de seguridad HTTPS/CSP en hosting; `404.html` real (evitar rewrite SPA global); entornos preview con `noindex`; backup Git y rollback limpio.
