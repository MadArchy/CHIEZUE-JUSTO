# Estado del Proyecto — CHIEZUE

**Última actualización:** 2026-12-11  
**Fase actual:** `CHZ-01` — Sistema visual y prototipo estático responsive  
**Estado `CHZ-00-R1`:** `PASS`  
**Estado `CHZ-01`:** `IMPLEMENTED` *(pendiente auditoría Antigravity y `APPROVE_CHZ_01_MERGE`)*  
**Arquitectura vigente:** [`docs/ADR-002.md`](ADR-002.md) — **HTML5 semántico + CSS3 nativo + JavaScript Vanilla (ES Modules)** *(sustituye a `ADR-001`)*  
**Rama Git:** `feat/chz-01-design`  
**Commit SHA (baseline documental `main`):** `da779d4b62db0802bc5d95ff5bf3e3009ddd48d7`  
**Commit SHA (`CHZ-01`):** se registra en el commit de implementación de esta rama *(ver `git log -1` en `feat/chz-01-design`)*

---

## 1. Resumen de Fases

| Fase | Nombre | Responsable | Estado | Rama | Autorización |
|---|---|---|---|---|---|
| `CHZ-00` | Planificación inicial | Antigravity | `COMPLETED` *(arquitectura sustituida por R1)* | — | — |
| `CHZ-00-R1` | Rectificación vinculante de arquitectura | Antigravity | `PASS` | `main` (local) | `AUTHORIZE_CHZ_00_R1_ARCHITECTURE_CORRECTION` *(emitida)* |
| `CHZ-01` | Sistema visual y prototipo estático responsive | Cursor | `IMPLEMENTED` | `feat/chz-01-design` | `AUTHORIZE_CHZ_01_IMPLEMENTATION` *(emitida)* |
| `CHZ-02` | CHIEZUE Motion Engine 1.0 y Hero de 4 escenas | Cursor | `PLANNED` | `feat/chz-02-motion` | Pendiente |
| `CHZ-03` | Catálogo (22 fichas HTML), filtros y bolsa WhatsApp | Cursor | `PLANNED` | `feat/chz-03-catalog` | Pendiente |
| `CHZ-04` | Páginas editoriales, legales y SEO técnico | Cursor | `PLANNED` | `feat/chz-04-seo` | Pendiente |
| `CHZ-05` | Auditoría independiente, QA móvil y correcciones | Antigravity + Cursor | `PLANNED` | `feat/chz-05-qa` | Pendiente |
| `CHZ-06` | Dominio, hosting HTTPS y publicación aprobada | Humano + Cursor | `PLANNED` | `feat/chz-06-release` | Pendiente `AUTHORIZE_CHZ_PRODUCTION_DEPLOY` |
| `CHZ-07` | Search Console, redes oficiales e indexación | Humano + Antigravity | `PLANNED` | — | Pendiente |

---

## 2. Discrepancias registradas (sin ampliar alcance)

| ID | Tipo | Descripción | Resolución en `CHZ-01` |
|---|---|---|---|
| `D01` | Nombres de CSS | El prompt de implementación listaba `variables.css`, `main.css`, `components.css`, `responsive.css`, `animations.css`. | Prevalecen [`ADR-002`](ADR-002.md) y [`CHZ-01-TICKET`](CHZ-01-TICKET.md): `css/tokens.css`, `reset.css`, `base.css`, `layout.css`, `pages/home.css`. |
| `D02` | Carpetas de assets | El prompt pedía `products/`, `backgrounds/`, `textures/`, `logo/`. | Se usó el árbol del ticket: `assets/fonts/`, `assets/icons/`, `assets/images/`. |
| `D03` | Numeración de fases | `AGENTS.md` enumera puertas `01–06`; el roadmap vigente incluye `CHZ-07` de indexación post-lanzamiento. | Solo se anota. No se inicia `CHZ-02` ni `CHZ-07`. |
| `D04` | `referencias/` | Carpeta inexistente (`F00-01`). | Prototipo basado en spec escrita. Placeholders `NO PUBLICABLE`. |

---

## 3. Entrega `CHZ-01`

- Portada `index.html` con hero estático de escena 1 (Flor de frailejón), selector de 4 escenas sin Motion Engine, categorías, galería horizontal nativa, avances editoriales de colección y oficio, footer institucional.
- `404.html` real alineado al sistema visual.
- Menú móvil accesible en `js/main.js` (`aria-expanded`, `Escape`, restauración de foco).
- Tipografías **Cormorant Garamond** y **Manrope** locales (WOFF2, SIL OFL). Cero Google Fonts CDN.
- Precios del anillo flor de frailejón tomados de [`docs/07_CATALOGO.md`](07_CATALOGO.md) (`417568` / `469177` COP). WhatsApp no enlazado (número oficial pendiente).
- Servidor local: `node tests/dev-server.mjs` → `http://127.0.0.1:4173/`.
- Checks: `node tests/check-stack.mjs`, `node tests/check-markup.mjs`. HTTP `200` en HTML, CSS, JS y fuentes.

### Activos reales vs. placeholders

| Recurso | Estado |
|---|---|
| Paleta, grid, copy de marca genérico, nombres de piezas del inventario documental | Reales según docs |
| Precios COP de la pieza protagonista | Transcritos de `07_CATALOGO.md` |
| Logo oficial | Placeholder tipográfico `NO PUBLICABLE` |
| Fotografías de producto, hero y oficio | SVG placeholder `NO PUBLICABLE` |
| WhatsApp, dominio, redes, legales | Pendientes; CTA comercial de WhatsApp bloqueado |

---

## 4. Hallazgos y Dependencias Abiertas

| ID | Severidad | Descripción | Bloquea `CHZ-01` | Bloquea `CHZ-06` |
|---|---|---|---|---|
| `F00-01` | **Alto** | Carpeta `referencias/` inexistente. | No | **Sí** |
| `F00-04` | **Alto** | Activos reales y datos comerciales pendientes. | No | **Sí** |
| `F01-01` | **Medio** | Verificación visual en navegador embebido de Cursor no disponible en esta sesión; HTTP y checks de marcado sí se ejecutaron. Recomendado revalidar overflow en `360/390/768/1024/1440` durante auditoría. | No | No |

---

## 5. Siguiente Acción Requerida

1. Auditoría independiente de Antigravity sobre el SHA de `feat/chz-01-design`.
2. No fusionar a `main` sin `APPROVE_CHZ_01_MERGE`.
3. No iniciar `CHZ-02` sin `AUTHORIZE_CHZ_02_IMPLEMENTATION`.
