# CHZ-01 — Registro de Hallazgos (`CHZ-01-FINDINGS`)

- **Autorización:** `AUTHORIZE_CHZ_01_TEXT_ONLY_AUDIT`
- **Fecha:** 2026-12-11
- **Rama / HEAD auditado:** `feat/chz-01-design` @ `f5bea55ab4aa580d8219dfa2dbb269546bbfc142` (`1a98b2603e8c354640db39fad3eba65ef537789d`)

---

## 1. Resumen Cuantitativo por Severidad

| Severidad | Cantidad | Alcance |
|---|---|---|
| **Crítico** | `0` | Ninguno detectado en la auditoría técnica de `CHZ-01` |
| **Alto (código `CHZ-01`)** | `0` | Ninguno detectado en revisión estática |
| **Alto (heredado de proyecto)** | `2` | `F00-01`, `F00-04` (bloquean `CHZ-06`, no bloquean prototipo `CHZ-01`) |
| **Medio** | `5` | `F01-T01`, `F01-T02`, `F01-T03`, `F01-T04`, `F01-T05` |
| **Bajo** | `1` | `F01-T06` |
| **Operativo (recuperación)** | `1` | `F01-T07` |
| **Bloqueo QA Visual (`NOT RUN`)** | `1` | `F01-V01` (`VISUAL_QA: PENDING`) |

---

## 2. Hallazgos Técnicos de `CHZ-01`

### `F01-T01` — Contraste insuficiente en etiqueta provisional de marca (`.brand-note`)
- **Severidad:** Medio
- **Categoría:** Accesibilidad (WCAG 2.1 AA)
- **Ubicación:** `css/layout.css:38-44`, `index.html:24`, `404.html:20`
- **Evidencia:** `.brand-note` utiliza `color: var(--color-amethyst)` (`#80647D`) a `font-size: 0.58rem` sobre `--color-bg` (`#211B1E`). El ratio calculado es **`3.26:1`**, inferior al mínimo WCAG 2.1 AA para texto normal (`4.5:1`).
- **Impacto:** Dificulta la lectura de la advertencia `Identidad provisional · NO PUBLICABLE` para usuarios con baja visión.
- **Acción recomendada:** Usar `--color-text-muted` (`#D4C4B5`, `9.97:1`) o `--color-accent` (`#C9A17E`, `7.16:1`) y ajustar tamaño mínimo legible (`>= 0.75rem`) si el diseño lo permite.
- **¿Bloquea `CHZ-01` técnico?:** No. **¿Bloquea `CHZ-06`?:** No (la etiqueta desaparece al integrar el logo oficial).

### `F01-T02` — Detalles de layout y robustez de navegación accesible
- **Severidad:** Medio
- **Categoría:** CSS Responsive / Accesibilidad
- **Ubicación:** `css/layout.css:148-154`, `css/layout.css:171-179`, `js/main.js:9-54`
- **Evidencia:**
  1. `css/layout.css:174` declara `grid-column: 3;` sobre `.nav-toggle`, pero en `index.html:37-49` y `404.html:31-43` `.nav-toggle` es hijo flex de `.header-actions`, por lo que `grid-column` no surte efecto.
  2. `js/main.js` abre/cierra el menú y restaura foco con `Escape`, pero no restringe `Tab` dentro del menú abierto (focus trap) ni cierra al hacer clic fuera del panel.
  3. `.footer-nav a` (`css/layout.css:148-154`) define `min-height: auto; padding: 0.35rem 0;`, quedando por debajo del objetivo táctil de `44 px` en móvil.
- **Impacto:** Deuda menor de maquetación y ergonomía táctil/teclado.
- **Acción recomendada:** Limpiar regla huérfana `grid-column: 3` en `.nav-toggle` (aplicándola a `.header-actions` si procede), añadir cierre por clic fuera/trampa de foco básica y asegurar área táctil adecuada en `.footer-nav a` en `< 768 px`.
- **¿Bloquea `CHZ-01` técnico?:** No. **¿Bloquea `CHZ-06`?:** Recomendado resolver antes de `CHZ-05`.

### `F01-T03` — Preparación parcial para CHIEZUE Motion Engine 1.0 (`CHZ-02`) y selector CSS inactivo en galería
- **Severidad:** Medio
- **Categoría:** Preparación `CHZ-02` / CSS
- **Ubicación:** `css/tokens.css:63-77`, `css/pages/home.css:265-267`, `index.html:98-108`, `js/main.js:70-74`
- **Evidencia:**
  1. `css/tokens.css:63-77` define `--scene-glow` para `[data-scene="frailejon|laguna|luna|sol"]`, pero `css/pages/home.css` nunca referencia `var(--scene-glow)`.
  2. Los botones `.scene-arrow` y `.scene-dot` (`index.html:98-107`) son interactivos y enfocables sin `disabled`/`aria-disabled="true"` ni hooks `data-scene-prev`/`data-scene-next`/`data-scene-index`, y al pulsarlos no producen respuesta ni actualizan `[data-scene-live]`.
  3. `css/pages/home.css:265-267` define `.gallery-media svg { width: 48%; }`, pero las tarjetas de `index.html:137,146,155,164` usan `<img src="...placeholder.svg">`, por lo que esa regla no aplica.
- **Impacto:** Riesgo de confusión para usuarios que pulsen los controles en el prototipo estático y ajuste pendiente de selectores para `CHZ-02`.
- **Acción recomendada:** Conectar `var(--scene-glow)` en `.hero`, definir hooks `data-scene-*` y estado explícito de controles en `CHZ-02` (o `aria-disabled` en prototipo estático), y cambiar `.gallery-media svg` a `.gallery-media img, .gallery-media svg`.
- **¿Bloquea `CHZ-01` técnico?:** No. **¿Bloquea `CHZ-06`?:** Sí si quedaran controles sin comportamiento en `CHZ-02`.

### `F01-T04` — Consistencia de marcado en placeholders de marca y footer
- **Severidad:** Medio
- **Categoría:** Higiene de Placeholders
- **Ubicación:** `assets/icons/logo-chiezue.placeholder.svg`, `index.html:212-216`, `404.html:60-63`
- **Evidencia:**
  1. `assets/icons/logo-chiezue.placeholder.svg` existe en disco pero no está referenciado en `index.html` ni en `404.html` (que usan `<span class="brand-mark">Chiezue</span>`).
  2. `.footer-brand` en `index.html:212-216` y `404.html:60-63` usa la marca tipográfica provisional sin `data-placeholder="true"` (y `404.html` omite el texto `NO PUBLICABLE` en su footer).
- **Impacto:** La búsqueda automática de `data-placeholder="true"` rumbo a `CHZ-06` no detectaría el marcador del footer si no se sustituye explícitamente.
- **Acción recomendada:** Añadir `data-placeholder="true"` en `.footer-brand` (o referenciar `logo-chiezue.placeholder.svg` con `data-placeholder="true"`) y homogeneizar el aviso en `404.html`.
- **¿Bloquea `CHZ-01` técnico?:** No. **¿Bloquea `CHZ-06`?:** El logo real SVG (`AST-04`) sí bloquea `CHZ-06`.

### `F01-T05` — Cobertura limitada de scripts de validación y reporte de implementación ausente
- **Severidad:** Medio
- **Categoría:** Tooling QA / Documentación
- **Ubicación:** `tests/check-stack.mjs`, `tests/check-markup.mjs`, `tests/dev-server.mjs:32`, `docs/`
- **Evidencia:**
  1. `docs/CHZ-01-IMPLEMENTATION-REPORT.md` no fue creado (la entrega solo se resumió en `docs/status.md`).
  2. `tests/check-stack.mjs` solo escanea 8 archivos (`css`, `js`, `index.html`, `404.html`) y no verifica `typescript`, `tailwind`, `jsx`, `package.json` ni `assets/`.
  3. `tests/check-markup.mjs` solo valida `index.html` y omite `404.html`.
  4. `tests/dev-server.mjs:32` valida `!filePath.startsWith(root)` sin exigir separador (`path.sep`) tras `root` (hardening menor de path traversal entre directorios hermanos con mismo prefijo).
- **Impacto:** Falsos negativos potenciales en validaciones automáticas locales y falta de informe separado de implementación.
- **Acción recomendada:** Ampliar cobertura en `check-stack.mjs` y `check-markup.mjs` en la fase de mantenimiento/QA correspondiente y normalizar el prefijo de `root` en `dev-server.mjs`.
- **¿Bloquea `CHZ-01` técnico?:** No. **¿Bloquea `CHZ-06`?:** Recomendado endurecer antes de `CHZ-05`.

### `F01-T06` — Enlaces a vistas futuras, dato geográfico sin confirmar y sincronización de estado en docs
- **Severidad:** Bajo
- **Categoría:** Alcance `CHZ-01` / Trazabilidad documental
- **Ubicación:** `index.html:29-34,38,91-92,116-119,131,135,200,214,219-224`, `docs/ROADMAP.md:14`, `docs/CHZ-01-TICKET.md:7`
- **Evidencia:**
  1. Los enlaces a `colecciones.html`, `joyeria.html`, `nuestro-oficio.html`, `la-marca.html`, `contacto.html` y `bolsa.html` conducen actualmente a `404.html` (propio del alcance exclusivo de portada en `CHZ-01`).
  2. `index.html:214` incluye `"Bogotá, Colombia."` no confirmado aún en `DAT-04`.
  3. `docs/ROADMAP.md:14` y `docs/CHZ-01-TICKET.md:7` mantienen `AWAITING_HUMAN_AUTHORIZATION` mientras `docs/status.md:20` ya registra `IMPLEMENTED`.
- **Acción recomendada:** Confirmar domicilio comercial en `DAT-04` (`CHZ-04`) y sincronizar estado documental al aprobar el merge de `CHZ-01`.
- **¿Bloquea `CHZ-01` técnico?:** No.

---

## 3. Hallazgo Operativo de Recuperación

### `F01-T07` — Procesos residuales activos de la sesión previa
- **Severidad:** Operativo (informativo)
- **Ubicación:** Sistema local (`node.exe` PID `17616`, `powershell.exe` PID `20452`)
- **Evidencia:** El servidor `tests/dev-server.mjs` (PID `17616`) permanece escuchando en `127.0.0.1:4173` y un proceso `powershell.exe` (PID `20452`) sigue activo desde las `11:34:59`. No se terminaron automáticamente durante la recuperación.
- **Acción recomendada:** Cerrar manualmente ambos procesos cuando ya no se requiera el servidor local en el puerto `4173`.

---

## 4. Bloqueo de Cierre Visual y Dependencias Heredadas

### `F01-V01` — QA Visual y Verificación en Navegador Real (`NOT RUN`)
- **Severidad:** Pendiente bloqueante para aprobación final de merge (`VISUAL_QA: PENDING`)
- **Evidencia:** Todas las comprobaciones dependientes de renderizado gráfico, capturas, cálculo real de `scrollWidth <= innerWidth` en `360/390/768/1024/1440 px`, consola JS en navegador e interacción real permanecen **`NOT RUN`** por las restricciones de auditoría exclusivamente textual (`AUTHORIZE_CHZ_01_TEXT_ONLY_AUDIT`).
- **¿Bloquea `CHZ-01` técnico?:** No (`TECHNICAL_AUDIT_PASS`). **¿Bloquea `APPROVE_CHZ_01_MERGE`?:** Sí, salvo dispensa explícita del Responsable Humano tras ejecutar QA visual.

### `F00-01` — Carpeta `referencias/` inexistente *(heredado)*
- **Severidad:** Alto (heredado)
- **Impacto:** Impide validar fidelidad visual de `CHZ-01` contra `AST-02` y bloquea transcripción real de `CHZ-03` (`AST-01`) y publicación (`CHZ-06`).

### `F00-04` — Activos reales y datos comerciales pendientes *(heredado)*
- **Severidad:** Alto (heredado)
- **Impacto:** Impide eliminar placeholders `NO PUBLICABLE` y activar CTA de WhatsApp (`DAT-01` a `DAT-06`, `AST-04` a `AST-06`). Bloquea `CHZ-06`.
