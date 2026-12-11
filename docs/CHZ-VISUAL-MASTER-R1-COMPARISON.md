# Comparativa Visual Antes / Después R1 — CHIEZUE

**Referencia:** [`referencias/diseno-aprobado.png`](../referencias/diseno-aprobado.png)  
**Baseline Antes (V1.0):** `evidence/chz-visual-master/`  
**Refinado Después (V1.1 R1):** `evidence/chz-visual-master-r1/`

---

## 1. Mediciones Reales: V1.0 vs V1.1 R1

| Métrica de pantalla / escala | V1.0 (Antes) | V1.1 R1 (Después) | Objetivo R1 / Referencia |
|---|---|---|---|
| **Ancho visible joya @ `1024×768`** | `~340–390 px` | **`379 px`** | `340–400 px` (`PASS`) |
| **Ancho visible joya @ `1440×900`** | `414 px` | **`533 px`** *(+28.7 %)* | `470–550 px` (`PASS`) |
| **Ancho visible joya @ `1536×1024`** *(proporción ref.)* | No medida | **`568 px`** | Proporcional dominante (`PASS`) |
| **Ancho visible joya @ `1920×1080`** | `420 px` max-width | **`630 px`** *(+50.0 %)* | `580–680 px` (`PASS`) |
| **Tamaño `AMANECER` (`h1` @ `1440 / 1920`)** | `~63 px / ~70 px` | **`72 px` / `81.6 px`** | Mayor jerarquía editorial |
| **Altura del hero @ `1440×900`** | `~756 px` (`84 %`) | **`605 px` (`67.2 %`)** | `62–70 %` (`PASS`) |
| **Altura del hero @ `1536×1024`** | — | **`666 px` (`65.0 %`)** | `62–70 %` (`PASS`) |
| **Altura del hero @ `1920×1080`** | `~880 px` | **`702 px` (`65.0 %`)** | `62–70 %` (`PASS`) |
| **Sección *La Colección* visible en primer pantallazo** | **No** (`y > 900 px` en `1440`) | **Sí en `1024`, `1440`, `1536`, `1920`** (`y = 708 / 769 / 806 px`) | Visible en primer pantallazo (`PASS`) |
| **Overflow horizontal (`1920` a `360 px`)** | `0` (`false`) | **`0` (`false` en `1920, 1536, 1440, 1024, 430, 390, 360`)** | `0 px` desbordamiento |

---

## 2. Evaluación Visual Cualitativa por Zona

- **Tamaño y posición de la joya (`V-R01`, `V-R06`):** En `desktop-1440-origen.png`, `desktop-1536-origen.png` y `desktop-1920-origen.png`, el anillo *Flor de frailejón* crece de ~414 px a 533–630 px, ocupando el centro visual con holgura sin invadir el texto izquierdo ni la columna derecha (`grid-row: 1` + `z-index` estratificado), rodeado por un halo champaña más limpio con destello alineado en su borde superior derecho.
- **Sol, montañas, rocas y telas (`V-R03`, `V-R04`, `V-R05`, `V-R15`):** Al reducir la opacidad del scrim derecho superior (`0.34`/`0.4`) y reforzar la luz radial por escena (`frailejon`, `laguna`, `luna`, `sol`), el sol del amanecer y la luna llena del cosmos recuperan presencia sobre las crestas montañosas, mientras la base inferior oscura ancla el pedestal rocoso y la máscara radial central de `.hero-layer--texture` libera la gema de velos opacos.
- **Encabezado y columnas (`V-R07`, `V-R08`, `V-R09`):** La marca `CHIEZUE` (`176 px`), la navegación (`0.77 rem`) y los íconos (`20 px`) aumentan su presencia sin romper el fondo transparente; en el bloque derecho, `$ 417.568 COP` y `$ 469.177` se muestran en una sola línea limpia conservando las notas legales obligatorias.
- **Categorías y *La Colección* (`V-R10`, `V-R11`, `V-R12`, `V-R13`):** Todas las pantallas desktop muestran ahora el arranque de *La Colección*, el frailejón izquierdo despejado del texto (`padding-left: clamp(20px, 12vw, 175px)`) y cuatro tarjetas con gradación taupe cálida unificada.
- **Móvil (`V-R14` en `430`, `390`, `360 px`):** Pila ordenada (`encabezado -> Amanecer -> descripción -> botón -> joya -> ficha -> controles -> categorías -> colección`), gestos horizontales verificados en `browser-qa-chz03.mjs` y cero desbordamiento.

---

## 3. Comparativa de Rendimiento (`V1.0` vs `V1.1 R1`)

| Métrica | Visual Master V1.0 | Visual Master V1.1 R1 | Observación |
|---|---|---|---|
| **LCP Desktop (3 pasadas)** | `256 / 176 / 168 ms` *(prom. `200 ms`)* | **`172 / 152 / 116 ms` *(prom. `147 ms`)*** | Mejora por menor altura inicial y prioridad visual clara del elemento protagonista. |
| **CLS Desktop máximo** | `0.00025` | **`0.0024`** | Muy inferior al umbral `0.1` (`2.4 %` del límite). |
| **Long Tasks** | `0` | **`0`** | Sin bloqueos de renderizado. |
| **Motion Engine rAF FPS** | `60.0 FPS` (`16.67 ms`, p95 `16.8 ms`) | **`60.0 FPS` (`16.67 ms`, p95 `16.8 ms`)** | Estabilidad sostenida durante transiciones. |
| **LCP Móvil (`CPU×4`)** | `232 ms` / CLS `0` | **`232 ms` / CLS `0`** | Idéntico, cero regresiones móviles. |

---

## 4. Diferencias Concretas Pendientes (Honestidad Técnica)

1. **Perspectiva de la joya protagonista (`V-R02`) y roca panorámica extensa (`V-R03`):** Por el agotamiento de cuota generativa (`HTTP 429 RESOURCE_EXHAUSTED`), los 4 archivos `hero-*.webp` mantienen sus composiciones de ronda V1.0 (vista frontal sobre roca compacta en *Origen* en lugar de un nuevo render en perspectiva 3/4).
2. **Tarjetas `card-espiral-agua`, `card-luna-llena` y panel `oficio-atelier`:** Siguen operando con los sustitutos provisionales unificados (`hero-frailejon.webp`, `hero-luna.webp` con gradación taupe CSS y `card-bg-warm.webp`).
3. **Diferencias funcionales obligatorias respecto al mockup:** ausencia intencional de icono de cuenta/login, conservación de las etiquetas `NO PUBLICABLE`, desglose documental de precios, botón `Añadir a consulta` y presencia de `Argollas` en las 5 categorías reales.
