# Matriz de Aceptación Visual (`V01`–`V17`) — CHZ-VISUAL-MASTER

**Fecha:** 2026-12-11  
**Rama:** `feat/chz-visual-master-experience`  
**Regla de veracidad:** Ningún criterio dependiente de aprobación humana o activos oficiales pendientes se marca `PASS`.

| ID | Criterio | Evidencia verificada | Estado |
|---|---|---|---|
| `V01` | Copia exacta de `referencias/diseno-aprobado.png` preservada con SHA-256 | `referencias/diseno-aprobado.png` (`783,926 B`, SHA-256 `3E104E81...9FD27E`) | `PASS` |
| `V02` | Creación de rama aislada `feat/chz-visual-master-experience` sin modificar `CHZ-07` | `git branch --show-current` + `evidence/chz-07/` restaurado íntegro | `PASS` |
| `V03` | Preservación estricta de `ADR-002` (sin React/Next/Tailwind/GSAP/TS) | `node tests/check-stack.mjs` (`EXIT 0`) | `PASS` |
| `V04` | Generación de fondos panorámicos de las 4 escenas (*Origen*, *Reflejo*, *Cosmos*, *Luz*) | `bg-origen/reflejo/cosmos/luz.webp` + `bg-*-mobile.webp` cargados con `complete: true` | `PASS` |
| `V05` | Generación de conceptos de joyas para las 4 escenas | `hero-frailejon/laguna/luna/sol.webp` verificados en capturas de las 4 escenas | `PASS` |
| `V06` | Generación completa de todos los recursos decorativos/editoriales planificados | 13 generados completos (`silk-amethyst`, `frailejon-foreground`, `card-bg-warm`, `card-espejo-laguna`, `card-sol-sabana`), **3 bloqueados por cuota `HTTP 429`** (`card-espiral-agua`, `card-luna-llena`, `oficio-atelier`) cubiertos con `hero-luna.webp`/`card-bg-warm.webp` | `PARTIAL` |
| `V07` | Encabezado transparente de lujo sin enlaces ficticios ni icono de cuenta inventado | `desktop-1440-origen.png` + `desktop-1920-origen.png` inspeccionados; búsqueda a catálogo + bolsa lateral operativos | `PASS` |
| `V08` | Hero en 3 zonas con halo circular, velo de seda y textos reales en HTML | `index.html`, `desktop-1440-origen/reflejo/cosmos/luz.png` | `PASS` |
| `V09` | Conservación de precios documentales COP, IDs de catálogo y Motion Engine activo | `validate-catalog.mjs` (`PASS`), `capture-metrics.json` (`ready`, `attached: "true"`, opacidad `1`) | `PASS` |
| `V10` | Barra de categorías con iconografía champaña y sección *La Colección* con frailejón | `desktop-1440-origen.png` + `desktop-1440-collection.png` (scrollbar oculto, 4 tarjetas) | `PASS` |
| `V11` | Responsive sin desbordamientos (`1920`, `1440`, `390`, `360` px) ni errores JS/red | `capture-metrics.json` (`scrollWidth === clientWidth`, `errors: []`, `networkFailures: []`) | `PASS` |
| `V12` | Regresión completa de suites funcionales `CHZ-01` a `CHZ-07` | 11 suites estáticas/negativas (`EXIT 0`) + `browser-qa-chz03..07` (`PASS`) | `PASS` |
| `V13` | Rendimiento aceptable con gráficos integrados y Motion Engine a 60 FPS en lab | `performance-results.json`: Desktop LCP `200 ms`, CLS `0.00025`, rAF `60.0 FPS` (`16.67 ms`) | `PASS` |
| `V14` | Exclusión de `assets/visual/generated/` y `referencias/` del paquete público | `validate-public-package.mjs` (`91` archivos, fingerprint `9c99823e9d94e61c904967c8f3a87ffa69850084299619611bc1d3a77354b134`) | `PASS` |
| `V15` | Bloqueo estricto de publicación comercial mientras existan conceptos IA / placeholders | `check-publication-readiness.mjs` (`BLOCKED`, `blocks 10`) | `PASS` |
| `V16` | Aprobación estética visual y de dirección de arte por el Responsable Humano | Pendiente revisión humana sobre capturas en `evidence/chz-visual-master/` | `PENDING_HUMAN_REVIEW` |
| `V17` | Sustitución por activos reales oficiales (`AST-04/05/06`) y datos comerciales (`DAT-01..06`) | Pendiente entrega de activos originales por parte del cliente | `BLOCKED` |
