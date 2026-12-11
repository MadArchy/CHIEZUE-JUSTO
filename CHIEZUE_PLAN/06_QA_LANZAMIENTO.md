# QA, criterios de aceptación y lanzamiento *(Archivo original — Ver versión vigente en `docs/06_QA_LANZAMIENTO.md`)*

> **Registro de sustitución (`CHZ-00-R1`):** Documento consolidado y actualizado en [`../docs/06_QA_LANZAMIENTO.md`](../docs/06_QA_LANZAMIENTO.md) conforme a [`../docs/ADR-002.md`](../docs/ADR-002.md).

## Matriz de pruebas
| ID | Prueba | Criterio |
|---|---|---|
| A01 | Diseño | Imagen aprobada traducida a UI; logo real; aprobación humana |
| A02 | Responsive | 360, 390, 768, 1024, 1440 px sin overflow; Chrome/Firefox/Safari cuando disponibles |
| A03 | Hero | 4 escenas, flechas, puntos, teclado, touch, clics rápidos sin desincronización |
| A04 | Accesibilidad | navegación por teclado, foco visible, textos alternativos, contraste WCAG AA, reduced motion |
| A05 | Catálogo | 22 fichas, 8 familias, nombres/materiales/precios cotejados, slugs únicos |
| A06 | Compra | bolsa, cantidades, total, mensaje WhatsApp correcto, sin falsa confirmación |
| A07 | SEO | 200 por URL, 404 real, canonical, metadata, sitemap y robots correctos, JSON-LD válido |
| A08 | Rendimiento | objetivo LCP <=2.5 s, INP <=200 ms, CLS <=0.1 al percentil 75 con datos reales cuando disponibles; Lighthouse móvil como aproximación de laboratorio |
| A09 | Seguridad | sin secretos expuestos, HTTPS, dependencias revisadas, permisos mínimos |
| A10 | Legal | identidad, condiciones, datos y promociones aprobados por responsable |
| A11 | Operación | CI verde, rollback probado en preview, responsable de soporte |
| A12 | Social | enlaces oficiales y vistas previas correctas |

Objetivos adicionales propuestos: JS inicial comprimido <=250 KB como presupuesto a revisar, hero móvil <=350 KB si calidad lo permite; evitar 3D inicial. Lighthouse accesibilidad y SEO >=95 como objetivo orientativo, no prueba de conformidad completa.

## Checklist GO/NO-GO
- [ ] Todas las pruebas críticas PASS con evidencia y SHA.
- [ ] Fotografías y logo oficiales autorizados; sin productos ilustrativos publicados.
- [ ] Precios vigentes, tallas/stock o consulta claramente indicados.
- [ ] Número WhatsApp y dominio bajo control de empresa.
- [ ] Políticas revisadas; analítica configurada conforme a privacidad.
- [ ] Hosting, DNS, HTTPS y recuperación validados.
- [ ] Aprobación humana explícita de publicación.

Después de despliegue: verificar URLs públicas desde dispositivo externo, probar contacto, comprobar canonical y sitemap, enviar a Search Console, registrar fecha y versión. Revisar errores e indexación semanalmente el primer mes. Si fallo crítico de catálogo, seguridad o contacto, restaurar versión anterior. No afirmar indexación hasta comprobarla.
