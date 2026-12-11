# Plan maestro — CHIEZUE *(Archivo original — Ver versión vigente en `docs/01_PLAN_MAESTRO.md`)*

> **Registro de sustitución (`CHZ-00-R1`):** Documento consolidado y actualizado en [`../docs/01_PLAN_MAESTRO.md`](../docs/01_PLAN_MAESTRO.md) y [`../docs/ROADMAP.md`](../docs/ROADMAP.md) conforme a [`../docs/ADR-002.md`](../docs/ADR-002.md) (HTML5, CSS3, JavaScript Vanilla).

## Visión
Boutique digital de lujo silencioso, editorial y escultórica. La joya domina la portada; el paisaje andino contextualiza sin competir. Conservar “El hilo que une la Luna y el Sol”, memoria muisca y técnicas de orfebrería descritas por la marca.

## Alcance MVP
- Inicio inmersivo con cuatro escenas seleccionables.
- Colección Amanecer completa (22 referencias, ocho familias narrativas), navegación por tipo de joya, búsqueda sencilla y fichas individuales.
- Bolsa de consulta local y envío de solicitud por WhatsApp; no simular pago ni inventario confirmado.
- Páginas de marca, oficio, contacto, cuidados y políticas.
- SEO, accesibilidad, publicación HTTPS y medición básica respetando privacidad.
- Gestión inicial mediante archivo de datos versionado. CMS, cuentas, checkout y 3D real quedan para fase posterior.

## Mapa de navegación
`/` · `/colecciones/amanecer` · `/joyas` · `/joyas/anillos` · `/joyas/aretes` · `/joyas/dijes` · `/joyas/brazaletes` · `/pieza/[slug]` · `/oficio` · `/marca` · `/contacto` · `/cuidados` · `/politicas/[slug]`.

## Roadmap y puertas de aprobación
| Fase | Responsable principal | Entrega verificable | Dependencia | Esfuerzo orientativo |
|---|---|---|---|---|
| CHZ-00 | Antigravity | Inventario de activos, requisitos y decisión de stack | Ninguna | 1–2 días |
| CHZ-01 | Cursor | Sistema visual y prototipo estático responsive | 00 | 2–3 días |
| CHZ-02 | Cursor | Hero interactivo de 4 escenas, pruebas visuales | 01 | 3–5 días |
| CHZ-03 | Cursor | Catálogo, fichas, filtros y bolsa WhatsApp | 02 | 3–5 días |
| CHZ-04 | Cursor | SEO técnico, políticas, analítica opcional | 03 | 2–3 días |
| CHZ-05 | Antigravity | Auditoría independiente, QA móvil, correcciones por Cursor | 04 | 2–4 días |
| CHZ-06 | Humano + Cursor | Dominio, hosting, HTTPS, publicación aprobada | 05 | 1–2 días |
| CHZ-07 | Humano + Antigravity | Search Console, perfiles sociales, revisión de indexación | 06 | 1–2 días iniciales |

Estimación de esfuerzo, no plazo garantizado: 15–24 días laborables, sujeto a activos y validaciones. Antigravity audita cada fase; humano aprueba avances. No bloquear por perfeccionismo: una revisión y una corrección focalizada por puerta, salvo defectos críticos.

## Indicadores
Éxito técnico: 22 fichas correctas, navegación móvil y escritorio, cero errores críticos, URLs accesibles, sitemap válido. Éxito comercial: visitas de búsqueda, clics a fichas, clics a WhatsApp, pedidos confirmados manualmente. Establecer línea base tras lanzamiento; no prometer ranking ni ventas.
