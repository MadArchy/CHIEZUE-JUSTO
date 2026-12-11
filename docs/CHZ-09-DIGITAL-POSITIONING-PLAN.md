# Plan de Posicionamiento Digital y Canales (`CHZ-09`) — CHIEZUE

**Estado:** `DOCUMENTED_BUT_NOT_EXECUTED` *(No se han creado cuentas, no se ha conectado Search Console ni habilitado indexación)*  
**Alcance excluido explícitamente (`CHZ-10: OPTIONAL_POST_LAUNCH`):** este plan **no** contempla ni implementa cuentas de usuario, panel administrativo, Firebase, bases de datos remotas, pasarelas de pago ni gestión de inventario.

---

## 1. Indexación y Google Search Console

*(Ejecutar exclusivamente después de completar `CHZ-08` con dominio HTTPS vivo y `indexingEnabled: true` aprobado por el responsable humano.)*

1. **Verificación de propiedad del dominio:**
   - Añadir propiedad de tipo **Dominio** en Google Search Console mediante registro DNS `TXT` otorgado por Google.
   - Conservar evidencia de verificación sin exponer secretos en el repositorio.
2. **Activación de `robots.txt`, Canonical y `sitemap.xml`:**
   - Confirmar que las `25` URLs candidatas (`index.html`, `joyeria.html`, `colecciones.html` y `22` fichas `/productos/*.html`) emiten `<link rel="canonical" href="https://<dominio-oficial>/...">` y `meta name="robots" content="index, follow"`.
   - Confirmar que `bolsa.html` y `404.html` mantienen `noindex` y quedan excluidas de `sitemap.xml`.
   - Enviar `https://<dominio-oficial>/sitemap.xml` desde Search Console y usar *Inspección de URLs* sobre portada, catálogo y una ficha de producto de muestra.
3. **Google Imágenes:**
   - Garantizar fotografías auténticas de producto (`AST-06`) en WebP + fallback con atributos `alt` descriptivos fieles a cada pieza (nunca textos `NO PUBLICABLE` ni renders conceptuales), dimensiones explícitas `width`/`height` y nombres de archivo legibles por slug (`anillo-flor-de-frailejon.webp`).
4. **Datos estructurados (`JSON-LD`):**
   - Activar `Organization`, `WebSite`, `BreadcrumbList`, `CollectionPage` y `Product` únicamente con datos verificados por el negocio; activar `Offer` solo cuando el precio vigente, la moneda `COP` y la disponibilidad comercial real estén autorizados y confirmados.

---

## 2. Evaluación de Google Business Profile

> **Criterio de elegibilidad oficial vigente:** Google Business Profile está destinado únicamente a negocios que mantienen **contacto presencial directo con clientes** durante un horario establecido, ya sea en un **local físico abierto al público** o como **negocio de área de servicio** con atención en persona en la zona del cliente. Las marcas exclusivamente digitales (100 % online sin punto físico atendido ni citas presenciales verificables) **no son elegibles** y corren riesgo de suspensión.

- **Decisión para CHIEZUE:**
  - Si CHIEZUE opera **únicamente en línea** sin showroom ni taller abierto al público → **no crear perfil** en Google Business Profile hasta contar con punto de atención presencial elegible; enfocarse en SEO orgánico (Google Search + Google Imágenes) y canales sociales.
  - Si el propietario posee **taller/showroom presencial verificable** con señalización, horario comercial real y atención al público → habilitar perfil con dirección exacta o área de servicio autorizada, fotos reales del establecimiento, enlace al dominio oficial y número oficial de WhatsApp Business.

---

## 3. Ecosistema Oficial de Redes Sociales y WhatsApp Business

- **Instagram, Facebook, Pinterest y TikTok:**
  - Conectar únicamente cuentas oficiales reales creadas/administradas por el propietario (`DAT-03`).
  - Incorporar enlaces verificados en el footer y `JSON-LD` (`sameAs`) solo después de comprobar cada URL con el propietario.
  - Acompañar lanzamientos visuales usando exclusivamente fotografía real aprobada de las piezas de *Amanecer*, evitando publicar prototipos placeholder o conceptos IA no autorizados como si fueran producto entregado.
- **WhatsApp Business (`DAT-01`):**
  - Configurar catálogo/perfil comercial en la aplicación oficial de WhatsApp Business del propietario acorde con las piezas y precios confirmados.
  - Mantener consistencia exacta entre las tarifas vigentes mostradas en `chz` web y las respuestas rápidas de atención en WhatsApp, conservando aclaración sobre disponibilidad y tiempos de elaboración/envío.

---

## 4. Frontera con `CHZ-10` (Fuera de Alcance MVP)

Para evitar expansión indebida de alcance antes de validar tracción comercial con el sitio estático:
- **`CHZ-10` queda clasificado como `OPTIONAL_POST_LAUNCH`**.
- Permanece explícitamente excluido: autenticación de compradores, panel administrativo privado, Cloud Firestore, almacenamiento remoto, pasarelas de pago en línea y control transaccional de inventarios.
