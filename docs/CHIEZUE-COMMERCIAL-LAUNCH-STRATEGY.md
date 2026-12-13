# CHIEZUE — Estrategia de Lanzamiento y Operación Comercial 1.0

**Autorización:** `AUTHORIZE_CHZ_COMMERCIAL_BUSINESS_READINESS`  
**Rama:** `feat/chz-visual-master-experience` · **SHA base:** `b8270a75ac31afec080d39458eedb0594177d6e2`  
**Arquitectura y dirección visual:** Congeladas (`MVP_CORE: TECHNICALLY_RATIFIED_AND_FROZEN`, `VISUAL_MASTER_R2: COMPLETED`, `VISUAL_BASELINE: FROZEN`).  
**Herramienta financiera y operativa adjunta:** [`docs/CHIEZUE-COMMERCIAL-MANAGEMENT.xlsx`](CHIEZUE-COMMERCIAL-MANAGEMENT.xlsx)  
**Solicitud única de insumos al propietario:** [`docs/CHIEZUE-OWNER-INFORMATION-REQUEST.md`](CHIEZUE-OWNER-INFORMATION-REQUEST.md)

---

## 1. Auditoría de Información Existente y Clasificación

| Bloque de información | Estado real en repositorio | Clasificación | Detalle operativo |
|---|---|---|---|
| Plataforma web estática (`CHZ-00`–`CHZ-07`), bolsa local, fichas HTML y línea visual R2 (`5/5` conceptos IA) | Verificada (`16/16` suites `EXIT 0`, `CHZ-VISUAL-MASTER-R2`) | **`VERIFIED`** | Ecosistema web listo; imágenes conceptuales marcadas `NO PUBLICABLE`. |
| 22 nombres comerciales, 8 familias artísticas y 22 pares de precios COP (lanzamiento / regular) | `data/products.json`, `data/collections.json`, `docs/07_CATALOGO.md` | **`DOCUMENTARY_REFERENCE`** | Vigencia promocional «31 de diciembre» sin año/hora confirmados (`promotionStatus: "unconfirmed"`). |
| Categorías comerciales de 19 de las 22 piezas | `data/products.json` (`anillos`, `aretes`, `dijes`, `brazaletes`, `argollas`) | **`VERIFIED`** *(parcial)* | Restan `3` piezas sin categoría confirmada (`Peces corriente de montaña` x2, `Hojas monstera dorada`). |
| Materiales de las 4 joyas protagonistas (*Flor de frailejón*, *Espejo de laguna*, *Luna llena*, *Sol de sabana*) | `data/scenes.json` / `data/products.json` | **`DOCUMENTARY_REFERENCE`** | `18` piezas restantes requieren transcripción del PDF original (`AST-01`). |
| Posicionamiento propuesto, segmentos de audiencia, 6 piezas protagonistas, niveles de precio y plan 30 días | Este documento y [`CHIEZUE-COMMERCIAL-MANAGEMENT.xlsx`](CHIEZUE-COMMERCIAL-MANAGEMENT.xlsx) | **`PROPOSED`** | Hipótesis comerciales sujetas a validación del propietario; simulaciones identificadas como `SUPUESTOS`. |
| Precios comerciales vigentes, categorías pendientes (`3`), materiales (`18`), vigencia de promo | `data/products.json` (`unconfirmed` / `pending`) | **`PENDING_OWNER_CONFIRMATION`** | No deben darse por vigentes sin confirmación escrita. |
| Logo oficial SVG (`AST-04`), PDF original (`AST-01`), fotos reales 22 piezas (`AST-06`) y escenas/taller (`AST-05`), tallas, existencias, costos unitarios/fijos, capacidad productiva, WhatsApp Business (`DAT-01`), dominio HTTPS (`DAT-02`), redes (`DAT-03`), políticas legales Colombia (`DAT-04`), textos *La Marca*/*Oficio*, histórico de ventas | `referencias/official-inputs/` vacío (`0` entregas); `legal/` inexistente; `whatsappNumber: null`; `siteUrl: null` | **`NOT_AVAILABLE`** | No inventados; consolidados en [`CHIEZUE-OWNER-INFORMATION-REQUEST.md`](CHIEZUE-OWNER-INFORMATION-REQUEST.md). |

---

## 2. COM-01 — Modelo de Negocio y Posicionamiento

### 2.1 Identidad Estratégica (Hipótesis Propuesta — Pendiente de Confirmación)
- **Posicionamiento evaluado (`PROPOSED / PENDING_OWNER_CONFIRMATION`):** *"Joyería premium de autor inspirada en la naturaleza colombiana"*.  
  *Evaluación:* Coherente con la narrativa de *Amanecer*, los paisajes andinos (páramo, laguna, sabana, montaña), los ocho ejes familiares y la dirección visual R2 de lujo silencioso. No debe presentarse como lema oficial definitivo hasta recibir aprobación expresa del propietario.
- **Propuesta de valor (`PROPOSED`):** Joyas escultóricas de autor en plata y acabados dorados con piedras seleccionadas, concebidas en series cuidadas e inspiradas en la luz y geografía de Colombia, acompañadas por asesoría directa y personalizada por WhatsApp Business.
- **Diferenciación comercial (`PROPOSED`):** En lugar de un catálogo masivo impersonal, CHIEZUE presenta cada pieza dentro de una narrativa curada (*Colección Amanecer*) con precio transparente en COP, detalle de material verificado y atención consultiva uno a uno (talla, detalle, entrega).
- **Personalidad de marca:** Sobria, contemplativa, artesanal, cálida y precisa (*lujo silencioso*: sin urgencias agresivas, sin descuentos falsos ni lenguaje genérico).
- **Narrativa de la Colección Amanecer:** Transición de la primera luz sobre los Andes colombianos en cuatro atmósferas (*Origen*, *Reflejo*, *Cosmos*, *Luz*) que estructuran las 22 piezas y las 8 familias (*Flores del páramo*, *Jardín en las manos*, *Agua que renueva*, *Hojas que despiertan*, *La luz del sol*, *La luna que permanece en el amanecer*, *La forma del metal*, *La huella de las manos*).
- **Experiencia del comprador y argumentos comerciales (`PROPOSED`):**
  1. Descubrimiento visual inmersivo en web sin ruido ni ventanas emergentes intrusivas.
  2. Selección libre en bolsa local sin registro obligatorio ni captura anticipada de tarjeta.
  3. Conversación directa por WhatsApp con un asesor que confirma disponibilidad real, talla adecuada, tiempos de entrega y condiciones antes de cerrar el pago por el canal acordado por el negocio.

### 2.2 Segmentos de Público Objetivo (Hipótesis de Mercado vs Datos Comprobados)
> **Nota de rigor:** No existen datos históricos de compradores ni métricas de conversión previas en el repositorio (`NOT_AVAILABLE`). Los siguientes segmentos son **hipótesis iniciales (`PROPOSED`)** para validar durante las primeras campañas piloto:

1. **Compradoras y compradores de diseño local y joyería de autor (`Compra personal`):** Personas de ingresos medios-altos y altos en principales ciudades de Colombia que valoran piezas escultóricas originales frente a joyería industrial.
2. **Compradores de regalo significativo (`Regalos`):** Parejas, familiares o amistades que buscan un obsequio con historia y simbolismo territorial en ocasiones especiales (aniversarios, cumpleaños, grados), especialmente en piezas sin fricción de talla (*dijes*, *aretes*, *brazalete*).
3. **Parejas o compradores de piezas simbólicas de compromiso/hito (`Ocasiones especiales`):** Público interesado en la familia *La forma del metal* y *La huella de las manos* (*argollas* y *anillos* desde `$200.270` hasta `$429.785 COP` en referencia documental), sujeto a confirmar políticas de tallaje y hechura sobre medida.

### 2.3 Modelo de Comercialización Ecosistema Cerrado
Flujo operativo adoptado sin pasarela de pago web ni CRM adicional:  
**Redes sociales** *(Instagram, TikTok, Facebook, Pinterest)* → **Página web estática CHIEZUE** → **Catálogo / Ficha individual / Bolsa local** → **WhatsApp Business** → **Cotización** → **Venta (pago por el medio que defina el propietario)** → **Preparación y Entrega** → **Posventa**.

---

## 3. COM-02 — Portafolio, Rentabilidad y Priorización de las 22 Piezas

El libro [`docs/CHIEZUE-COMMERCIAL-MANAGEMENT.xlsx`](CHIEZUE-COMMERCIAL-MANAGEMENT.xlsx) centraliza el portafolio completo (22 piezas reales en COP, rango documental de lanzamiento `$181.736` a `$619.097 COP`, promedio `$330.677 COP`), dejando en blanco todos los costos y precios confirmados hasta su entrega oficial.

### 3.1 Segmentación Comercial Propuesta (por Precio Documental de Lanzamiento)
- **Entrada (`< $240.000 COP`, 7 piezas):** *Anillo corteza y brillo* (`$181.736`), *Anillo pétalo de alba* (`$181.736`), *Anillo flor de niebla* (`$182.307`), *Argolla surco de agua* (`$200.270`), *Aretes espiral de agua* (`$220.557`), *Aretes topitos flor de alba* (`$220.557`), *Dije brisa del bosque* (`$230.674`).
- **Premium (`$240.000 – $399.999 COP`, 7 piezas):** *Argolla horizonte* (`$259.103`), *Argolla corteza serena* (`$268.369`), *Candongas espiral de agua grande* (`$276.157`), *Peces corriente de montaña* (`$352.044`), *Peces corriente de montaña dorados* (`$352.044`), *Hojas monstera dorada* (`$352.044`), *Anillo luna llena* (`$389.642`).
- **Valor Superior (`>= $400.000 COP`, 8 piezas):** *Anillo espejo de laguna* (`$406.219`), *Anillo flor de frailejón* (`$417.568`), *Dije sol de páramo* (`$421.132`), *Dije sol de sabana* (`$421.132`), *Argolla sendero de piedra* (`$429.785`), *Argolla sendero dorada* (`$429.785`), *Dije ágata de niebla* (`$439.337`), *Brazalete jardín de plata* (`$619.097`).

### 3.2 Propuesta de 6 Productos Protagonistas de Campaña de Lanzamiento (`PROPOSED`)
*(Basada en narrativa de Amanecer, presencia visual en portada R2 y reducción de fricción de talla; no se afirma demanda histórica ni rentabilidad definitiva hasta ingresar costos reales y disponibilidad).*

1. **Anillo flor de frailejón** (`$417.568` doc.): Pieza emblema de la Escena 01 *Origen*; ancla la identidad visual de la marca.
2. **Anillo espejo de laguna** (`$406.219` doc.): Protagonista de Escena 02 *Reflejo* con topacio azul y alto contraste editorial.
3. **Anillo luna llena** (`$389.642` doc.): Protagonista de Escena 03 *Cosmos*; diseño limpio de fácil combinación.
4. **Dije sol de sabana** (`$421.132` doc.): Protagonista de Escena 04 *Luz*; al ser dije elimina la fricción de talla en compras de regalo.
5. **Aretes espiral de agua** (`$220.557` doc.): Producto de entrada con diseño escultórico y sin requerimiento de talla, ideal para primera conversión desde redes sociales.
6. **Brazalete jardín de plata** (`$619.097` doc.): Pieza ancla de segmento *Valor Superior* para elevar el ticket promedio y reforzar posicionamiento premium.

---

## 4. COM-04 — Sistema Documental de Atención y Ventas por WhatsApp Business

> **Estado del canal:** Desactivado en la plataforma (`whatsappNumber: null`, `whatsappEnabled: false`). Este flujo es únicamente documental para operar en la aplicación oficial de WhatsApp Business del propietario tras completar `CHZ-08`. No inventar garantías, certificaciones ni descuentos.

### 4.1 Etapas del Pipeline Comercial y Etiquetas Sugeridas
| Etapa | Etiqueta WhatsApp Business | Objetivo de gestión |
|---|---|---|
| `1. Nuevo prospecto` | `01-Nuevo` | Recibir mensaje desde web o redes y responder en < 30 min en horario comercial. |
| `2. Prospecto calificado` | `02-Calificado` | Confirmar pieza(s), ocasión (propia/regalo), ciudad y talla (si aplica). |
| `3. Cotización enviada` | `03-Cotizado` | Enviar resumen con valor vigente confirmado, disponibilidad y tiempo estimado de entrega. |
| `4. Seguimiento comercial` | `04-Seguimiento` | Retomar con tacto a las 24–48 h sin presión agresiva. |
| `5. Venta confirmada` | `05-Venta-Confirmada` | Registrar pago verificado y datos de despacho en `Control de Ventas`. |
| `6. Pedido en preparación` | `06-En-Preparacion` | Confirmar alistamiento / elaboración artesanal en taller. |
| `7. Pedido despachado` | `07-Despachado` | Compartir número de guía y transportadora oficial. |
| `8. Pedido entregado` | `08-Entregado` | Confirmar recepción conforme por el cliente. |
| `9. Posventa` | `09-Posventa` | Mensaje de cuidado básico a los 7 días y registro de satisfacción. |

### 4.2 Guiones y Respuestas Rápidas (Listos para Copiar — Completar Campos `[...]` con Datos Oficiales)

- **Mensaje de bienvenida (`/bienvenida`):**
  > Bienvenido a **CHIEZUE**. Gracias por escribirnos por nuestra *Colección Amanecer*. Soy `[Nombre asesor/a]` y con gusto te acompañaré de forma personalizada. ¿Qué pieza te llamó la atención o buscas asesoría para una ocasión especial?
- **Confirmación de disponibilidad y talla (`/disponibilidad`):**
  > Gracias por tu interés en **`[Nombre pieza]`**. Antes de confirmar tu solicitud, estoy verificando su disponibilidad actual en taller `[y tu talla en caso de anillo/argolla]`. ¿En qué ciudad recibirías el pedido y para qué fecha lo necesitas?
- **Confirmación de cotización (`/cotizacion`):**
  > Te comparto el detalle de tu consulta en **CHIEZUE**:  
  > • Pieza(s): `[Detalle y talla]`  
  > • Valor vigente: `$ [Valor] COP`  
  > • Envío a `[Ciudad]`: `[Condición/costo oficial]`  
  > • Tiempo estimado de preparación y despacho: `[Plazo oficial]`  
  > *Nota: Esta cotización es informativa y no reserva inventario hasta confirmar tu pedido.* ¿Deseas que avancemos con el proceso?
- **Asesoramiento consultivo (`/asesoria`):**
  > Cada joya de *Amanecer* nace de un paisaje colombiano. Si buscas una pieza versátil sin preocuparte por la talla, suelen funcionar muy bien los dijes (*Sol de sabana*) o aretes (*Espiral de agua*); si prefieres una pieza protagonista para la mano, te puedo orientar paso a paso para medir tu talla con precisión.
- **Seguimiento comercial 24–48 h (`/seguimiento`):**
  > Hola `[Nombre]`, te saludo de **CHIEZUE**. Quería confirmar si pudiste revisar el detalle de **`[Nombre pieza]`** o si tienes alguna duda sobre acabados, talla o tiempos de entrega. Quedo atento por si deseas retomarlo.
- **Confirmación de pedido y preparación (`/pedido`):**
  > Tu pedido **`[ID Pedido]`** en **CHIEZUE** ha quedado confirmado. Ya iniciamos su preparación (`[plazo oficial confirmado]`). Apenas quede despachado te compartiré por este mismo medio tu guía de seguimiento.
- **Despacho (`/despacho`):**
  > Tu joya **CHIEZUE** ya está en camino. Transportadora: `[Nombre]`, número de guía: `[Guía]`. Cualquier novedad durante el trayecto nos escribes directamente por aquí.
- **Posventa (`/posventa`):**
  > Hola `[Nombre]`, esperamos que estés disfrutando tu pieza **`[Nombre pieza]`** de **CHIEZUE**. ¿Recibiste el empaque y la joya en perfecto estado? Te comparto además nuestras recomendaciones oficiales de cuidado: `[Enlace o texto oficial aprobado]`.

---

## 5. COM-05 y COM-06 — Plan de Lanzamiento a 30 Días (Condicionado a Insumos Oficiales)

> **Prerrequisito absoluto:** El conteo de días inicia únicamente cuando el propietario haya entregado los `19` insumos pendientes en `referencias/official-inputs/` y completado `CHIEZUE-COMMERCIAL-MANAGEMENT.xlsx`. No contratar servicios, pauta ni dominios sin autorización humana.

### Fase A — Antes de Publicar (Días 1 a 12)
1. **Días 1–4 (Catálogo y rentabilidad):** Cargar `AST-01`, `AST-04`, `AST-05` y `AST-06` en `referencias/official-inputs/`; definir las 3 categorías pendientes, 18 materiales, tallas, existencias, precios vigentes y costos reales en Excel hasta validar márgenes positivos.
2. **Días 5–7 (Identidad, políticas y canales):** Aprobar textos de *La Marca* y *Nuestro Oficio*; validar jurídicamente políticas de privacidad (Ley 1581), envíos, garantías y retracto (Ley 1480); configurar perfil oficial de WhatsApp Business (catálogo, etiquetas y respuestas rápidas) y verificar perfiles de Instagram, Facebook, TikTok y Pinterest.
3. **Días 8–10 (Dominio, alojamiento y pruebas de pedido):** Confirmar dominio HTTPS (`DAT-02`) y proveedor estático (`CHZ-08`); ejecutar prueba controlada de consulta web → WhatsApp en teléfonos físicos iOS/Android (`PHYSICAL-DEVICE-QA.md`); limpiar todos los `NO PUBLICABLE`.
4. **Días 11–12 (Puerta GO/NO-GO):** Ejecutar `tests/check-publication-readiness.mjs` hasta obtener `READY (0 blocks)` y emitir `APPROVE_CHZ_XX_MERGE` + `AUTHORIZE_CHZ_08_OFFICIAL_PRODUCTION_DEPLOYMENT`.

### Fase B — Publicación `CHZ-08` (Días 13 a 15)
1. Generar paquete productivo (`build-public-package.mjs --publish`) y desplegar en hosting autorizado con cabeceras `CSP`, `HSTS`, `nosniff`, `X-Frame-Options`.
2. Verificar en producción (`200 OK` en las 25 URLs indexables + `sitemap.xml` + `robots.txt`; `404` en rutas privadas) y comprobar recepción real de consultas por WhatsApp Business.
3. Realizar verificación comercial con 1–2 pedidos de prueba internos (flujo completo hasta registro en `Control de Ventas`).

### Fase C — Posicionamiento y Tracción `CHZ-09` (Días 16 a 30)
1. **SEO vivo (`Días 16–18`):** Verificar dominio en Google Search Console (DNS `TXT`), activar indexación autorizada y enviar `sitemap.xml` (25 URLs); revisar datos estructurados `JSON-LD`.
2. **Contenidos orgánicos (`Días 18–30`):** Publicar serie editorial de lanzamiento en Instagram, Facebook, TikTok y Pinterest usando **exclusivamente fotografías oficiales aprobadas** (piezas protagonistas + historia del oficio artesanal + enlace al catálogo web).
3. **Campañas piloto y medición (`Días 22–30`):** Con aprobación expresa de presupuesto, activar campaña piloto acotada de mensajería a WhatsApp sobre 2–3 piezas protagonistas con mayor margen y disponibilidad confirmada; medir semanalmente consultas, CAC, conversión y ROAS en la hoja `Indicadores` del Excel.

---

## 6. Decisiones Propuestas vs Pendientes del Propietario

| Decisión | Estado | Responsable |
|---|---|---|
| Posicionamiento *"Joyería premium de autor inspirada en la naturaleza colombiana"* | `PROPOSED` | Propietario confirma o ajusta |
| Selección de 6 piezas protagonistas y niveles de precio (Entrada / Premium / Valor Superior) | `PROPOSED` | Propietario confirma según margen y stock real |
| Flujo de 9 etapas WhatsApp Business y guiones de atención | `PROPOSED` | Propietario adapta tono/condiciones comerciales reales |
| Aprobación visual definitiva de R2 (`CHIEZUE-FINAL-VISUAL-ACCEPTANCE.pdf`) + QA en móviles físicos | `PENDING_HUMAN_APPROVAL` | Propietario / Responsable Humano |
| Entrega de los `19` insumos oficiales, costos reales y autorización `CHZ-08` | `PENDING_OWNER_INPUT` | Propietario / Jurídico |
