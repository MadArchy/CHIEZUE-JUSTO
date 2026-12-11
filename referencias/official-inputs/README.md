# Carpeta de Recepción de Insumos Oficiales del Propietario (`referencias/official-inputs/`)

**Advertencia de seguridad:** Esta carpeta vive dentro de `referencias/` y queda **estrictamente excluida** de todo paquete público QA o `--publish` (`js/packaging/public-package.js`).

Coloca aquí únicamente los archivos originales entregados y aprobados por el responsable de CHIEZUE antes de ejecutar la integración definitiva:

| Subcarpeta | Insumos esperados | Regla de validación |
|---|---|---|
| `branding/` | Logo vectorial SVG oficial (`logo-chiezue.svg`, variantes marfil `#F4E8DD` y oscura), favicon opcional | Verificar ausencia de textos placeholder; conservar originales y registrar SHA-256. |
| `products/` | Fotografías reales de las 22 piezas (`2–4` tomas por joya en alta resolución) | Identificar cada archivo con su `productId` de `data/products.json` antes de convertir a WebP/AVIF. |
| `scenes/` | Fotografías auténticas de las 4 escenas (*Origen*, *Reflejo*, *Cosmos*, *Luz*) y taller *Nuestro Oficio* | Sustituyen los conceptos IA (`GENERATED_CONCEPT · NO PUBLICABLE`). |
| `catalog/` | `catalogo-amanecer.pdf` original (12 páginas) | Fuente primaria para transcribir 18 materiales, descripciones de familias y confirmar tarifas. |
| `commercial/` | Confirmación escrita de precios vigentes, vigencia promocional, tallas, stock, 3 categorías pendientes, dominio oficial (`siteUrl`), WhatsApp Business (`573XXXXXXXXX`), redes sociales y textos de *La Marca* / *Nuestro Oficio* | Prohibido inventar campos; toda actualización debe quedar trazada en `docs/`. |
| `legal/` | Razón social/NIT, política de privacidad y habeas data (Ley 1581), condiciones de envío, garantías, cambios y derecho de retracto (Ley 1480) | Requiere validación humana jurídica/comercial previa a `CHZ-08`. |
