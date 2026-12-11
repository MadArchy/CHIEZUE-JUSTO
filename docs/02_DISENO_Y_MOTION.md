# Dirección artística y metodología de movimiento

**Versión:** 1.1 (Rectificado en `CHZ-00-R1` conforme a [`ADR-002.md`](ADR-002.md) y [`MOTION-ENGINE-SPEC.md`](MOTION-ENGINE-SPEC.md))

## Referencia aprobada
Portada de tres columnas: relato *Amanecer* izquierda, joya escultórica central, ficha breve derecha; menú superior discreto, categorías lineales y galería horizontal. Mantener ambiente oscuro, luz cálida, profundidad, minimalismo cinematográfico y espacio negativo. **No copiar el logo alternativo del mockup ilustrativo.**

## Tokens propuestos (`css/tokens.css`)
| Token CSS | HEX | Uso |
|---|---|---|
| `--color-bg` | `#211B1E` | Carbón profundo |
| `--color-surface` | `#392D2D` | Marrón mineral |
| `--color-amethyst` | `#80647D` | Amatista (escena flor de frailejón) |
| `--color-accent` | `#C9A17E` | Champaña (acento principal) |
| `--color-text` | `#F4E8DD` | Marfil (texto principal) |
| `--color-scene-blue` | `#526E80` | Escena topacio azul |
| `--color-scene-sun` | `#AD8053` | Escena piedra sol |

**Cormorant Garamond** para titulares y **Manrope** para interfaz, alojadas localmente en `assets/fonts/` mediante `@font-face` según licencias (cero peticiones externas a CDNs de fuentes). Grid nativo CSS de 12 columnas, máximo `1440 px`, márgenes fluidos `24–80 px`; escala de espacios `8/16/24/40/64/96 px`. Bordes finos, sin sombras pesadas. Titular fluido `44–104 px`, cuerpo `16–18 px`. Verificar contraste real WCAG AA sobre imagen; aplicar velo oscuro si procede.

## Técnicas de interacción traducidas a CHIEZUE Motion Engine 1.0 (Nativo)
Todas las animaciones se implementarán en `CHZ-02` exclusivamente mediante **APIs nativas del navegador** (`Web Animations API`, `CSS Keyframes`, `Intersection Observer API`, `Pointer Events`), **sin GSAP, ScrollTrigger ni librerías externas**. Ver especificación completa en [`docs/MOTION-ENGINE-SPEC.md`](MOTION-ENGINE-SPEC.md).

| Técnica | Implementación nativa CHIEZUE | Parámetro inicial |
|---|---|---|
| Product-centric hero | Joya aislada en capa independiente | centro ~45% ancho escritorio |
| Scene transition | Fondo, joya y ficha cambian en estado único `activeScene` vía WAAPI | 650–900 ms |
| Mask reveal | Entrada de imagen mediante `clip-path` / máscara WAAPI | 500–700 ms |
| Crossfade | Fondos solapados con `opacity`, sin pantalla vacía | 700 ms |
| Parallax moderado | Movimiento relativo por capas vía `Pointer Events` | 6–12 px máx. |
| Stagger text | Título, descripción y precio escalonados con WAAPI | 70 ms entre elementos |
| Microinteracciones | Hover/foco CSS nativo en selector, flechas y CTA | 150–250 ms |
| Scroll reveal | Aparición progresiva vía `Intersection Observer`, sin secuestrar scroll | 350–500 ms |

## Cuatro escenas
1. **Flor de frailejón:** amatista (`#80647D`), niebla lavanda, luz amanecer.
2. **Espejo de laguna:** topacio azul (`#526E80`), fondo mineral frío, reflejos acuáticos.
3. **Luna llena:** plata, carbón profundo (`#211B1E`) y luz lunar marfil.
4. **Sol de sabana:** piedra sol (`#AD8053`), luz ámbar y arena cálida champaña.

## Comportamiento obligatorio
Selector manual mediante flechas, puntos, teclado y gesto táctil (`Pointer Events`). Sin autoplay por defecto. Estado único `activeScene`; cancelar animaciones previas ante clics rápidos, sincronizar nombre/precio/imagen/CTA, restaurar foco y no mutar URL por cambio de escena. Usar `transform` y `opacity`, limpiar listeners/observers en `destroy()`. Respetar estrictamente `prefers-reduced-motion`. Nada de cursor personalizado obligatorio, scroll bloqueado, partículas pesadas ni animaciones que oculten contenido indexable.

## Adaptación responsive
- **Escritorio (`1024–1440 px`):** 3 columnas.
- **Tablet (`768 px`):** imagen central y texto compacto.
- **Móvil (`360–390 px`):** nombre, joya, precio y CTA visibles sin overflow horizontal; controles táctiles ≥ `44 x 44 px`. Galería con scroll horizontal nativo y controles accesibles.

## Activos requeridos
Ver inventario detallado y estado en [`docs/ASSET-MANIFEST.md`](ASSET-MANIFEST.md).
