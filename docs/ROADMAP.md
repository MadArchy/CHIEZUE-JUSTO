# Hoja de Ruta (Roadmap) — CHIEZUE

**Arquitectura vigente:** [`docs/ADR-002.md`](ADR-002.md) (HTML5 semántico, CSS3 nativo, JavaScript Vanilla con ES Modules y APIs nativas)  
**Última actualización:** 2026-12-11 (`CHZ-00-R1`)

---

## 1. Fases y Puertas de Autorización

| Fase | Nombre | Responsable | Rama Git | Entregable verificable | Autorización requerida | Estado actual |
|---|---|---|---|---|---|---|
| `CHZ-00` | Planificación inicial | Antigravity | N/A | Diagnóstico inicial y documentación base | — | `COMPLETED` *(sustituida arquitectura por R1)* |
| `CHZ-00-R1` | Rectificación vinculante de arquitectura | Antigravity | `main` (local) | `ADR-002`, `MOTION-ENGINE-SPEC`, `ASSET-MANIFEST`, `ROADMAP`, `CHZ-01-TICKET` actualizado, documentación sin frameworks prohibidos | `AUTHORIZE_CHZ_00_R1_ARCHITECTURE_CORRECTION` *(emitida)* | `PASS` |
| `CHZ-01` | Sistema visual y prototipo estático responsive | Cursor | `feat/chz-01-design` | `index.html`, `404.html`, `css/tokens.css`, `css/reset.css`, `css/base.css`, `css/layout.css`, `css/pages/home.css`, tipografía local y navegación accesible | `AUTHORIZE_CHZ_01_IMPLEMENTATION` → `APPROVE_CHZ_01_MERGE` | `AWAITING_HUMAN_AUTHORIZATION` |
| `CHZ-02` | CHIEZUE Motion Engine 1.0 y Hero de 4 escenas | Cursor | `feat/chz-02-motion` | Módulos `js/motion/*` (WAAPI, Intersection Observer, Pointer Events), `data/scenes.json`, 4 escenas sincronizadas, `prefers-reduced-motion` y pruebas | `AUTHORIZE_CHZ_02_IMPLEMENTATION` → `APPROVE_CHZ_02_MERGE` | `PLANNED` |
| `CHZ-03` | Catálogo Amanecer (22 fichas HTML), filtros y bolsa WhatsApp | Cursor | `feat/chz-03-catalog` | `colecciones.html`, `joyeria.html`, 22 archivos `productos/<slug>.html`, `data/products.json`, `bolsa.html`, `js/catalog/*`, `js/cart/*`, validador `tests/validate-catalog.mjs` | `AUTHORIZE_CHZ_03_IMPLEMENTATION` → `APPROVE_CHZ_03_MERGE` | `PLANNED` |
| `CHZ-04` | Páginas editoriales, legales, SEO técnico y analítica opcional | Cursor | `feat/chz-04-seo` | `nuestro-oficio.html`, `la-marca.html`, `contacto.html`, `legal/*.html`, `sitemap.xml`, `robots.txt`, Open Graph y JSON-LD (`Organization`, `BreadcrumbList`, `Product`) | `AUTHORIZE_CHZ_04_IMPLEMENTATION` → `APPROVE_CHZ_04_MERGE` | `PLANNED` |
| `CHZ-05` | Auditoría independiente, QA móvil y correcciones | Antigravity + Cursor | `feat/chz-05-qa` | Matriz completa `A01–A12`, verificación cero placeholders, accesibilidad WCAG AA, rendimiento y correcciones focalizadas | `AUTHORIZE_CHZ_05_IMPLEMENTATION` → `APPROVE_CHZ_05_MERGE` | `PLANNED` |
| `CHZ-06` | Dominio, hosting estático HTTPS y publicación aprobada | Humano + Cursor | `feat/chz-06-release` | Checklist GO/NO-GO 100% PASS, HTTPS, cabeceras de seguridad, 404 real, backup y rollback probado | `AUTHORIZE_CHZ_06_IMPLEMENTATION` + `AUTHORIZE_CHZ_PRODUCTION_DEPLOY` | `PLANNED` |
| `CHZ-07` | Search Console, perfiles sociales y seguimiento de indexación | Humano + Antigravity | — | Verificación DNS, envío de `sitemap.xml`, revisión de cobertura y redes oficiales | Autorización humana | `PLANNED` |

---

## 2. Reglas de Avance entre Fases

1. **Una sola fase activa a la vez:** Prohibido iniciar la fase `N+1` antes de que la fase `N` obtenga dictamen `PASS` de Antigravity y `APPROVE_CHZ_N_MERGE` del Humano.
2. **Despliegue separado del merge:** El merge a `main` nunca implica publicación automática; publicar exige `AUTHORIZE_CHZ_PRODUCTION_DEPLOY`.
3. **Fases opcionales post-MVP:** Panel administrativo, Firebase Auth/Firestore, pasarela de pago con inventario real y analítica avanzada quedan fuera del MVP y requerirán ADR y autorización independiente.
