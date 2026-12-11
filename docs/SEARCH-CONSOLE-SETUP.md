# Google Search Console — instrucciones futuras (no ejecutadas)

**SEARCH_CONSOLE:** `NOT_CONFIGURED`  
Este documento no verifica propiedades ni modifica DNS.

1. Confirmar el dominio oficial con el Responsable Humano. No asumir `chiezue.co`.
2. Crear una propiedad de dominio (o URL-prefix HTTPS) con la cuenta de la empresa.
3. Verificar titularidad (registro DNS TXT u otro método oficial).
4. Publicar solo tras `AUTHORIZE_CHZ_PRODUCTION_DEPLOY`, con `indexingEnabled: true` y `siteUrl` HTTPS.
5. Generar `sitemap.xml` mediante `node scripts/generate-sitemap.mjs` cuando la configuración productiva sea válida.
6. Enviar el sitemap en Search Console.
7. Inspeccionar `index.html`, `colecciones.html` y fichas de muestra.
8. Seguir cobertura, errores y rendimiento. La indexación no está garantizada.

No iniciar sesión, no crear registros DNS y no afirmar que CHIEZUE está registrado.
