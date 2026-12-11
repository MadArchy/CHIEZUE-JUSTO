# QA, criterios de aceptación y lanzamiento

**Versión:** 1.1 (Rectificado en `CHZ-00-R1` conforme a [`ADR-002.md`](ADR-002.md))

## Matriz de pruebas (`A01–A12`)
| ID | Prueba | Criterio |
|---|---|---|
| `A01` | Diseño | Imagen aprobada traducida a UI con paleta y tipografía local; logo oficial SVG; sin símbolo del mockup; aprobación humana |
| `A02` | Responsive | `360`, `390`, `768`, `1024`, `1440 px` sin overflow horizontal; controles táctiles ≥ `44 px`; verificación en navegadores disponibles |
| `A03` | Hero y Motion Engine 1.0 | 4 escenas sincronizadas sin librerías externas (WAAPI/Pointer Events), flechas, puntos, teclado, touch, clics rápidos sin desincronización |
| `A04` | Accesibilidad | Landmarks HTML5, navegación por teclado, foco visible, `alt` descriptivo, contraste WCAG AA, `prefers-reduced-motion` |
| `A05` | Catálogo | 22 fichas `productos/<slug>.html`, 8 familias, coherencia exacta validada automáticamente contra `data/products.json` (nombres, materiales, precios, disponibilidad, slugs únicos) |
| `A06` | Consulta / Bolsa | Bolsa `LocalStorage` (`bolsa.html`), cantidades, total COP, enlace `wa.me` correcto, aviso explícito sin falsa confirmación |
| `A07` | SEO | HTTP 200 por URL, `404.html` real, canonical, metadata única, `sitemap.xml` y `robots.txt` correctos, JSON-LD válido coherente con HTML y JSON |
| `A08` | Rendimiento | Objetivo LCP ≤ `2.5 s`, INP ≤ `200 ms`, CLS ≤ `0.1`; cero carga de frameworks prohibidos |
| `A09` | Seguridad e higiene tecnológica | Cero frameworks/dependencias prohibidas (`ADR-002`), sin secretos expuestos, HTTPS, `referencias/` excluido de `assets/` y despliegue |
| `A10` | Legal | Identidad, condiciones, tratamiento de datos (Ley 1581), comercio (Ley 1480) y promociones aprobados por responsable |
| `A11` | Operación | Validaciones/tests en verde, rollback probado en preview, responsable de soporte |
| `A12` | Social | Enlaces a perfiles oficiales verificados y vistas previas Open Graph correctas |

Objetivos orientativos adicionales: JS inicial total muy liviano (≤ 100 KB sin comprimir / muy por debajo de 250 KB gracias a arquitectura nativa), hero móvil ≤ 350 KB si la calidad lo permite; evitar 3D inicial. Lighthouse accesibilidad y SEO ≥ 95 como aproximación de laboratorio.

## Checklist GO/NO-GO (Antes de `AUTHORIZE_CHZ_PRODUCTION_DEPLOY`)
- [ ] Todas las pruebas críticas (`A01–A12`) en `PASS` con evidencia y commit SHA.
- [ ] Cero frameworks prohibidos y cero atributos `data-placeholder="true"` o marcadores `NO PUBLICABLE`.
- [ ] Fotografías reales y logo oficial SVG autorizados; sin productos ilustrativos publicados.
- [ ] Precios vigentes, tallas/disponibilidad confirmados y coherencia HTML↔JSON validada (`tests/validate-catalog.mjs`).
- [ ] Número oficial de WhatsApp Business y dominio bajo control de la empresa.
- [ ] Políticas legales revisadas; analítica opcional configurada conforme a privacidad.
- [ ] Hosting estático, DNS, HTTPS, `404.html` real y rollback validados.
- [ ] Aprobación humana explícita `AUTHORIZE_CHZ_PRODUCTION_DEPLOY`.

Después del despliegue: verificar URLs públicas desde dispositivo externo, probar enlace WhatsApp, comprobar canonical y `sitemap.xml`, enviar a Search Console, registrar fecha y SHA. Si existe fallo crítico de catálogo, seguridad o contacto, restaurar versión anterior. No afirmar indexación hasta comprobarla.
