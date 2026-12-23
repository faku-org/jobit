# Analítica propia

El sistema de uso de JobIt, sin servicios de terceros: nada de PostHog ni
nada parecido (decisión cerrada, ver `plan-implementacion.md` §#8). Lo que se
mide se guarda en la misma caja y se puede exportar; lo que no se guarda es
todo lo demás.

La regla de fondo es la Zero Data Policy: **una fila es una acción, no una
persona**. No hay sesión, ni IP, ni user agent, ni hora —solo el día— en
ningún registro de uso, y los eventos de servicios no llevan identidad
aunque la sesión exista.

## Por qué no PostHog

PostHog no es compatible con esa regla: su modelo estándar asocia eventos a
personas (`distinct_id`, perfiles, autocapture, session replay), guarda la hora
exacta de cada acción y propiedades de texto libre, y por defecto manda datos
(IP y user agent incluidos) a un servicio de terceros. Aun apagando perfiles y
cookies, los eventos siguen llevando marca de tiempo y el vocabulario no lo
controla JobIt. Por eso se descartó (decisión cerrada, ver
`plan-implementacion.md` §#8) y la analítica es propia: eventos anónimos por
día, recortados contra vocabularios en el servidor y guardados en la misma caja.
Lo que la analítica propia no puede ver —las búsquedas en Google que no
terminaron en una visita— se cubre con Search Console, aparte
(`search-console.md`).

## Qué se guarda

| Dónde                    | Qué es                                                                                        | Granularidad                     |
| ------------------------ | --------------------------------------------------------------------------------------------- | -------------------------------- |
| `data/events.jsonl`      | Acciones: `search`, `apply`, `service_search`, `service_contact`, `section_view`, `test_done` | Una línea por acción, con `day`  |
| `data/stats.jsonl`       | Resumen diario del navegador (perfil, guardadas, postulaciones…)                              | Una línea por resumen, con `day` |
| `offer_daily` (SQLite)   | Vistas/clics/postulaciones de una oferta propia                                               | Agregado por oferta y día        |
| `service_daily` (SQLite) | Vistas/contactos de un servicio                                                               | Agregado por servicio y día      |

Las rutas de entrada son `POST /api/events` y `POST /api/stats`
(`api/src/events.ts`, `api/src/stats.ts`). La web solo manda por la cola
`track()` (`web/src/lib/track.ts`), que exige la casilla de estadísticas
(`allows(privacy, 'stats')`): con el envío apagado no sale nada, y los
eventos de servicios cuentan para el contador del dueño solo si esa casilla
está prendida, igual que el resto.

### Tipos y campos de `events.jsonl`

- `search`: `role`, `category`, `filters[]`, `results`.
- `apply`: `job`, `source`, `category`.
- `service_search`: `category`, `filters[]`, `results`.
- `service_contact`: `category`, `channel`. Sin el id del servicio: dice por
  dónde se contacta, no a quién. El contacto suma al `service_daily` del
  servicio en el momento de recibirlo y no deja id en el archivo.
- `section_view`: `section`, el nombre de la vista principal abierta
  (`all`, `saved`, `services`, `market`, `news`, `analyst`, `test`,
  `settings`, `help`, `changelog`, `salary`, `postulaciones`, `business`; la misma lista
  `VIEWS` de `web/src/lib/url.ts`). Nunca la URL, la query ni texto libre.
- `test_done`: nada, o `minutes` enteros (1..60) si se midió cuánto llevó el
  test de autoconocimiento.

`offer_view`, `offer_click`, `offer_apply`, `service_view` y
`service_contact` (este último además de su línea) **no** van al archivo:
solo suman a `offer_daily`/`service_daily` con el id público del
aviso/servicio, que identifica al aviso, no a quien lo abrió.

## Recorte contra vocabularios

Lo que llega se valida y se recorta del lado del servidor
(`api/src/events.ts`): el archivo nunca guarda texto libre por más que el
navegador lo mande.

- `role` entra como el puesto que el texto nombra (catálogo de roles del
  worker) o `otro`.
- `category` entra si es un slug del catálogo de rubros; si no, vacío.
- `source`entra si es una fuente conocida; si no, `otra`.
- `filters[]` conserva solo nombres conocidos de `/api/jobs` o de
  `/api/services` según el tipo, sin repetir.
- `channel` de contacto conserva solo `mensaje`, `whatsapp`, `email`,
  `telefono`, `otro`.
- `section` conserva solo la lista cerrada de vistas de arriba; un nombre
  que no está ahí descarta la fila entera.
- Los ids de oferta/servicio deben tener forma de id (`[a-z0-9:_-]`); si no,
  el evento se descarta.
- `results` y (en `test_done`) `minutes` se acotan a enteros en rango.

Lo que la web arma está en `web/src/lib/events.ts`, en un solo lugar a
propósito: lo que se comparte se puede leer de un vistazo.

## Retención: 395 días

Todo el registro de uso vence a los **395 días** (trece meses), parejo:

- `events.jsonl` y `stats.jsonl`: se reescriben sin las líneas con `day`
  anterior al corte (las líneas sin día legible se conservan).
- `offer_daily` y `service_daily`: se borran las filas con `day` anterior al
  corte.

La poda es `pruneUsage()` en `api/src/retention.ts`, idempotente. Corre al
arrancar el servidor y después una vez por día (temporizador en
`api/src/index.ts`, solo con el servidor levantado de verdad). Nunca toca
`offers`, `services` ni `users`: son el tablero y las cuentas, no el
registro.

Sin poda, el panel leería solo la cola de los `.jsonl` (4 MB en
`usage.ts:readRows`) y lo viejo desaparecería de los cortes en silencio; con
poda, lo que falta falta porque venció, y el plazo es este documento.

## Export: `GET /api/admin/analytics/export`

Detrás del panel (`api/src/admin.ts`, misma sesión que el resto de
`/api/admin`; sin credencial configurada responde 404 y sin sesión, 401).

```http
GET /api/admin/analytics/export?days=30
```

- `days`: ventana hacia atrás hasta hoy, inclusive. 1..395, por defecto 30.
- Respuesta: un solo JSON, con `Content-Disposition: attachment`
  (`jobit-analytics-<desde>-<hasta>.json`).

Cada archivo trae `schema_version` (hoy `1`) para que quien lo lea en otro
sistema no dependa de leer el código. Campos:

- `days`, `from`, `to` (días `YYYY-MM-DD`, nunca horas).
- `totals`: `summaries`, `searches`, `applies`, `saved`, `applications`,
  `interviews`, `closed`, `empty_searches`, `service_searches`,
  `empty_service_searches`, `test_done`.
- `events_by_day_kind`: `{day, kind, count}` por cada par día/tipo de
  `events.jsonl` en la ventana.
- `by_kind`, `sections` (solo nombres de la lista cerrada), `filters`,
  `education`, `sources`, `test_done_minutes`: conteos `{value, count}`.
- `roles`, `empty_roles`, `categories`: conteos con etiqueta localizada.
- `top_offers`, `top_services`, `services`: los cortes de servicios y ofertas
  del panel (publicados/vistos/contactados, demanda por rubro, rubros sin
  servicio publicado, medios de contacto).

Es el mismo corte que muestra el panel sobre los mismos archivos
(`loadAnalyticsExport` comparte lectura y armado con `loadUsage` en
`api/src/usage.ts`): exportar no lee nada nuevo ni agrega campos.

## Digest para agentes: `GET /api/admin/analytics/digest`

El mismo corte anterior + Search Console en un solo JSON, pensado para que lo
lea un agente o una herramienta externa sin tener que combinar dos endpoints.
Detrás de la misma sesión de admin (401 sin sesión, 404 sin credenciales del
panel).

```http
GET /api/admin/analytics/digest?days=30
```

- `days`: 1..395, por defecto 30. Search Console se consulta con la misma
  ventana recortada a 7..90 días, que es su límite.
- Respuesta: `{ schema_version: 1, days, from, to, analytics, search_console }`.
  `analytics` es exactamente el `AnalyticsExport` de arriba.
- `search_console`: `{ enabled: false }` si no está configurado;
  `{ enabled: true, error }` si Google falla (el digest sigue respondiendo 200);
  o `{ enabled: true, site, from, to, totals, queries, pages, quick_wins }`.
  `quick_wins.queries` y `quick_wins.pages` son hasta 5 filas con impresiones,
  posición entre 4 y 20, ordenadas por impresiones.

También se corre desde la consola del servidor:

```bash
bun run --cwd api analytics:digest --days 30
bun run --cwd api analytics:digest --days 30 --format json --out digest.json
```

El formato Markdown (default) sirve para pegar en el brief de un agente; JSON
es el mismo objeto del endpoint. No agrega datos, identificadores ni scripts al
navegador: solo lee los agregados que ya existen.

## Cómo se arman los cortes del panel

`GET /api/admin/usage?days=` (`loadUsage` en `api/src/usage.ts`) lee los dos
`.jsonl`, suma las filas de la ventana y las cruza con el tablero (para poner
título y empresa a un id de oferta) y con `service_daily` (para servicios).
El resultado es el `UsageReport` que dibuja la pestaña Uso del panel
(`web/src/admin/Usage.tsx`): resúmenes, búsquedas (y las vacías), postulaciones,
roles, filtros, áreas más vistas (`sections`), rubros, educación, fuentes, serie
diaria y el corte de servicios.

Lo de empresa (`/api/empresas/<slug>/metrics`) y lo de quien publica un
servicio (`/api/services/mine/<id>/metrics`) salen de `offer_daily` y
`service_daily` (`api/src/metrics.ts`): son agregados por día, pensados para
mostrarse a quien publica sin saber quién miró.

## Search Console va aparte

`GET /api/admin/search-console` y la pestaña correspondiente muestran las
consultas y las páginas de Google que llevaron a JobIt (ver `search-console.md`).
Esos datos no son eventos propios: vienen de la API de Google, llegan solo si
está configurada (`enabled: false` si no) y no entran en el export; el digest
sí los suma como sección aparte, sin mezclarlos con los conteos propios.
