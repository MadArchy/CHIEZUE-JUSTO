# Prompts de Generación Visual — CHIEZUE Visual Master 1.0

**Fecha:** 2026-12-11  
**Regla de honestidad:** Los prompts de las secciones 1 a 4 produjeron los 13 archivos reales almacenados en `assets/visual/generated/`. Los 3 prompts de la sección 5 quedaron bloqueados por límite de cuota del servicio (`HTTP 429 RESOURCE_EXHAUSTED`) y se entregan listos para ejecución posterior.

---

## 1. Fondos Panorámicos de Escenas (`16:9` / `1344×756`)

### Escena 01 — Origen (`bg-origen.jpg`)
> Cinematic luxury jewelry campaign environment, Colombian Andean paramo mountains at sunrise, warm golden sun near the right horizon, dark mineral brown and muted mauve atmosphere, distant layered mountain silhouettes, soft atmospheric haze, natural stone textures, translucent flowing amethyst silk, dramatic yet sophisticated lighting, premium editorial art direction, realistic photography, rich tonal depth, carefully balanced negative space on both sides, ultra-wide panoramic composition, no jewelry, no text, no typography, no logo, no watermark.

### Escena 02 — Reflejo (`bg-reflejo.jpg`)
> Premium cinematic jewelry campaign, high-altitude Colombian Andean mountain lagoon at dawn, deep blue and muted charcoal tones, subtle mist across calm reflective water, mineral rocks, delicate translucent blue-gray silk, atmospheric layered mountains, elegant cool lighting mixed with soft champagne highlights, sophisticated luxury editorial photography, ultra-wide panorama, balanced negative space, no jewelry, no text, no logo, no watermark.

### Escena 03 — Cosmos (`bg-cosmos.jpg`)
> Luxury sculptural jewelry campaign environment, Colombian mountain landscape at night, luminous full moon, dark charcoal and mineral brown palette, cool silver moonlight, delicate atmospheric mist, subtle translucent dark chiffon, dramatic low-key lighting, quiet luxury aesthetic, ultra-wide editorial panorama, balanced negative space on left and right, no jewelry, no text, no logo, no watermark.

### Escena 04 — Luz (`bg-luz.jpg`)
> Luxury jewelry campaign atmosphere, Colombian Andean savannah and mountains at golden hour sunrise, deep mineral brown shadows transitioning into warm champagne and golden amber highlights, gentle mountain mist, translucent golden-beige flowing veil, sculptural natural stone foreground, sophisticated haute-joaillerie art direction, realistic atmospheric depth, ultra-wide composition, no jewelry, no text, no logo, no watermark.

---

## 2. Representaciones Conceptuales de Joyas Protagonistas (`1:1` / `1024×1024`)

*Advertencia: Conceptos de prototipo visual únicamente (`GENERATED_CONCEPT · NO PUBLICABLE`).*

### Flor de frailejón (`origen-flor-de-frailejon.jpg`)
> Sculptural sterling silver artisanal ring featuring a pear-cut deep amethyst gemstone, organically inspired by the Colombian Andean frailejon flower, resting naturally on dark textured volcanic stone in moody dawn chiaroscuro lighting, rich metallic specular reflections, dark charcoal obsidian background, macro fine jewelry editorial photography, centered composition, no text, no watermark.

### Espejo de laguna (`reflejo-espejo-de-laguna.jpg`)
> Sculptural sterling silver ring set with a serene icy-blue oval topaz, fluid metallic bands evoking high-mountain Andean lagoon water ripples, resting on wet dark slate stone, subtle silver-blue rim light and soft champagne reflections, dark misty background, macro luxury jewelry photography, no text, no watermark.

### Luna llena (`cosmos-luna-llena.jpg`)
> Sculptural modernist sterling silver ring with a luminous smooth circular cabochon silver medallion surface evoking a full moon, resting on dark mineral basalt rock under cool silver moonlight and dramatic nocturnal studio chiaroscuro, dark charcoal background, haute-joaillerie macro photography, no text, no watermark.

### Sol de sabana (`luz-sol-de-sabana.jpg`)
> Sculptural artisanal gold-plated sterling silver sun pendant with warm amber sunstone center, delicate organic ray texture, suspended gently over dark warm stone illuminated by soft golden hour light, dark bronze-charcoal backdrop, luxury jewelry campaign macro photography, no text, no watermark.

---

## 3. Recursos Decorativos (`silk-amethyst.jpg`, `frailejon-foreground.jpg`)

- **`silk-amethyst.jpg` (`1344×756`):** Translucent sheer amethyst and pale mauve silk organza fabric flowing diagonally across pure deep charcoal void `#181215`, gossamer luminous edges catching warm golden light, studio fine-art overlay texture, no objects, no people, no text.
- **`frailejon-foreground.jpg` (`1024×1024`):** Macro botanical editorial photograph of a Colombian Andean Espeletia frailejon plant cluster with velvety silver-green leaves and subtle golden flowers rising from lower-left corner against solid deep charcoal background `#211B1E`, warm rim sunlight, quiet luxury botanical mood, no text, no watermark. *(Variante utilizada tras segunda pasada con fondo sólido `#211B1E` limpio.)*

---

## 4. Fondos y Tarjetas Editoriales (`864×1152`)

- **`card-bg-warm.jpg`:** Minimalist luxury jewelry editorial still-life backdrop, soft draped warm champagne silk and brushed raw travertine mineral stone in moody warm lighting `#392D2D` / `#C9A17E`, generous clean negative space, no jewelry, no text, no watermark.
- **`card-espejo-laguna.jpg`:** Minimalist haute-joaillerie still-life editorial vertical frame, sculptural sterling silver ring with sky-blue oval topaz resting on warm travertine stone draped with soft beige silk, warm directional sunlight, shallow depth of field, no text, no watermark.
- **`card-sol-sabana.jpg`:** Editorial macro fine-jewelry vertical frame, handcrafted gold sunstone pendant resting gracefully on warm champagne silk pleats, quiet luxury warm bronze daylight, subtle natural shadows, no text, no watermark.

---

## 5. Prompts Pendientes por Cuota Agotada (`HTTP 429 RESOURCE_EXHAUSTED`)

1. **`card-espiral-agua` (`864×1152`, Aretes Espiral de agua):**
   > Editorial macro fine-jewelry vertical composition, sculptural sterling silver spiral water-inspired drop earrings resting on dark brushed mineral basalt stone and warm draped linen, serene soft directional studio light, quiet luxury mood, no text, no watermark.
2. **`card-luna-llena` (`864×1152`, Anillo Luna llena en estudio):**
   > Minimalist haute-joaillerie vertical photograph, sculptural sterling silver full moon dome ring standing on a clean obsidian and brushed champagne stone plinth, crisp specular silver reflections, deep muted charcoal studio background, no text, no watermark.
3. **`oficio-atelier` (`1344×756` o `1024×1024`, Banco de orfebre CHIEZUE):**
   > Moody editorial wide photograph of an artisanal Colombian goldsmith workbench in quiet evening candlelight, raw silver wire, wooden ring mandrel, fine burin tools and unfinished organic silver bezel on dark walnut bench, warm amber chiaroscuro, shallow depth of field, no logos, no faces, no text, no watermark.

---

## 6. Sonda y Prompts Reservados para Ronda Posterior R1 (`HTTP 429` Vigente)

Durante `CHZ-VISUAL-MASTER-R1` se ejecutó **una única sonda controlada** de disponibilidad antes de continuar por CSS. El servicio devolvió:

`HTTP 429 RESOURCE_EXHAUSTED: You have exhausted your capacity on this model. Your quota will reset after 4h18m10s.`

Prompts listos para ejecución cuando la cuota se restablezca:

1. **`origen_flor_de_frailejon_r1` (`V-R02 + V-R03`, perspectiva 3/4 sobre roca extensa):**
   > Photorealistic luxury sculptural sterling silver ring with an elegant faceted pear-cut deep purple amethyst, dramatic three-quarter side perspective with organic flowing sculpted metal architecture and visible dimensional ring band opening, realistic polished silver reflections, cinematic warm golden sunrise rim lighting, placed naturally on a broad rugged dark volcanic mineral rock pedestal extending horizontally, dark charcoal-taupe obsidian atmosphere with generous margin around the edges for soft circular blending, sophisticated Colombian Andean inspired editorial fine jewelry campaign, centered composition, no text, no typography, no logo, no watermark.
2. **`bg_origen_r1` (`V-R04`, sol dorado reconocible en cuadrante superior derecho):**
   > Ultra-wide cinematic Colombian Andean paramo landscape at sunrise, distinct luminous golden sun positioned on the upper right side of the composition, distant layered mountain silhouettes, warm champagne light, atmospheric mauve haze, natural dark mineral tones, realistic premium editorial photography, quiet luxury aesthetic, balanced negative space for website typography, foreground depth, no jewelry, no text, no logo, no watermark.
3. **Tarjetas editoriales unificadas (`V-R12`, formato `4:5` sobre taupe cálido):**
   > Luxury fine jewelry editorial product photography, warm taupe and champagne beige palette, refined natural stone pedestal, soft flowing fabric, directional diffused studio lighting, realistic polished metal reflections, sophisticated quiet luxury aesthetic, minimal composition, vertical 4:5 framing, no text, no logo, no watermark.
