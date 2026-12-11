# Regresión — CHZ-07

Las suites históricas se ejecutaron contra `http://127.0.0.1:4173` escribiendo copias en `evidence/chz-07/regression-chz0{3,4,5,6}/`. Los directorios históricos `evidence/chz-03-r1`, `chz-04`, `chz-05`, `chz-05-r1`, `chz-06` no se usaron como destino de esta corrida.

| Suite | EXIT | Notas |
|---|---|---|
| browser-qa-chz03 | 0 | Motion Engine |
| browser-qa-chz04 | 0 | Catálogo 22 |
| browser-qa-chz05 | 0 | Bolsa / overflow / B19 |
| browser-qa-chz06 | 0 | SEO noindex / 404 |
| validate-catalog | 0 | Precios documentales |
| validate-bag | 0 | Casos A–D en Node |
| validate-seo | 0 | 27 páginas |

```text
CATALOG_REGRESSION: PASS
SHOPPING_BAG_REGRESSION: PASS
MOTION_ENGINE_REGRESSION: PASS
SEO_REGRESSION: PASS
```

Precios no modificados. `siteUrl` sigue `null`. WhatsApp sigue deshabilitado.
