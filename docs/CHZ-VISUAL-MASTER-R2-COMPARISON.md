# Comparativa Visual Tripartita (A vs B vs C) — CHIEZUE Visual Master R2

**Referencia vinculante (A):** [`referencias/diseno-aprobado.png`](../referencias/diseno-aprobado.png)  
**Visual Master R1 (B):** `evidence/chz-visual-master-r1/` (SHA `e8f46f2fe9ffba4d11f5a2ff962643da62880be9`)  
**Visual Master R2 Final 5/5 (C):** `evidence/chz-visual-master-r2-final/` (SHA `341fdc859fad078d4d82c7bdb9ab4fcfa990ed14`)  
**Nota:** Comparativa técnica y visual de laboratorio. La aprobación estética definitiva corresponde únicamente al Responsable Humano (`VISUAL_APPROVAL: PENDING_HUMAN_APPROVAL`).

---

## 1. Matriz Comparativa A vs B vs C

| Criterio evaluado | A. `diseno-aprobado.png` | B. Visual Master R1 (`desktop-1536-origen.png`) | C. Visual Master R2 (`home-1536x1024.png` / `1440` / `1920` / móvil) |
|---|---|---|---|
| **Perspectiva de la joya** | Tres cuartos diagonal, abertura del aro visible. | Vista frontal simétrica (por cuota `HTTP 429` previa). | **Tres cuartos diagonal con abertura del aro visible**, alineada con A (`hero-frailejon-r2.webp`). |
| **Tamaño visual (`jewel-frame`)** | Anillo dominante en el centro del hero. | `568 px` (`1536`), `533 px` (`1440`), `630 px` (`1920`). | Mantiene escala ampliada R1 (`568 / 533 / 630 px` desktop; `320 / 295 px` móvil). |
| **Volumen metálico y amatista** | Plata pulida con pliegues escultóricos y amatista pera facetada. | Volumen frontal más plano y piedra sobredimensionada respecto al aro. | **Pliegues escultóricos en plata espejo y amatista pera facetada proporcionales** sin recortes. |
| **Posición del sol** | Disco solar luminoso claramente visible arriba a la derecha. | Sol difuso detrás del texto derecho + foco CSS radial superpuesto. | **Disco solar dorado visible arriba a la derecha** integrado en `bg-origen-r2.webp`; foco CSS duplicado eliminado (`0` doble sol). |
| **Iluminación** | Contraluz cálido dorado a la derecha y penumbra malva/carbón a la izquierda. | Iluminación correcta pero con menor contraste entre sol derecho y ladera izquierda. | **Contraluz dorado cálido coherente** sobre el borde del anillo y las crestas andinas, con espacio oscuro legible para `AMANECER`. |
| **Roca mineral** | Pedestal amplio de roca volcánica oscura bajo todo el anillo. | Roca compacta recortada por máscara circular estrecha. | **Roca volcánica amplia y texturizada** en la base inferior del anillo con transición suave hacia `.hero-layer--landscape`. |
| **Profundidad atmosférica** | Planos montañosos escalonados en bruma cálida. | Planos visibles pero con neblina uniforme. | **Valles andinos escalonados en varios planos** con profundidad atmosférica y sin duplicación de montañas. |
| **Integración de capas** | Composición unificada con sedas translúcidas en bordes. | Velo central más denso sobre la joya (`opacity: 0.46`). | **Sedas laterales sutiles integradas en el fondo** + `.hero-layer--texture` suavizada (`0.14` en `origen`) sin bordes rectangulares ni efecto pegado. |
| **Fidelidad a la composición original** | Referencia base (`100 %` conceptual). | Alta fidelidad estructural (escala, altura `65 %`, *La Colección*), brecha en perspectiva y sol. | **Paridad alta en Escena 01 y 4/4 tarjetas de *La Colección*** (*Espejo de laguna*, *Espiral de agua*, *Sol de sabana*, *Luna llena*) + banco artesanal en *Nuestro Oficio*, conservando todas las exigencias funcionales y etiquetas `NO PUBLICABLE`. |

---

## 2. Evaluación en Resoluciones Capturadas (R2 Final)

- **`1536×1024` (`home-1536x1024.png`):** Hero de `666 px` (`65.0 %` del viewport), joya de `568 px`, `AMANECER` a `76.8 px`, banda de 5 categorías y arranque de *La Colección* visibles en el primer pantallazo (`collectionTop: 769 px`), `0` overflow.
- **`1440×900` (`home-1440x900.png`):** Hero de `605 px` (`67.2 %`), joya de `533 px`, `AMANECER` a `72 px`, *La Colección* visible desde `708 px`, `0` overflow.
- **`1920×1080` (`home-1920x1080.png`):** Hero de `702 px` (`65.0 %`), joya de `630 px`, `AMANECER` a `81.6 px`, disco solar completamente despejado a la derecha de la ficha comercial, `0` overflow.
- **`390×844` y `360×800` (`home-mobile-390x844.png`, `home-mobile-360x800.png`):** Pila vertical limpia con `bg-origen-r2-mobile.webp`, joya 3/4 de `320 / 295 px` centrada sin recortes y `0` overflow horizontal.
- **Observación abierta para revisión humana:** En `1440×900` y `1536×1024`, el disco solar queda parcialmente detrás del encabezado de la ficha derecha (*Escena 01 · Origen / Anillo flor de frailejón*), legible mediante `text-shadow` pero sujeto a validación estética humana frente a `1920×1080`.
