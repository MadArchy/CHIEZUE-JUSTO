# Publicación, indexación y presencia digital

**Versión:** 1.1 (Rectificado en `CHZ-00-R1` conforme a [`ADR-002.md`](ADR-002.md))

## Preproducción y dominio
Confirmar titular de marca, logo oficial SVG, nombre de dominio disponible, teléfono WhatsApp Business, perfiles oficiales, contacto, responsable de políticas y precios vigentes. Registrar dominio a nombre de la empresa, configurar DNS según hosting estático elegido y certificado HTTPS, redirigir www/apex a dominio canónico y HTTP a HTTPS. No asumir que `chiezue.co` pertenece al cliente. Configurar entornos preview (`noindex`) y producción, backup y rollback. Publicar únicamente con autorización humana (`AUTHORIZE_CHZ_PRODUCTION_DEPLOY`).

## Google Search Console (indexación web)
- Crear propiedad de dominio, verificar DNS TXT con cuenta de la empresa.
- `robots.txt` permite rastreo público en producción y declara `sitemap.xml`; mantener `noindex` en preview, comprobar HTTP 200 y `404.html` real.
- `sitemap.xml` con URLs canónicas públicas de páginas principales y las 22 fichas (`productos/<slug>.html`); enviar en Search Console.
- Inspeccionar inicio (`index.html`), colección (`colecciones.html`) y fichas de muestra; solicitar indexación de páginas prioritarias.
- Títulos y descripciones únicos en HTML5 estático, un único `<h1>`, `alt` descriptivo, enlaces HTML rastreables, `<link rel="canonical">`, Open Graph (`1200x630`), y datos estructurados JSON-LD (`Organization`, `BreadcrumbList`, `Product`); `Offer` solo con información comercial verificable y coherente con `data/products.json` y el HTML de la ficha. Sin reseñas ficticias ni disponibilidad inventada.
- Validar con Rich Results Test, cobertura, errores y métricas. Indexación y resultados enriquecidos no están garantizados.

## Google Business Profile (Google Maps)
Distinto de Search Console. Solo crear/reclamar si la marca atiende presencialmente clientes y cumple reglas de elegibilidad; comercio exclusivamente online no es elegible. No usar dirección ficticia.

## Merchant Center (fase comercial)
Evaluar listados gratuitos si país, modelo de venta, checkout y políticas cumplen requisitos vigentes. No prometer aprobación de tienda basada solo en WhatsApp.

## Redes sociales
Crear o alinear perfiles oficiales Instagram, Facebook, TikTok y Pinterest; identidad coherente, biografía, enlaces a colección, imágenes reales y UTM (`utm_source=instagram&utm_medium=social&utm_campaign=amanecer`). Configurar WhatsApp Business si procede. Open Graph por producto con imagen propia `1200x630` y URL canónica. Catálogos Meta y píxel son opcionales sujetos a elegibilidad y privacidad. No publicar sin aprobación.

### Lanzamiento editorial sugerido
Semana 1: presentación de marca y colección. Semana 2: materiales y oficio. Semana 3: piezas destacadas y uso real. Semana 4: preguntas frecuentes, atención y aprendizajes. CTA hacia ficha específica (`productos/<slug>.html`). Medir clics, consultas y pedidos reales; no confundir clic con venta.

## Privacidad y comercio
Validar con responsable jurídico colombiano información del vendedor, precio total, envío, plazos, devoluciones/retracto cuando aplique, garantías, privacidad y tratamiento de datos; revisar Ley 1480 y Ley 1581 con asesor competente. Consentimiento y aviso según tecnologías y tratamiento aplicable. Google Analytics opcional (eventos `view_item`, `select_item`, `add_to_cart`, `whatsapp_click` sin datos personales; `purchase` solo cuando exista venta confirmada). No inventar afirmaciones médicas ni certificaciones.

## Referencias oficiales
- https://support.google.com/business/answer/13763036 — elegibilidad Google Business Profile.
- https://developers.google.com/search/docs/appearance/structured-data/product/ — datos estructurados Product.
- https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap — sitemaps XML.
- https://developers.google.com/search/docs/appearance/core-web-vitals — rendimiento Core Web Vitals.
- https://developer.mozilla.org/en-US/docs/Web/API/Web_Animations_API — Web Animations API (estándar nativo).
