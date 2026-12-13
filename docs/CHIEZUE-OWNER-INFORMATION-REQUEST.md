# CHIEZUE — Solicitud Única de Información al Propietario

**Objetivo:** Centralizar en un único documento todo lo que falta para completar el catálogo comercial, validar la rentabilidad real y habilitar la publicación (`CHZ-08`).  
**Carpeta única de entrega de archivos:** [`referencias/official-inputs/`](../referencias/official-inputs/README.md) *(ya creada en el repositorio y excluida del paquete público).*  
**Libro de costos, precios, stock y control comercial:** [`docs/CHIEZUE-COMMERCIAL-MANAGEMENT.xlsx`](CHIEZUE-COMMERCIAL-MANAGEMENT.xlsx)

> **Lo que NO necesita volver a enviar:** los 22 nombres de piezas, las 8 familias artísticas de *Amanecer* y los 22 pares de precios documentales en COP ya están registrados en el sistema. Tampoco se requieren nuevas imágenes conceptuales IA.

---

## 1. Dónde Depositar los Archivos (`referencias/official-inputs/`)

| Subcarpeta | Qué colocar aquí | Formato recomendado |
|---|---|---|
| `referencias/official-inputs/branding/` | **Logo oficial CHIEZUE** (versión marfil `#F4E8DD` y versión oscura) + favicon opcional | `.svg` vectorial |
| `referencias/official-inputs/catalog/` | **Catálogo PDF original de Amanecer** (12 páginas) | `.pdf` |
| `referencias/official-inputs/products/` | **Fotografías auténticas de las 22 piezas** (2 a 4 tomas por joya: frontal, detalle, escala/uso) | `.jpg`, `.png` o `.webp` alta res. |
| `referencias/official-inputs/scenes/` | **Fotografías reales** de las 4 escenas hero (*Origen*, *Reflejo*, *Cosmos*, *Luz*) y del **taller / oficio** | `.jpg`, `.png` o `.webp` alta res. |
| `referencias/official-inputs/commercial/` | Este documento diligenciado (o archivo con precios, materiales, tallas, WhatsApp, redes, dominio, textos) + Excel diligenciado | `.md`, `.xlsx` o `.txt` |
| `referencias/official-inputs/legal/` | Textos jurídicos validados para Colombia (privacidad, envíos, garantías, cambios y retracto) | `.docx`, `.pdf` o `.md` |

---

## 2. Datos Generales del Negocio y Canales (Diligenciar)

| Campo requerido | Dato actual en sistema | Respuesta del propietario |
|---|---|---|
| **Razón social o nombre comercial responsable** | No disponible | `[Completar]` |
| **NIT / RUT / Registro mercantil** | No disponible | `[Completar]` |
| **Ciudad / municipio de operación y canal PQRS (correo/teléfono)** | No disponible | `[Completar]` |
| **Número oficial de WhatsApp Business** (sin `+` ni espacios, ej. `573XXXXXXXXX`) | `null` (desactivado) | `[Completar]` |
| **Dominio web oficial HTTPS comprado o por confirmar** | `null` | `[Completar]` |
| **Proveedor de hosting preferido** (`Cloudflare Pages` recomendado en `CHZ-08`) | Por elegir | `[Completar]` |
| **Instagram oficial (URL)** | Vacío | `[Completar]` |
| **TikTok oficial (URL)** | Vacío | `[Completar]` |
| **Facebook oficial (URL)** | Vacío | `[Completar]` |
| **Pinterest oficial (URL)** | Vacío | `[Completar]` |
| **¿Opera showroom o taller con atención presencial al público?** (para elegibilidad Google Business Profile) | No definido | `[Sí (dirección y horario) / No (100% online)]` |
| **Vigencia de tarifa de lanzamiento** («31 de diciembre» en catálogo: indicar año y hora `America/Bogota`, o si aplica precio regular) | `unconfirmed` | `[Completar]` |
| **Capacidad productiva mensual** (unidades/mes y tiempo de elaboración para piezas bajo pedido) | No disponible | `[Completar]` |
| **Posicionamiento de marca propuesto** (*«Joyería premium de autor inspirada en la naturaleza colombiana»*) | Propuesto | `[Aprobado / Modificar por: ...]` |
| **Aprobación visual de portada R2** (`CHIEZUE-FINAL-VISUAL-ACCEPTANCE.pdf`) + pruebas en móviles reales iOS/Android | Pendiente humana | `[Aprobado / Observaciones]` |

---

## 3. Textos Oficiales Pendientes

1. **La Marca (`la-marca.html`):** Historia real, propósito y valores de CHIEZUE *(sin fechas, premios ni certificaciones no comprobables)*.  
   `[Escribir o adjuntar en references/official-inputs/commercial/]`
2. **Nuestro Oficio (`nuestro-oficio.html`):** Descripción real del proceso artesanal, técnicas y origen en Colombia *(sin afirmaciones médicas o dermatológicas no probadas)*.  
   `[Escribir o adjuntar en references/official-inputs/commercial/]`

---

## 4. Documentación Legal Obligatoria para Colombia (`referencias/official-inputs/legal/`)

| Documento | Requisitos mínimos a incluir con validación jurídica | Estado |
|---|---|---|
| **Política de Privacidad y Habeas Data (Ley 1581 de 2012 / Decreto 1377 de 2013)** | Responsable del tratamiento, datos solicitados al atender por WhatsApp, finalidad, canal para ejercer derechos de consulta/supresión y nota de que el sitio web no captura tarjetas ni datos personales. | `[Adjuntar]` |
| **Condiciones de Envío y Despacho** | Cobertura nacional/internacional, tiempos reales de entrega, transportadora y costo o monto de envío gratis si existe. | `[Adjuntar]` |
| **Política de Garantías y Cuidado** | Duración real, qué cubre (defectos de fabricación vs desgaste natural/mal uso) y guía de cuidado. | `[Adjuntar]` |
| **Cambios, Devoluciones y Derecho de Retracto (Ley 1480 de 2011)** | Plazo legal de 5 días hábiles para retracto en compras a distancia, procedimiento de cambio de talla y excepciones legales si existen piezas sobre medida. | `[Adjuntar]` |

---

## 5. Plantilla de las 22 Joyas (Nombrado de Fotos, Categorías, Materiales, Precios, Tallas y Stock)

Por favor nombre cada carpeta/archivo de fotografía usando el **Product ID** exacto (ej. `anillo-flor-de-frailejon-1.jpg`, `anillo-flor-de-frailejon-2.jpg`) dentro de `referencias/official-inputs/products/`, y complete la información faltante aquí o directamente en la hoja **`Portafolio 22 Productos`** de [`docs/CHIEZUE-COMMERCIAL-MANAGEMENT.xlsx`](CHIEZUE-COMMERCIAL-MANAGEMENT.xlsx) (donde también se ingresan los costos reales):

| # | Product ID (nombre base foto) | Nombre comercial | Categoría actual | Material documentado | Lanzamiento / Regular (doc.) | Precio vigente confirmado (COP) | Tallas autorizadas | Disponibilidad y existencias (`en_stock` / `bajo_pedido` / uds) |
|---|---|---|---|---|---:|---|---|---|
| 1 | `anillo-flor-de-frailejon` | Anillo flor de frailejón | `anillos` | Plata ley 900 rodinada con piedra amatista. | `$417.568` / `$469.177` | `[Confirmar]` | `[Completar]` | `[Completar]` |
| 2 | `anillo-flor-de-niebla` | Anillo flor de niebla | `anillos` | `[PENDIENTE PDF]` | `$182.307` / `$204.839` | `[Confirmar]` | `[Completar]` | `[Completar]` |
| 3 | `anillo-petalo-de-alba` | Anillo pétalo de alba | `anillos` | `[PENDIENTE PDF]` | `$181.736` / `$204.198` | `[Confirmar]` | `[Completar]` | `[Completar]` |
| 4 | `aretes-topitos-flor-de-alba` | Aretes topitos flor de alba | `aretes` | `[PENDIENTE PDF]` | `$220.557` / `$247.817` | `[Confirmar]` | `[N/A o medida]` | `[Completar]` |
| 5 | `aretes-espiral-de-agua` | Aretes espiral de agua | `aretes` | `[PENDIENTE PDF]` | `$220.557` / `$247.817` | `[Confirmar]` | `[N/A o medida]` | `[Completar]` |
| 6 | `candongas-espiral-de-agua-grande` | Candongas espiral de agua grande | `aretes` | `[PENDIENTE PDF]` | `$276.157` / `$310.289` | `[Confirmar]` | `[Diámetro]` | `[Completar]` |
| 7 | `peces-corriente-de-montana` | Peces corriente de montaña | **`[CONFIRMAR CATEGORÍA]`** | `[PENDIENTE PDF]` | `$352.044` / `$395.555` | `[Confirmar]` | `[Completar]` | `[Completar]` |
| 8 | `peces-corriente-de-montana-dorados` | Peces corriente de montaña dorados | **`[CONFIRMAR CATEGORÍA]`** | `[PENDIENTE PDF]` | `$352.044` / `$395.555` | `[Confirmar]` | `[Completar]` | `[Completar]` |
| 9 | `dije-brisa-del-bosque` | Dije brisa del bosque | `dijes` | `[PENDIENTE PDF]` | `$230.674` / `$259.185` | `[Confirmar]` | `[¿Incluye cadena?]` | `[Completar]` |
| 10 | `hojas-monstera-dorada` | Hojas monstera dorada | **`[CONFIRMAR CATEGORÍA]`** | `[PENDIENTE PDF]` | `$352.044` / `$395.555` | `[Confirmar]` | `[Completar]` | `[Completar]` |
| 11 | `brazalete-jardin-de-plata` | Brazalete jardín de plata | `brazaletes` | `[PENDIENTE PDF]` | `$619.097` / `$695.615` | `[Confirmar]` | `[Medida/Ajustable]` | `[Completar]` |
| 12 | `dije-sol-de-paramo` | Dije sol de páramo | `dijes` | `[PENDIENTE PDF]` | `$421.132` / `$473.182` | `[Confirmar]` | `[¿Incluye cadena?]` | `[Completar]` |
| 13 | `dije-sol-de-sabana` | Dije sol de sabana | `dijes` | Plata esterlina con baño de rodio dorado y piedra sol. | `$421.132` / `$473.182` | `[Confirmar]` | `[¿Incluye cadena?]` | `[Completar]` |
| 14 | `dije-agata-de-niebla` | Dije ágata de niebla | `dijes` | `[PENDIENTE PDF]` | `$439.337` / `$493.637` | `[Confirmar]` | `[¿Incluye cadena?]` | `[Completar]` |
| 15 | `anillo-luna-llena` | Anillo luna llena | `anillos` | Plata ley 900 rodinada. | `$389.642` / `$437.800` | `[Confirmar]` | `[Completar]` | `[Completar]` |
| 16 | `anillo-espejo-de-laguna` | Anillo espejo de laguna | `anillos` | Plata ley 900 rodinada con topacio azul. | `$406.219` / `$456.426` | `[Confirmar]` | `[Completar]` | `[Completar]` |
| 17 | `argolla-corteza-serena` | Argolla corteza serena | `argollas` | `[PENDIENTE PDF]` | `$268.369` / `$301.539` | `[Confirmar]` | `[Completar]` | `[Completar]` |
| 18 | `argolla-horizonte` | Argolla horizonte | `argollas` | `[PENDIENTE PDF]` | `$259.103` / `$291.127` | `[Confirmar]` | `[Completar]` | `[Completar]` |
| 19 | `anillo-corteza-y-brillo` | Anillo corteza y brillo | `anillos` | `[PENDIENTE PDF]` | `$181.736` / `$204.198` | `[Confirmar]` | `[Completar]` | `[Completar]` |
| 20 | `argolla-sendero-de-piedra` | Argolla sendero de piedra | `argollas` | `[PENDIENTE PDF]` | `$429.785` / `$482.905` | `[Confirmar]` | `[Completar]` | `[Completar]` |
| 21 | `argolla-surco-de-agua` | Argolla surco de agua | `argollas` | `[PENDIENTE PDF]` | `$200.270` / `$225.022` | `[Confirmar]` | `[Completar]` | `[Completar]` |
| 22 | `argolla-sendero-dorada` | Argolla sendero dorada | `argollas` | `[PENDIENTE PDF]` | `$429.785` / `$482.905` | `[Confirmar]` | `[Completar]` | `[Completar]` |
