# jobit

Buscador de ofertas de trabajo de Uruguay, de todos los rubros, pensado para
encontrar el primer empleo: filtros por rubro, departamento y jornada, marca de
"sin experiencia", lista de guardadas y descarte de las que ya viste.

Además guarda preferencias (modalidad presencial, remota o híbrida, nivel,
jornada y rubros): las ofertas que coinciden quedan destacadas y se pueden
mostrar solas con "Solo similares". Todo vive en el navegador: buscar trabajo no
pide cuenta. Publicar servicios va a pedir una, y esa cuenta es lo único que se
guarda en el servidor.

Suma los llamados del Estado (Uruguay Concursa) en su propia pestaña, ordenados
por fecha de cierre, y un perfil con lo que estudió la persona para marcar qué
ofertas piden más nivel del que tiene.

## Estructura

| Carpeta   | Qué hace                                                                                                                      |
| --------- | ----------------------------------------------------------------------------------------------------------------------------- |
| `worker/` | Scrapers de portales uruguayos y del contenido curado. Escribe `worker/output/`.                                              |
| `api/`    | Bun + Elysia. Sirve el JSON con filtros, facetas y paginado.                                                                  |
| `web/`    | React 19 + Vite + TailwindCSS v4. Interfaz en español, panel de empresa en `/empresas` y panel de administración en `/admin`. |
| `mcp/`    | Servidor MCP: la misma búsqueda, para el agente de alguien.                                                                   |
| `docs/`   | Documentación por sección, con pasos y FAQ.                                                                                   |

## Documentación

| Documento                            | Qué cubre                                                                                    |
| ------------------------------------ | -------------------------------------------------------------------------------------------- |
| [`Architecture.md`](Architecture.md) | Cómo está armado el sistema y por qué.                                                       |
| [`DESIGN.md`](DESIGN.md)             | Principios, tokens y convenciones de interfaz.                                               |
| [`docs/`](docs/)                     | API, web, worker, base de datos, panel de empresa, deploy, FAQ y [roadmap](docs/roadmap.md). |

## Uso

```bash
bun install
```

Traer ofertas (primera corrida ~15 min por las descripciones, después solo pide
las nuevas):

```bash
bun run scrape
```

Si la API que tiene que quedarse con esas ofertas corre en otra máquina, el
mismo comando y la subida van juntos (ver "Scrapeo, agenda y salida por
proxy"):

```bash
bun run scrape:push
```

Levantar API y web juntos:

```bash
bun run dev
```

La API queda en `http://localhost:3000` y la web en `http://localhost:5173`,
que proxea `/api` hacia la API.

La intro pasa una sola vez por navegador, así que para volver a verla entera
(bienvenida, configuración, las preguntas y el traspaso a la app) se agrega
`?dev=onboarding` a la URL. No borra nada de lo guardado: vale para esa carga y
termina donde termina la de verdad.

## API

| Endpoint                                                  | Descripción                                                                                                                      |
| --------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| `GET /health`                                             | Estado del servicio.                                                                                                             |
| `GET /api/jobs`                                           | Ofertas filtradas y paginadas. Con `format=txt` o `Accept: text/plain` sale el mismo listado en texto.                           |
| `GET /api/jobs.txt`                                       | Ese listado ya en texto, para `curl` y para grep. Mismos parámetros.                                                             |
| `GET /api/cli`                                            | La URL del tablero en texto: entiende `view` y `job` además de los filtros.                                                      |
| `GET /api/jobs/:id`                                       | Una oferta completa. Con `format=txt` o `Accept: text/plain` incluye la descripción.                                             |
| `GET /api/search`                                         | Búsqueda por significado: embebe `q` y ordena por coseno. Acepta los mismos filtros que `/api/jobs`.                             |
| `GET /api/offers/:id/similar`                             | Ofertas parecidas a una, por el vector que ya tiene guardado.                                                                    |
| `GET /api/meta`                                           | Conteo, fecha de scrape, fuentes y facetas de rubro y departamento.                                                              |
| `GET /api/empresas`                                       | Las empresas del tablero (con `rubro`, solo las de ese rubro), para el selector.                                                 |
| `GET /api/empresas/:slug`                                 | La ficha de una empresa: conteo, sueldo medio, puestos, zonas y últimas ofertas.                                                 |
| `GET /api/market`                                         | El tablero entero resumido: totales, puestos, rubros, zonas y sueldos.                                                           |
| `GET /api/market.csv`                                     | Ese mismo informe como CSV, todas las tablas bajo un encabezado.                                                                 |
| `GET /api/market.xlsx`                                    | Ese mismo informe como planilla, una pestaña por tabla.                                                                          |
| `GET /api/content`                                        | El contenido curado por rubro y puesto (FAQ, ejercicios, recursos).                                                              |
| `POST /api/stats`                                         | Recibe el resumen anónimo de uso y lo agrega a `data/stats.jsonl`.                                                               |
| `POST /api/events`                                        | Recibe un lote de hasta 20 eventos anónimos y los agrega a `data/events.jsonl`.                                                  |
| `GET /api/admin/usage`                                    | Lo que llegó a esos dos archivos, sumado para el panel. Pide sesión.                                                             |
| `POST /api/ingest/jobs`                                   | Recibe el `jobs.json` del worker corriendo en otra máquina. Pide token.                                                          |
| `POST /api/auth/register`                                 | Crea la cuenta y devuelve, una sola vez, los códigos de respaldo.                                                                |
| `POST /api/auth/login`                                    | Entra; si la cuenta tiene 2FA, pide el segundo paso en vez de abrir sesión.                                                      |
| `POST /api/auth/totp`                                     | El segundo paso: cierra el ingreso con el código de seis dígitos.                                                                |
| `POST /api/auth/recover`                                  | Entra con un código de respaldo.                                                                                                 |
| `POST /api/auth/logout`                                   | Cierra la sesión y borra la cookie.                                                                                              |
| `GET` / `PATCH` / `DELETE /api/me`                        | Quién soy, editar la cuenta y borrarla de verdad.                                                                                |
| `POST` / `DELETE /api/me/totp`                            | Activar y desactivar el segundo paso.                                                                                            |
| `GET` / `PUT` / `DELETE /api/me/sync`                     | Bajar, guardar o borrar lo que la cuenta sincroniza entre navegadores.                                                           |
| `POST /api/empresas/auth/register`                        | Alta autogestionada. Nace pendiente y pide el segundo paso antes de abrir sesión.                                                |
| `POST /api/empresas/auth/login`                           | Entra con el correo o con el slug; el paso siguiente es el TOTP, que es obligatorio.                                             |
| `POST /api/empresas/auth/totp/setup`                      | Sin `code` genera la clave; con `code` la confirma, abre sesión y devuelve los códigos de respaldo.                              |
| `POST /api/empresas/auth/totp`                            | El segundo paso del ingreso, con el código de seis dígitos.                                                                      |
| `POST /api/empresas/auth/recover`                         | Entra con un código de respaldo.                                                                                                 |
| `POST /api/empresas/auth/recover/email`                   | Manda el enlace de recuperación al correo alterno verificado.                                                                    |
| `POST /api/empresas/auth/recover/reset`                   | Cambia la contraseña con el token del enlace y vuelve a pedir el segundo paso.                                                   |
| `POST /api/empresas/auth/logout`                          | Cierra la sesión de la empresa.                                                                                                  |
| `GET /api/empresas/session`                               | Qué empresa está detrás de la sesión, con perfil, correos y miembros.                                                            |
| `PATCH /api/empresas/me`                                  | Perfil (nombre, teléfono con país, sitio, redes, privacidad) y contraseña, que pide 2FA + código por correo.                     |
| `POST /api/empresas/me/password/email`                    | Manda el código de 6 dígitos para cambiar la contraseña.                                                                         |
| `POST /api/empresas/me/totp/setup`                        | Cambiar el segundo paso: sin `code` genera el secreto nuevo, con `code` lo confirma y renueva los códigos de respaldo.           |
| `POST /api/empresas/me/lockdown`                          | Cierra la sesión en todos los dispositivos y renueva los códigos de respaldo (emergencia).                                       |
| `POST /api/empresas/me/deactivate`                        | Desactiva la cuenta y manda el enlace de recuperación; para desactivarla el correo de recuperación tiene que estar verificado.   |
| `POST /api/empresas/me/website/verify`                    | Consulta el TXT del dominio; sin registro, la URL deja de estar vigente.                                                         |
| `GET` / `PUT` / `DELETE /api/empresas/emails/:kind`       | Correos de facturación, contacto, soporte y recuperación, con su verificación.                                                   |
| `POST /api/empresas/emails/:kind/resend`                  | Reenvía el enlace de verificación de ese correo.                                                                                 |
| `GET /api/empresas/verify`                                | El enlace que llega por mail; confirma y vuelve al panel.                                                                        |
| `POST` / `DELETE /api/empresas/media/:kind`               | Sube o quita el logo o el banner. `GET` público sirve el archivo.                                                                |
| `GET` / `POST` / `DELETE /api/empresas/members[/:userId]` | Designa como miembros a usuarios de JobIt, o los quita.                                                                          |
| `GET /api/empresas/offers`                                | Las publicaciones propias, con su estado.                                                                                        |
| `POST` / `PATCH` / `DELETE /api/empresas/offers[/:id]`    | CRUD de sus publicaciones, acotado a la empresa de la sesión.                                                                    |
| `GET /api/empresas/metrics`                               | Embudo (vistas, clics, postulaciones) por oferta y rubro, período anterior, serie diaria, palabras clave y puestos más buscados. |
| `GET /api/empresas/metrics.csv` · `.xlsx`                 | La misma ventana como reporte para bajar. Con sesión de empresa.                                                                 |
| `GET/PUT /api/empresas/alerts`                            | Si la empresa recibe las alertas por correo (`{ enabled }`).                                                                     |

Parámetros de `/api/jobs`, todos opcionales y combinables:

| Parámetro          | Valores                                                                         |
| ------------------ | ------------------------------------------------------------------------------- |
| `q`                | Texto libre sobre título, empresa, ubicación, rubro y descripción.              |
| `category`         | Slug de rubro (`ventas`, `oficios`, `salud`, ...).                              |
| `department`       | Departamento tal cual lo publica la fuente.                                     |
| `company`          | Slug de empresa (o varios separados por coma); sale de `/api/empresas`.         |
| `title`            | Solo el título del puesto (atajo `puesto:`).                                    |
| `place`            | Ciudad o departamento (atajo `ubicacion:`).                                     |
| `level`            | `entry`, `mid`, `senior`.                                                       |
| `remote`           | `onsite`, `remote`, `hybrid`.                                                   |
| `job_type`         | `full_time`, `part_time`, `internship`.                                         |
| `no_experience`    | `true` para ofertas que no piden experiencia previa.                            |
| `days`             | Solo ofertas de los últimos N días.                                             |
| `source`           | Fuentes separadas por coma (`jobit`, `buscojobs`, `uruguayconcursa`, `empleo`). |
| `sort`             | `recent` (por defecto) o `closing`, que ordena por fecha de cierre.             |
| `ids`              | Lista de ids separados por coma.                                                |
| `limit` / `offset` | Paginado. `limit` por defecto 50, máximo 200.                                   |
| `format`           | `json` (por defecto) o `txt`. El texto es para leerlo o grepearlo desde la CLI. |

`category`, `level`, `remote` y `job_type` aceptan varios valores separados por
coma y la oferta matchea con cualquiera de ellos. Una oferta sin teletrabajo
cuenta como `onsite`.

Las dos descargas del mercado salen del mismo informe y no piden nada: no hay
parámetros, no hay sesión, y el archivo se llama `jobit-mercado-AAAA-MM-DD` con
la fecha del scrape. El CSV apila las tablas (`total`, `frescura`, `fuente`,
`puesto`, `rubro`, `departamento`, `habilidad`, `modalidad`, `jornada` y
`nivel`) bajo un encabezado común, con la columna `tabla` diciendo cuál es cada
fila; el XLSX pone una pestaña por tabla y saca de cada una las columnas que no
usa.

El corte de `habilidad` cuenta las que más se nombran en títulos, descripciones
y requisitos, contra un catálogo controlado (`worker/src/skills.ts`, el mismo
patrón que `roles.ts`): "Excel avanzado" y "Excel intermedio" cuentan igual, y
una habilidad mencionada en menos de cinco avisos no entra, porque una es
anécdota. Cada habilidad lleva la mediana de lo que pagan los avisos que la
piden.

```bash
curl -s http://localhost:3000/api/market.csv | head -3
curl -s "http://localhost:3000/api/jobs.txt?q=cajero&limit=5"
```

## Contenido

Aparte de las ofertas, JobIt muestra contenido curado por rubro y puesto:
preguntas frecuentes de entrevista, ejercicios de práctica y recursos. No se
calcula: se trae y se mantiene.

- El **seed** vive versionado en `worker/src/content/seed.ts` y es lo que hace
  que la función ande desde el primer día y sin red.
- La **ingesta** (`worker/src/content/sources.ts` + `adapters.ts`) suma lo que
  hay en las fuentes base (documentación, práctica) y escribe
  `worker/output/content.json`. La API mezcla ese archivo con el seed, así que
  una corrida fallida nunca vacía una sección: conserva lo que esa fuente había
  dejado.

```bash
bun run content          # regenera worker/output/content.json
curl -s "http://localhost:3000/api/content?category=tecnologia&kind=faq,exercise"
```

El momento que lo activa es confirmar una postulación: cuando la persona dice
que sí, la ficha de la oferta muestra, ahí mismo, los ejercicios y las preguntas
de su rubro. Un rubro sin contenido no dibuja nada.

Cada ítem lleva su fuente y, si es un enlace pago, `sponsored: true`: la web lo
enlaza con `rel="sponsored"` desde el primer día, porque marcar un enlace pago
tarde es justo lo que Google penaliza.

## Desde la CLI

Los filtros viajan en la URL de la web. `curl` de esa misma dirección
devuelve el listado en texto, sin JavaScript:

```bash
curl -s "http://localhost:5173/?q=cajero"
curl -s "http://localhost:5173/?view=state"
curl -s "http://localhost:5173/?view=market"
curl -s "http://localhost:5173/?job=<id>"
```

Guardadas y seguimiento viven en el navegador: desde la CLI no hay nada que
devolver. El atajo estable, sin negociación de User-Agent, es `GET /api/cli`
con los mismos parámetros.

Variables de entorno: `PORT` (3000), `HOST` (127.0.0.1), `JOBS_FILE` (ruta al
JSON del worker), `CONTENT_FILE` (ruta al `content.json` del worker), `DB_FILE`
(SQLite de empresas, ofertas propias y cuentas),
`STATS_FILE` y `EVENTS_FILE` (rutas de los `.jsonl`), `CORS_ORIGIN` (origen del
dev server de Vite), `ADMIN_SETUP_TOKEN_FILE` (dónde deja la API el token de la
primera configuración del panel), `INGEST_TOKEN_FILE` (archivo con el token de
ingesta; sin él `/api/ingest` responde 404), `JOBIT_SECRET_KEY_FILE` (archivo
con la clave de 32 bytes que cifra el email y el secreto TOTP de las cuentas;
sin ella, el alta sin email sigue andando pero el email y el 2FA quedan
apagados) y `PUBLIC_ORIGIN` (origen que va en los canonical y og:url de las
páginas server-rendered; por defecto el de producción), `EMBEDDER_URL`
(`http://127.0.0.1:8891/v1/embeddings`), `EMBEDDER_MODEL` (`embeddinggemma-2`),
`EMBEDDER_BATCH` (16) y `EMBEDDER_TIMEOUT_MS` (30000).

El scrapeo (worker) además guarda una fila por día con agregados del mercado en
`data/market-history.jsonl` (`MARKET_HISTORY_FILE` para cambiarla): totales,
puesto, rubro, departamento y sueldo, nunca ofertas ni personas. Correr el
scrapeo dos veces el mismo día reemplaza la fila de ese día.

## Búsqueda semántica

`/api/search` entiende la consulta aunque las palabras no estén en el aviso:
embebe `q` con el embedder propio (EmbeddingGemma 2) y ordena por coseno contra
el vector de cada oferta. Acepta los mismos filtros que `/api/jobs`; si además
llegan los `rank_*`, mezcla el parecido con el ranking del feed (`SEMANTIC_WEIGHT`,
0.6 por defecto). Compara a fuerza bruta (miles de vectores en milisegundos, ver
el comentario en `api/src/search.ts`). Sin embedder responde 503 y el resto de la
API sigue funcionando igual.

Los vectores viven en la tabla `offer_embeddings` y se llenan con:

```bash
bun run embed          # solo las ofertas nuevas
bun run embed --force  # reembebe todo
```

## Búsqueda con atajos

Además de los filtros manuales, el buscador entiende atajos para quien los
conoce. Se combinan con el texto libre y entre sí; si un atajo y un filtro
manual dicen algo de la misma dimensión, gana el atajo. Los atajos que se
reconocen se muestran como chips debajo del buscador y se pueden quitar.

| Atajo                  | Qué filtra                                                     |
| ---------------------- | -------------------------------------------------------------- |
| `@empresa`             | La empresa (una o varias); el `@` despliega las que coinciden. |
| `puesto:soporte`       | Solo el título.                                                |
| `ubicacion:montevideo` | Ciudad o departamento.                                         |
| `rubro:tecnologia`     | El rubro.                                                      |
| `nivel:junior`         | `junior`, `semi` o `senior`.                                   |
| `modalidad:remoto`     | `presencial`, `remoto` o `híbrido`.                            |
| `jornada:completa`     | `completa`, `medio` o `pasantía`.                              |
| `sueldo:30000`         | Desde ese sueldo.                                              |
| `sin-experiencia`      | Que no pidan experiencia.                                      |
| `dias:7`               | Publicadas en los últimos N días.                              |

El **?** del buscador muestra la tabla. La URL guarda el texto tal cual, así el
enlace reproduce la búsqueda.

## Empresas

Las empresas no son una tabla: son una vista sobre las ofertas que junta el
worker. El nombre viene sucio (mayúsculas, espacios dobles), así que se agrupa
sin acentos ni mayúsculas y se le da un slug estable.

Elegido un rubro, el selector de **Empresa** ofrece solo las que publicaron ahí
(`GET /api/empresas?rubro=…`). El nombre de la empresa en una tarjeta abre su
**stand** (`GET /api/empresas/<slug>`): cuánto publica, sueldo medio, puestos más
pedidos, zonas y modalidad. Es lo que JobIt ve en sus ofertas; no hay dato de
empleados ni de la empresa por fuera del tablero.

En el perfil se pueden marcar **empresas donde trabajé**; con el interruptor "De
mi experiencia" el tablero se recorta a esas empresas. Esas empresas viven en el
navegador y viajan por el sync de la cuenta, cifradas.

## Desde un agente (MCP)

`mcp/` es un servidor MCP que expone la búsqueda para que un agente encuentre
ofertas contra su propia memoria y de forma automatizada. Está **hosteado** en
`https://jobs.wefaber.net/mcp` (Streamable HTTP, sin sesión), así que en un
cliente se agrega con la URL y listo. En la cuenta, la sección **Agentes** tiene
botones para Cursor y VS Code (enlace de instalación), copia la URL para el
conector de Claude y el comando de Claude Code:

```json
{ "mcpServers": { "jobit": { "url": "https://jobs.wefaber.net/mcp" } } }
```

También corre por stdio para quien lo prefiera local: es un proceso aparte que
llama a la API por HTTP con `JOBIT_API_URL` (por defecto
`https://jobs.wefaber.net`).

| Herramienta       | Qué hace                                          |
| ----------------- | ------------------------------------------------- |
| `search_jobs`     | `GET /api/jobs`: ofertas filtradas y paginadas.   |
| `get_job`         | `GET /api/jobs/:id`: una oferta completa.         |
| `market_overview` | `GET /api/market`: el tablero resumido.           |
| `list_filters`    | `GET /api/meta`: rubros, departamentos y fuentes. |

```bash
bun run --cwd mcp start        # local, por stdio
bun run --cwd mcp start:http   # el que corre hosteado
```

Detrás de nginx (`location = /mcp`) corre como `jobit-mcp.service` en el puerto 3301 (el 3300 lo usa wefaber-status en ese host). El detalle y los JSON de configuración están en `mcp/README.md`.

## Perfil y estadísticas

El perfil (nivel educativo, títulos, cursos, años de experiencia) se guarda solo
en `localStorage`, junto con las guardadas, los descartes y el seguimiento.

Con el interruptor prendido salen del navegador dos cosas, las dos sin
identificador y sin que se guarde ip ni user agent:

- **Un resumen por día** a `POST /api/stats`: nivel educativo y cantidades
  (títulos, cursos, guardadas, postulaciones, cuántas pasaron a entrevista y
  cuántas se cerraron).
- **Eventos de uso** a `POST /api/events`, en lote y recién cuando la pestaña se
  esconde: qué puesto se buscó, qué filtros se usaron y a qué avisos se les dio
  a "Postularme".

Ninguno de los dos lleva texto libre. Lo que se escribe en el buscador no sale:
sale el puesto que ese texto nombra, del mismo catálogo con el que se cuentan
los avisos (`worker/src/roles.ts`), o `otro` cuando no nombra ninguno. Y la API
vuelve a recortar todo contra ese vocabulario antes de escribir, así que el
archivo no puede terminar guardando texto libre por más que alguien se lo mande
a mano.

Las filas se estampan con el día y nunca con la hora, y no hay sesión ni orden
entre ellas, así que dos eventos del mismo navegador quedan indistinguibles de
dos de navegadores distintos. El panel de perfil muestra el JSON exacto que se
envía, incluida la cola de eventos sin mandar, y tiene el interruptor para
apagarlo.

## Términos y privacidad

`web/terminos.html` y `web/privacidad.html`, dos entradas más del build. No
cargan React: el estilo sale de `web/src/legal.css`, que importa el mismo
`index.css` que la app, y todo el javascript es `web/src/legal.ts`, dos kilos
que hacen tres cosas, las tres opcionales: marcan en el índice la sección que se
está leyendo, pliegan ese índice en el teléfono y cambian de un documento al
otro sin recargar la página. Sin javascript el índice es una lista de enlaces
que andan y cambiar de documento es navegar.

Las dos comparten cáscara: arriba la misma isla de la app y al costado el
índice, fijo mientras se lee. En el teléfono ese índice es un desplegable
cerrado, como los grupos del panel: el `<details>` viene abierto en el html, así
que sin javascript se ve entero. En `lg` el resumen que lo abre no se dibuja y
el índice se muestra igual aunque el `details` esté cerrado, con
`::details-content` detrás de un `@supports`, porque si eso dependiera del
estado del `details` una ventana agrandada podría quedarse sin índice y sin
forma de abrirlo.

Cambiar entre los dos documentos no recarga: se pide el html, se reemplaza el
`<main>`, se actualizan el título y el canonical y la url queda como si se
hubiera navegado, con el `popstate` atendido. El otro documento se trae medio
segundo después de cargar, así que el primer cambio no espera a la red.

Se sirven en `/terminos` y `/privacidad`, y como el build deja los archivos con
`.html` cada una necesita su `location =` en `deploy/nginx.conf`, igual que
`/admin`: el catch-all devolvería la app y la url quedaría mostrando el
buscador. Esa misma regla la repite un plugin en `web/vite.config.ts` para el
dev server y para `vite preview`, que si no devuelven la app entera, con React y
el worker de PDF, donde el servidor devuelve un documento de texto. Están en el
sitemap y se enlazan desde el panel de perfil, abajo del interruptor de
estadísticas.

La política describe el sistema tal cual está, así que cambiar qué sale del
navegador es cambiar el documento: el punto 4 lista campo por campo lo que
arman `web/src/lib/stats.ts` y `web/src/lib/events.ts`, y el punto 5 admite lo
único que el resto del diseño no evita, que el término de búsqueda viaja en la
query de `/api/jobs` y queda en el `access_log` de nginx junto a la ip.

## Compartir y embeber

Cada oferta tiene un botón de compartir, tanto en la tarjeta como en el panel:
mandarla con el menú del sistema, copiar el enlace, pasarla por WhatsApp o
copiar el iframe para pegarla en otra página.

| URL            | Qué muestra                                                   |
| -------------- | ------------------------------------------------------------- |
| `/?job=<id>`   | La app con esa oferta abierta.                                |
| `/?embed=<id>` | Solo esa oferta, sin el resto de la interfaz, para un iframe. |

El embed acepta `&theme=light` o `&theme=dark`; sin el parámetro sigue el
esquema del navegador. Solo lee la oferta, enlaza al aviso original y no toca
nada de lo guardado en el navegador de quien la ve.

## Indexado y previsualizaciones

El dominio de producción es `https://jobs.wefaber.net`. Está escrito a mano en
tres lugares, así que un cambio de dominio los toca a los tres:
`web/index.html` (canonical, `og:url`, `og:image`) y `web/public/robots.txt`.
El sitemap ya no es un archivo: lo arma la API (`/sitemap.xml`) con las
direcciones fijas y una entrada por servicio publicado, así que nunca queda
viejo.

La cáscara que se sirve trae el título, la descripción, el canonical, las
etiquetas Open Graph y Twitter, el manifiesto y un JSON-LD con `WebSite` y
`WebApplication`. La imagen de previsualización es `web/public/og.png`
(1200x630), generada del banner de `web/brand/`.

Mientras la app corre, `web/src/lib/meta.ts` reescribe título y descripción con
la oferta abierta: lo ven la pestaña, el historial y los buscadores que ejecutan
JavaScript. Pero eso no alcanza para los scrapers de WhatsApp o LinkedIn, que no
ejecutan nada.

Por eso el contenido que se busca con intención alta tiene su propia dirección,
servida por la API y puesta delante de la app por nginx (`api/src/site.ts`):

| Ruta                     | Qué muestra                                                                                        |
| ------------------------ | -------------------------------------------------------------------------------------------------- |
| `/empleo/<id>`           | La ficha de una oferta, con su descripción y su JSON-LD. Es la URL que se comparte.                |
| `/mercado`               | El informe del mercado.                                                                            |
| `/rubro/<slug>`          | Las ofertas de un rubro.                                                                           |
| `/departamento/<nombre>` | Las ofertas de un departamento.                                                                    |
| `/puesto/<slug>`         | Las ofertas de un puesto.                                                                          |
| `/servicios/<slug>`      | La ficha de un servicio publicado, con `Service` y `ProfilePage` en JSON-LD.                       |
| `/sitemap.xml`           | El sitemap, armado al vuelo con las fichas publicadas.                                             |
| `/entrevista/<rubro>`    | La guía de entrevista de un rubro: preguntas frecuentes, habilidades y sus ofertas, con `FAQPage`. |

Son documentos HTML sueltos, sin React: el mismo patrón que `/terminos`. Un
scraper los lee enteros, así que un enlace compartido ya no previsualiza como la
portada. La app sigue siendo la experiencia: cada página enlaza a la vista
filtrada correspondiente. Además, la intro del onboarding dejó de tapar el
tablero: es una capa sobre la app montada, así que el listado se pide y se
dibuja igual en la primera visita.

El JSON-LD `JobPosting` sale solo en `/empleo/<id>` y solo cuando la oferta vive
acá de verdad: `source` igual a `jobit` y sin enlace de postulación externo
(`directApply`). Las scrapeadas no lo llevan y siguen enlazando al aviso
original, porque marcarlas como propias es lo que Google penaliza en los
agregadores. El canonical de cada página apunta a sí misma; el `?embed=` se marca
`noindex` en tiempo de ejecución.

La ficha de un **servicio** es el caso contrario: el servicio vive acá, así que
`/servicios/<slug>` sí lleva marcado, `Service` y `ProfilePage`, con quien lo
ofrece como `Person`. El `AggregateRating` entra solo con dos votos o más: con
cero o con uno solo es justamente lo que se penaliza.
Las guías de entrevista (`/entrevista/<rubro>`, una por rubro) llevan `FAQPage`
solo con las preguntas: una lista vacía no se marca. Adentro de la app, filtrar
por un rubro despliega la misma guía como "Prepará tu entrevista", con el mismo
contenido curado que sirve la API.

## Cuentas

Para publicar servicios va a hacer falta una cuenta; buscar trabajo no. Es lo
único del sistema que se guarda en el servidor, y se guarda lo mínimo: handle,
nombre visible y hash de contraseña (argon2id). El email es opcional y solo
sirve para recuperar la cuenta, el segundo paso por TOTP es opcional, y los dos
van cifrados en reposo con una clave que vive en `JOBIT_SECRET_KEY_FILE`.

El login es por `handle`, no por email, justamente para que el email pueda
faltar. Quien no lo carga se lleva códigos de respaldo y se queda sin reset: los
códigos se muestran una sola vez y en la base queda su sha256. Nada de IP, user
agent, historial de inicios ni "último acceso desde"; las filas se estampan con
el día y nunca con la hora, igual que las estadísticas.

En la interfaz todo esto vive en la pestaña **Cuenta** del panel de
preferencias: el estado de la sesión, lo que se guarda del lado del servidor y
los botones de cada trámite. Crear la cuenta, entrar, recuperar el acceso,
cambiar la contraseña, el email o el segundo paso y borrar la cuenta abren el
mismo modal, cada uno con su pantalla.

El **sync entre navegadores** es opcional y viene apagado. Prendido, el servidor
guarda en `user_sync` un JSON que no interpreta —perfil, preferencias, guardadas,
postulaciones y fuentes propias— cifrado en reposo con la misma clave que el
email y el TOTP. Al entrar desde otro navegador se baja, se mezcla con lo local y
se vuelve a subir; lo que se acumula se une y lo que se elige de a uno lo gana el
navegador que estás usando. Apagarlo borra la fila.

La sesión es una cookie `jobit_session` (`HttpOnly`, `SameSite=Lax`, alcance
`/api`, 30 días con renovación) y en la base solo queda el sha256 del token. Es
otra sesión que la del panel: una cookie de usuario no abre `/api/admin` y una
del panel no abre `/api/me`. Probar contraseñas está limitado a diez intentos
cada quince minutos por dirección. `DELETE /api/me` borra de verdad: usuario,
sesiones, códigos y, cuando existan, los servicios publicados.

Better Auth quedó descartado a propósito: exige email para todo usuario, guarda
el token de sesión sin hashear y no cifra el secreto TOTP, las tres cosas que la
Zero Data Policy evita.

## Ayuda y novedades

Dos cosas para no perderse. La **ayuda** es un botón **?** en la barra de
arriba, siempre visible: qué hace JobIt, cómo se busca, la tabla de atajos del
buscador (la misma del `?` que tiene el campo) y qué se guarda y dónde —el
navegador, y la cuenta solo si se prende la sincronización—. Es la referencia
corta; el tutorial paso a paso no está todavía a propósito, hasta que el resto
deje de moverse.

La pestaña **Novedades** junta cuatro bloques, todos calculados en el navegador
sobre datos que ya existen, sin contenido redactado ni pedidos por persona:

- **Para vos**: ofertas recientes que cumplen las preferencias, cada una con el
  motivo (el rubro, la zona, la modalidad, el nivel).
- **Para arrancar**: pasantías y ofertas que no piden experiencia, para quien
  recién empieza.
- **Cierres próximos**: lo que la persona sigue —guardadas y postulaciones— con
  fecha de cierre cerca.
- **Del mercado**: la foto del informe público, con un aviso explícito de que
  todavía no hay serie histórica y, por lo tanto, ninguna tendencia inventada.

La lista reciente sale de la misma consulta del tablero (`sort=match`, últimos
30 días), así que se cachea igual que las demás vistas: abrir la pestaña no
vuelve a pedir lo que ya estaba. Sin informe de mercado, ese último bloque no se
dibuja, y un rubro sin ofertas que encajen no deja una caja vacía.

## Panel de administración

En `/admin`, con su propio bundle: quien entra a buscar trabajo no se baja el
código de administrar empresas. Tiene tres pestañas: **Empresas** y **Ofertas**,
que son la mitad operativa de que puedan publicar directo en vez de depender del
scrapeo, y **Uso**, que es lo único del sistema que mira el uso de todos juntos.

Uso lee de vuelta `stats.jsonl` y `events.jsonl` sobre una ventana de 7, 30 o 90
días: cuántos resúmenes llegaron, qué se buscó, qué búsquedas no devolvieron ni
una oferta, qué avisos concentran los clicks en "Postularme", qué filtros se
usan, y las guardadas, postulaciones, entrevistas y cerradas del período. Es de
solo lectura y no agrega ni un dato nuevo: cuenta filas que ya estaban escritas,
sin identificador y con el día y nunca la hora, así que sigue sin haber nada por
persona. Las búsquedas sin resultados son el único corte que dice qué se busca y
el tablero no tiene.

Las cuentas del panel son filas de la tabla `admins`: usuario, contraseña
argon2id y un segundo paso TOTP obligatorio, con el secreto cifrado. La pestaña
**Admins** lista las cuentas, crea invitaciones (un enlace de 48 horas y un solo
uso) y revoca a otro admin, lo que le cierra las sesiones; nadie se revoca a sí
mismo ni deja el panel sin un admin activo. Sin `JOBIT_SECRET_KEY_FILE` el panel
falla cerrado (503). Con la base vacía, `/admin` muestra "Primera
configuración", que se reclama con el token que la API deja en
`admin-setup.token` junto a la base (o, en un despliegue que ya tenía panel, con
la clave heredada de `ADMIN_PASSWORD_HASH_FILE`, que después ya no inicia
sesión). Ver `deploy/README.md`.

La configuración de la API va en **`api/.env`**, no en la raíz: la API arranca
con `bun run --cwd api start`, así que Bun carga el `.env` de ese directorio y
el de la raíz no lo ve. En `api/.env.example` están todas las variables.

```bash
bun -e 'await Bun.write("data/secret.key", Buffer.from(crypto.getRandomValues(new Uint8Array(32))).toString("base64url"))'
cp api/.env.example api/.env   # y descomentá JOBIT_SECRET_KEY_FILE y ADMIN_INSECURE_COOKIES
bun run dev
```

Al arrancar con la base vacía la API deja `data/admin-setup.token` y el log dice
la ruta (nunca el token). En `/admin`, "Primera configuración" pide ese token,
un usuario, una contraseña y el código de tu app de autenticación; después los
demás admins entran por invitación. Sin `JOBIT_SECRET_KEY_FILE` el panel
contesta 503.

`ADMIN_INSECURE_COOKIES=true` saca el flag `secure` de la cookie, que sobre
`http://` la haría inservible. En producción no se pone.

La sesión es una cookie `HttpOnly`, `SameSite=Strict`, con alcance
`/api/admin` y vencimiento de 12 horas. En la base solo se guarda el sha256 del
token, nunca el token, así que una copia del archivo no alcanza para hacerse
pasar por una sesión abierta. Probar claves está limitado a diez intentos cada
quince minutos por dirección.

Las empresas viven en SQLite (`data/jobit.db`, `DB_FILE` para moverlo), aparte
del JSON del scraper, que se reescribe entero en cada corrida y no es lugar para
algo que la app edita.

## Panel de empresa

En `/empresas`, con su propio bundle: quien busca trabajo no se baja el código
de administrar una empresa. La empresa entra con su cuenta (correo o slug más
contraseña), ve cómo rinden sus publicaciones y administra lo suyo. El alta es
autogestionada y **nace pendiente**: el admin la aprueba desde `/admin` y recién
ahí puede publicar. `offers.ts` ya saca al tablero solo lo publicado de una
empresa aprobada, así que una cuenta sin aprobar no filtra nada.

La cuenta vive en su propia tabla (`company_accounts`, con `company_sessions`
para las sesiones) y es otra cookie: `jobit_company`, `HttpOnly`,
`SameSite=Strict`, alcance `/api/empresas` y 30 días con renovación. No se cruza
con la del panel ni con la de quien publica un servicio, y en la base solo queda
el sha256 del token. Todo lo de la API está acotado a la empresa de la sesión:
una oferta ajena responde 404 igual que una que no existe.

**El segundo paso es obligatorio.** El alta y el ingreso no abren sesión: dejan
un desafío firmado de diez minutos y piden el código de seis dígitos. Quien
todavía no activó el TOTP pasa primero por el QR; al confirmarlo se generan los
códigos de respaldo, que se muestran una sola vez. Sin clave de cifrado
(`JOBIT_SECRET_KEY`) no hay alta de empresa: falla cerrado, porque el secreto
del segundo paso no tiene dónde guardarse cifrado.

La contraseña, igual que la de las cuentas de usuario, pide un mínimo de
seguridad: diez caracteres y al menos dos tipos entre mayúsculas, minúsculas,
números y símbolos. La misma política se aplica en el navegador, para mostrarla
mientras se escribe, y en la API, que es la que decide. El alta pide repetirla, y
cambiarla pide, además, el código del segundo paso y un código de seis dígitos
que se manda al primer correo verificado.

En **Seguridad** cada trámite tiene su tarjeta y su propio pedido: **cambiar el
2FA** (se pide la contraseña, se muestra el QR nuevo y el código lo confirma; el
viejo sigue andando hasta ese momento), **cambiar la contraseña**, **lockdown**
—cerrar la sesión en todos los dispositivos y renovar los códigos de respaldo,
para cuando sospechás que alguien más entró— y **desactivar la cuenta**, que
apaga todo hasta recuperarla con el enlace que va al correo de recuperación
verificado. Las cuentas desactivadas no entran ni con el código de respaldo: la
única puerta de vuelta es ese enlace.

El panel está **dividido en áreas** —Imagen, Identidad, Redes, Correos,
Privacidad, Miembros y Seguridad—, una por vez y cada una con su propio
guardado, así nada es un scroll largo. En **Identidad** el teléfono se elige con
el país de un menú con banderas (el prefijo lo pone el sistema) que se puede
filtrar escribiendo el nombre —"argentina" deja Argentina primera— y el sitio se
verifica con un registro DNS TXT (`_jobit.<dominio>`): la URL queda vigente
mientras el registro exista y se vuelve a comprobar cada 24 horas. En **Redes**
se carga el usuario o el enlace completo y da igual: el servidor normaliza
(`acme` en Instagram es `instagram.com/acme`; `acme` en LinkedIn es la página de
empresa). En **Privacidad** se elige qué se muestra en la ficha pública. En
**Imagen** el logo va arriba, con la previsualización a los tamaños a los que se
dibuja en el tablero, y el banner abajo a lo ancho.

La empresa administra sus **correos** —facturación, contacto, soporte y
recuperación— y su perfil, con **logo y banner** (imágenes a disco, servidas por
una ruta propia). Cada correo se confirma con un enlace de un solo uso que vence
a las 24 horas; hasta entonces el panel lo marca como sin verificar. El correo de
recuperación es el alterno al de contacto y es la salida para recuperar la
cuenta: pide un enlace, lo recibe, elige una contraseña nueva y vuelve a activar
el segundo paso. Sin proveedor de correo configurado los envíos quedan en el
log, con el enlace adentro, para poder probar el recorrido en local.

También puede **designar miembros**: usuarios de JobIt, por handle, que figuran
como parte de la empresa. Es solo la designación; no entran al panel ni publican
por estar ahí.

Los envíos salen por **Resend** (`RESEND_API_KEY` y `MAIL_FROM`): una API HTTP,
sin dependencia nueva, con dominio e IP propios firmando SPF/DKIM, que es lo que
separa la bandeja de entrada del spam. Con SMTP casero la entrega queda a cargo
de una IP que nadie conoce.

**Las métricas no saben de nadie.** `offer_daily` suma por oferta y por día
(vistas, clics al aviso y postulaciones confirmadas): dice cuántas veces, nunca
quién. Suben por el mismo canal anónimo de `/api/events` (`offer_view`,
`offer_click`, `offer_apply`, que llevan solo el
id público de la oferta) y solo para las publicadas acá; si la persona apagó el
envío de estadísticas, no suben, y son entonces una muestra de quien lo tiene
prendido. El **Resumen** muestra las visitas a la empresa, las publicaciones y las
postulaciones, una gráfica de la actividad por día (con los días en cero
incluidos), las **palabras clave** que nombran sus avisos —extraídas con el mismo
catálogo de habilidades que el informe de mercado, y que después alimentan al
recomendador—, los **puestos más buscados** en JobIt (un corte agregado de las
búsquedas anónimas: qué se busca, nunca quién) y los rankings de más vistas y más
postuladas, todo en una ventana de 7, 30 o 90 días. Ninguna de esas lecturas
agrega una fila por persona.

### Probar en local

```bash
bun install
cp api/.env.example api/.env   # descomentá ADMIN_INSECURE_COOKIES y JOBIT_SECRET_KEY_FILE
bun -e 'await Bun.write("data/secret.key", Buffer.from(crypto.getRandomValues(new Uint8Array(32))).toString("base64url"))'
bun run dev
```

El dev server resuelve `/empresas` y `/admin` igual que producción, así que se
prueba el recorrido entero: se crea la empresa en `/empresas` (con su segundo
paso), se aprueba en `/admin` (que sin nginx de por medio no filtra por IP) y
recién ahí publica. Sin `RESEND_API_KEY` los correos de verificación no salen:
quedan en la consola de la API con el enlace para abrirlos a mano.

El **admin solo se alcanza desde la VPN interna (Tailscale)**: nginx deja
`/admin` y `/api/admin` a `100.64.0.0/10` (y `fd7a:115c:a1e0::/48` en IPv6), con
la clave como segunda cerradura. `/empresas` es público porque es autoservicio.

Queda para la próxima tanda el material complementario por publicación, los
extras (path de LearnIt, llaves de acceso, conectores de calendario) y el feed
de la empresa; el modelo y el panel ya están armados para colgar eso. Los planes
más grandes —recomendación personalizada, postulaciones con preguntas,
learning paths de evaluación, análisis automático de postulaciones, perfil
mejorado con feed, servicios de emprendedores y oficios, y el plan de pago con
IA— están en [`docs/roadmap.md`](docs/roadmap.md).

Quien busca trabajo usa JobIt gratis; los ingresos vienen de empresas,
emprendedores y oficios que pagan por las funciones con IA. Toda la IA usa
laboratorios de Estados Unidos (Anthropic, xAI), no OpenAI.

## Fuentes

| Fuente            | Estado                                                                                  |
| ----------------- | --------------------------------------------------------------------------------------- |
| BuscoJobs Uruguay | Activa. El worker sale por el egress de la PC para que no le conteste 403 (ver abajo).  |
| Uruguay Concursa  | Activa. Llamados del Estado abiertos y próximos, con fecha de cierre.                   |
| Empleo.com.uy     | Activa. Se lee por la API REST de WordPress: aviso completo, sin clave y sin proxy.     |
| Gallito           | Pendiente. El sitio responde 403 detrás de Cloudflare y necesita un navegador headless. |

El worker consulta de a una petición por vez, con pausa entre pedidos, y cachea
las descripciones en `worker/cache/` para no volver a pedirlas. Es una
herramienta de uso personal: no republica las ofertas, siempre enlaza al aviso
original.

Si una fuente vuelve vacía, el worker conserva lo que esa misma fuente había
dejado en la corrida anterior (`worker/src/keep.ts`) en vez de escribir cero.
Un 403 no puede vaciar el tablero.

## Scrapeo, agenda y salida por proxy

El scrapeo corre en el VPS cada seis horas (`deploy/jobit-scrape.timer`). Pero
BuscoJobs le contesta 403 a la IP del VPS, que es de datacenter, así que el
worker sale a internet por el egress de la PC: una máquina con IP limpia presta
su salida con `bun run egress` (`worker/src/egress.ts`, un proxy CONNECT mínimo,
sin dependencias).

En la PC:

```bash
EGRESS_HOST=<ip-del-tailnet> EGRESS_PORT=8787 EGRESS_TOKEN=<clave> bun run egress
```

En el VPS, en `worker/.env` (que es el que Bun carga cuando corre el service):

```
JOBIT_SCRAPE_PROXY=http://:<clave>@<ip-del-tailnet>:8787
JOBIT_HEARTBEAT_URL=https://hc-ping.com/...
```

`JOBIT_HEARTBEAT_URL` se pinguea **solo cuando BuscoJobs vino fresco**: es el
canario de que el egress sigue vivo, y si la señal deja de llegar un monitor
avisa. Si algún día se contrata un proxy residencial pago, `JOBIT_SCRAPE_PROXY`
apunta ahí y la PC deja de hacer falta: es cambiar una variable.

### Cargar las ofertas a mano

Si preferís no depender de la agenda, `bun run scrape:push` hace el scrapeo y lo
sube por HTTP. Es `bun run scrape` seguido de `bun run push`, que manda
`worker/output/jobs.json` a `POST /api/ingest/jobs`. La API lo valida, lo escribe
al lado y renombra, y como relee por mtime queda servido sin reiniciar nada.

La configuración de la máquina que scrapea va en **`worker/.env`**
(`worker/.env.example` tiene todas las variables):

```
JOBIT_INGEST_URL=https://jobs.wefaber.net/api/ingest/jobs
JOBIT_INGEST_TOKEN=<el mismo que INGEST_TOKEN_FILE en el servidor>
```

La credencial es un token propio y no la sesión del panel: quien scrapea es una
máquina, y lo único que tiene que poder hacer es reemplazar el archivo de
ofertas. Sin token configurado del lado de la API la ruta contesta 404, igual
que `/api/admin`.

Tres cosas que la ingesta no deja pasar, porque las tres borrarían el tablero
por accidente: un archivo sin ofertas, un archivo que no tiene la forma de
`jobs.json`, y un archivo más viejo que el que ya está publicado. El cuerpo
viaja comprimido (cinco megas se van en poco más de uno) y también se acepta el
JSON pelado, así que a mano es:

```bash
gzip -c worker/output/jobs.json | curl -sS -X POST --data-binary @- \
  -H "authorization: Bearer $JOBIT_INGEST_TOKEN" \
  -H "content-type: application/octet-stream" \
  https://jobs.wefaber.net/api/ingest/jobs
```

## Licencia

Apache License 2.0. El código se puede usar, modificar y redistribuir; hay que
conservar `LICENSE` y `NOTICE`, y mencionar JobIt como proyecto original
(`https://github.com/faku-org/jobit`, `https://jobs.wefaber.net`). El nombre,
el logo y la identidad visual son de Faber y no van con esa licencia.
