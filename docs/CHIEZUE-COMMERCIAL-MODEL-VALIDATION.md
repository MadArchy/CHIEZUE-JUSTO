# CHIEZUE — Validación del Modelo Financiero y Operativo (`COM-MOD-V2`)

**Autorización:** `AUTHORIZE_CHZ_COMMERCIAL_FINANCIAL_MODEL_CORRECTION`  
**Rama:** `feat/chz-visual-master-experience` · **SHA base:** `909736d11815c2130b897da895e910c6e64c89a7`  
**Libro validado:** [`docs/CHIEZUE-COMMERCIAL-MANAGEMENT.xlsx`](CHIEZUE-COMMERCIAL-MANAGEMENT.xlsx) *(8 hojas, 22 productos reales, 2.511 fórmulas clásicas compatibles)*  
**Respaldo v1.0 preservado (fuera de paquete público):** [`referencias/backups/CHIEZUE-COMMERCIAL-MANAGEMENT.v1.0.backup.xlsx`](../referencias/backups/CHIEZUE-COMMERCIAL-MANAGEMENT.v1.0.backup.xlsx)  
**Motor de recálculo ejecutado:** **Microsoft Excel 16.0** (`CalculateFullRebuild` vía COM automatizado, `0` errores de fórmula en todo el libro).

---

## 1. Hallazgos Corregidos (`H-01` a `H-08`) y Protecciones Adicionales

| Hallazgo | Causa en v1.0 | Corrección implementada en v2.0 |
|---|---|---|
| **H-01 (Duplicación de costos)** | `SUM(J:P)` sumaba materiales, mano de obra y fabricación integral simultáneamente. | Columna `J` **Modalidad de costeo** mutuamente excluyente (`Fabricación propia desglosada`, `Fabricación integral`, `Adquisición a terceros`, `PENDIENTE`). La fórmula de costo variable total (`S`) suma únicamente los campos propios de la modalidad; si detecta valores positivos en columnas incompatibles marca `REVISAR_DUPLICIDAD` y bloquea el cálculo. |
| **H-02 (Validación de completitud)** | Costos desconocidos o parciales podían generar márgenes parciales o falsos. | Columna `R` **Completitud financiera** diferencia celda vacía (`ISNUMBER=FALSE` = desconocido) de `0` (`ISNUMBER=TRUE` = confirmado que no aplica). Solo cuando `R="COMPLETO"` (precio confirmado `>0`, `N:Q` completos y modalidad sin duplicidad) se calculan Margen COP (`T`), Margen `%` (`U`) y CAC máximo (`V`). |
| **H-03 (Consolidación financiera)** | Promedios de categoría/familia podían mezclar subconjuntos distintos de precio y costo. | `Costos y Rentabilidad` añade **Cobertura financiera** (`Completos / Total`) y restringe `AVERAGEIFS` de precio confirmado, costo variable y margen estrictamente a `R="COMPLETO"`. Costos fijos diferencian rubros esenciales (`Estado costos fijos = COMPLETO/INCOMPLETO`) y mantienen vacío el total completo hasta cubrir los 5 esenciales. |
| **H-04 (Pedidos cancelados y recaudo)** | `Control de Ventas` no filtraba cancelados/devueltos ni separaba efectivo recibido. | Columna `N` (`Estado comercial` incluye `Cancelado`, `Devuelto`) y columna `O` (`Estado de pago`: `Pago confirmado`, `Pendiente de pago`, `Parcial`, `Reembolsado`). Las líneas canceladas/devueltas se conservan para trazabilidad (`T=0`), pero quedan excluidas de facturación válida, unidades, margen, demanda, ticket, CAC y conversión. `Efectivo recibido` (`P`) exige `Pago confirmado`. |
| **H-05 (Pedidos, clientes y unidades)** | Una fila equivalía a una venta sin agrupar múltiples referencias por pedido ni cliente. | `Control de Ventas` opera a nivel **línea de pedido** (`ID Línea`, `ID Pedido`, `ID Cliente`, `ID Prospecto`, `¿Cliente nuevo?`, `¿Atribuible pauta?`) con 4 auxiliares protegidas (`V:Y`) para contar **pedidos válidos únicos**, **clientes únicos**, **clientes nuevos** y **clientes nuevos atribuibles**. `Ticket promedio = Facturación válida / Pedidos válidos únicos`. `CAC atribuido` separado de `CAC aproximado`. |
| **H-06 (Resultados reales)** | `Simulador Financiero` col. `F` caía al precio documental de lanzamiento si faltaba confirmado. | Eliminada toda sustitución documental en `Simulador Financiero` col. `F`. Lee exclusivamente operaciones reales del periodo en `Indicadores` (permanece vacío hasta registrar ventas válidas). Referencia documental separada en fila 4. |
| **H-07 (Preservación histórica)** | `Control de Ventas` enlazaba costo directo con fórmula viva al portafolio. | Columna `Q` muestra el **Costo sugerido portafolio (ref. viva)**, mientras columna `R` (**Costo var. histórico FIJAR AL VENDER**) es un input independiente de solo lectura/escritura manual. El margen histórico (`S`) usa exclusivamente `R` y nunca cambia retroactivamente al variar costos futuros en `Portafolio`. |
| **H-08 (Periodos de análisis)** | Indicadores mezclaba históricos acumulados sin rango de fechas. | `Indicadores` exige `Fecha inicial` (`C5`) y `Fecha final` (`C6`) aplicados uniformemente a prospectos, cotizaciones, pedidos, unidades, facturación, efectivo, margen, demanda por pieza, publicidad, costos fijos, CAC y conversión. Separa `ROAS atribuido` de `MER (Facturación total / Publicidad total)`. |
| **Validaciones (§10)** | Filas limitadas a 50 y sin bloqueo de fórmulas. | Ampliado a **200 filas** en `Seguimiento de Prospectos` y `Control de Ventas`, validaciones numéricas (`>=0`, enteros `>=1`, tasas `0..1`), listas desplegables entre hojas verificadas y **protección de hoja sin contraseña** bloqueando todas las celdas con fórmula. |

---

## 2. Fórmulas Clave y Procedimiento Sin Macros (`H-07`)

- **Completitud (`Portafolio 22 Productos!R5`):**  
  `=IF(OR(AND(J5="Fabricación propia desglosada",ISNUMBER(M5),M5>0),AND(OR(J5="Fabricación integral",J5="Adquisición a terceros"),OR(AND(ISNUMBER(K5),K5>0),AND(ISNUMBER(L5),L5>0)))),"REVISAR_DUPLICIDAD",IF(AND(ISNUMBER(I5),I5>0,COUNT(N5:Q5)=4,OR(AND(J5="Fabricación propia desglosada",COUNT(K5:L5)=2),AND(OR(J5="Fabricación integral",J5="Adquisición a terceros"),ISNUMBER(M5)))),"COMPLETO","INCOMPLETO"))`
- **Costo variable excluyente (`Portafolio 22 Productos!S5`):**  
  `=IF(OR(R5="REVISAR_DUPLICIDAD",COUNT(N5:Q5)<4),"",IF(AND(J5="Fabricación propia desglosada",COUNT(K5:L5)=2),K5+L5+SUM(N5:Q5),IF(AND(OR(J5="Fabricación integral",J5="Adquisición a terceros"),ISNUMBER(M5)),M5+SUM(N5:Q5),"")))`
- **Pedidos válidos únicos en periodo (`Control de Ventas!V6`):**  
  `=IF(AND(T6=1,G6>=Indicadores!$C$5,G6<=Indicadores!$C$6,COUNTIFS($B$6:B6,B6,$T$6:T6,1,$G$6:G6,">="&Indicadores!$C$5,$G$6:G6,"<="&Indicadores!$C$6)=1),1,0)`
- **Procedimiento operativo para fijar costo histórico (`H-07`, sin macros):** al registrar una venta confirmada en `Control de Ventas`, seleccione la celda sugerida en columna `Q`, cópiela (`Ctrl+C`) y péguela en la celda correspondiente de columna `R` usando **Pegar solo valores** (`Ctrl+Shift+V` en Excel). Si alguna línea válida del periodo carece de `R`, `Indicadores!C34` (Margen histórico total) bloquea el cálculo mostrando celda vacía para evitar márgenes parciales engañosos.

---

## 3. Resultados de Pruebas Funcionales en Microsoft Excel 16.0 (`CASO A`–`CASO H`)

Ejecutado sobre copia temporal aislada (eliminada al finalizar; libro definitivo limpio con `0` datos sintéticos y `0` errores):

| Caso | Escenario ejecutado | Resultado esperado | Resultado obtenido (Excel 16.0) | Estado |
|---|---|---|---|---|
| **CASO A** | Fabricación propia (`80k+60k+10k+15k+5k+0`) + precio `$417.568` | Costo `$170.000`, `COMPLETO`, margen `$247.568` | Costo `170.000`, `COMPLETO`, margen `247.568` *(y `REVISAR_DUPLICIDAD` al añadir `M=30k` en prueba auxiliar)* | **`PASS`** |
| **CASO B** | Fabricación integral (`140k+10k+15k+5k+0`) + precio `$406.219` | Costo `$170.000`, `COMPLETO`, margen `$236.219` | Costo `170.000`, `COMPLETO`, margen `236.219` | **`PASS`** |
| **CASO C** | Precio `$350.000`, empaque `$10.000`, fabricación vacía | `INCOMPLETO`, margen no disponible (`""`) | `INCOMPLETO`, costo/margen/`%`/CAC vacíos | **`PASS`** |
| **CASO D** | 1 pedido (`PED-001`), 1 cliente (`CLI-001`), 3 joyas en 3 líneas (`Pago confirmado`, dic. 2026) | 1 pedido único, 1 cliente único, 3 unidades | Con `PED-003` (CASO H): `2` pedidos únicos, `2` clientes únicos, `4` uds totales (`3` de `PED-001` + `1` de `PED-003`) | **`PASS`** |
| **CASO E** | `PED-002` (`Cancelado` / `Reembolsado` en dic. 2026) | Excluida de indicadores vigentes | `0` impacto en pedidos/facturación/unidades/margen; `1` línea cancelada en trazabilidad | **`PASS`** |
| **CASO H** | `PED-003` (`Confirmado` / `Pendiente de pago` por `$417.568`) | En facturación válida, excluido de efectivo recibido | Facturación `$1.658.923`, Efectivo recibido `$1.241.355`, Pendiente recaudo `$417.568` | **`PASS`** |
| **CASO G** | Operaciones en dic. 2026 y ene. 2027 (`PED-004`, 2 uds = `$812.438`) | Cada periodo incluye solo sus operaciones | Dic. excluye ene.; al cambiar `C5:C6` a ene. 2027: `1` pedido, `2` uds, `$812.438`, margen `$472.438` | **`PASS`** |
| **CASO F** | Subir materiales de `flor-de-frailejon` (`80k` → `120k`, costo `$210k`) tras cerrar dic. | `Q` sugiere `$210k`; `R` (`$170k`) y margen dic. intactos | `S5=210.000`, `Q6=210.000`, `R6=170.000` preservado, Margen dic. `978.923` intacto | **`PASS`** |

---

## 4. Limitaciones Reales del Modelo Sin Macros y Estado Final

1. **Fijación manual de costo histórico (`H-07`):** al prescindir de macros VBA, el propietario debe pegar como valores `Q → R` al confirmar cada venta; si `R` queda vacío, el margen del periodo se oculta intencionalmente como protección.
2. **Periodo manual de visitantes y pauta (`H-08`):** el usuario es responsable de ingresar en `Indicadores!C7:C9` únicamente visitantes y pauta correspondientes al mismo rango `C5:C6`.
3. **Código web intacto:** `git diff --name-only` confirmó `0` cambios en HTML, CSS, JS, JSON o bloqueos de publicación (`PUBLICATION_READINESS: BLOCKED`, `9` bloqueos).

```text
COMMERCIAL_FINANCIAL_MODEL: VALIDATED_AWAITING_REAL_INPUT
COMMERCIAL_OPERATIONAL_MODEL: PREPARED
MVP_CORE: TECHNICALLY_RATIFIED_AND_FROZEN
VISUAL_BASELINE: FROZEN
COMMERCIAL_READINESS: PENDING_OWNER_INPUT
PUBLICATION_READINESS: BLOCKED
PRODUCTION_STATUS: NO_PUBLICABLE
NEXT_GATE_MANDATE: AUTHORIZE_CHZ_08_OFFICIAL_PRODUCTION_DEPLOYMENT
```
