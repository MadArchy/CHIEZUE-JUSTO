# CHIEZUE Motion Engine 1.0 — Especificación de Arquitectura

- **Versión:** 1.0 (Especificación documental — **NO implementar hasta CHZ-02**)
- **Fecha:** 2026-12-11
- **Arquitectura base:** [`docs/ADR-002.md`](ADR-002.md) (100% nativo — sin GSAP, sin ScrollTrigger, sin librerías externas)
- **Fase de implementación:** `CHZ-02` (sujeta a `AUTHORIZE_CHZ_02_IMPLEMENTATION`)

---

## 1. Propósito y Principios Rectores

**CHIEZUE Motion Engine 1.0** es un motor modular de animaciones nativas diseñado en **JavaScript Vanilla (ES Modules)**, **CSS3** y **APIs nativas del navegador** (`Web Animations API`, `Intersection Observer API`, `Pointer Events`, `matchMedia`) para dar vida a la experiencia inmersiva de la colección *Amanecer*.

### Principios innegociables
1. **Cero dependencias externas:** Prohibido GSAP, ScrollTrigger, Framer Motion, Anime.js o cualquier librería de terceros.
2. **Solo propiedades compuestas por GPU:** Animar únicamente `transform`, `opacity` y, cuando se justifique con validación de rendimiento, `clip-path`. Prohibido animar `top`, `left`, `width`, `height`, `margin` o propiedades que disparen *layout thrashing*.
3. **Sin secuestro de scroll:** Nunca interceptar ni bloquear el desplazamiento nativo del usuario.
4. **Sin autoplay obligatorio:** Las transiciones del hero se disparan por interacción explícita del usuario (flechas, puntos, teclado, gesto táctil).
5. **Contenido siempre indexable:** Ninguna animación puede ocultar contenido esencial del DOM inicial si JS falla o aún no carga.
6. **Accesibilidad primero:** Respeto estricto a `prefers-reduced-motion: reduce`, foco visible y anuncios accesibles (`aria-live="polite"`).

---

## 2. Arquitectura Modular (`js/motion/`)

```text
js/motion/
├── engine.js             # Orquestador principal, ciclo de vida (init/destroy), reduced-motion
├── scene-controller.js   # Máquina de estados activeScene (0..3), sincronización atómica
├── transitions.js        # Animaciones WAAPI (entrada/salida joya, crossfade fondo, stagger texto)
├── parallax.js           # Parallax moderado por capas (6–12 px máx., Pointer Events / scroll pasivo)
├── gestures.js           # Navegación táctil y arrastre horizontal mediante Pointer Events
├── carousel.js           # Carrusel/galería horizontal con controles accesibles y scroll nativo
└── scroll-reveal.js      # Aparición progresiva de secciones vía Intersection Observer API
```

---

## 3. Contratos y Responsabilidades por Módulo

### 3.1 `engine.js` — Orquestador y Accesibilidad
- **Responsabilidad:** Detectar `window.matchMedia('(prefers-reduced-motion: reduce)')`, escuchar cambios en caliente, inicializar módulos de forma segura (graceful degradation si algún nodo no existe) y exponer `destroy()` para liberar listeners, observers y animaciones activas.
- **Contrato público:**
  - `initMotionEngine(config)` → retorna instancia `{ destroy(), getState(), isReducedMotion() }`.

### 3.2 `scene-controller.js` — Estado Único `activeScene`
- **Responsabilidad:** Gestionar el índice activo de las 4 escenas de *Amanecer* (`0: Flor de frailejón`, `1: Espejo de laguna`, `2: Luna llena`, `3: Sol de sabana`).
- **Contrato de estado:**
  - `activeScene: number` (`0..3`)
  - `previousScene: number | null`
  - `direction: 'next' | 'prev' | 'jump'`
  - `isTransitioning: boolean`
- **Reglas obligatorias:**
  - **Cancelación ante clics rápidos:** Si el usuario cambia de escena durante una transición en curso, cancelar las animaciones WAAPI previas (`animation.cancel()`) o resolver inmediatamente hacia la escena destino sin desincronizar imagen, fondo, título, descripción, precio ni CTA.
  - **No mutar la URL** al cambiar de escena en portada (solo las fichas `/productos/<slug>.html` tienen URL propia).
  - **Sincronización atómica de datos:** Leer de `data/scenes.json` (con fallback a datos embebidos en el HTML inicial) y actualizar simultáneamente:
    1. Token de atmósfera CSS (`data-scene="..."` en el contenedor hero).
    2. Capa de fondo (crossfade sin pantalla negra intermedia).
    3. Capa central de joya (entrada/salida coordinada).
    4. Ficha derecha (nombre, descripción breve, precio formateado en COP y `href` del CTA).
    5. Indicadores de puntos (`aria-current="true"` / `aria-pressed`) y región `aria-live="polite"`.
  - **Navegación por teclado:** `ArrowLeft`, `ArrowRight`, `Home`, `End` cuando el foco está dentro del selector de escenas.

### 3.3 `transitions.js` — Transiciones Nativas (WAAPI + CSS Keyframes)
| Efecto | API nativa | Duración objetivo | Comportamiento en `prefers-reduced-motion` |
|---|---|---|---|
| **Transición de escena** | `Element.animate()` (WAAPI) | `650–900 ms` | Cambio inmediato o fundido breve (`≤ 150 ms`) |
| **Entrada/salida de joya** | WAAPI (`transform` + `opacity` / `clip-path`) | `500–700 ms` | Fundido breve sin desplazamiento |
| **Crossfade de atmósfera/fondo** | Capas solapadas (`opacity` CSS/WAAPI) | `700 ms` | Cambio inmediato o fundido breve |
| **Transición tipográfica (Stagger)** | WAAPI con `delay` escalonado `70 ms` entre título, relato y precio | `350–500 ms` por nodo | Sin stagger ni desplazamiento |
| **Microinteracciones** | CSS `transition` (`transform`, `opacity`, `border-color`) | `150–250 ms` | Solo cambio de color/borde |

### 3.4 `parallax.js` — Movimiento por Capas Moderado
- **API:** `Pointer Events` (`pointermove` con `requestAnimationFrame` throttled) en escritorio con puntero fino (`matchMedia('(hover: hover) and (pointer: fine)')`).
- **Límite estricto:** Desplazamiento máximo de **6 a 12 px** entre capa de fondo y capa de joya.
- **Desactivación automática:** Inactivo en táctil, cuando la pestaña está oculta (`visibilitychange`) o cuando `prefers-reduced-motion: reduce` está activo.

### 3.5 `gestures.js` — Navegación por Gestos
- **API:** `Pointer Events` (`pointerdown`, `pointermove`, `pointerup`, `pointercancel`).
- **Regla:** Detectar swipe horizontal (`|dx| >= 40 px` y `|dx| > |dy| * 1.5`) para avanzar/retroceder escena sin interferir con el scroll vertical de la página (`touch-action: pan-y`).

### 3.6 `carousel.js` — Galería / Carrusel Interactivo
- **Base:** Scroll horizontal nativo CSS (`overflow-x: auto`, `scroll-snap-type: x mandatory`).
- **Mejora progresiva JS:** Botones anterior/siguiente accesibles (≥ `44 x 44 px`), actualización de estado deshabilitado en extremos y soporte de teclado.

### 3.7 `scroll-reveal.js` — Animaciones Vinculadas al Desplazamiento
- **API:** `Intersection Observer API` (sin listeners costosos de `scroll` ni secuestro de scroll).
- **Parámetros:** `threshold: 0.15`, duración `350–500 ms`, animación de una sola ejecución (`unobserve` tras revelar).
- **Seguridad SEO:** Si JS no se ejecuta o `prefers-reduced-motion: reduce` está activo, las secciones permanecen 100% visibles (`opacity: 1`).

---

## 4. Escenas de la Colección Amanecer

| # | Escena | Pieza asociada | Atmósfera cromática |
|---|---|---|---|
| `0` | **Flor de frailejón** | Anillo flor de frailejón (amatista) | Niebla lavanda (`#80647D`), luz amanecer sobre `#211B1E` |
| `1` | **Espejo de laguna** | Anillo espejo de laguna (topacio azul) | Fondo mineral frío (`#526E80`), reflejos acuáticos |
| `2` | **Luna llena** | Anillo luna llena (plata) | Carbón profundo (`#211B1E`) y brillo lunar marfil (`#F4E8DD`) |
| `3` | **Sol de sabana** | Dije sol de sabana (piedra sol) | Luz ámbar (`#AD8053`) y arena cálida champaña (`#C9A17E`) |

---

## 5. Criterios de Aceptación del Motor (Para Auditoría en CHZ-02)

1. **Cero librerías externas:** Ningún import de GSAP, ScrollTrigger ni librerías de animación en `js/` o `package.json`.
2. **Estrés de clics rápidos:** 10 clics consecutivos en flechas/puntos en < 2 segundos no rompen el estado ni desincronizan imagen, nombre, precio y CTA.
3. **Teclado y gestos:** Cambio funcional con flechas de teclado, botones, puntos y swipe táctil sin bloquear el scroll vertical.
4. **Reduced motion:** Con `prefers-reduced-motion: reduce`, el parallax queda desactivado y las transiciones degradan a cambio inmediato o fundido breve sin movimiento.
5. **Rendimiento y limpieza:** Sin fugas de memoria al llamar `destroy()`, CLS ≤ 0.1 durante transiciones y respuesta táctil/clic dentro de presupuesto INP ≤ 200 ms.
