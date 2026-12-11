# Plan maestro — CHIEZUE

**Versión:** 1.1 (Rectificado en `CHZ-00-R1` conforme a [`ADR-002.md`](ADR-002.md))

## Visión
Boutique digital de lujo silencioso, editorial y escultórica. La joya domina la portada; el paisaje andino contextualiza sin competir. Conservar “El hilo que une la Luna y el Sol”, memoria muisca y técnicas de orfebrería descritas por la marca.

## Alcance MVP
- Inicio inmersivo (`index.html`) con cuatro escenas seleccionables manualmente mediante **CHIEZUE Motion Engine 1.0** (100% nativo, sin librerías externas).
- Colección *Amanecer* completa (22 referencias, ocho familias narrativas), navegación por tipo de joya, búsqueda sencilla y 22 fichas individuales en HTML5 semántico indexable (`productos/<slug>.html`).
- Bolsa de consulta local (`LocalStorage` en `bolsa.html`) y envío de solicitud por WhatsApp; no simular pago ni inventario confirmado.
- Páginas de marca (`la-marca.html`), oficio (`nuestro-oficio.html`), contacto (`contacto.html`), cuidados y políticas (`legal/*.html`), además de `404.html` real.
- SEO técnico (`sitemap.xml`, `robots.txt`, Open Graph, JSON-LD), accesibilidad WCAG AA, publicación HTTPS y medición básica respetando privacidad.
- Gestión inicial mediante JSON versionado (`data/products.json`) validado automáticamente contra las fichas HTML. CMS, cuentas, panel administrativo, checkout y 3D real quedan para fases posteriores opcionales.

## Mapa de navegación (HTML5 multipágina estático)
- `/index.html` (Portada inmersiva)
- `/colecciones.html` (Colección Amanecer — 8 familias)
- `/joyeria.html` (Catálogo completo filtrable por categoría y búsqueda)
- `/productos/<slug>.html` (22 fichas públicas individuales indexables)
- `/nuestro-oficio.html` · `/la-marca.html` · `/contacto.html` · `/bolsa.html`
- `/legal/cuidados.html` · `/legal/privacidad.html` · `/legal/terminos.html`
- `/404.html`

## Roadmap y puertas de aprobación
Ver hoja de ruta detallada y actualizada en [`docs/ROADMAP.md`](ROADMAP.md).  
Antigravity audita cada fase; el Responsable Humano aprueba cada transición mediante tokens explícitos. No bloquear por perfeccionismo: una revisión y una corrección focalizada por puerta, salvo defectos críticos o altos.

## Indicadores
Éxito técnico: 22 fichas HTML coherentes con `data/products.json`, navegación móvil y escritorio sin overflow, cero frameworks prohibidos, cero errores críticos, URLs accesibles, `sitemap.xml` válido. Éxito comercial: visitas de búsqueda, clics a fichas, clics a WhatsApp, pedidos confirmados manualmente. Establecer línea base tras lanzamiento; no prometer ranking ni ventas.
