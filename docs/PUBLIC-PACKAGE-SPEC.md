# Empaquetado público — CHIEZUE

**Fase:** `CHZ-07`  
**Script:** `scripts/build-public-package.mjs`  
**Módulo:** `js/packaging/public-package.js`

## Modos

| Modo | Flag | Comportamiento |
|---|---|---|
| QA local | (predeterminado) | Copia runtime a un directorio temporal no publicable. Conserva `noindex`, WhatsApp deshabilitado y placeholders identificados. Genera `package-manifest.json` con SHA-256. |
| Publicación | `--publish` | Rechaza si `PUBLICATION_READINESS_STATUS !== READY`. **No se ejecuta sobre el workspace real en CHZ-07.** Solo se prueba con datos sintéticos aislados. |

```text
node scripts/build-public-package.mjs
node scripts/build-public-package.mjs --dest=.public-qa
node scripts/build-public-package.mjs --publish
```

Un control local no sustituye `AUTHORIZE_CHZ_PRODUCTION_DEPLOY` ni las restricciones del alojamiento.

## Inclusión (dependencias reales de ejecución)

- `index.html`, `joyeria.html`, `colecciones.html`, `bolsa.html`, `404.html`
- `productos/*.html` (22)
- `css/` de ejecución
- `js/` de ejecución (`main`, `bag`, `catalog`, `commerce`, `motion`, `scenes`)
- `assets/` presentes (hoy placeholders `NO PUBLICABLE`)
- `data/products.json`, `data/collections.json`, `data/scenes.json`, `data/commerce-config.json`, `data/site-config.json`
- `robots.txt` del entorno actual (`Disallow: /`)

## Exclusión obligatoria

`.git`, `.env*`, `docs/`, `tests/`, `evidence/`, `referencias/`, `scripts/`, `node_modules/`, `js/seo/`, `js/packaging/`, informes, PDF/MP4 de referencia, mapas, logs.

`robots.txt` no es control de acceso. El empaquetador aplica las exclusiones en el sistema de archivos.

## Seguridad de rutas

- Rechazo de `..`, nulos y destinos fuera del directorio del paquete.
- `lstat`: no se siguen symlinks ni junctions.
- No se borra un destino arbitrario: el CLI crea/copia; las pruebas limpian solo directorios temporales conocidos.

## Integridad

Cada archivo copiado recibe `bytes` y `sha256`. El `fingerprint` del manifiesto es SHA-256 de `file:hash` concatenados.
