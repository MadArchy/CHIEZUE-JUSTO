# CHZ-01-R1 — Informe consolidado de remediación

```text
CHZ-01-R1: REMEDIATION_COMPLETE_AWAITING_AUDIT
BROWSER_QA: PASS
VISUAL_APPROVAL: PENDING_HUMAN_REVIEW
PRODUCTION_STATUS: NO_PUBLICABLE
CHZ-02: BLOCKED_PENDING_AUTHORIZATION
VISUAL_REFERENCE_FIDELITY: NOT_VERIFIABLE
```

- **Autorización:** `AUTHORIZE_CHZ_01_R1_REMEDIATION_AND_BROWSER_QA`
- **Rama:** `feat/chz-01-design`
- **HEAD auditado (base):** `f5bea55ab4aa580d8219dfa2dbb269546bbfc142`
- **Commit de implementación original:** `1a98b2603e8c354640db39fad3eba65ef537789d`
- **Commit documental de auditoría:** `01983ba` (informes Antigravity preservados, no reescritos)
- **Fecha:** 2026-12-11
- **Agente:** Cursor

No se reconstruyó CHZ-01. No hay merge ni push. No se inició CHZ-02.

---

## 1. Hallazgos

| ID | Clasificación | Justificación |
|---|---|---|
| **F01-T01** | **RESOLVED** | `.brand-note` pasó de `#80647D` a `0.58rem` (ratio **3.26:1** sobre `#211B1E`) a `--color-accent` `#C9A17E` a `0.75rem` (ratio **7.16:1** sobre `#211B1E`, AA/AAA texto normal). Paleta autorizada conservada. |
| **F01-T02** | **RESOLVED** | Eliminado `grid-column: 3` huérfano. Menú tratado como overlay modal: `inert` en main/footer, trampa de Tab, Escape, clic fuera, restauración de foco. Overlay a `width: 100%` y fondo `--color-bg` (la captura inicial mostraba una franja estrecha por `justify-self: center`). `.footer-nav a` usa `min-height: 44px`. |
| **F01-T03** | **RESOLVED** | `--scene-glow` se consume en capas `.hero-layer--landscape` y `--light`. Estructura `data-layer` (background, landscape, lighting, ambient, product, commerce, controls, narrative). Controles `data-scene-prev|next|index` con `disabled`. `.gallery-media img, .gallery-media svg`. Sin transiciones cinematográficas. |
| **F01-T04** | **RESOLVED** | Wordmark usa `assets/icons/logo-chiezue.placeholder.svg` con `data-placeholder="true"`. Footer con el mismo atributo y aviso NO PUBLICABLE en `index.html` y `404.html`. Fotografías siguen siendo SVG marcados, no joyas reales. |
| **F01-T05** | **RESOLVED** | Creado este informe de implementación. Ampliados `check-stack.mjs`, `check-markup.mjs` (incluye 404). `dev-server.mjs` valida prefijo con `path.sep`. Añadido `tests/browser-qa.mjs`. |
| **F01-T06** | **RESOLVED** | Eliminado «Bogotá». Queda «Colombia» respaldado por el relato de Andes colombianos / catálogo. Enlaces a páginas no implementadas: `aria-disabled="true"` + `data-pending-page` + `preventDefault`. Portada y 404 siguen activas. |
| **F01-T07** | **RESOLVED** | Comprobados PID. `node.exe` **17616** sigue siendo `tests/dev-server.mjs` en `:4173` → **reutilizado**. `powershell.exe` **20452** es el wrapper de esa sesión → no se mató. No se tocaron Adobe Creative Cloud ni MCP ajenos. |
| **F01-V01** | **RESOLVED** (QA funcional) | Chrome headless CDP. Overflow de documento ausente. Menú operable. `BROWSER_QA: PASS`. |
| **F00-01** | **OPEN** (heredado) | `referencias/` no existe. |
| **F00-04** | **OPEN** (heredado) | Activos y datos comerciales reales pendientes. |

## 2. Contraste F01-T01

| Momento | Color | Fondo efectivo | Tamaño | Ratio | WCAG AA texto normal |
|---|---|---|---|---|---|
| Antes | `#80647D` | `#211B1E` (cabecera ~88% bg) | 0.58rem | 3.26:1 | FAIL |
| Después | `#C9A17E` | `#211B1E` | 0.75rem | 7.16:1 | PASS |

## 3. Pruebas finales

| Prueba | Estado |
|---|---|
| `node tests/check-stack.mjs` | PASS |
| `node tests/check-markup.mjs` | PASS |
| `node --check js/main.js` | PASS |
| HTTP 200 HTML/CSS/JS/WOFF2/SVG | PASS |
| HTTP 404 ruta inexistente | PASS |
| QA navegador 7 viewports | PASS |
| Fidelidad vs mockup aprobado | NOT_VERIFIABLE |
| Aprobación estética humana | PENDING |

Detalle: [`CHZ-01-BROWSER-QA.md`](CHZ-01-BROWSER-QA.md), [`CHZ-01-R1-ACCEPTANCE-MATRIX.md`](CHZ-01-R1-ACCEPTANCE-MATRIX.md).

## 4. Propuesta de numeración de fases (sin cambiar alcance)

Correspondencia única sugerida para el responsable humano (no aplicada a `AGENTS.md` ni al roadmap):

| Código | Nombre | Dónde aparece hoy |
|---|---|---|
| CHZ-00 | Planificación inicial | ROADMAP, status |
| CHZ-00-R1 | Rectificación ADR-002 | AGENTS, ROADMAP, status |
| CHZ-01 | Sistema visual estático | todos |
| CHZ-02 | Motion Engine | todos |
| CHZ-03 | Catálogo y bolsa | todos |
| CHZ-04 | Editoriales, legales, SEO | todos |
| CHZ-05 | QA independiente | todos |
| CHZ-06 | Publicación HTTPS | AGENTS puertas 01–06; ROADMAP release |
| CHZ-07 | Search Console / indexación post-lanzamiento | solo ROADMAP/status; **no** es fase de implementación de producto del MVP |

`CHZ-07` puede permanecer como actividad de operaciones posterior a `CHZ-06`, sin abrir una rama de implementación ahora.

## 5. Activos provisionales

Todos los marcadores visuales permanecen **NO PUBLICABLE**. El SVG de anillo no es fotografía de producto. El wordmark SVG no es el logo oficial.

## 6. Git

Se autorizó un commit de remediación en esta rama con el mensaje  
`fix(chz-01): resolve audit findings and improve native visual foundation`.  
Sin merge y sin push.
