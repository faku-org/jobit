# Métricas del panel de administración

La pestaña **Métricas** de `/admin` junta la tracción de JobIt para inversores
en un solo lugar. No agrega ninguna medición nueva: suma lo que ya existía
debajo de la regla de siempre.

> JobIt no identifica personas: las cifras de uso son **eventos por día, sin
> usuarios únicos**. Ningún número de este panel reconstruye cuántas personas
> hubo, y eso es a propósito (Zero Data Policy, ver
> [`analytics.md`](analytics.md)).

El corte vive detrás de las dos puertas que ya tenía `/api/admin`: Cloudflare
Access (`cf-access.ts`, 403 sin JWT válido) y la sesión del admin (401 sin
sesión). Endpoints:

- `GET /api/admin/metrics?days=N` — el JSON del panel. `N` es 7, 30, 90 o `0`
  ("todo": baja a la retención de 395 días). La agregación se cachea 60 s en
  memoria por ventana.
- `GET /api/admin/metrics.csv?days=N` — el mismo corte en CSV, una fila por
  dato con su sección, listo para una planilla.

Desde la pantalla se descarga el CSV con un clic y el resumen de una página se
imprime con «Resumen imprimible» (la hoja `@media print` de `web/src/index.css`
ya dejaba pasar solo `.jobit-print-area`). Ninguno de los dos incluye correos,
nombres de empresas ni nada personal: las empresas salen agregadas.

## Fuentes relevadas

Lo que ya existía antes de este panel, y qué cuenta cada cosa:

| Fuente                                                | Qué cuenta                                                                                                                                   | Granularidad                                                                            | Desde                                                              |
| ----------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| `api/src/feed.ts` + `worker/output/jobs.json`         | El tablero armado: ofertas scrapeadas más las propias publicadas                                                                             | Una foto (`scraped_at`), ofertas con `date_posted`, fuente, rubro, departamento, sueldo | El scrapeo vigente; el archivo se reescribe entero en cada corrida |
| `api/src/store.ts`                                    | La lectura de ese archivo (con caché por mtime)                                                                                              | Ídem                                                                                    | —                                                                  |
| `data/stats.jsonl` (`api/src/stats.ts`)               | Resumen diario anónimo que manda el navegador: guardadas, postulaciones, entrevistas, cerradas, nivel educativo                              | Una fila por envío, solo con el día                                                     | 2026-09-02 (`stats.ts`)                                            |
| `data/events.jsonl` (`api/src/events.ts`)             | Acciones recortadas contra vocabularios: búsquedas, clics en postular, vistas de sección, test terminado, búsquedas y contactos de servicios | Una fila por acción, solo con el día, sin identidad                                     | 2026-09-03 (`events.ts`)                                           |
| `api/src/usage.ts`                                    | Suma de los dos `.jsonl` de arriba para el panel «Uso» y el export de analítica                                                              | Ventana de días, serie diaria con ceros                                                 | 2026-09-04 (`usage.ts`)                                            |
| `api/src/metrics.ts` + `offer_daily`/`service_daily`  | Contadores por oferta y por día: vistas, clics al aviso, postulaciones confirmadas; vistas y contactos por servicio                          | Día, sin persona ni hora                                                                | `db-metrics.ts` suma `clicks` el 2026-11-28                        |
| `api/src/db.ts` (tablas)                              | `companies`, `offers` propias, `company_accounts`, `services`, `users`                                                                       | Estado actual y `created_at` por fila                                                   | El esquema completo                                                |
| `worker/src/history.ts` (`data/market-history.jsonl`) | Agregados diarios del mercado que escribe el worker (total, sueldo, rubros)                                                                  | Una fila por día de corrida                                                             | 2026-11-05 (`history.ts`)                                          |

Dos precisiones de lectura:

- `offer_daily.applies` es la postulación **confirmada** ("sí, la mandé");
  `clicks` es el clic que abre el aviso original. Antes de la migración de
  `db-metrics.ts`, lo que hoy está en `clicks` estaba en `applies`.
- Los `.jsonl` se leen por la cola (4 MB) y vencen a los 395 días
  ([`analytics.md`](analytics.md)): "todo" llega hasta ahí, no al principio de
  los tiempos.

## Qué muestra cada sección

Selector de rango 7/30/90/todo en las cuatro secciones, con crecimiento
semana contra semana (últimos 7 contra los 7 anteriores) y mes contra mes
(últimos 30 contra los 30 anteriores) calculado de la misma serie. Sin nada
en el período anterior el porcentaje sale `null` y la pantalla dice «sin
período anterior»: nunca un `+∞%` inventado (la misma regla que
[`metricas-empresa.md`](metricas-empresa.md)).

### Oferta

- **Activas hoy**: las ofertas del tablero armado (`feed.ts`).
- **Nuevas en el rango**: por `date_posted` dentro de la ventana, con su serie
  por día.
- **Por fuente, rubro y departamento**: conteos del tablero vigente.
- **Sin experiencia**: cantidad y % sobre el tablero.
- **Sueldo**: % con sueldo publicado y mediana por moneda del **punto medio**
  del rango (`(min+max)/2`; con un solo extremo, ese extremo). Caveat: es la
  mediana de lo publicado, no del mercado entero; la mayoría no publica sueldo.

### Empresas

- **En el directorio**: filas de `companies`; se parte en **con cuenta del
  panel** (existe fila en `company_accounts`) y **solo en el directorio**.
- **Por estado** (`pending`/`approved`/`suspended`), **con dominio verificado**
  (`website_verified = 1`), **ofertas propias publicadas** y cuántas empresas
  las tienen.
- **Nuevas en el rango**: por `created_at`, con crecimiento.

### Demanda (anónima, por día)

Todo sale de `usage.ts` (los dos `.jsonl`) y de `offer_daily`: resúmenes,
búsquedas (y cuántas sin resultados), clics en postular, guardadas,
postulaciones/entrevistas/cerradas del resumen, y el embudo por oferta
(vistas → clics → confirmadas). Más los puestos más buscados y los rubros más
postulados. La pantalla lo etiqueta «eventos por día, sin usuarios únicos».

### Servicios

Publicados y pendientes por estado, cuentas que publican (`users`), nuevos en
el rango, y la actividad de la ventana que ya calculaba el panel de Uso
(vistos, contactados, vistas, contactos, búsquedas). No existe una tabla de
emprendimientos: cuando exista, esta sección suma sus estados igual que acá.

### Salud

- **Último scrapeo**: `scraped_at` del tablero vigente (la última ingesta).
- **Ofertas por fuente** del tablero: es el proxy de éxito por fuente que hoy
  se puede calcular. Caveat: no hay registro histórico de corridas por fuente
  en la API; el worker es quien scrapea y sube el archivo.
- **API encendida hace** (segundos de `process.uptime()`): proxy de uptime del
  proceso actual, no un histórico. Un reinicio lo vuelve a cero.

## Qué falta (propuestas, no implementadas)

Ninguna de estas se agregó en silencio: cada una necesita pasar por la misma
regla que `events.ts` (vocabulario cerrado en el servidor, día sin hora, sin
identificador ni sesión, agregado al entrar).

1. **Usuarios únicos estimados**: no se puede sin identificador, y no se
   propone uno. Si algún día se quiere una cota, la vía compatible es el
   resumen diario ya existente (`stats.jsonl`): cuenta envíos por día, no
   personas únicas, y así hay que nombrarla.
2. **Retención de cuentas de empresa**: ofertas publicadas por empresa
   repetida en el tiempo se puede derivar de `offers.published_at` sin tocar
   nada; queda como lectura futura del panel, sin datos nuevos.
3. **Éxito de scrapeo por fuente e histórico**: hoy solo se ve la foto del
   tablero. Una propuesta compatible: una fila diaria agregada por fuente
   (intentadas/devueltas) escrita por el worker al lado de
   `market-history.jsonl`, sin URLs ni textos. Es el hueco más útil para
   «salud» y no rompe la política porque no mira personas.
4. **Uptime histórico**: `process.uptime()` solo dice desde el último
   reinicio. Un contador diario de arranque (fecha sin hora) en la base lo
   haría histórico sin guardar nada más.

## Tests

`api/src/admin-metrics.test.ts`: el endpoint sin sesión da 401, con Access
encendido y sin JWT da 403 aunque haya sesión, con sesión devuelve los
agregados sin correos ni nombres de empresa, el CSV trae la nota de método, y
el builder puro fija mediana y crecimiento. `http-cache.test.ts` sigue
exigiendo que ninguna ruta nueva sea cacheable en público: `/api/admin/*` no
entra en la lista pública.

## Mercado y economía unitaria

La pantalla se divide en secciones con menú a la izquierda. **Mercado** y
**Economía unitaria** miran solo el lado que paga (`api/src/economics.ts`,
`GET`/`PUT /api/admin/economics`); no miden a ninguna persona, así que no hay
LTV ni CAC de quien busca: Zero Data no lo permite.

| Número   | Cuenta                                                           |
| -------- | ---------------------------------------------------------------- |
| TAM      | empresas activas (INE) × precio mensual × 12                     |
| SAM      | TAM × % de empresas que contratan                                |
| SOM      | SAM × % alcanzable en 3 años                                     |
| LTV      | precio × margen bruto ÷ bajas mensuales                          |
| CAC      | gasto de captación del mes ÷ altas pagas del mes (`—` sin altas) |
| Recupero | CAC ÷ (precio × margen bruto), en meses                          |

Las empresas activas son un dato público fijo en el código, con su fecha
(`MARKET_SOURCE`): se actualiza a mano con cada boletín. Todo lo demás son
supuestos editables en la pantalla, que se guardan solos en
`economics_assumptions`.

Cuando hay pagos (`payment_orders` de servicios y `offer_orders` de ofertas),
las altas pagas y las bajas se miden y le ganan al supuesto, que queda guardado
y el campo se muestra como «Dato real». Un servicio y una empresa se cuentan
como clientes distintos aunque compartan el mismo id.
Las bajas son quienes pagaron hace 30 a 59 días y no volvieron a pagar. **Qué
mejorar** muestra los conteos del momento y sugerencias; **Glosario**, cada
término con su valor actual. La pantalla vuelve a pedir los datos cada minuto.
