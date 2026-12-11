# Informe de rendimiento — CHZ-07

**Condiciones:** Windows 10 (`10.0.19045`), Chrome/159.0.8154.58 headless, AMD Ryzen 5 5600X (12 hilos), ~40 GB RAM, localhost, caché deshabilitada, **activos placeholder**.  
Las cifras **no** representan LCP/INP de campo con fotografías reales.

`INP` de campo: `NOT MEASURED`.

## Portada escritorio (3 ejecuciones, LCP ms)

| Run | FCP | LCP | CLS | TTFB | Recursos |
|---|---|---|---|---|---|
| 0 | 132 | 148 | 0.015 | 14 | 37 |
| 1 | 60 | 60 | 0.015 | 2 | 36 |
| 2 | 64 | 64 | 0.015 | 2.3 | 36 |

No se selecciona solo la mejor ejecución: el archivo de evidencia conserva las tres.

## Otros escenarios (una pasada)

| Página | LCP ms | CLS | Notas |
|---|---|---|---|
| Catálogo | ver JSON | | |
| Ficha frailejón | 28 | ~0.0002 | Placeholder SVG |
| Bolsa | 68 | 0.067 | Bajo 0.1 en esta medición |
| Home móvil CPU×4 + 3G emulado | 640 | ~0.0002 | FCP 632, TTFB ~152 |

Objetivo orientativo LCP ≤ 2500 ms: **cumplido en laboratorio localhost**. No se extrae a producción.

## Motion Engine FPS

Metodología: 90 deltas `requestAnimationFrame` durante clics en `[data-scene-next]`, Chrome headless 1440×900.

- FPS medio ≈ **61.3**
- Frame medio ≈ **16.3 ms**
- p95 ≈ **16.7 ms**
- Frames > 20 ms: **0**

No se afirma 60 FPS universales ni en iPhone/Android.

## Visibilitychange

- Lógica: `js/motion/preferences.js` y `controller.js` leen `document.visibilityState`.
- CDP `Page.setWebLifecycleState` → `document.visibilityState === "hidden"` (**cambio real**).
- Evento sintético `new Event("visibilitychange")` **no** basta por sí solo.
- Recuperación a `visible` no quedó confirmada en la misma secuencia (`before` siguió `hidden`). Estado: **PASS con limitación documentada**.

## Estabilidad

Tras ~40 cambios de escena y aperturas de bolsa: heap JS `3.06 MB → 3.48 MB` (`+419 KB`), 7 animaciones activas. **No se declara ausencia de fugas.**

## Optimización

No se reencodearon fotografías (no existen oficiales). No hay comparación antes/después de assets. CSP de laboratorio no se considera optimización de peso.

`PERFORMANCE_VALIDATION_STATUS: MEASURED`  
`MOTION_FPS_VALIDATION: PASS` (laboratorio desktop headless)  
`VISIBILITYCHANGE_VALIDATION: PASS_WITH_LIMITATION`
