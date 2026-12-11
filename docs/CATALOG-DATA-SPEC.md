# Especificación de datos del catálogo Amanecer

**Fuente primaria usada:** [`docs/07_CATALOGO.md`](07_CATALOGO.md)  
**PDF original:** `referencias/catalogo-amanecer.pdf` — **ausente**  
**Archivos:** `data/products.json` (fuente comercial), `data/collections.json` (8 familias), `data/scenes.json` (atmósfera; precios derivados y validados contra products.json)

## Esquema de producto

| Campo | Uso |
|---|---|
| `id` / `slug` | Identificador técnico estable (no es SKU comercial) |
| `sku` | `null` hasta existir referencia oficial |
| `name` | Nombre documental |
| `collectionId` | `amanecer` |
| `familyId` | Familia artística |
| `categoryId` / `categoryStatus` | Categoría comercial; `pending_confirmation` en tres piezas |
| `description` / `descriptionStatus` | Texto solo si está documentado en escena; resto pendiente de PDF |
| `materials` / `materialsStatus` | Solo 4 piezas con material de escena |
| `regularPrice` / `launchPrice` / `currency` | COP documentales |
| `promotionStatus` | siempre `unconfirmed` |
| `availability` | `unknown` |
| `sizes` | `[]` |
| `images` / `imageStatus` | placeholders `NO PUBLICABLE` |
| `relatedProductIds` | Familia, luego categoría confirmada |
| `publicationStatus` | `prototype_not_publicable` |

## Familias

1. Flores del páramo  
2. Jardín en las manos  
3. Agua que renueva  
4. Hojas que despiertan  
5. La luz del sol  
6. La luna que permanece en el amanecer  
7. La forma del metal  
8. La huella de las manos  

Descripciones de familia: `null` + `descriptionStatus: pending_pdf_transcription`.

## Categorías pendientes

- Peces corriente de montaña  
- Peces corriente de montaña dorados  
- Hojas monstera dorada  

Permanece visibles en su familia. `categoryId: null`.

## Discrepancia aritmética conocida

`07_CATALOGO.md` registra que el beneficio impreso de flor de frailejón puede diferir 1 COP (51609 calculado vs 51610 impreso). No se alteran precios. No se publican porcentajes.

## Escenas

`productId` de origen/reflejo/cosmos/luz coincide con cuatro slugs. El controlador hidrata nombre, material y precios desde `products.json` (`js/catalog/hydrate-scene.js`). `scenes.json` conserva copias derivadas para fallback y el validador exige igualdad.
