# Hoja de Ruta (Roadmap) — CHIEZUE

**Arquitectura vigente:** [`docs/ADR-002.md`](ADR-002.md) (HTML5 semántico, CSS3 nativo, JavaScript Vanilla con ES Modules y APIs nativas)  
**Última actualización:** 2026-12-11 (`CHZ-03` — numeración vigente por decisión humana)

---

## 1. Fases y Puertas de Autorización

| Fase | Nombre | Responsable | Rama Git | Entregable verificable | Autorización requerida | Estado actual |
|---|---|---|---|---|---|---|
| `CHZ-00` | Planificación inicial | Antigravity | N/A | Diagnóstico inicial y documentación base | — | `COMPLETED` *(sustituida arquitectura por R1)* |
| `CHZ-00-R1` | Rectificación vinculante de arquitectura | Antigravity | `main` (local) | `ADR-002`, `MOTION-ENGINE-SPEC`, `ASSET-MANIFEST`, `ROADMAP`, `CHZ-01-TICKET` actualizado, documentación sin frameworks prohibidos | `AUTHORIZE_CHZ_00_R1_ARCHITECTURE_CORRECTION` *(emitida)* | `PASS` |
| `CHZ-01` | Sistema visual | Cursor | `feat/chz-01-design` | Portada estática, tokens, 404 | `AUTHORIZE_CHZ_01_IMPLEMENTATION` | `RATIFIED_PASS` |
| `CHZ-02` | Portada cinematográfica | Cursor | `feat/chz-02-cinematic-hero` | 4 escenas, `data/scenes.json` | `AUTHORIZE_CHZ_02_CINEMATIC_HERO_IMPLEMENTATION` | `TECHNICALLY_ACCEPTED` |
| `CHZ-03` | Motion Engine 1.0 | Cursor | `feat/chz-03-native-motion-engine` | `js/motion/*`, transiciones, parallax, gestos, reveal | `AUTHORIZE_CHZ_03_NATIVE_MOTION_ENGINE_IMPLEMENTATION` | `TECHNICALLY_ACCEPTED` (`CHZ-03-R1` `RATIFIED_PASS`) |
| `CHZ-04` | Catálogo y fichas | Cursor | `feat/chz-04-commercial-catalog` | 22 HTML + `products.json` | `AUTHORIZE_CHZ_04_COMMERCIAL_CATALOG_IMPLEMENTATION` | `TECHNICALLY_ACCEPTED` |
| `CHZ-05` | Bolsa y WhatsApp | Cursor | `feat/chz-05-shopping-bag-whatsapp` | Bolsa local, wa.me deshabilitado | `AUTHORIZE_CHZ_05_SHOPPING_BAG_AND_WHATSAPP_IMPLEMENTATION` | `TECHNICALLY_ACCEPTED` (`CHZ-05-R1` `RATIFIED_PASS`) |
| `CHZ-06` | SEO y search readiness | Cursor | `feat/chz-06-seo-search-readiness` | metadatos, noindex, sitemap condicionado | `AUTHORIZE_CHZ_06_SEO_AND_SEARCH_READINESS_IMPLEMENTATION` | `TECHNICALLY_ACCEPTED` |
| `CHZ-07` | Pruebas integrales y seguridad | Antigravity + Cursor | `feat/chz-07-integral-qa-security-performance` | QA integral, guard, paquete público | `AUTHORIZE_CHZ_07_INTEGRAL_QA_SECURITY_AND_PERFORMANCE` | `IMPLEMENTED_AWAITING_AUDIT` |
| `CHZ-08` | Publicación | Humano + Cursor | `feat/chz-08-release` | HTTPS, GO/NO-GO | `AUTHORIZE_CHZ_PRODUCTION_DEPLOY` | `PLANNED` |
| `CHZ-09` | Google y redes | Humano + Antigravity | — | Search Console, perfiles | Autorización humana | `PLANNED` |
| `CHZ-10` | Administración y ampliaciones | Humano | — | Opcional post-MVP | ADR independiente | `PLANNED` |

> **Trazabilidad histórica (`CHZ-00-R1`):** el ROADMAP original asignaba Motion Engine a `CHZ-02`, catálogo+bolsa a `CHZ-03`, SEO a `CHZ-04`, QA a `CHZ-05`, publicación a `CHZ-06` e indexación a `CHZ-07`. La correspondencia vigente es la tabla anterior.

---

## 2. Reglas de Avance entre Fases

1. **Una sola fase activa a la vez:** Prohibido iniciar la fase `N+1` antes de que la fase `N` obtenga dictamen `PASS` de Antigravity y `APPROVE_CHZ_N_MERGE` del Humano.
2. **Despliegue separado del merge:** El merge a `main` nunca implica publicación automática; publicar exige `AUTHORIZE_CHZ_PRODUCTION_DEPLOY`.
3. **Fases opcionales post-MVP:** Panel administrativo, Firebase Auth/Firestore, pasarela de pago con inventario real y analítica avanzada quedan fuera del MVP y requerirán ADR y autorización independiente.
