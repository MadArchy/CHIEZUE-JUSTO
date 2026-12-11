# Plan Técnico de Publicación (`CHZ-08`) — CHIEZUE

**Estado:** `PREPARED_BUT_NOT_AUTHORIZED` *(Solo documentación; sin contratación de servicios, sin configuración DNS y sin despliegue ejecutado)*  
**Prerrequisito obligatorio:** Superar todos los bloqueos de [`docs/PRELAUNCH-CHECKLIST.md`](PRELAUNCH-CHECKLIST.md) y obtener `PUBLICATION_READINESS: READY` + `AUTHORIZE_CHZ_PRODUCTION_DEPLOY`.

---

## 1. Evaluación de Alternativas de Alojamiento Estático (`ADR-002`)

El sitio funciona 100 % con HTML5, CSS3 y JavaScript Vanilla ES Modules sin servidor de aplicación ni compilación obligatoria:

| Alternativa | Costo base MVP | Ventajas para CHIEZUE | Consideraciones / Cabeceras |
|---|---|---|---|
| **Cloudflare Pages** *(Recomendada costo/seguridad)* | Tier gratuito amplio (ancho de banda ilimitado en plan Free) | Red CDN global (incluida baja latencia en Colombia), TLS/SSL automático, archivo `_headers` nativo para CSP/HSTS, rollback instantáneo por deploy. | No requiere cuenta Node en runtime; sirve el output exacto de `build-public-package --publish`. |
| **Netlify** | Plan Starter gratuito (límites mensuales de ancho de banda) | Soporte nativo de `_headers` y `_redirects` (incluyendo `404.html`), despliegues atómicos con rollback de 1 clic. | Verificar consumo mensual si hay alto tráfico de fotografía macro en alta resolución. |
| **GitHub Pages + Cloudflare** | Gratuito | Repositorio directo o rama `gh-pages` con paquete compilado limpio. | GitHub Pages por sí solo no permite personalizar todas las cabeceras HTTP (`CSP`, `Permissions-Policy`); requiere proxy Cloudflare delante para cabeceras y HSTS. |
| **Firebase Hosting** | Plan Spark gratuito (límite de transferencia/almacenamiento) | Integración directa con ecosistema Google y configuración de `headers` en `firebase.json`. | Aceptable si el equipo prefiere consola Google/Firebase; revisar cuotas de transferencia en plan Spark. |

---

## 2. Procedimiento Paso a Paso de Despliegue Futuro

### Paso 1 — Configuración de Dominio y DNS
1. Registrar o verificar titularidad del dominio oficial con el propietario (`DAT-02`).
2. Configurar registros DNS en el proveedor autorizado:
   - Registro `CNAME` o `ALIAS`/`ANAME` raíz (`@`) y `www` apuntando al endpoint del proveedor estático elegido.
   - Definir redirección `301` única hacia el host canónico elegido (por ejemplo, `https://dominio.tld/` o `https://www.dominio.tld/`) evitando contenido duplicado con/sin `www`.
3. Provisionar certificado TLS/HTTPS automático y forzar redirección HTTP → HTTPS.

### Paso 2 — Cabeceras de Seguridad Obligatorias (`_headers` / Hosting Config)
Configurar en la raíz del paquete publicado las cabeceras verificadas en laboratorio (`CHZ-07`):
- `Content-Security-Policy: default-src 'self'; img-src 'self' data:; style-src 'self'; script-src 'self'; font-src 'self'; connect-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'`
- `Strict-Transport-Security: max-age=31536000; includeSubDomains` *(activar gradualmente tras confirmar TLS estable)*
- `X-Content-Type-Options: nosniff`
- `X-Frame-Options: DENY`
- `Referrer-Policy: strict-origin-when-cross-origin`
- `Permissions-Policy: camera=(), microphone=(), geolocation=()`

### Paso 3 — Generación del Paquete Público Autorizado
1. Actualizar `data/site-config.json` (`siteUrl`, `environment: "production"`, `publicationApproved: true`, `indexingEnabled: true`, `visualApproval: true`) y `data/commerce-config.json` (`whatsappNumber`, `whatsappEnabled: true`, `whatsappConfirmed: true`) solo tras aprobación humana.
2. Generar SEO definitivo (`canonical` en las 25 páginas indexables, `sitemap.xml` con 25 URLs, `robots.txt` productivo permitiendo rastreo de catálogo/fichas y manteniendo `bolsa.html` en `noindex`, más `JSON-LD` verificado sin datos ficticios).
3. Ejecutar `node tests/check-publication-readiness.mjs` → confirmar `READY` (`0` bloqueos).
4. Ejecutar `node scripts/build-public-package.mjs --publish --out dist-public` → verificar hash SHA-256 del paquete generado y ausencia total de `.git/`, `docs/`, `tests/`, `evidence/`, `referencias/`, `scripts/`, `assets/visual/generated/` y placeholders.

### Paso 4 — Despliegue y Verificación HTTP Post-Publicación
1. Subir **exclusivamente** el contenido de `dist-public/` al proveedor estático autorizado.
2. Verificar vía HTTP sobre el dominio real:
   - `200 OK` en `/`, `/joyeria.html`, `/colecciones.html`, `/bolsa.html` y las `22` URLs de `/productos/*.html`.
   - `200 OK` en `/sitemap.xml` y `/robots.txt` (y ausencia de archivos privados: `/docs/`, `/tests/`, `/referencias/`, `/.git/` deben responder `404`).
   - Respuesta `404` real para rutas inexistentes sirviendo `404.html`.
   - Confirmar presencia de cabeceras de seguridad y ausencia de errores de consola/CSP.
   - Ejecutar Lighthouse / PageSpeed Insights real sobre `/` y una ficha `/productos/...` con las fotografías finales.

### Paso 5 — Procedimiento de Rollback
1. En caso de defecto visual, caída de activo, error comercial o fallo de enlace tras desplegar:
   - **Opción inmediata (< 1 minuto):** activar el rollback de despliegue anterior en el panel de Cloudflare Pages / Netlify / Firebase Hosting (si aplica) o deshabilitar temporalmente la indexación (`noindex`) si el sitio es nuevo.
   - **En código fuente:** revertir el commit o corregir en rama dedicada, regenerar paquete tras re-auditoría y volver a publicar solo con nueva aprobación humana.
