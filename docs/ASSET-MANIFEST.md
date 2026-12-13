# Manifiesto de Activos y Datos Pendientes — CHIEZUE

**Versión:** 1.1 (`CHZ-07` inventario de laboratorio)  
**Fecha:** 2026-12-11  
**Regla de veracidad:** Ningún activo listado como `PENDIENTE` ha sido revisado ni existe actualmente en el workspace. Prohibido inventar fotografías, datos comerciales o características físicas de las joyas.

---

## 1. Estado Actual del Workspace (Hecho Verificado)

- Carpeta `referencias/`: **No existe**. `catalogo-amanecer.pdf` ausente.
- Carpeta `assets/`: existe con placeholders `NO PUBLICABLE` (logo, hero, `assets/images/productos/pieza.placeholder.svg`).
- Catálogo CHZ-04: 22 fichas y `data/products.json` con precios documentales; fotografías reales (`AST-05`, `AST-06`) siguen `PENDIENTE`.

---

## 2. Inventario de Activos y Datos Pendientes

| ID | Activo / Dato | Estado actual | Ruta destino | ¿Bloquea prototipado (`CHZ-01` / `CHZ-02`)? | ¿Bloquea producción (`CHZ-06`)? | Notas y restricciones |
|---|---|---|---|---|---|---|
| `AST-01` | **PDF original del catálogo** (*CHIEZUE Catálogo Amanecer*, 12 págs.) | `PENDIENTE` | `referencias/catalogo-amanecer.pdf` | **No** *(bloquea `CHZ-03` para transcripción real)* | **Sí (Bloqueante)** | Fuente primaria para transcribir descripciones, materiales, técnicas y resolver categorías ambiguas. |
| `AST-02` | **Diseño visual aprobado** (imagen de portada: anillo central, fondo oscuro, amanecer y seda) | `PENDIENTE` | `referencias/diseno-aprobado.*` | **Recomendado** *(sin ella `CHZ-01` se basa solo en spec escrita)* | **Sí (Bloqueante)** | Guía estética; **NO** publicar la imagen ni copiar el símbolo alternativo que contiene. |
| `AST-03` | **Videos de referencia** (video `BOBA` y segundo video de transiciones) | `PENDIENTE` | `referencias/videos/` | **No para CHZ-01** *(recomendado para `CHZ-02`)* | **No** *(son solo referencia)* | Referencia de ritmo e interacción; nunca servir en `assets/` ni publicar. |
| `AST-04` | **Logo oficial SVG** de CHIEZUE (versiones marfil `#F4E8DD` y oscura) | `PENDIENTE` | `assets/icons/logo-chiezue.svg` | **No** *(usar placeholder tipográfico marcado `NO PUBLICABLE`)* | **Sí (Bloqueante)** | Prohibido copiar el símbolo del mockup ilustrativo. |
| `AST-05` | **Fotografías para escenas principales** (4 joyas recortadas con transparencia + 4 fondos propios/licenciados) | `PENDIENTE` | `assets/images/hero/` | **No** *(placeholders marcados `NO PUBLICABLE` con proporción real)* | **Sí (Bloqueante)** | Escenas: Flor de frailejón, Espejo de laguna, Luna llena, Sol de sabana. Entregar en AVIF/WebP + fallback. |
| `AST-06` | **Fotografías originales de productos** (2–4 fotos por cada una de las 22 piezas + fotos reales del oficio) | `PENDIENTE` | `assets/images/productos/` y `assets/images/oficio/` | **No** | **Sí (Bloqueante)** | Frontal, detalle y uso real. Prohibido publicar renders o imágenes generadas. |
| `DAT-01` | **Número oficial de WhatsApp Business** | `PENDIENTE` | `data/config.json` (o config de bolsa) | **No** | **Sí (Bloqueante)** | Sin número oficial verificado, el CTA comercial de producción debe permanecer bloqueado. |
| `DAT-02` | **Dominio comercial confirmado** | `PENDIENTE` | `data/site-config.json` (`siteUrl: null`), canonicals, `sitemap.xml` | **No** | **Sí (Bloqueante)** | CHZ-06 dejó `siteUrl` nulo. No asumir que `chiezue.co` pertenece al cliente. |
| `DAT-03` | **Redes sociales oficiales** (Instagram, Facebook, TikTok, Pinterest) | `PENDIENTE` | Footer, `contacto.html`, JSON-LD `Organization` | **No** | **Sí (Bloqueante para enlaces sociales)** | Usar únicamente perfiles reales verificados. |
| `DAT-04` | **Políticas comerciales y legales** (privacidad, tratamiento de datos Ley 1581, envíos, garantías, retracto Ley 1480, titular de marca) | `PENDIENTE` | `legal/*.html` | **No** | **Sí (Bloqueante)** | Requiere validación por responsable jurídico colombiano. Sin afirmaciones médicas ni certificaciones no probadas. |
| `DAT-05` | **Vigencia de promociones y validación de precios** (año del "31 de diciembre", zona `America/Bogota`, aclaración ±1 COP) | `PENDIENTE` | `data/products.json` | **No** | **Sí (Bloqueante)** | No publicar precios promocionales vencidos. |
| `DAT-06` | **Información de tallas, disponibilidad y categorías ambiguas** (*Peces* x2, *Hojas monstera dorada*) | `PENDIENTE` | `data/products.json` y `productos/*.html` | **No** | **Sí (Bloqueante)** | Prohibido inventar tallas, stock o categorías; marcar `availability: "unknown"` o `"on_request"` según confirme el negocio. |

---

## 3. Regla de Protección contra Fuga de Placeholders

1. Todo placeholder usado durante `CHZ-01` o `CHZ-02` deberá llevar la etiqueta explícita `NO PUBLICABLE` tanto en su nombre/metadato como en su atributo `data-placeholder="true"`.
2. Ningún archivo dentro de `referencias/` podrá copiarse jamás a `assets/` ni exponerse en el despliegue.
3. En la auditoría `CHZ-05` y puerta GO/NO-GO de `CHZ-06`/`CHZ-07`, la existencia de cualquier atributo `data-placeholder="true"` o activo no autorizado produce dictamen **FAIL Crítico** automático para publicación.

---

## 4. Revisión CHZ-07 (laboratorio)

Ejecución: `node tests/inventory-assets.mjs` → `evidence/chz-07/asset-inventory.json`.

| Referencia autorizada | Existencia |
|---|---|
| `referencias/catalogo-amanecer.pdf` | Ausente |
| `referencias/diseno-aprobado.png` | Ausente |
| `referencias/video-referencia-01.mp4` | Ausente |
| `referencias/video-referencia-02.mp4` | Ausente |
| `assets/icons/logo-chiezue.svg` | Ausente (sí existe placeholder) |

`ORIGINAL_SOURCE_VERIFICATION: NOT_VERIFIABLE`  
`VISUAL_REFERENCE_FIDELITY: VISUAL_PROTOTYPE_REVIEW_READY` *(comparado visualmente contra `referencias/diseno-aprobado.png`; aprobación estética humana pendiente)*  
No se descargaron activos externos de producción ni se inventaron fotografías oficiales.

---

## 5. Actualización CHZ-VISUAL-MASTER (`feat/chz-visual-master-experience`)

| ID | Activo / Recurso | Estado actual | Ruta en repositorio | Clasificación / Regla |
|---|---|---|---|---|
| `AST-02` | **Diseño visual aprobado** (`Amanecer_ Joyería entre montañas(1).png`) | `DISPONIBLE_REFERENCIA` | `referencias/diseno-aprobado.png` (`783,926 B`, SHA-256 `3E104E819E8A60322BDF9D730E1626EA830E0F9E33DEA6852C3948A88A9FD27E`) | Referencia vinculante interna. **Excluida** del empaquetado público. |
| `VIS-GEN` | **18 composiciones conceptuales IA + 23 WebP optimizados** (fondos R1/R2, velos de seda, frailejón, tarjetas, atelier y conceptos de joyas protagonista) | `GENERATED_CONCEPT` (`NO PUBLICABLE`) | `assets/visual/generated/` y `assets/visual/optimized/*.webp` *(detalle en [`docs/VISUAL-ASSET-MANIFEST.md`](VISUAL-ASSET-MANIFEST.md))* | Guías artísticas de prototipo (`data-placeholder="true"`, `NO PUBLICABLE`). Bloqueadas para publicación comercial hasta reemplazo por fotografía real oficial. |
| `AST-01`, `AST-03`, `AST-04`, `AST-05`, `AST-06`, `DAT-01`–`DAT-06` | PDF catálogo, videos referencia, logo SVG oficial, fotos reales de escenas/22 piezas/oficio, WhatsApp, dominio, redes y políticas legales | `PENDIENTE` | Ver sección 2 | **Bloqueo activo** de publicación (`PUBLICATION_READINESS: BLOCKED`, `9` bloqueos reales). |
