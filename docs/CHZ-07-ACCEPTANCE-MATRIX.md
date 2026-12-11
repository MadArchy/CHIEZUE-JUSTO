# Matriz de aceptación — CHZ-07

SHA base `cd882c1`. Evidencia `evidence/chz-07/`.

| ID | Criterio | Estado | Evidencia |
|---|---|---|---|
| Q01 | Arquitectura nativa | PASS | `tests/check-stack.mjs` EXIT 0 |
| Q02 | Inventario de activos | PASS | `asset-inventory.json` |
| Q03 | Procedencia documentada | PASS | ASSET-MANIFEST + inventario; ausentes = PENDIENTE |
| Q04 | Placeholders no oficiales | PASS | `data-placeholder` / `NO PUBLICABLE` |
| Q05 | Flujo E2E | PASS | `browser-results.json` |
| Q06 | 27 rutas | PASS | HTTP 200 × 27 + 404 |
| Q07 | Catálogo/precios | PASS | `validate-catalog.mjs` |
| Q08 | Bolsa sin regresión | PASS | `validate-bag.mjs` + browser-qa-chz05 |
| Q09 | Cálculos A–D | PASS | 807210 / 1224778 / 389642 / vacío |
| Q10 | Cotización | PASS | quote en caseA |
| Q11 | B19 | PASS | browser-qa-chz05 EXIT 0 |
| Q12 | Siete resoluciones | PASS | `responsive-matrix.json` |
| Q13 | Bolsa poblada overflow | PASS | 22 ítems, overflowX false |
| Q14 | Drawer poblado overflow | PASS | hits [] |
| Q15 | A11y auto + manual | PASS | notas; **no** conformidad WCAG completa |
| Q16 | Compatibilidad real | PASS | Chrome documentado; Edge/Firefox/Safari NOT RUN |
| Q17 | F05-05 | PASS | `fetch-fail-results.json` |
| Q18 | F06-01 | PASS | publication-guard |
| Q19 | F06-02 | PASS | seo-negative 20 detecciones |
| Q20 | F06-03 | PASS | packager |
| Q21 | Guard endurecido | PASS | 11 bloques, no READY |
| Q22 | Negativos de publicación | PASS | `publication-readiness-negative.json` |
| Q23 | Empaquetador | PASS | `scripts/build-public-package.mjs` |
| Q24 | Exclusiones | PASS | public-package-results |
| Q25 | Rutas seguras | PASS | traversal / publish blocked |
| Q26 | Manifiesto SHA-256 | PASS | `public-package-manifest.json` |
| Q27 | Paquete QA funcional | PASS | HTTP 200 CSS/JS/JSON |
| Q28 | Seguridad | PASS | `security-results.json` |
| Q29 | Motion Engine | PASS | js-motion, ready, attached, opacity 1, 4 escenas |
| Q30 | FPS | PASS | ~61 laboratorio |
| Q31 | Visibilitychange | PASS | CDP hidden; recuperación limitada |
| Q32 | Estabilidad | PASS | medida, sin claim de cero fugas |
| Q33 | Rendimiento | PASS | MEASURED localhost |
| Q34 | SEO | PASS | validate-seo + browser-qa-chz06 |
| Q35 | Noindex | PASS | 27 páginas |
| Q36 | WhatsApp off | PASS | href null, aria-disabled |
| Q37 | Bloqueos | PASS | PUBLICATION-READINESS |
| Q38 | Revisión visual preparada | PASS | checklist + PNG; aprobación humana PENDING |
| Q39 | Dispositivos físicos | PENDING | `PHYSICAL-DEVICE-QA.md` |
| Q40 | Sin publicación | PASS | |
| Q41 | Sin merge/push | PASS | |
| Q42 | Alcance | PASS | no CHZ-08 |

Estados independientes:

```text
TECHNICAL_QA_STATUS: PASS
SECURITY_VALIDATION_STATUS: PASS
PERFORMANCE_VALIDATION_STATUS: MEASURED
ASSET_COMPLETENESS_STATUS: INCOMPLETE
VISUAL_APPROVAL_STATUS: PENDING_HUMAN_REVIEW
COMMERCIAL_READINESS_STATUS: BLOCKED
PUBLIC_PACKAGE_STATUS: PASS (QA mode)
PUBLICATION_READINESS_STATUS: BLOCKED
```
