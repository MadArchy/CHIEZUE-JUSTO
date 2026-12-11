# Inventario Consolidado de Activos y Datos Pendientes del Propietario

**Proyecto:** CHIEZUE — Immersive Jewelry Experience 1.0  
**Fecha:** 2026-12-11  
**Estado de configuración actual:**
- `data/commerce-config.json`: `whatsappNumber: null`, `whatsappEnabled: false`, `whatsappConfirmed: false`
- `data/site-config.json`: `siteUrl: null`, `indexingEnabled: false`, `publicationApproved: false`

---

## 1. Activos Visuales y Documentales Requeridos del Propietario (19 Ítems)

| # | Ítem pendiente | Impacto en lanzamiento | Formato / ruta sugerida | Regla de verificación |
|---|---|---|---|---|
| 1 | **Logo oficial CHIEZUE** (`AST-04`) | **Bloqueante** | SVG vectorial (`assets/icons/logo-chiezue.svg`) versiones marfil `#F4E8DD` y oscura | Reemplaza `logo-chiezue.placeholder.svg` y retira marcas `NO PUBLICABLE`. |
| 2 | **Catálogo PDF original** (*Amanecer*, 12 págs., `AST-01`) | **Bloqueante** | `referencias/catalogo-amanecer.pdf` *(no incluir en paquete público)* | Fuente primaria para transcribir textos de familias, materiales y categorías ambiguas. |
| 3 | **Fotografías auténticas de producto** (`AST-06`) | **Bloqueante** | `assets/images/productos/` (2–4 fotos por cada una de las 22 piezas, WebP/AVIF + fallback) | Frontal, detalle y proporción real. Prohibido publicar IA conceptual como foto comercial. |
| 4 | **Fotografías reales de escenas hero y taller** (`AST-05`) | **Bloqueante** | `assets/images/hero/` y `assets/images/oficio/` | Sustituyen los conceptos IA (`GENERATED_CONCEPT`) tras aprobación estética humana. |
| 5 | **Materiales pendientes (18 piezas)** | **Bloqueante** | `data/products.json` (`materials`, `materialsStatus`) | Confirmar ley de plata/oro, baños, piedras naturales o sintéticas y acabados sin afirmaciones médicas. |
| 6 | **Categorías pendientes (3 piezas)** | **Bloqueante** | `data/products.json` (`anillos`/`aretes`/`dijes`/`brazaletes`/`argollas`) | Resolver *Peces corriente de montaña*, *Peces corriente de montaña dorados* y *Hojas monstera dorada*. |
| 7 | **Tallas autorizadas** | **Bloqueante** | `data/products.json` (`sizes`) | Definir medidas reales o indicar si son ajustables / sobre medida. |
| 8 | **Disponibilidad real** | **Bloqueante** | `data/products.json` (`availability`) | Confirmar piezas en stock, bajo pedido (`on_request`) o agotadas. |
| 9 | **Precios vigentes confirmados** | **Bloqueante** | `data/products.json` (`launchPrice` / `regularPrice`) | Ratificar tarifas finales en COP (±1 COP respecto al catálogo). |
| 10 | **Vigencia promocional** | **Bloqueante** | `data/products.json` (`promotionStatus`, `promotionEndDate`) | Confirmar año exacto y hora `America/Bogota` del «31 de diciembre» o retirar tarifa promocional si expiró. |
| 11 | **Historia y manifiesto de marca** | Alto | Sección *La Marca* (`la-marca.html`) | Texto real aprobado sin fechas ni premios inventados. |
| 12 | **Información verificable del taller** | Alto | Sección *Nuestro Oficio* (`nuestro-oficio.html`) | Ciudad/región autorizada y proceso artesanal real sin fabricar trayectoria. |
| 13 | **Número oficial de WhatsApp Business** (`DAT-01`) | **Bloqueante** | `data/commerce-config.json` | Ver procedimiento en Sección 2. |
| 14 | **Perfiles sociales oficiales** (`DAT-03`) | Alto (para enlaces/JSON-LD) | `data/site-config.json` (`socialProfiles`) | URLs reales de Instagram, Facebook, Pinterest y TikTok (sin cuentas de prueba). |
| 15 | **Dominio comercial confirmado** (`DAT-02`) | **Bloqueante** | `data/site-config.json` (`siteUrl`) | Dominio HTTPS bajo control del propietario para canonicals y `sitemap.xml`. |
| 16 | **Condiciones de envío** | **Bloqueante** | `legal/envios.html` (o sección equivalente) | Tiempos reales de despacho, cobertura Colombia/internacional y costos. |
| 17 | **Garantías comerciales y cuidado** | **Bloqueante** | `legal/garantias.html` | Alcance real de garantía sin afirmaciones dermatológicas no probadas. |
| 18 | **Cambios, devoluciones y derecho de retracto** | **Bloqueante** | `legal/cambios-devoluciones.html` | Cumplimiento de Ley 1480 de 2011 (Estatuto del Consumidor en Colombia). |
| 19 | **Política de privacidad, habeas data e identificación comercial** | **Bloqueante** | `legal/privacidad.html` y pie legal | Razón social / persona responsable, NIT/registro mercantil si aplica, correo de contacto y cumplimiento Ley 1581 de 2012. |

---

## 2. Procedimiento para Configurar WhatsApp Business (Cuando el Propietario Entregue el Número)

Estado vigente preservado: `whatsappNumber: null`, `whatsappEnabled: false`, `whatsappConfirmed: false`. No se envían mensajes ni se activa el enlace `wa.me` hasta completar todos los pasos:

1. El propietario entrega por escrito el número oficial de WhatsApp Business con indicativo internacional (formato E.164 sin `+`, ej. `573XXXXXXXXX` para Colombia) y confirma qué tarifas (`launchPrice` o `regularPrice`) están vigentes.
2. Actualizar `data/commerce-config.json`:
   - `whatsappNumber`: `"573XXXXXXXXX"` *(dígitos válidos, `10` a `15` caracteres, nunca espacios ni texto)*.
   - `whatsappConfirmed`: `true`.
   - `whatsappEnabled`: `true`.
3. Ejecutar `node tests/validate-bag.mjs` y `node tests/check-publication-readiness.mjs` para verificar que el adaptador genera el enlace `https://wa.me/573XXXXXXXXX?text=...` correctamente escapado.
4. Probar manualmente desde un teléfono físico que el chat abre con el mensaje de consulta de CHIEZUE sin alteraciones de caracteres especiales ni falsas confirmaciones de compra o stock.
