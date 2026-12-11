# Publicación, indexación y presencia digital *(Archivo original rectificado — Ver versión vigente en `docs/04_PUBLICACION_SEO.md`)*

> **Registro de sustitución (`CHZ-00-R1`):** Documento consolidado y actualizado en [`../docs/04_PUBLICACION_SEO.md`](../docs/04_PUBLICACION_SEO.md) conforme a [`../docs/ADR-002.md`](../docs/ADR-002.md) (HTML5 estático nativo; se revocan las referencias previas a Next.js).

## Preproducción y dominio
Confirmar titular de marca, logo, nombre de dominio disponible, teléfono WhatsApp, perfiles oficiales, contacto, responsable de políticas y precios. Registrar dominio a nombre de la empresa, configurar DNS según hosting y certificado HTTPS, redirigir www/apex a dominio canónico y HTTP a HTTPS. No asumir que chiezue.co pertenece al cliente. Configurar entornos preview y producción, backup y rollback. Publicar solo con autorización humana.

## Google Search Console (indexación web)
- Crear propiedad de dominio, verificar DNS TXT con cuenta de la empresa.
- `robots.txt` permite rastreo público y declara sitemap; quitar noindex de producción (mantener en preview), comprobar HTTP 200.
- Sitemap XML con URLs canónicas públicas de páginas y productos; enviar en Search Console.
- Inspeccionar inicio, colección y fichas de muestra, solicitar indexación de páginas prioritarias.
- Títulos y descripciones únicos, H1, ALT descriptivo, enlaces HTML rastreables, canonical, 404, datos estructurados Organization, BreadcrumbList y Product; Offer solo con información comercial verificable y coherente con página. Sin reseñas ficticias ni disponibilidad inventada.
- Validar Rich Results Test, cobertura, errores y métricas. Indexación y resultados enriquecidos no están garantizados.

## Google Business Profile (Google Maps)
Distinto de Search Console. Solo crear/reclamar si la marca atiende presencialmente clientes y cumple reglas de elegibilidad; comercio exclusivamente online no es elegible. Confirmar establecimiento o servicio presencial real. Nombre real sin keywords artificiales, categoría adecuada, horarios, dirección solo si corresponde, fotos reales, URL y contacto. Completar método de verificación ofrecido por Google. No usar dirección ficticia. Si no es elegible, concentrarse en Search Console, redes y evaluar Merchant Center.

## Merchant Center (fase comercial)
Evaluar listados gratuitos si país, modelo de venta, checkout y políticas cumplen requisitos vigentes. Feed consistente con datos de producto, precio, disponibilidad, envío y devoluciones. No prometer aprobación de tienda basada solo en WhatsApp.

## Redes sociales
Crear o alinear perfiles oficiales Instagram, Facebook, TikTok y Pinterest; identidad coherente, biografía, enlaces a colección, imágenes reales y UTM (`utm_source=instagram&utm_medium=social&utm_campaign=amanecer`). Configurar WhatsApp Business, enlaces y catálogo si procede. Open Graph por producto con imagen propia 1200x630 y URL canónica; comprobar vistas previas. Catálogos Meta y píxel son opcionales sujetos a elegibilidad y privacidad. No publicar sin aprobación.

### Lanzamiento editorial sugerido
Semana 1: presentación de marca y colección (reel, carrusel, stories). Semana 2: materiales y oficio (video macro, carrusel de cuidados). Semana 3: piezas destacadas y uso real (reel y fotos). Semana 4: preguntas frecuentes, atención y aprendizajes. CTA hacia ficha específica. Medir clics, consultas y pedidos reales; no confundir clic con venta.

## Privacidad y comercio
Validar con responsable jurídico colombiano información del vendedor, precio total, envío, plazos, devoluciones/retracto cuando aplique, garantías, privacidad y tratamiento de datos; revisar Ley 1480 y Ley 1581 con asesor competente. Consentimiento y aviso según tecnologías y tratamiento aplicable; evitar rastreadores antes de obtener autorización cuando corresponda. GA4 opcional, eventos `view_item`, `select_item`, `add_to_cart`, `whatsapp_click` sin datos personales; purchase solo cuando exista venta confirmada. No inventar afirmaciones médicas ni certificaciones.

## Referencias oficiales consultadas 2026-12-11
- https://support.google.com/business/answer/13763036 — elegibilidad.
- https://developers.google.com/search/docs/appearance/structured-data/product/ — Product.
- https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap — sitemap.
- https://developers.google.com/search/docs/appearance/core-web-vitals — rendimiento.
- *(Referencias previas a Next.js revocadas en `CHZ-00-R1`; consultar `../docs/04_PUBLICACION_SEO.md` y `../docs/ADR-002.md`.)*
