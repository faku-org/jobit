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
```

La configuración va en **`worker/.env`** (Bun carga el de ese directorio cuando
corre el worker). `worker/.env.example` tiene todo.

| Variable              | Para qué                                               |
| --------------------- | ------------------------------------------------------ |
| `JOBIT_INGEST_URL`    | URL de `POST /api/ingest/jobs`.                        |
| `JOBIT_INGEST_TOKEN`  | El mismo token que `INGEST_TOKEN_FILE` en el servidor. |
| `JOBIT_SCRAPE_PROXY`  | Proxy de salida (`http://usuario:clave@host:puerto`).  |
| `JOBIT_HEARTBEAT_URL` | Se pinguea solo cuando BuscoJobs vino fresco.          |

## Fuentes

| Fuente            | Estado                                                          |
| ----------------- | --------------------------------------------------------------- |
| BuscoJobs Uruguay | Activa. Necesita salir por una IP limpia (ver abajo).           |
| Uruguay Concursa  | Activa. Llamados del Estado, con fecha de cierre.               |
| Empleo.com.uy     | Activa. API REST de WordPress: trae el aviso entero, sin clave. |
| Gallito           | Pendiente (403 de Cloudflare; necesitaría navegador headless).  |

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

`deploy/jobit-scrape.timer` corre `jobit-scrape.service` cada seis horas. Con
cron sería:

```
15 */6 * * * cd /srv/jobit/worker && PATH=/opt/bun:$PATH /opt/bun/bun run src/index.ts
```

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

## Test

```bash
cd worker && bun test
bun run --cwd worker typecheck
```
