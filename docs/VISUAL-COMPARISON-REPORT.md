# Comparativa Visual y de Rendimiento — CHZ-VISUAL-MASTER

**Referencia vinculante:** [`referencias/diseno-aprobado.png`](../referencias/diseno-aprobado.png)  
**Capturas evaluadas:** `evidence/chz-visual-master/` (`desktop-1440-origen.png`, `desktop-1440-reflejo.png`, `desktop-1440-cosmos.png`, `desktop-1440-luz.png`, `desktop-1440-collection.png`, `desktop-1920-origen.png`, `mobile-390-origen.png`, `mobile-360-origen.png`)

---

## 1. Cotejo Estructural frente a `diseno-aprobado.png`

| Zona | Referencia (`diseno-aprobado.png`) | Implementación verificada | Observaciones y divergencias controladas |
|---|---|---|---|
| **Encabezado** | Marca serif a la izquierda, 4 enlaces centrales transparentes, lupa + cuenta + bolsa a la derecha sobre escena. | Marca `CHIEZUE` con logo SVG placeholder (`NO PUBLICABLE`) a la izquierda, enlaces centrados (`Colecciones`, `Joyería`, `Nuestro Oficio`, `La Marca`, `Contacto`), lupa hacia catálogo y botón bolsa lateral con SVG lineal. | **Omisión intencional de seguridad:** NO se añadió icono de usuario/cuenta porque no existe sistema de autenticación ni se permite simular funcionalidades inexistentes. Se mantiene la etiqueta legible `.brand-note` (`PROTOTIPO VISUAL · NO PUBLICABLE`). |
| **Hero — Zona izquierda** | `COLECCIÓN —`, título `AMANECER` en serif ligero, subtítulo itálico *El origen de una nueva luz*, narrativa y botón con borde fino y flecha `→`. | Reproducido en HTML/CSS real sobre `Cormorant Garamond` + `Manrope` con contraste verificado y enlace real a `colecciones.html`. | Tras la segunda pasada CSS se amplió el espaciado interno entre texto y flecha (`gap: 0.75rem`) para lograr respiro equivalente al diseño aprobado. |
| **Hero — Zona central** | Anillo amatista protagonista sobre roca oscura rodeado por aro circular fino y destello arriba a la derecha, envuelto en velo de seda translúcida y montañas al fondo. | Capas independientes `.hero-layer--bg`, `.hero-layer--silk` (`mix-blend-mode: screen`), `.jewel-frame` con halo + `.jewel-glint` y transición WAAPI para las 4 escenas (*Origen*, *Reflejo*, *Cosmos*, *Luz*). | Se ajustó `mask-image` radial elíptica en `.jewel-silhouette` eliminando el contorno oscuro superior para integrar suavemente la roca y joya sobre el amanecer. Persisten diferencias propias de activos IA frente a la pieza final real (`AST-05` pendiente). |
| **Hero — Zona derecha** | `01 — ORIGEN`, título grande itálico *Flor de Frailejón*, material, precio `$417.568 COP` y botón circular `→`. | `.hero-card` flotante con línea vertical fina izquierda, precio lanzamiento `$ 417.568 COP`, precio regular tachado `$ 469.177`, nota documental explícita, acceso a ficha (`→`), CTA `AÑADIR A CONSULTA` y aviso `CONCEPTO GENERADO IA · NO PUBLICABLE`. | Se conserva el desglose comercial exigido por CHZ-04/CHZ-05 para evitar falsas promesas promocionales. |
| **Barra inferior de categorías** | Franja oscura con divisores verticales finos e íconos lineales dorados (`Anillos`, `Aretes`, `Dijes`, `Brazaletes`). | 5 accesos con íconos SVG minimalistas en champaña `#C9A17E` (`Anillos`, `Aretes`, `Dijes`, `Brazaletes`, `Argollas`) filtrando directamente a `joyeria.html?category=...`. | Incluye `Argollas` para cobertura completa del catálogo real de CHIEZUE. |
| **Sección La Colección** | Frailejón en esquina inferior izquierda, columna izquierda *La Colección* + *Ver todas las piezas →*, y tira derecha de tarjetas con bordes redondeados + botón circular `→`. | Implementada con `frailejon-foreground.webp`, 4 tarjetas editoriales con radios de `14px`, barra de scroll oculta tras la segunda pasada CSS (`scrollbar-width: none`) y botón `[data-gallery-next]`. | Las tarjetas 2 y 4 reutilizan temporalmente `hero-frailejon.webp` y `hero-luna.webp` por cuota `HTTP 429` en las variantes verticales dedicadas. |
| **Móvil (`390×844` / `360×800`)** | No incluido en la lámina única de referencia. | Adaptación vertical ordenada sin recortes: encabezado compacto (`CHIEZUE` + lupa + bolsa + menú), narrativa *Amanecer*, escenario central con aro y joya, ficha comercial derecha debajo y franja de escenas estable con `scrollWidth === clientWidth`. | Verificado en `mobile-390-origen.png` y `mobile-360-origen.png`. |

---

## 2. Comparativa de Rendimiento (`CHZ-07` vs `CHZ-VISUAL-MASTER`)

*Mediciones en laboratorio localhost Windows 10 + Chrome Headless, caché deshabilitada. Las cifras no equivalen a métricas CrUX en red pública ni con fotografías finales de cámara (`AST-05`/`AST-06`).*

| Métrica | `CHZ-07` (placeholders SVG, sin fotos) | `CHZ-VISUAL-MASTER` (17 WebP reales integrados) | Variación y análisis |
|---|---|---|---|
| **LCP Desktop Home (3 pasadas)** | `148 / 60 / 64 ms` | `256 / 176 / 168 ms` *(promedio `200 ms`)* | `+109 ms` esperados al decodificar WebP panorámicos de `~81 KB`; se mantiene **12× por debajo** del umbral orientativo de `2,500 ms`. |
| **CLS Desktop Home** | `0.015` | `0.00022` – `0.00025` | Mejora sustancial de estabilidad gracias a dimensiones explícitas y layout `min-height` del hero. |
| **Long Tasks Desktop** | `0` | `0` | Sin bloqueos de hilo principal durante carga e hidratación. |
| **Transferencia portada Desktop** | `~21 KB` documento (`36–37` recursos SVG) | `~825 KiB` totales (`845,245 B`, `40–41` recursos) | Presupuesto liviano gracias a compresión WebP y separación móvil/desktop (`bg-*-mobile.webp`). |
| **LCP Móvil (`390×844`, CPU×4)** | `640 ms` *(incl. 3G emulado CHZ-07)* | `232 ms` *(CPU×4, CLS `0`)* | Rendimiento sólido en decodificación local; medición móvil con throttling de red 3G pendiente para auditoría de despliegue. |
| **Motion Engine rAF FPS** | `61.3 FPS` (`16.3 ms`, p95 `16.7 ms`, 90 frames) | `60.0 FPS` (`16.67 ms`, p95 `16.8 ms`, 133 frames) | Cadencia sostenida a `60 Hz` durante transiciones continuas entre las 4 escenas con capas `screen` y máscaras radiales activas. |
