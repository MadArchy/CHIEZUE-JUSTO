# CHIEZUE — Immersive Jewelry Experience

Sitio estático de joyería de autor. Arquitectura vigente: **HTML5 semántico, CSS3 nativo y JavaScript Vanilla (ES Modules)** según [`docs/ADR-002.md`](docs/ADR-002.md).

No hay paso de compilación. No se usan React, Next.js, TypeScript, Tailwind, Bootstrap, jQuery ni GSAP.

## Ejecución local

Desde la raíz del repositorio:

```bash
node tests/dev-server.mjs
```

Luego abra `http://127.0.0.1:4173/`.

También sirve cualquier servidor HTTP estático (`npx --yes serve .`). Los módulos ES no deben abrirse como `file://`.

Las páginas de catálogo se regeneran desde JSON:

```bash
node scripts/generate-catalog-pages.mjs
```

No es un paso de compilación de producción: el sitio se sirve con los HTML ya generados.

## Fase actual

`CHZ-05` — bolsa de consulta local y flujo de cotización (`feat/chz-05-shopping-bag-whatsapp`). WhatsApp permanece deshabilitado sin número oficial.

Las fotografías oficiales no están en el repositorio. Las siluetas son placeholders `NO PUBLICABLE`.

Las fotografías, el logo oficial SVG y el número de WhatsApp están pendientes. Los marcadores visuales llevan `data-placeholder="true"` y la etiqueta **NO PUBLICABLE**.

## Documentación

Ver [`docs/README.md`](docs/README.md).
