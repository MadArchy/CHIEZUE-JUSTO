# Especificación de la bolsa de consulta CHIEZUE

**Fase:** `CHZ-05`  
**Clave LocalStorage:** `chiezue:bag:v1`  
**Fuente comercial:** únicamente `data/products.json`  
**Configuración de canal:** `data/commerce-config.json`

## Contratos públicos

| Símbolo | Módulo | Uso |
|---|---|---|
| `createBagStore` / `BAG_STORAGE_KEY` | `js/bag/store.js` | Persistencia versionada, fusión de líneas idénticas, rechazo de JSON corrupto |
| `lineAmount` / `subtotal` / `formatCop` / `MAX_LINE_QUANTITY` | `js/bag/calculator.js` | Enteros COP; tope técnico `20` (no es stock) |
| `hydrateLines` / `buildQuoteText` | `js/commerce/quote-builder.js` | Hidratación desde catálogo y texto de cotización |
| `isWhatsAppEnabled` / `buildWhatsAppUrl` / `validateWhatsAppNumber` | `js/commerce/whatsapp.js` | Enlace `wa.me` solo con número confirmado y habilitado |
| `initBag` | `js/bag/init.js` | UI: indicador, drawer `<dialog>`, página `bolsa.html` |

No hay un segundo catálogo. Los precios no se persisten en LocalStorage.

## Esquema persistido (versión 1)

```json
{
  "version": 1,
  "items": [
    {
      "productId": "anillo-flor-de-frailejon",
      "quantity": 1,
      "variantId": null,
      "size": null
    }
  ]
}
```

Campos prohibidos como datos definitivos: precios, disponibilidad, textos comerciales, fotos, datos personales, teléfonos, direcciones, pago.

Hoy no hay tallas ni variantes confirmadas. Una línea con `size` o `variantId` distintos de `null` se descarta al hidratar.

## Validación al cargar

- JSON inválido o `version` distinta de `1` → estado vacío, la app no se bloquea.
- `productId` vacío o con `<`/`>` → se omite.
- Cantidad: entero `1…20`. Cero elimina la línea. Negativos, decimales, `NaN`, `Infinity` y excesos se rechazan.
- Si LocalStorage no está disponible o lanza, la bolsa vive en memoria de la pestaña.

## Hidratación comercial

Al pintar y al cotizar se lee `products.json`:

- producto inexistente → aviso, se excluye del subtotal;
- `currency !== "COP"` → se excluye;
- `unitPrice` = `launchPrice` documental vigente en JSON (no el valor que un atacante haya puesto en storage);
- talla mostrada: «por confirmar»;
- disponibilidad mostrada: «por confirmar».

Si falla la carga de `products.json`, no se generan cotizaciones con importes.

## Cálculo

Importe de línea = `launchPrice × quantity` (enteros).  
Subtotal = suma de importes.  
No hay envío, impuestos, comisiones ni descuentos extra.  
La vigencia de `launchPrice` no está confirmada; el subtotal no es un total exigible.

## Evento entre pestañas

`window` «storage» sobre `chiezue:bag:v1`. No hay transacciones distribuidas: la última escritura gana. Dos pestañas que escriben a la vez pueden perder una de las actualizaciones.

## WhatsApp

`whatsappNumber: null`, `whatsappEnabled: false`, `whatsappConfirmed: false` hasta autorización humana.  
Número sintético en pruebas: solo dígitos `10–15`. Un JSON válido no demuestra titularidad.

## Clipboard

La copia se declara exitosa solo si `navigator.clipboard.writeText` resuelve. En Chrome headless de este entorno quedó `NOT VERIFIABLE`.
