# CHZ-02 — Matriz de aceptación

| ID | Criterio | Estado | Evidencia |
|---|---|---|---|
| A01 | Arquitectura nativa | PASS | `tests/check-stack.mjs` |
| A02 | Cuatro escenas | PASS | `data/scenes.json`, QA 4 capturas |
| A03 | Composición multicapa | PASS | `data-layer` background/depth/landscape/lighting/texture/ambient/product/narrative/commerce/controls |
| A04 | Dirección artística | PENDING | humana; paleta y tipografías locales aplicadas |
| A05 | Cambio manual de escena | PASS | puntos y flechas en Chrome CDP |
| A06 | Datos comerciales sincronizados | PASS | nombre/material/precios en `browser-results.json` |
| A07 | Navegación accesible | PASS | teclado en controlador; foco CHZ-01 preservado |
| A08 | Responsive sin overflow de página | PASS | 7 viewports `overflowX: false` |
| A09 | Clics rápidos | PASS | 10 clics; tema y precio alineados |
| A10 | Reduced motion | PASS | emulación CDP; salto a cosmos sin error |
| A11 | Consola | PASS | sin excepciones en corrida QA |
| A12 | Recursos | PASS | 200 JSON/JS/SVG |
| A13 | Placeholders | PASS | `data-placeholder="true"` en las 4 escenas |
| A14 | Regresión CHZ-01 | PASS | menú, pending links, tokens, 404 intactos |
| A15 | Evidencias reales | PASS | `evidence/chz-02/*.png` Chrome headless |
| A16 | Fidelidad visual vs referencia | NOT_VERIFIABLE | no hay `referencias/` |
| A17 | Sin publicación | PASS | sin push/merge |
| A18 | Alcance | PASS | sin catálogo, pagos, Firebase ni Motion Engine completo |
