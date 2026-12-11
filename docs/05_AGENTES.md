# Protocolo de coordinación — Cursor + Antigravity

**Versión:** 1.1 (Rectificado en `CHZ-00-R1` conforme a [`AGENTS.md`](../AGENTS.md) y [`ADR-002.md`](ADR-002.md))

## División de responsabilidades
- **Antigravity:** Arquitecto principal, planificador y auditor independiente. Define arquitectura (`ADR`), tickets, criterios de aceptación y dependencias; revisa diff y evidencia por SHA; ejecuta comprobaciones reproducibles sin modificar código de aplicación.
- **Cursor:** Ingeniero implementador. Escribe HTML5 semántico, CSS3 nativo, JavaScript Vanilla (ES Modules), CHIEZUE Motion Engine 1.0, integración del catálogo y pruebas; corrige hallazgos reportados por Antigravity.
- **Responsable Humano:** Aprueba diseño, alcance, activos reales, servicios externos, merges a `main` y publicación.

Ningún agente podrá avanzar de fase por iniciativa propia.

## Git y entregas
- `main` protegida; ramas por fase (`feat/chz-01-design`, `feat/chz-02-motion`, etc.).
- Cursor trabaja en la rama de fase; Antigravity audita un `commit SHA` específico en modo solo lectura.
- Nunca editar los mismos archivos simultáneamente. Prohibido `force push`, cambios de alcance o despliegue sin autorización.
- Actualizar `docs/status.md` en cada transición de estado.

## Ticket estándar
`ID` | `Objetivo` | `Archivos permitidos` | `Fuera de alcance` | `Dependencias` | `Criterios verificables` | `Pruebas` | `Evidencia` | `Rollback` | `Autorización`.  
Estados: `PLANNED` → `READY` → `IMPLEMENTED` → `REVIEWED` → `APPROVED` → `MERGED` (o `BLOCKED`). Hallazgos: `Crítico / Alto / Medio / Bajo`.

## Prompt de handoff para Cursor (tras `AUTHORIZE_CHZ_01_IMPLEMENTATION`)
```text
Actúa como ingeniero implementador de CHIEZUE. Lee AGENTS.md, docs/README.md, docs/ADR-002.md, docs/ASSET-MANIFEST.md y el ticket docs/CHZ-01-TICKET.md aprobado. Implementa exclusivamente la estructura base, el sistema visual CSS3 nativo y el prototipo estático responsive de la portada aprobada (index.html y 404.html) usando únicamente HTML5 semántico, CSS3 nativo y JavaScript Vanilla (ES Modules). Prohibido instalar o usar Next.js, React, Vue, Angular, TypeScript, Tailwind CSS, Bootstrap, jQuery, GSAP, ScrollTrigger, JSX o frameworks externos. Usa logo y fotografías reales autorizados si existen; si faltan, placeholders marcados NO PUBLICABLE con data-placeholder="true". No implementes Motion Engine (CHZ-02), catálogo completo (CHZ-03), Firebase ni despliegue. Verifica servidor local estático, cero errores de consola y responsive en 360, 390, 768, 1024 y 1440 px. Entrega diff, capturas, evidencia real y SHA de commit en feat/chz-01-design.
```

## Prompt de auditoría Antigravity (reutilizable)
```text
Audita la fase CHZ-XX en el SHA indicado contra el ticket aprobado docs/CHZ-XX-TICKET.md, docs/ADR-002.md y docs/06_QA_LANZAMIENTO.md. Verifica cumplimiento estricto de tecnologías autorizadas (cero frameworks prohibidos), alcance, diseño, accesibilidad, seguridad, rendimiento y pruebas. Ejecuta comprobaciones reproducibles sin modificar código. Reporta PASS/FAIL por criterio, comandos y evidencia, hallazgos con archivo/línea y corrección requerida. No autorices publicación.
```

## Prompt de continuidad Cursor
```text
Implementa solo el ticket CHZ-XX aprobado o las correcciones enumeradas por Antigravity sobre el SHA base. Respeta estrictamente ADR-002 (HTML5, CSS3 nativo, JS Vanilla). Ejecuta pruebas, registra nuevo SHA y evidencia en docs/status.md. No realices otras fases ni despliegue.
```

## Autorizaciones humanas
`AUTHORIZE_CHZ_00_R1_ARCHITECTURE_CORRECTION` (emitida), `AUTHORIZE_CHZ_01_IMPLEMENTATION` (repetir patrón para fases `02–06`), `APPROVE_CHZ_XX_MERGE`, `AUTHORIZE_CHZ_PRODUCTION_DEPLOY` (separado del merge).
