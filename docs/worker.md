# Worker (scrapers)

Trae ofertas de portales uruguayos y escribe `worker/output/jobs.json`. Es una
herramienta de uso personal: no republica las ofertas, siempre enlaza al aviso
original.

## Correr

```bash
bun run scrape          # scrapeo completo (la primera vez ~15 min por las descripciones)
bun run push            # sube worker/output/jobs.json a una API remota
bun run scrape:push     # las dos cosas
bun run --cwd worker start   # equivalente a scrape
bun run patrones        # qué piden las ofertas de un puesto (solo lee jobs.json)
```

La configuración va en **`worker/.env`** (Bun carga el de ese directorio cuando
corre el worker). `worker/.env.example` tiene todo.

| Variable               | Para qué                                                                                                                        |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| `JOBIT_INGEST_URL`     | URL de `POST /api/ingest/jobs`.                                                                                                 |
| `JOBIT_INGEST_TOKEN`   | El mismo token que `INGEST_TOKEN_FILE` en el servidor.                                                                          |
| `JOBIT_SCRAPE_PROXY`   | Proxy de salida (`http://usuario:clave@host:puerto`).                                                                           |
| `JOBIT_HEARTBEAT_URL`  | Se pinguea solo cuando BuscoJobs vino fresco.                                                                                   |
| `GOOGLE_MAPS_API_KEY`  | Ubicación de las ofertas (ver "Ubicación"). Opcional.                                                                           |
| `SERPER_API_KEY`       | Proveedor de respaldo para la ubicación. Opcional.                                                                              |
| `GEO_PROVIDER`         | `google-places` o `serper`; sin él, el que tenga clave.                                                                         |
| `JOBIT_GEO_MAX`        | Consultas a Google por corrida (400 por defecto).                                                                               |
| `JOBIT_CONTACT_MAX`    | Sitios nuevos a revisar por el correo de contacto (80).                                                                         |
| `JOBIT_CONTACT_PYTHON` | Python del sidecar de correos, si no está el `.venv`.                                                                           |
| `JOBIT_TREG_TOKEN`     | Clave de treg.to (y `JOBIT_TREG_SEARCH=1` para búsqueda paga). También sirve de alias de `TREG_DEFAULT_TOKEN` en la API (#265). |
| `JOBIT_RAPID_TOKEN`    | Clave de RapidAPI para la fuente JSearch.                                                                                       |
| `JOBIT_CAREERS`        | `1` suma las páginas de empleo propias ya descubiertas.                                                                         |
| `JOBIT_COUNTRY`        | País activo (ISO alfa-2; `UY` por defecto).                                                                                     |
| `JOBIT_COUNTRIES`      | Lista permitida separada por coma (default: el país activo).                                                                    |
| `JOBIT_GALLITO_MAX`    | Avisos nuevos de Gallito a leer por corrida (900 por defecto).                                                                  |
| `JOBIT_RANDSTAD_MAX`   | Avisos nuevos de Randstad a leer por corrida (200 por defecto).                                                                 |

## Fuentes

| Fuente              | Estado                                                                                                                           |
| ------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| BuscoJobs Uruguay   | Activa. Necesita salir por una IP limpia (ver abajo).                                                                            |
| Uruguay Concursa    | Activa. Llamados del Estado, con fechas de apertura y cierre.                                                                    |
| Empleo.com.uy       | Activa. API REST de WordPress: trae el aviso entero, sin clave.                                                                  |
| Computrabajo        | Activa. Portada por departamento y detalle con su JSON-LD `JobPosting`; desde una IP residencial contesta directo.               |
| Gallito Luis        | Activa. Lee el sitemap y el detalle de cada aviso (`/anuncio/<slug>`); no toca `/buscar/`, que el robots prohíbe.                |
| Randstad Uruguay    | Activa. Sitemap de avisos vigentes y detalle con su JSON-LD `JobPosting`; cachea en `worker/cache/randstad.json`.                |
| Treg                | Activa con `JOBIT_TREG_*` (boards o búsqueda paga por país).                                                                     |
| JSearch             | Activa con `JOBIT_RAPID_TOKEN`: Google for Jobs vía RapidAPI, una página de 10 ofertas por corrida.                              |
| Sitio de la empresa | Activa con `JOBIT_CAREERS=1`: páginas propias descubiertas con Exa (ver [descubrimiento-empleos.md](descubrimiento-empleos.md)). |

### Gallito Luis (`trabajo.gallito.com.uy`)

El portal de trabajo de El País no se lista por `/buscar/` porque su
`robots.txt` lo prohíbe. En su lugar se lee el `sitemap.xml` público, que trae
los avisos vigentes ordenados de más nuevo a más viejo, y se abre cada
`/anuncio/<slug>` (permitido), donde el JSON-LD `JobPosting` da título, empresa,
fechas y ubicación, y las secciones `Responsabilidades`, `Funciones` y
`Requisitos` dan el texto. El aviso parseado queda en
`worker/cache/gallito.json` por URL: las corridas siguientes solo piden los
avisos nuevos, y los vencidos (`validThrough` pasado) se descartan.
`JOBIT_GALLITO_MAX` limita cuántos avisos nuevos se leen por corrida (900 por
defecto; el sitemap tiene unos 800).

### Randstad Uruguay (`randstad.com.uy`)

La consultora publica los avisos vigentes en
`/sitemaps/jobs/sitemap-jobdetails.xml` y su `robots.txt` permite `/trabajos/`
(solo prohíbe parámetros de búsqueda y `/apply/`). Se abre cada
`/trabajos/<slug>_<ciudad>_<id>`, donde el JSON-LD `JobPosting` da título,
empresa, ubicación, fechas, jornada y salario, y la descripción convertida a
texto. El aviso parseado queda en `worker/cache/randstad.json` por URL; las
corridas siguientes solo piden los nuevos y se descartan los vencidos.
`JOBIT_RANDSTAD_MAX` limita cuántos avisos nuevos se leen por corrida (200 por
defecto).

### País configurado y fuentes internacionales

El país activo sale de `JOBIT_COUNTRY` (UY por defecto) y `JOBIT_COUNTRIES` es
la lista permitida (separada por coma; el país activo siempre queda incluido).
Sin variables, todo funciona igual que antes. La tabla de cobertura vive en
`worker/src/sources/capabilities.ts` y la usan el worker, la API y la web:

- **Fuentes con scraper uruguayo** (BuscoJobs, Uruguay Concursa, Empleo.com.uy,
  Computrabajo UY, Gallito, Randstad, Sitio de la empresa): se omiten limpiamente cuando
  `JOBIT_COUNTRY` no es `UY`; la corrida lo informa en el log.
- **Fuentes por país** (Treg y JSearch): leen el país configurado en la consulta
  y en el filtro de filas. Treg además filtra las boards libres por ese país.
  El reenvío de Treg en la API acepta el país pedido solo si está en
  `JOBIT_COUNTRIES`.
- `/api/meta` expone `country` y la web filtra/anota la lista de fuentes y
  manda ese país a Treg y JSearch.

### Proveedores evaluados que no entran

- **LinkedIn Jobs**: la búsqueda pública responde, pero su `robots.txt` y sus
  términos prohíben el acceso automatizado sin permiso expreso; no hay API
  pública sin acuerdo de partner. Queda documentado como pendiente.
- **Indeed Uruguay**: el listado a veces responde con UA de navegador, pero
  `/viewjob` (el detalle) está prohibido por robots, devuelve 401/Authenticating
  y la paginación dispara un Security Check 403. No es confiable ni verificable
  con los patrones del worker.
- **Glassdoor**: 403 y términos que prohíben el scraping; su API es paga/partner.
- **Opcionempleo**: `robots.txt` prohíbe `/job/`, `/jobview/` y los parámetros
  de paginación; no queda un camino permitido para el detalle.
- **Gallito / El País**: `www.gallito.com.uy` hoy es un portal inmobiliario y
  `empleos.elpais.com.uy` no resuelve; el clasificado de trabajo sigue en
  `trabajo.gallito.com.uy`, que es el que se integró arriba.
- **Jooble / Careerjet / agregadores**: requieren una clave de partner o pagan
  por uso y no hay clave de prueba verificable; JSearch (Google for Jobs) ya
  cubre parte de esos avisos con la clave de la persona.

Empleo.com.uy publica cada aviso como un post de WordPress, así que se lee por
`/wp-json/wp/v2/posts` (cien por página, con fecha, rubro y cuerpo) y no hay
segunda request por oferta. El sitio no despublica: los avisos de 2019 siguen
ahí, y por eso la corrida solo pide la ventana de los últimos 30 días. Además,
los avisos que publican su ventana de postulación y ya cerraron quedan afuera;
los que no la publican entran igual, porque no hay señal de que estén cerrados
(la misma regla que las ofertas cerradas en la empresa).

Quedan afuera los artículos, las noticias y los llamados públicos (esos entran
por Uruguay Concursa, que es la fuente y publica la fecha de cierre) y los
avisos que mandan a postular a BuscoJobs (esos ya entran por BuscoJobs, con
empresa, sueldo y el chequeo de cierre).

Las fuentes que publican cuándo abren las inscripciones dejan el dato en
`opens_at` (ISO), junto al `closes_at` que ya existía: Uruguay Concursa lo
trae en `LlaFchApeIns` (y en el texto de `PeriodoInscripciones` como respaldo)
y Empleo.com.uy en el primer día de su ventana de postulación ("del 30/11 al
14/12"); el resto de las fuentes deja `null`. Los llamados de Uruguay Concursa
listados como "Próximo" llegan con la apertura en el futuro: la oferta igual
entra (con esa fecha como `date_posted`, como hasta ahora), pero la UI muestra
"Abre el …" sin botón de postulación hasta que abra, y tampoco sugiere
postularse el día de la publicación. El campo viaja en `jobs.json` como el
resto de la oferta scrapeada; las ofertas propias de la base de datos no
tienen apertura futura y reciben `opens_at: null` al salir por la API.

El worker pide de a una petición por vez, con pausa, y cachea las descripciones
en `worker/cache/`. Si una fuente vuelve vacía, conserva lo que esa fuente había
dejado en la corrida anterior (`worker/src/keep.ts`): un 403 no puede vaciar el
tablero.

## Ofertas cerradas en la empresa

BuscoJobs publica algunas ofertas como vigentes pero manda a postular a la página
de la empresa (`IdModoPostulacion` 3, URL en `ReferenciaExterna`). La empresa
cierra la búsqueda en su ATS y el portal no se entera. El worker mira esa página
(`worker/src/closed.ts`) y saca la oferta solo con una señal inequívoca:

- **404 o 410**: el ATS borró el aviso (Teamtailor, Seeker, Marriott...).
- **meetpia**: `"status":"closed"` en el payload de la página.

Un 401/403, un timeout o una redirección a un login no deciden: la oferta queda.
Los veredictos se guardan en `worker/cache/external.json`; una cerrada no se
vuelve a pedir, una abierta o dudosa se vuelve a mirar a las 12 h. Va directo, no
por `JOBIT_SCRAPE_PROXY`. `JOBIT_EXTERNAL_CHECK=0` lo apaga.

Para sumar otro ATS con estado explícito, agregar su host a `STATUS_HOSTS` (si
usa el mismo campo) o una regla en `verdictFrom`, con su test.

## Ubicación de las ofertas (`geo`)

`worker/src/geo.ts` le pone a cada oferta un `geo` para el mapa de la ficha y el
mapa de búsqueda:

```ts
geo?: {
  lat: number
  lng: number
  label: string // la dirección del aviso, o "empresa, ciudad, departamento"
  source: 'places' | 'address' // 'address': el aviso publicaba la dirección
  place_id: string // Google Places
} | null
```

`null` (o ausente) significa sin ubicación, y la UI lo dice: no hay coordenadas
aproximadas. Da `null` cuando la empresa no tiene nombre (Confidencial, Reservado,
"Importante empresa…", ver `isAnonymousCompany`), cuando Google no encuentra nada,
cuando el punto cae fuera de Uruguay o cuando, buscando por empresa, el lugar que
devuelve no se llama parecido a ella.

- **Consulta:** si la descripción trae `Lugar:`, `Dirección:` o `Sede:` con calle o
  número, es "dirección, ciudad, departamento, Uruguay". Si no, "empresa, ciudad,
  departamento, Uruguay".
- **Proveedores** (interfaz `GeoProvider { search(query) }`, intercambiables):
  - `google-places`: Places API (New), `POST places.googleapis.com/v1/places:searchText`,
    con `regionCode: UY`, `locationRestriction` al rectángulo de Uruguay y un
    `X-Goog-FieldMask` de `places.id,displayName,formattedAddress,location`.
    **La preferida en producción**: es la que cubren los términos de uso.
  - `serper`: `POST google.serper.dev/places` con `gl: uy` y `SERPER_API_KEY`
    (~USD 0,001 por consulta). Respaldo y backfill inicial; el `place_id` es el
    `placeId` o `cid:<cid>` que devuelva.
  - `fixture`: respuestas de mentira para probar en local, sin clave ni costo
    (`GEO_PROVIDER=fixture`, [`fixtures.ts`](../worker/src/fixtures.ts)). Contesta
    toda consulta con un punto a menos de 2 km de la capital del departamento que
    nombra el aviso, siempre el mismo para la misma consulta, para poder ver el
    mapa, "Cómo llegar" y la ficha con datos que no dependen de una clave. Esas
    coordenadas no son una dirección real y **no entran a la caché**: la corrida
    de prueba usa una caché en memoria, así una corrida con clave después no
    hereda puntos inventados. Nunca en producción.
  - `GEO_PROVIDER` elige; sin él, el que tenga clave (Google primero). Si el
    elegido no tiene clave, no se consulta nada. Misma caché y mismos filtros
    para los reales.
- **Clave:** `GOOGLE_MAPS_API_KEY` / `SERPER_API_KEY` en `worker/.env`. Sin
  ninguna, no se consulta nada y el log dice una sola vez `geo: sin
GOOGLE_MAPS_API_KEY ni SERPER_API_KEY, solo se conservan las ubicaciones de la
corrida anterior`. Las claves nunca se loguean ni se escriben en archivos;
  restringí la de Google a Places API (New).
- **Departamento:** si la oferta dice su departamento y el lugar que devolvió
  Google cae en otro, queda sin pin. Pasa con las agencias (Randstad,
  ManpowerGroup): para un trabajo en Artigas devuelven su oficina de
  Montevideo. Los rectángulos de `worker/src/department-bounds.ts` son
  aproximados y tienen unos 15 km de holgura, así que separan el interior de
  Montevideo pero no siempre dos departamentos vecinos. Se aplica también a lo
  que ya estaba en la caché, sin gastar consultas. El log suma
  `N descartadas por caer en otro departamento`.
- **Conservar la anterior:** cuando una corrida no puede consultar una oferta
  (sin clave, sin presupuesto o una falla transitoria), conserva la `geo` que esa
  misma oferta tenía en el `jobs.json` anterior, si el lugar buscado es el mismo
  y `geo.checked_at` tiene menos de 28 días. Así el timer del servidor, que corre
  sin clave, no borra las ubicaciones que subió la PC con `scrape:push`. Si se
  consultó y no hubo lugar confiable, queda `null` igual. El log suma
  `N conservadas de la corrida anterior`.
- **Caché:** `worker/cache/geo.json`, por consulta normalizada. Se guarda el
  `place_id` y lat/lng con su fecha. Los términos de Places permiten guardar el
  `place_id` sin límite pero lat/lng solo hasta 30 días: a los 28 se vuelven a
  pedir. Del contenido de Google no se guarda nada más (ni nombre ni dirección:
  el `label` sale del aviso). Los "sin resultado" también se guardan, 14 días,
  para no repetir la búsqueda cada corrida.
- **Presupuesto:** `JOBIT_GEO_MAX` consultas por corrida (400 por defecto). Con
  ~2400 ofertas la primera carga se reparte en varias corridas; las que faltan
  quedan en `geo: null` y se completan solas. Un error de red no se cachea; ante
  un 400/401/402/403/429 o cinco fallas seguidas se corta la consulta en esa corrida.
- **Salida:** va directo a Google, no por `JOBIT_SCRAPE_PROXY` (Google no bloquea
  la IP del VPS). El `egress.ts` de la PC es un proxy CONNECT sin allowlist.
- **Privacidad:** a Google solo llega el nombre de la empresa o la dirección que
  el aviso publica (datos del aviso) y el departamento. Nada del usuario: corre en
  el worker, nunca en el navegador.

## Postulación por correo y datos de la empresa (BuscoJobs)

El detalle crudo de BuscoJobs ya traía todo esto en la caché
(`worker/cache/details.json`, sin mapear): `worker/src/sources/buscojobs.ts`
lo vuelca a la oferta al parsear, así que suma campos sin pedir nada nuevo.

| Campo en `jobs.json`   | Sale de                                                                                                                                                                 |
| ---------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `company`              | `Empresa.Nombre` (si `Confidencial` es 1 no se publica y manda el del listado).                                                                                         |
| `company_url`          | `Empresa.PaginaWeb`; sin esquema se le pone `https://`. Solo http(s).                                                                                                   |
| `company_logo_url`     | `Empresa.UrlLogoChico` (http(s)); mapeado para uso futuro, sin UI todavía.                                                                                              |
| `apply_mode`           | `IdModoPostulacion`: 1=`email`, 2=`presencial`, 3/4=`url`, otro=`internal`.                                                                                             |
| `external_apply_url`   | `ReferenciaExterna` http(s) en los modos 3/4.                                                                                                                           |
| `source_questions`     | `PreguntasPreFiltrado.Formulario.Preguntas`: `label` = `Texto`, `required` = `Requerido === 1`, `options` = `Opciones[].Texto` únicas, `multiple` = `TipoOpcion === 2`. |
| `contact_email`        | Modo 1 si `ReferenciaExterna` es un correo válido, o el que encuentra el sidecar abajo.                                                                                 |
| `contact_email_source` | `'offer'` si salió del aviso; si no, la URL de la página del sitio donde se encontró (o `'site'`).                                                                      |

Los campos opcionales solo viajan cuando tienen valor: las fuentes que no
publican nada de esto producen las mismas ofertas de siempre. Al fusionar
duplicados (`dedupe.ts`) se conserva el primer valor no vacío del grupo.

### Correo desde el sitio de la empresa

`worker/src/contact-email.ts` completa `contact_email` para las ofertas sin
correo de la fuente pero con `company_url`, buscando en el sitio de la
empresa:

- **Sidecar Python** (`worker/scrapling/contact_email.py`, Scrapling):
  contrato JSON por stdin/stdout (stdout solo JSON; logs a stderr), con
  `--workers` (default 8, o `JOBIT_CONTACT_WORKERS`). Busca en la home y en
  links de contacto/carreras del mismo dominio (máx. 7 páginas), extrae de
  `mailto:`, texto visible, regex y `data-cfemail` de Cloudflare, filtra
  basura (`noreply…`, dominios/imágenes) y clasifica por rol
  (RRHH/CV/empleo…) y cercanía (mismo dominio > externo). Ver
  `worker/scrapling/README.md` para instalarlo (`uv venv .venv` +
  `uv pip install -r requirements.txt`).
- **Caché** `worker/cache/contact-email.json` por host normalizado (sin
  `www.`): un correo encontrado dura 30 días; un «sin correo» 7 días.
- **Presupuesto:** `JOBIT_CONTACT_MAX` sitios nuevos por corrida (80 por
  defecto; `0` = sin consultas nuevas). El Python sale de
  `JOBIT_CONTACT_PYTHON` o de `worker/scrapling/.venv` (`Scripts/python.exe`
  en Windows, `bin/python` en Linux).
- **Fail-soft:** sin Python/sidecar, con timeout (120 s) o con salida
  inválida, se loguea un aviso corto y la corrida sigue sin correos nuevos.
  Nunca rompe el pipeline, igual que la geo. Corre después de `dedupe` y de
  `withGeo`, antes de escribir `jobs.json`.

## Salida por proxy (egress)

BuscoJobs contesta 403 a la IP del VPS. El scrapeo corre en el VPS pero sale a
internet por el egress de una PC:

**En la PC:**

```bash
EGRESS_HOST=<ip-del-tailnet> EGRESS_PORT=8787 EGRESS_TOKEN=<clave> bun run egress
```

**En el VPS** (`worker/.env`):

```
JOBIT_SCRAPE_PROXY=http://:<clave>@<ip-del-tailnet>:8787
JOBIT_HEARTBEAT_URL=https://hc-ping.com/...
```

Si algún día se usa un proxy residencial pago, `JOBIT_SCRAPE_PROXY` apunta ahí y
la PC deja de hacer falta.

## Agenda

Hoy el scrapeo corre en la PC y sube con `scrape:push`, así que en el VPS no
tiene que haber ninguna agenda: ni `jobit-scrape.timer` ni una línea en el
crontab del usuario `jobit`. Una corrida en el VPS escribe el mismo
`/srv/jobit/worker/output/jobs.json` que la ingesta y, sin
`GOOGLE_MAPS_API_KEY` en el `worker/.env` del servidor, deja el tablero sin las
ubicaciones que subió la PC (pasó el 23 de diciembre de 2026 con
`15 */6 * * *` en el crontab de `jobit`). Desde esta versión conserva la `geo`
anterior hasta 28 días, pero lo correcto es no correrla. Para revisar:

```bash
systemctl list-timers --all | grep jobit
sudo crontab -u jobit -l
```

Cuando el scrapeo se mude al VPS, `deploy/jobit-scrape.timer` corre
`jobit-scrape.service` cada seis horas; antes hay que poner la clave en el
`worker/.env` del servidor, que tiene su propia caché de geo y gasta la misma
cuota diaria de Google.

## Cargar a mano

```bash
gzip -c worker/output/jobs.json | curl -sS -X POST --data-binary @- \
  -H "authorization: Bearer $JOBIT_INGEST_TOKEN" \
  -H "content-type: application/octet-stream" \
  https://jobs.wefaber.net/api/ingest/jobs
```

La ingesta rechaza un archivo sin ofertas, uno que no tiene la forma de
`jobs.json` y uno más viejo que el publicado: las tres cosas borrarían el
tablero por accidente.

La ingesta también lleva el histórico de mercado del servidor
(`data/market-history.jsonl`, lo que grafica la vista del analista). Anota el día
de las ofertas que recibe y, con `bun run push`, une los últimos 180 días que
guardó la PC (campo `market_history`). Solo agrega días que faltan o reemplaza un
día por una corrida posterior de ese mismo día: una copia vieja o incompleta no
borra nada. La respuesta dice cuántos días cambió en `history_days`.

Cuando la ingesta cambia ofertas (nuevas, modificadas o retiradas), avisa a
IndexNow en `api.indexnow.org` con la clave pública
`web/public/ca3a97e0a502451280e779e2dfc94ad6.txt`; las ofertas propias publicadas,
editadas o borradas desde el panel avisan igual. En `jobs.wefaber.net` queda
encendido; `INDEXNOW_ENABLED=0` lo apaga y `=1` lo prende en otro dominio
(`api/src/indexnow.ts`).

Antes de subir, `bun run push` (o `scrape:push`) genera en la PC los embeddings
que falten o hayan cambiado con su EmbeddingGemma 2 local —el de la GPU en
`127.0.0.1:8891`; `EMBEDDER_URL`, `EMBEDDER_MODEL`, `EMBEDDER_BATCH` y
`EMBEDDER_TIMEOUT_MS`— y los manda en el campo `embeddings` del mismo JSON:
`{ model, dim: 768, vectors: { [id]: base64(float32 little-endian) } }`. La
caché `worker/output/embeddings-cache.json` evita reembeber y re-subir lo ya
confirmado: solo viajan las ofertas nuevas o modificadas. Si el embedder local
no está, se sube solo `jobs.json` y la API los completa igual.

En producción la API no usa un embedder propio: lo que se calcula en vivo (la
consulta de búsqueda, los similares y las ofertas que publica una empresa) va a
Workers AI, `@cf/google/embeddinggemma-2`, con `EMBEDDER_URL` y
`EMBEDDER_TOKEN` en `/srv/jobit/api/.env`. Es el mismo modelo que el de la PC:
coseno 0,9999 sobre los mismos textos y 99 de 100 en el top 10 sobre 4615
ofertas (2026-12-23), así que los vectores conviven sin reembeber.

La API valida modelo y dimensión, guarda los vectores recibidos en
`offer_embeddings` y además completa en segundo plano los que falten (ofertas
propias o scrapeos sin embeddings). Los textos se recortan a 1000 caracteres
para que el embedder de 512 tokens del VPS no rechace descripciones largas. El
scrapeo programado del VPS no pasa por la ingesta: escribe `jobs.json` directo
en disco, así que la API revisa el tablero al arrancar y cada 15 minutos. Una
corrida interrumpida se retoma sola y `bun run --cwd api embed` sigue sirviendo
para forzar el backfill a mano (`--force` reembebe todo).

## Qué piden las ofertas de un puesto (`patrones`)

Cuenta, sobre `worker/output/jobs.json`, cuántas ofertas de un puesto piden
experiencia, estudios, carnés, turnos y tareas, y cuánto pagan. Sirve como base
para escribir una guía. Corre en la PC, solo lee ese archivo y no usa modelos.

```bash
bun run patrones                       # los puestos y cuántas ofertas tienen
bun run patrones cajero                # el informe de un puesto
bun run patrones cajero --ejemplos 5   # suma cinco avisos con lo que leyó
bun run patrones --archivo otro.json   # sobre otra corrida
```

- **Puesto**: los que nombra el título (`worker/src/roles.ts`). "Vendedor/Cajero"
  cuenta para los dos.
- **Ofertas y textos**: una agencia publica el mismo aviso en varios
  departamentos. Cada dato se da por ofertas y por textos distintos. Para una
  guía vale el de textos.
- **Alcanza**: "sí" desde 50 textos distintos, "justo" desde 25.
- **Reglas**: son palabras en `worker/src/role-facts.ts` y se equivocan. Se
  revisaron solo con ofertas de cajero, así que antes de usar otro puesto hay que
  mirar `--ejemplos` y las frases que se repiten, que muestran las tareas que
  todavía no tienen regla.
- **Sueldo**: no separa jornada completa de medio horario.

## Test

```bash
cd worker && bun test
bun run --cwd worker typecheck
```
