# Informe de Diagnóstico Inicial — CHZ-00 (Registro Histórico — Rectificado en CHZ-00-R1)

> [!WARNING]
> **RECTIFICACIÓN VINCULANTE (`CHZ-00-R1` — `AUTHORIZE_CHZ_00_R1_ARCHITECTURE_CORRECTION`):**  
> La sección de arquitectura de este informe inicial (basada en `ADR-001` con Next.js, React, TypeScript, Tailwind CSS y GSAP) fue **expresamente revocada y sustituida** por la arquitectura web nativa definitiva (HTML5 semántico, CSS3 nativo y JavaScript Vanilla con ES Modules).  
> **Documentos vigentes que prevalecen:** [`docs/ADR-002.md`](ADR-002.md), [`docs/CHZ-00-R1-REPORT.md`](CHZ-00-R1-REPORT.md), [`docs/MOTION-ENGINE-SPEC.md`](MOTION-ENGINE-SPEC.md), [`docs/ASSET-MANIFEST.md`](ASSET-MANIFEST.md), [`docs/ROADMAP.md`](ROADMAP.md) y [`docs/CHZ-01-TICKET.md`](CHZ-01-TICKET.md).

**Proyecto:** CHIEZUE — Immersive Jewelry Experience  
**Fase:** `CHZ-00` (Planificación y Arquitectura — sustituida en arquitectura por `CHZ-00-R1`)  
**Fecha:** 2026-12-11  
**Elaborado por:** Antigravity (Arquitecto Principal y Auditor Técnico)  
**Estado:** Histórico — ver estado vigente en [`docs/CHZ-00-R1-REPORT.md`](CHZ-00-R1-REPORT.md) y [`docs/status.md`](status.md)

---

## 1. Resumen Ejecutivo

Se auditó el estado actual del workspace (`c:\Users\user\Desktop\pagina para justo`), la documentación completa de planificación (`CHIEZUE_PLAN/README.md` y `01_PLAN_MAESTRO.md` a `07_CATALOGO.md`) y el entorno técnico local.

**Conclusión principal:** La definición estratégica, estética, técnica y operativa contenida en los 8 documentos de planificación es **coherente, realista y lista para ejecutar por fases**, pero se detectaron **dos vacíos operativos inmediatos** que deben transparentarse antes de iniciar `CHZ-01`:
1. La carpeta `referencias/` (PDF del catálogo de 12 páginas, imagen de portada aprobada y 2 videos de referencia) **no existe todavía en el workspace**, por lo que esta auditoría se sustenta estrictamente en la documentación interna (`01`–`07`) sin inspeccionar los binarios originales.
2. El repositorio **no está inicializado en Git** y los planes aún residen en `CHIEZUE_PLAN/` en lugar de `docs/`.

Siguiendo las restricciones de `CHZ-00`, **no se ha escrito código de aplicación, no se han inventado datos ni activos, no se han creado cuentas externas y no se ha avanzado a `CHZ-01`**.

---

## 2. Alcance Completo del Proyecto (MVP vs. Fuera de Alcance)

### Incluido en MVP (`CHZ-01` a `CHZ-06`)
- **Portada inmersiva (`/`):** Composición de 3 columnas (escritorio) con 4 escenas seleccionables manualmente (*Flor de frailejón*, *Espejo de laguna*, *Luna llena*, *Sol de sabana*).
- **Catálogo Amanecer completo:** 22 referencias agrupadas en 8 familias narrativas, navegación por categoría (`/joyas`, `/joyas/anillos`, `/joyas/aretes`, `/joyas/dijes`, `/joyas/brazaletes`), página de colección (`/colecciones/amanecer`), búsqueda sencilla y 22 fichas individuales (`/pieza/[slug]`).
- **Flujo comercial sin fricción:** Bolsa de consulta local (`localStorage`) + enlace `https://wa.me/<numero>?text=<mensaje>` con aviso explícito de que la solicitud no equivale a compra ni confirma stock.
- **Páginas editoriales y legales:** `/marca`, `/oficio`, `/contacto`, `/cuidados`, `/politicas/[slug]`, más `404` real.
- **Calidad y lanzamiento:** Accesibilidad WCAG AA, `prefers-reduced-motion`, SEO técnico (HTML estático, canonical, OG, JSON-LD, sitemap, robots), CI en GitHub Actions y publicación HTTPS aprobada.

### Explícitamente Fuera de Alcance del MVP
- CMS headless, cuentas de usuario/autenticación, pasarela de pago o captura de tarjetas, inventario en tiempo real, renderizado 3D/WebGL, backend/API dinámica, base de datos, y despliegue no autorizado.

---

## 3. Análisis del Catálogo Original (Auditoría de `07_CATALOGO.md`)

> **Distinción Hecho vs. Pendiente:** El PDF original (`CHIEZUE Catálogo Amanecer`, 12 páginas) **no está presente en el workspace**. Los datos verificados provienen exclusivamente de `CHIEZUE_PLAN/07_CATALOGO.md`.

### Resultados de la auditoría cuantitativa
- **Total verificado:** **22 piezas** distribuidas en **8 familias narrativas** (`Flores del páramo`: 3, `Jardín en las manos`: 3, `Agua que renueva`: 2, `Hojas que despiertan`: 3, `La luz del sol`: 2, `La luna que permanece en el amanecer`: 3, `La forma del metal`: 3, `La huella de las manos`: 3).
- **Auditoría aritmética de precios (COP):** Todas las piezas tienen precios enteros positivos y un descuento de lanzamiento consistente de **~11.00%** respecto al precio regular (rango `10.9999%` a `11.0002%`).
- **Discrepancias conocidas a validar con el negocio:**
  1. Diferencias de ±1 COP entre el ahorro calculado (`Regular - Lanzamiento`) y el ahorro impreso en el PDF (ej. *Anillo flor de frailejón*: `469.177 - 417.568 = 51.609` vs. `51.610` impreso). **Regla:** Calcular siempre el descuento desde los precios aprobados y no hardcodear valores inconsistentes.
  2. **Vigencia promocional incompleta:** El catálogo menciona promoción hasta el "31 de diciembre" sin año explícito. Debe confirmarse año, zona horaria (`America/Bogota`) y protocolo de retiro/rebuild al vencer.
  3. **Categoría comercial ambigua en 3 piezas:** *Peces corriente de montaña*, *Peces corriente de montaña dorados* y *Hojas monstera dorada* no explicitan en su nombre si son aretes, dijes u otra categoría.
  4. **Atributos aún no transcritos:** Descripciones narrativas, materiales exactos (plata vs. acabados dorados — no extrapolar oro), técnicas de orfebrería, piedras, tallas disponibles y disponibilidad comercial deben transcribirse del PDF original y validarse con la marca.

---

## 4. Análisis del Diseño Visual Aprobado y Sistema de Tokens

> **Nota de evidencia:** La imagen de portada aprobada no está en `referencias/`; el análisis se basa en la especificación de `02_DISENO_Y_MOTION.md` y `README.md`.

- **Estética:** Lujo silencioso, editorial y escultórico; fondo oscuro cálido, iluminación suave, profundidad atmosférica y espacio negativo generoso. La joya es protagonista absoluta; el paisaje andino acompaña sin competir.
- **Composición de portada:**
  - **Escritorio (12 columnas, máx. 1440 px, márgenes 24–80 px):** 3 columnas — izquierda (relato Amanecer), centro (~45% ancho, joya escultórica aislada), derecha (ficha breve con nombre, precio y CTA); header superior discreto, categorías lineales y galería horizontal inferior.
  - **Tablet:** Imagen central y texto compacto.
  - **Móvil (360–390 px):** Nombre, joya, precio y CTA visibles sin overflow horizontal; controles táctiles ≥ 44 px.
- **Tokens cromáticos aprobados:**
  - Fondo `#211B1E` · Superficie `#392D2D` · Texto `#F4E8DD` · Acento `#C9A17E`
  - Acentos de escena: Lavanda `#80647D` (amatista) · Azul `#526E80` (topacio) · Sol `#AD8053` (piedra sol)
- **Tipografía:** `Cormorant Garamond` (titulares 44–104 px fluidos) y `Manrope` (interfaz 16–18 px), alojadas localmente.
- **Restricción crítica de marca:** El mockup ilustrativo contiene joyas de referencia y un símbolo **distinto del logo oficial**. Prohibido copiar ese símbolo o publicar imágenes ilustrativas.

---

## 5. Técnicas de Interacción de los Videos (Traducción a Ingeniería)

> **Nota de evidencia:** Los videos de referencia (`BOBA` y el segundo video de transiciones) no están en `referencias/`. Las siguientes técnicas corresponden a las interpretaciones documentadas en `02_DISENO_Y_MOTION.md` y se implementarán en **CHZ-02** (no en CHZ-01).

| Técnica | Traducción en CHIEZUE | Parámetro objetivo | Requisito de ingeniería |
|---|---|---|---|
| **Product-centric hero** | Joya recortada en capa independiente | Centro ~45% ancho escritorio | Capa propia con `will-change: transform` solo durante transición |
| **Scene transition** | Cambio atómico de fondo, joya y ficha | 650–900 ms | Estado único `activeScene` (`0..3`); cancelar timeline previo ante clics rápidos |
| **Mask reveal** | Entrada revelada de la joya | 500–700 ms | `clip-path` o máscara GPU-friendly |
| **Crossfade** | Fondos solapados sin pantalla negra intermedia | 700 ms | Capas superpuestas con `opacity` |
| **Parallax sutil** | Desplazamiento relativo fondo vs. joya | 6–12 px máx. | Desactivable con `prefers-reduced-motion` |
| **Stagger text** | Entrada escalonada de título, descripción y precio | 70 ms entre nodos | Contenido siempre presente en HTML estático (nunca `display: none` bloqueando SEO) |
| **Microinteracciones** | Hover/foco en selectores, flechas y CTA | 150–250 ms | Foco visible WCAG AA |
| **Scroll reveal** | Aparición suave de secciones | 350–500 ms | **Prohibido secuestrar el scroll** |

**Reglas obligatorias del Hero (CHZ-02):** Sin autoplay por defecto; control manual por flechas, puntos, teclado y gesto táctil; no mutar URL por cambio de escena (solo la ficha `/productos/<slug>.html` tiene URL propia); limpieza de animaciones nativas/observers al desmontar (`destroy()`); degradación inmediata o fundido breve bajo `prefers-reduced-motion`. *(Actualizado a CHIEZUE Motion Engine 1.0 nativo en `CHZ-00-R1`; sin GSAP.)*

---

## 6. Evaluación de Arquitectura y Entorno Técnico *(SUSTITUIDA POR `ADR-002` en `CHZ-00-R1`)*

> **Nota de sustitución:** La confirmación preliminar de `ADR-001` registrada originalmente en `CHZ-00` quedó **revocada** en `CHZ-00-R1`. La arquitectura definitiva vigente es **HTML5 semántico + CSS3 nativo + JavaScript Vanilla (ES Modules)** sin frameworks frontend ni compilación obligatoria — ver [`docs/ADR-002.md`](ADR-002.md) y [`docs/CHZ-00-R1-REPORT.md`](CHZ-00-R1-REPORT.md).

### Hallazgos del entorno local auditado
- **Workspace:** `c:\Users\user\Desktop\pagina para justo` contiene únicamente `CHIEZUE_PLAN/` (8 archivos `.md`) y los nuevos entregables de `CHZ-00`.
- **Node.js / npm:** `v24.7.0` / `11.5.1` instalados y operativos *(uso estrictamente auxiliar para servidor local de desarrollo, validadores y QA conforme a `ADR-002`; sin frameworks ni compilación obligatoria)*.
- **Git:** No inicializado (`fatal: not a git repository`). Debe inicializarse antes de iniciar la rama `feat/chz-01-design`.

---

## 7. Inventario de Activos Visuales y Datos Comerciales Faltantes

| Categoría | Elemento faltante | Fase en que se vuelve bloqueante |
|---|---|---|
| **Referencias de diseño** | Carpeta `referencias/` con imagen aprobada, PDF catálogo (12 págs.) y 2 videos | **CHZ-01** (imagen aprobada) / **CHZ-02** (videos) / **CHZ-03** (PDF) |
| **Identidad de marca** | Logo oficial de CHIEZUE en formato SVG (y versión monocroma/marfil) | **CHZ-01** (para fidelidad real; mitigación temporal: placeholder marcado) / **CHZ-06** (bloqueante) |
| **Fotografía Hero** | 4 fotografías reales recortadas con transparencia (Flor de frailejón, Espejo de laguna, Luna llena, Sol de sabana) + 4 fondos licenciados/propios | **CHZ-02** (óptimo) / **CHZ-06** (bloqueante) |
| **Fotografía Catálogo** | 2–4 fotos reales por cada una de las 22 referencias (frontal, detalle, uso) + fotos reales de oficio/taller | **CHZ-03** (óptimo) / **CHZ-06** (bloqueante) |
| **Datos del Catálogo** | Descripciones, materiales exactos, técnicas, piedras, tallas, disponibilidad y categoría de las 3 piezas ambiguas (*Peces* x2, *Hojas monstera dorada*) | **CHZ-03** (bloqueante para datos reales) |
| **Precios y Promoción** | Confirmación de año de vigencia ("31 de diciembre"), validación de diferencias de ±1 COP y tabla final aprobada | **CHZ-03** / **CHZ-06** (bloqueante) |
| **Operación Comercial** | Número oficial de WhatsApp Business, titular de marca, perfiles sociales oficiales, correo de contacto | **CHZ-03** (WhatsApp) / **CHZ-04** / **CHZ-06** (bloqueante) |
| **Legal y Dominio** | Dominio confirmado bajo control del cliente (no asumir `chiezue.co`), políticas de privacidad/datos (Ley 1581), garantías/retracto/envíos (Ley 1480) revisadas por asesor legal | **CHZ-04** (textos) / **CHZ-06** (bloqueante) |

---

## 8. Reglas de Colaboración y Criterios de Aceptación

- **Protocolo Cursor ↔ Antigravity ↔ Humano:** Documentado íntegramente en [`AGENTS.md`](../AGENTS.md).
- **Criterios de aceptación globales:** Se adoptan las 12 pruebas de [`06_QA_LANZAMIENTO.md`](../CHIEZUE_PLAN/06_QA_LANZAMIENTO.md) (`A01` Diseño, `A02` Responsive, `A03` Hero, `A04` Accesibilidad, `A05` Catálogo, `A06` Compra/WhatsApp, `A07` SEO, `A08` Rendimiento, `A09` Seguridad, `A10` Legal, `A11` Operación/CI, `A12` Social) y el checklist GO/NO-GO.
- **Primer ticket preparado:** [`docs/CHZ-01-TICKET.md`](CHZ-01-TICKET.md) listo para ejecución por Cursor tras autorización humana.

---

## 9. Hechos Verificados vs. Supuestos

### Hechos verificados
- Existen 8 documentos de planificación en `CHIEZUE_PLAN/` con fecha 2026-12-11.
- El inventario preliminar contiene exactamente 22 piezas en 8 familias con precios enteros COP (~11% de descuento de lanzamiento).
- No existen carpetas `referencias/` ni código fuente ni repositorio Git en el workspace.
- El equipo cuenta con Node `v24.7.0` y npm `11.5.1`.

### Supuestos / Pendientes de confirmación
- Se asume que el cliente proveerá el mockup aprobado, el PDF original y los videos en `referencias/`.
- Se asume que Firebase Hosting es el candidato principal de despliegue, sujeto a evaluación de costos y límites antes de `CHZ-06`.
- Se asume que `CHZ-01` puede arrancar con placeholders explícitamente etiquetados como `NO PUBLICABLE` si aún no llegan las fotografías reales, siempre que se respete el layout y tokens aprobados.

---

## 10. Riesgos, Dependencias y Recomendaciones

| Riesgo | Probabilidad | Impacto | Mitigación recomendada |
|---|---|---|---|
| **Retraso en fotografía real y logo SVG** | Alta | Alto | Permitir que `CHZ-01` y `CHZ-02` avancen con placeholders marcados no publicables (con dimensiones reales esperadas), manteniendo el bloqueo duro en `CHZ-06` GO/NO-GO. |
| **Promoción vencida publicada en sitio estático** | Media | Alto | Confirmar año de vigencia ahora; añadir campo `promotionEndsAt` validado en build y protocolo de rebuild/retiro antes del vencimiento. |
| **Desviación visual por falta de mockup en `referencias/`** | Alta | Alto | Subir la imagen aprobada a `referencias/` **antes** de que Cursor ejecute `CHZ-01`. |
| **Desincronización entre `data/products.json` y 22 fichas HTML** | Media | Alto | Ejecutar validador automático `tests/validate-catalog.mjs` (`ADR-002`) en QA y CI. |
| **Publicación prematura sin revisión legal (Leyes 1480/1581)** | Media | Alto | Mantener entornos preview con `noindex` y exigir aprobación humana `AUTHORIZE_CHZ_PRODUCTION_DEPLOY` separada del merge. |

### Recomendaciones inmediatas antes de emitir `AUTHORIZE_CHZ_01_IMPLEMENTATION`
1. **Cargar `referencias/`** al menos con la imagen de portada aprobada y el logo oficial SVG (y el PDF/videos para preparar `CHZ-02`/`CHZ-03`).
2. **Inicializar Git** en la raíz del proyecto con un commit base (`chore(chz-00): initial planning docs and architecture`), consolidando `CHIEZUE_PLAN/` dentro de `docs/` (o autorizar a Cursor a hacerlo como tarea inicial del ticket `CHZ-01`).
3. **Confirmar con el negocio** el año de vigencia de la promoción, la categoría de las 3 piezas ambiguas y el número oficial de WhatsApp para no frenar `CHZ-03`.
4. Una vez revisado este informe y `docs/CHZ-01-TICKET.md`, emitir la autorización formal:

```text
AUTHORIZE_CHZ_01_IMPLEMENTATION
```
