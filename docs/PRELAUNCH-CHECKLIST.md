# Checklist de Pre-Lanzamiento (Pre-Launch Gate) — CHIEZUE

**Estado actual:** `PUBLICATION_READINESS: BLOCKED` · `PRODUCTION_STATUS: NO_PUBLICABLE`  
**Objetivo:** Guiar al responsable humano, al equipo jurídico/comercial y a ingeniería hasta obtener `READY` en `tests/check-publication-readiness.mjs` antes de autorizar `CHZ-08`.

---

## A. Prerrequisitos de Activos y Marca

- [ ] Entregar logo oficial vectorial SVG en `assets/icons/logo-chiezue.svg` (retirar `logo-chiezue.placeholder.svg` del paquete público).
- [ ] Entregar `referencias/catalogo-amanecer.pdf` para auditoría textual de transcripción (`ORIGINAL_SOURCE_VERIFICATION`).
- [ ] Entregar fotografías reales de las 22 piezas (`AST-06`) y las 4 escenas hero + taller (`AST-05`) en formato optimizado WebP/AVIF.
- [ ] Aprobar visualmente las vistas finales desktop (`1920`, `1536`, `1440`, `1024`) y móvil (`430`, `390`, `360`) conforme a [`docs/VISUAL-REVIEW-CHECKLIST.md`](VISUAL-REVIEW-CHECKLIST.md).
- [ ] Confirmar que **no** permanece ningún marcador `data-placeholder="true"` ni texto `NO PUBLICABLE` en páginas públicas (`0` tolerancia en `--publish`).

## B. Prerrequisitos Comerciales

- [ ] Confirmar materiales y técnicas de las `18` piezas actualmente en `pending_pdf_transcription`.
- [ ] Definir categoría comercial de las `3` piezas pendientes (*Peces corriente de montaña* x2, *Hojas monstera dorada*).
- [ ] Confirmar precios vigentes COP (`launchPrice` vs `regularPrice`) y fecha/hora exacta de vigencia promocional en `America/Bogota`.
- [ ] Definir tallas autorizadas y regla de disponibilidad (`unknown` → estado comercial real).
- [ ] Suministrar textos aprobados de *La Marca* y *Nuestro Oficio* sin inventar años, hitos ni certificaciones.
- [ ] Confirmar número oficial de WhatsApp Business en `data/commerce-config.json`.

## C. Requisitos Legales y Regulatorios Pendientes (Colombia — Requiere Validación Jurídica)

> *Nota: Ninguno de estos documentos existe todavía ni debe redactarse inventando datos societarios o fiscales.*

- [ ] **Identificación del responsable comercial:** razón social o nombre comercial registrado, identificación tributaria (NIT/RUT si aplica), ciudad y canal oficial de PQRS/atención.
- [ ] **Política de Tratamiento de Datos Personales (Ley 1581 de 2012 y Decreto 1377 de 2013):** explicar claramente qué datos se solicitan al atender consultas por WhatsApp, finalidad, correo/canal para ejercer derechos de supresión y actualización, y aclarar que el sitio estático solo almacena la selección local en `localStorage` sin recolectar datos personales ni tarjetas.
- [ ] **Condiciones Comerciales y Derecho de Retracto (Ley 1480 de 2011 — Estatuto del Consumidor):** condiciones de envíos, tiempos de entrega, garantías de metales/piedras, procedimiento de cambios y plazo legal de retracto cuando aplique (y excepciones claras si existen piezas hechas estrictamente sobre medida).
- [ ] **Términos de Uso del Sitio:** aclaración sobre cotizaciones referenciales vía WhatsApp y validez temporal de ofertas.

## D. Pruebas Humanas en Dispositivos Físicos

- [ ] Completar [`docs/PHYSICAL-DEVICE-QA.md`](PHYSICAL-DEVICE-QA.md) en teléfonos iOS (Safari) y Android (Chrome) reales: hero swipe (`A08`), cambio de las 4 escenas, menú móvil, catálogo, ficha y bolsa/drawer poblados, y copia/envío hacia WhatsApp.
- [ ] Completar auditoría manual de accesibilidad con lector de pantalla (NVDA / VoiceOver) y verificación de contraste tras sustituir fotografías reales.

## E. Puerta Técnica Final (`CHZ-08`)

- [ ] Configurar `siteUrl` real en `data/site-config.json`, generar `sitemap.xml` (25 URLs), `JSON-LD` y `Open Graph` definitivos, y activar indexación únicamente bajo autorización explícita.
- [ ] Aplicar `F07-01` (lista blanca estricta de empaquetador + `sitemap.xml`) y `F07-02` (validación estricta de WhatsApp y existencia física de fotografías oficiales en guard).
- [ ] Ejecutar `node tests/check-publication-readiness.mjs` → **`READY` (`0` bloqueos)** y `node scripts/build-public-package.mjs --publish`.
- [ ] Emitir autorizaciones humanas `APPROVE_CHZ_XX_MERGE` y `AUTHORIZE_CHZ_PRODUCTION_DEPLOY`.
