# Este documento

Este documento lo escribe Faku para plantear posibles integraciones al sistema de forma interactiva

## Integracion AhiVoy

[AhiVoy](https://ahivoy.uy) es un sistema que permite ver las opciones de transporte publico para todo el sistema STM. Asi mismo y este es el punto importante permite calcular el tiempo de llegada a los lugares en base al transporte.

### Como se Integra con JobIt

Si una persona tiene integracion con su calendario y tiene pendiente una reunion/entrevista o algun evento relacionado a la plataforma se podria mostrar la ruta mas eficiente al lugar mediante el transporte publico y calculando si le da el salario en la tarjeta STM. Asi mismo podria ver el camino a los locales de la marca o ubicaciones de interes.

### Viabilidad

Por la informacion existente no se sabe si expone una API, pero se podria contactar al developer hola@ahivoy.uy para mas informacion y la cohesion de las aplicaciones.

### Rentabilidad

Desconozco si habria alguna remuneracion necesaria para hacer el sistema funcionar en conjunto, calls a la supuesta API de ahi voy o que costos tendria de integracion.

## Integracion con Cabacua y PreciosPc

[Cabacua](https://www.cabacua.com/) permite mirar precios de locales, podria integrarse para materiales/compras necesarias para los trabajadores en ciertos rubros o para emprendedores. Asi mismo tambien podria integrarse con [PreciosPc](https://preciospc.uy/) para los trabajadores tech o que las marcas/emprendedores muestren sus requerimientos y JobIt permita buscarlos.

### Viabilidad

Por determinar, se desconoce API o uso de datos.

### Rentabilidad

Se podria proveer datos de productos mas buscados por empresas/emprendedores.

## Integración treg.to

[treg.to/jobs-api](https://treg.to/jobs-api) es un gateway que hace de proxy de varios proveedores de empleo detrás de una sola base (`https://treg.to/call/<endpoint-id>`). Está implementado como la fuente `treg` del worker (`worker/src/sources/treg.ts`) y **viene apagada**: solo se registra en `SOURCES` si hay variables `JOBIT_TREG_*` en el entorno del worker.

### Cómo se integra

Dos caminos, independientes:

- **Boards gratis (sin token).** Se listan los boards de empresas concretas: `greenhouse.companies.jobs` (`board_token`, `content=true` trae la descripción), `lever.postings.list` (`site`, `mode=json`) y `ashby.companies.jobs` (`board`). Estos proveedores publican ofertas de una empresa por board, no de un país: el worker se queda solo con las filas cuya ubicación (texto libre) nombra Uruguay, Montevideo, `UY` o un departamento (los ambiguos como Florida, San José o Colonia piden además "Uruguay" o "UY").
- **Búsqueda paga (con token).** `POST treg.companies.jobs.search` con `title: '*'` (el gateway exige una identidad: título, empresa o dominio), `country: 'UY'`, `posted_within_days: 30` y `limit: 30`, paginando con `cursor = next_cursor`; cada página trae 30 filas para entrar en el tope por defecto de US$0.05. Pide `X-Treg-Route-Strict-Filters: 1` para que el filtro de país se respete, y devuelve filas nativas del proveedor sin esquema único, así que el mapeo es defensivo (varias claves posibles por campo; lo que no tiene título o URL http(s) se descarta). Cada llamada manda `X-Treg-Route-Max-Cost` para topear el costo, no se reintenta si falla (cada intento cuesta) y se corta a 3 páginas por corrida.

La fila del listado ya trae la descripción, así que no hay segundo pedido de detalle: el crudo va al cache de detalle del worker y `parseDetail` lo lee de ahí. Todo entra con rubro `otros`, `source: 'treg'` y `source_id` estable (`greenhouse:<board>:<id>`, `search:<id|url>`); el dedupe existente cruza contra BuscoJobs y Uruguay Concursa.

### Viabilidad

Técnicamente resuelta y cubierta con tests de parseo (sin red). Lo que **no se sabe**: cuánto cubre de Uruguay. Los boards gratis son de empresas puntuales (hay que saber qué empresas con presencia en Uruguay usan Greenhouse, Lever o Ashby) y la búsqueda por país depende de qué proveedores tenga detrás el gateway. Hay que medir antes de depender de esto: una corrida con `JOBIT_TREG_BOARDS` chico y mirar cuántas ofertas únicas aporta contra las dos fuentes actuales.

### Rentabilidad / costos

- Boards gratis: sin costo, solo cortesía de rate (0,8 s entre pedidos).
- Búsqueda paga: se cobra por llamada y el precio exacto no está relevado. El tope por llamada (`JOBIT_TREG_MAX_COST`, default `0.05`) y las 3 páginas máximas acotan el gasto por corrida a unas pocas llamadas. No se hicieron llamadas pagas al armar la integración.
- Sin token la búsqueda paga se apaga sola, aunque `JOBIT_TREG_SEARCH=1` esté puesto.

### Variables de entorno

| Variable                   | Qué hace                                                                                                                                            |
| -------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| `JOBIT_TREG_BOARDS`        | `greenhouse:slug,lever:site,ashby:board`. Enciende la fuente con boards gratis.                                                                     |
| `JOBIT_TREG_TOKEN`         | Token del gateway (`X-Treg-Token`). Solo la búsqueda paga. Va en el `.env` fuera del repo. En la API sirve de alias de `TREG_DEFAULT_TOKEN` (#265). |
| `JOBIT_TREG_SEARCH`        | `1` enciende la búsqueda paga por país (requiere token).                                                                                            |
| `JOBIT_TREG_MAX_COST`      | Tope por llamada (`X-Treg-Route-Max-Cost`). Default `0.05`.                                                                                         |
| `TREG_DEFAULT_TOKEN`       | Clave de la búsqueda compartida desde el navegador (#265). En `api/.env`; gana sobre el alias.                                                      |
| `TREG_DEFAULT_DAILY_LIMIT` | Cupo diario por cuenta con la clave compartida. Default `3`.                                                                                        |
| `TREG_PREMIUM_DAILY_LIMIT` | Cupo diario con plan premium vigente. Default `50`.                                                                                                 |

### Qué falta

- Cobertura de Uruguay desconocida (ver Viabilidad): relevar qué boards conviene listar y cuántas ofertas únicas suma la búsqueda paga.
- Términos por proveedor sobre redistribución: Greenhouse, Lever y Ashby publican sus boards para que cada empresa reciba postulantes; falta confirmar si JobIt puede listar esas ofertas y enviar al `apply_url` original, o si hace falta permiso de la empresa o del gateway. Hasta aclararlo, no se enciende en producción.
- Unidad y precio del costo del gateway, para fijar un `JOBIT_TREG_MAX_COST` con sentido.
- Rubro: todo entra como `otros`; falta clasificar por título si la fuente se enciende.
- Los boards de Lever y Ashby no traen nombre de empresa en la fila: `company` queda `null`.

## Fuentes por API desde el navegador (#128)

Configuración → Fuentes tiene una sección donde la persona pega la clave de una
fuente y sus ofertas entran al tablero como cualquier otra, con su origen
visible (el grupo "De tus fuentes" del tablero y `job.source` en la ficha).

### Qué fuente y cómo se autentica

- **Treg** (`https://treg.to/jobs-api`). La clave se saca en treg.to y se pega
  en el panel; el gateway la pide en el encabezado `X-Treg-Token`. También se
  puede usar sin clave propia la **clave compartida de JobIt** (#265) con la
  sesión de usuario iniciada: cupo diario por cuenta (`TREG_DEFAULT_DAILY_LIMIT`,
  default 3; `TREG_PREMIUM_DAILY_LIMIT`, default 50 con plan premium). La clave
  propia, si está, tiene prioridad y no gasta cupo. Se usa la búsqueda por país
  (`treg.companies.jobs.search`), que es la paga: una página de 10 ofertas por
  consulta, sin paginar, para que el gasto por búsqueda sea una llamada.
- **JSearch** (`https://rapidapi.com/letscrape-6bRBa3QguO5/api/jsearch`). Es
  una API de ofertas de Google for Jobs en RapidAPI. En el worker también está
  como fuente `jsearch` con `JOBIT_RAPID_TOKEN` (una página de 10 ofertas por
  corrida); en el navegador la clave es la de RapidAPI
  de la persona y va en el encabezado `x-rapidapi-key` (con
  `x-rapidapi-host: jsearch.p.rapidapi.com`). Se pide `query=empleos en
Uruguay`, `country=uy`, una página de 10 ofertas (`num_pages=1`), sin paginar
  porque cada página se cobra contra su cuota. Se descartan las filas de otro
  país y las que no traen URL de postulación.
- La clave no se valida contra el proveedor al pegarla: se sabe si sirve cuando
  la primera consulta responde 401 o 403, y el panel dice "La clave no sirve o
  venció".

### Qué se manda

- **Treg**, del navegador al proxy propio: `POST /api/fuentes/treg` con
  `{ "country": "UY", "limit": 10 }`, con `X-Treg-Token: <clave>` si la persona
  cargó su clave o sin ese encabezado para usar la clave compartida con la
  cookie `jobit_session`. Del proxy a treg: la misma consulta más `title: '*'`,
  con la clave que corresponda, el tope de costo que fija el servidor
  (`X-Treg-Route-Max-Cost: 0.02`) y `X-Treg-Route-Strict-Filters: 1`. La persona
  no elige el tope. El panel pide `GET /api/fuentes/treg/status` para mostrar
  cupo restante y si hay sesión o plan premium.
- **JSearch**, directo del navegador a RapidAPI:
  `GET https://jsearch.p.rapidapi.com/search-v2?query=empleos%20en%20Uruguay&country=uy&page=1&num_pages=1`
  con la clave en `x-rapidapi-key`. No pasa por la API de JobIt.
- Nada más: ni el perfil, ni las preferencias, ni lo que buscó. Las dos
  consultas corren solo si la fuente está prendida, tiene clave y el
  interruptor de `feeds` de Privacidad permite salir.

### Por qué hay proxy (solo para Treg)

Probado contra el endpoint real el 2026-12-04: `OPTIONS` y `GET` a
`https://treg.to/call/…` sin clave responden `401` con cuerpo
`{"detail":{"error":"not_authenticated",…}}` y **sin** encabezados
`access-control-*`, así que el navegador no puede leer la respuesta por CORS ni
con clave. De ahí el reenvío mínimo en `api/src/fuentes.ts`.

JSearch no necesita proxy: probado el 2026-12-18, el `OPTIONS` a
`https://jsearch.p.rapidapi.com/search-v2` responde `200` con
`access-control-allow-origin` que refleja el origen (producción y
`http://localhost:5173`) y `access-control-allow-headers` con
`x-rapidapi-key` y `x-rapidapi-host`. Por eso su consulta sale directo del
navegador y la clave no toca el servidor de JobIt.

El proxy no es una integración: la clave propia no se guarda ni se registra y
la compartida solo deja un contador diario por cuenta en `treg_usage` (nunca
hora ni consulta). Tiene presupuesto propio (6 por minuto por dirección) y solo
reenvía esa búsqueda. Ver la ruta en [`api.md`](api.md).

### Qué queda en el navegador y qué pasa si no hay clave

- Cada clave vive en `localStorage` (`jobit.prefs.v1`, campo `apiSources`), como
  el resto de lo de la persona. **No entra en el sync de la cuenta**:
  `SyncedState` no la nombra, así que no viaja a otro navegador ni al servidor.
  Borrar todos mis datos la borra.
- Sin clave propia y sin sesión iniciada (o sin clave compartida configurada),
  o con la fuente apagada, no hay consulta y el tablero queda como antes: las
  ofertas de la fuente no aparecen y ningún otro lado se toca. El panel dice que
  hay que iniciar sesión o cargar la clave propia.
- Si la fuente falla (clave vencida, sin saldo, cupo diario agotado, sin
  respuesta) el panel lo dice con una frase, distingue el cupo compartido del
  saldo de la clave propia, y el resto del tablero sigue igual.
- El mapeo de Treg es el mismo del worker (`worker/src/sources/treg-map.ts`), sin
  copia: las filas del gateway se leen en un solo lugar y el detalle
  (descripción, sueldo, jornada) sale del mismo crudo. El de JSearch vive en
  `web/src/lib/sources/jsearch.ts`, igual de defensivo: una fila sin título o sin
  URL http(s) de postulación se descarta y el resto toma valores por defecto.
- En el tablero las dos entran en «De tus fuentes» y en la ficha muestran su
  marca (`SOURCE_LABEL`: Treg, JSearch).
