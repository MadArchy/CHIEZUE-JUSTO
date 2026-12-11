# Informe de seguridad — CHZ-07

**Workspace:** `C:\Users\user\Desktop\pagina para justo`  
**Rama:** `feat/chz-07-integral-qa-security-performance`  
**No se afirman ausencia universal de vulnerabilidades.**

## F05-05 — Fetch.failRequest (inducido)

CDP `Fetch.enable` + `Fetch.failRequest` sobre `products.json` / `commerce-config.json` y `scenes.json`.

| Recurso | Resultado |
|---|---|
| `data/products.json` + `commerce-config.json` en bolsa | Sin subtotal inventado. Cotización bloqueada. WhatsApp sin `href`. Nota de catálogo no disponible. |
| `data/scenes.json` en portada | Navegación y `h1` presentes. Motor en `ready` con fallback de escenas embebidas. |

Fallos **inducidos**, no incidentes de red reales.

## Entradas

| Superficie | Resultado |
|---|---|
| Búsqueda | Valor en `input`; coincidencia textual (`normalizeText`). Sin `innerHTML`. |
| Query params | Filtros locales; canonical futuro sin query (`js/seo/canonical.js`). |
| IDs / cantidades | Store rechaza `<>` , negativos y > 20. |
| LocalStorage | Solo `version`, `productId`, `quantity`. Precios no son fuente de verdad. |
| JSON corrupto | Bolsa vacía. |
| WhatsApp | Live: `null` / `false`. Sintético aislado: solo `https://wa.me/` + dígitos. |
| Overflow numérico | `lineAmount` lanza si supera `MAX_SAFE_INTEGER`. |

## Almacenamiento

No se persisten datos personales, pagos, credenciales, tokens, direcciones ni teléfonos de compradores. Limitación: un actor con acceso al origen puede editar `chiezue:bag:v1`; el catálogo JSON sigue siendo la fuente de precios.

## Publicación (`F06-01`)

`evaluatePublicationReadiness` deriva `READY` solo si `blocks.length === 0`. El workspace real permanece `BLOCKED` (11 bloqueos). Flipping de booleanos aislados no produce `READY`.

Huella `candidateFingerprint` SHA-256; aprobación con huella distinta → `STALE_APPROVAL_FINGERPRINT`.

## Empaquetado (`F06-03`)

QA: 74 archivos, fingerprint `57e3bac56397f3bc6a06fefc651bb0cdcc037b6dbfd8eed4bf70bf0993d63e1e`. Excluye `docs/`, `tests/`, `evidence/`, `referencias/`, `scripts/`, `.env`, `js/seo`, `js/packaging`. `--publish` rechazado en el proyecto real.

## Cabeceras (laboratorio)

`tests/dev-server.mjs` con `CHIEZUE_SECURITY_HEADERS=1`: `Content-Security-Policy`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, `X-Frame-Options: DENY`.  
**No se afirma que el hosting futuro las aplique.** HSTS corresponde a HTTPS productivo (`CHZ-08`).

## Exposición en el candidato QA

Escaneo limitado del paquete QA: sin `.env`, sin `docs/`, sin informes. Placeholders y rutas relativas de prototipo sí viajan (esperado mientras `NO PUBLICABLE`). No se copian secretos completos a este informe.

## Hallazgos

| ID | Sev | Estado |
|---|---|---|
| F05-05 | P2 histórico | Cerrado con evidencia inducida |
| F06-01 | P2 | Cerrado (guard dinámico) |
| F06-02 | P2 | Cerrado (mutaciones tmp) |
| F06-03 | P2 | Cerrado (empaquetador + pruebas) |
| F06-04 | P3 | Cerrado (canonical sin query) |

Ningún P0/P1 técnico abierto de seguridad de aplicación. Bloqueos comerciales de publicación permanecen.
