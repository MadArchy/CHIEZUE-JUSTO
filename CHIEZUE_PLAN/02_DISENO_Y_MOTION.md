# Dirección artística y metodología de movimiento *(Archivo original — Ver versión vigente en `docs/02_DISENO_Y_MOTION.md`)*

> **Registro de sustitución (`CHZ-00-R1`):** Documento consolidado y actualizado en [`../docs/02_DISENO_Y_MOTION.md`](../docs/02_DISENO_Y_MOTION.md) y [`../docs/MOTION-ENGINE-SPEC.md`](../docs/MOTION-ENGINE-SPEC.md) (CHIEZUE Motion Engine 1.0 nativo sin librerías externas).

## Referencia aprobada
Portada de tres columnas: relato Amanecer izquierda, joya escultórica central, ficha breve derecha; menú superior discreto, categorías lineales y galería horizontal. Mantener ambiente oscuro, luz cálida, profundidad y espacio negativo. No copiar el logo alternativo de la imagen generada.

## Tokens propuestos
| Token | HEX | Uso |
|---|---|---|
| fondo | #211B1E | carbón cálido |
| superficie | #392D2D | café mineral |
| texto | #F4E8DD | marfil |
| acento | #C9A17E | champaña |
| lavanda | #80647D | escena amatista |
| azul | #526E80 | escena topacio |
| sol | #AD8053 | escena piedra sol |

Cormorant Garamond para titulares, Manrope para interfaz, alojadas localmente según licencias. Grid de 12 columnas, máximo 1440 px, márgenes 24–80 px; escala de espacios 8/16/24/40/64/96. Bordes finos, sin sombras pesadas. Titular fluido 44–104 px, cuerpo 16–18 px. Verificar contraste real sobre imagen; capa oscura si procede.

## Técnicas de los videos traducidas a diseño
El primer video muestra cambio coordinado de producto, texto, color y elementos ambientales. El segundo muestra composiciones de producto que se desplazan y cambian dentro de una interfaz estable; no se confirma su implementación ni librería. Adoptar la idea, no copiar activos ni apariencia.

| Técnica | Implementación CHIEZUE | Parámetro inicial |
|---|---|---|
| Product-centric hero | Joya aislada en capa independiente | centro 45% ancho escritorio |
| Scene transition | Fondo, joya y ficha cambian en un único estado | 650–900 ms |
| Mask reveal | Entrada de imagen mediante máscara o clip | 500–700 ms |
| Crossfade | Fondos solapados, sin pantalla vacía | 700 ms |
| Parallax sutil | Movimiento relativo de fondo y joya | 6–12 px máx. |
| Stagger text | Título, descripción y precio entran escalonados | 70 ms entre elementos |
| Microinteracciones | Hover/foco en selector, flechas y CTA | 150–250 ms |
| Scroll reveal | Aparición de secciones, sin secuestrar scroll | 350–500 ms |

## Cuatro escenas
1. Flor de frailejón: amatista, niebla lavanda, luz amanecer.
2. Espejo de laguna: topacio azul, fondo mineral frío, reflejos acuáticos.
3. Luna llena: plata, carbón y luz lunar.
4. Sol de sabana: piedra sol, luz ámbar y arena cálida.

## Comportamiento obligatorio
Selector manual mediante flechas, puntos, teclado y gesto táctil. Sin autoplay por defecto. Estado único `activeScene`; bloquear o cancelar animación anterior ante clics rápidos, sincronizar nombre/precio/imagen/CTA, restaurar foco y no cambiar URL por cada transición. La ficha sí tiene URL propia. Usar `transform` y `opacity`, limpiar timelines al desmontar, precargar solo siguiente escena cuando convenga. Respetar `prefers-reduced-motion`: cambio inmediato o fundido breve. Nada de cursor personalizado obligatorio, scroll bloqueado, partículas pesadas ni animaciones de entrada que oculten contenido indexable.

## Adaptación
Escritorio: 3 columnas. Tablet: imagen central y texto compacto. Móvil: nombre, joya, precio y CTA visibles sin desbordamiento, selectores táctiles >=44 px. Menú accesible. Galería con scroll horizontal nativo y controles alternativos.

## Activos requeridos
Logo oficial SVG, cuatro fotografías hero reales recortadas con transparencia, fondos propios/licenciados, 2–4 fotos por referencia (frontal, detalle, uso), fotos reales del oficio. AVIF/WebP con tamaños responsive. Las imágenes generadas son guías estéticas y no representaciones comerciales verificadas.
