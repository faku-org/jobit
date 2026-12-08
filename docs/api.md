# API

Bun + Elysia. Sirve el tablero, las cuentas, el panel de empresa, las imágenes y
las páginas indexables. Escucha en `127.0.0.1` por defecto: en producción nginx
es el único que llega.

## Correr

```bash
bun run dev:api                 # con recarga en caliente
bun run --cwd api start         # sin recarga
bun run --cwd api test          # tests
bun run --cwd api typecheck     # tipos
```

La configuración va en **`api/.env`** (no en la raíz): la API arranca con
`bun run --cwd api start`, así que Bun carga el `.env` de ese directorio.
`api/.env.example` tiene todo comentado.

## Variables de entorno

| Variable                   | Por defecto                | Qué hace                                                    |
| -------------------------- | -------------------------- | ----------------------------------------------------------- |
| `PORT`                     | `3000`                     | Puerto. En el VPS es `3200`.                                |
| `HOST`                     | `127.0.0.1`                | Interfaz. No lo abras salvo que sepas por qué.              |
| `CORS_ORIGIN`              | `http://localhost:5173`    | Orígenes permitidos, separados por coma.                    |
| `JOBS_FILE`                | `worker/output/jobs.json`  | El JSON del scraper.                                        |
| `DB_FILE`                  | `data/jobit.db`            | SQLite de empresas, ofertas y cuentas.                      |
| `STATS_FILE`               | `data/stats.jsonl`         | Resúmenes anónimos de uso.                                  |
| `EVENTS_FILE`              | `data/events.jsonl`        | Eventos anónimos de uso.                                    |
| `UPLOADS_DIR`              | `data/uploads`             | Logo y banner de empresas.                                  |
| `ADMIN_PASSWORD_HASH_FILE` | —                          | Archivo con el hash del panel. Sin él, `/api/admin` da 404. |
| `ADMIN_PASSWORD_HASH`      | —                          | El hash inline (hay que escapar cada `$` como `\$`).        |
| `ADMIN_INSECURE_COOKIES`   | —                          | `true` saca `Secure` de las cookies. Solo desarrollo.       |
| `INGEST_TOKEN_FILE`        | —                          | Token de ingesta. Sin él, `/api/ingest` da 404.             |
| `INGEST_TOKEN`             | —                          | El token inline.                                            |
| `JOBIT_SECRET_KEY_FILE`    | —                          | Clave de 32 bytes que cifra email, TOTP y sync.             |
| `JOBIT_SECRET_KEY`         | —                          | La clave inline (base64, base64url o hex).                  |
| `RESEND_API_KEY`           | —                          | Clave de Resend. Sin ella, los correos van al log.          |
| `MAIL_FROM`                | —                          | Remitente de los correos, con dominio verificado en Resend. |
| `PUBLIC_ORIGIN`            | `https://jobs.wefaber.net` | Origen de los enlaces en correos y del canonical.           |
| `ADMIN_NOTIFY_EMAIL`       | —                          | Correo que avisa de empresas nuevas y ofertas publicadas.   |
| `REDIS_URL`                | —                          | Redis para la caché de consultas. Sin él, memoria.          |
| `GSC_SITE_URL`             | —                          | Propiedad de Search Console (ver `search-console.md`).      |
| `GSC_SERVICE_ACCOUNT_FILE` | —                          | JSON de la cuenta de servicio de solo lectura.              |

## Endpoints

### Públicos del tablero

| Ruta                            | Descripción                                                      |
| ------------------------------- | ---------------------------------------------------------------- |
| `GET /health`                   | Estado.                                                          |
| `GET /api/jobs`                 | Ofertas filtradas y paginadas (`format=txt` para texto).         |
| `GET /api/jobs.txt`             | El mismo listado en texto.                                       |
| `GET /api/jobs/:id`             | Una oferta completa.                                             |
| `GET /api/meta`                 | Conteo, fecha de scrape, fuentes y facetas.                      |
| `GET /api/market`               | El informe del mercado; con `?category=<slug>`, el de ese rubro. |
| `GET /api/market.csv` / `.xlsx` | Ese informe para bajar (también acepta `?category=`).            |
| `GET /api/market/history`       | La serie diaria del tablero (agregados), hasta 180 días.         |
| `GET /api/cli`                  | La URL del tablero, en texto, para `curl`.                       |

Parámetros de `/api/jobs`: `q`, `category`, `department`, `level`, `remote`,
`job_type`, `no_experience`, `days`, `source`, `sort`, `ids`, `limit`, `offset`,
`format`. Los de lista aceptan varios valores separados por coma.

### Páginas indexables

Servidas por la API y puestas delante de la app por nginx: `/empleo/<id>`,
`/mercado`, `/rubro/<slug>`, `/departamento/<nombre>`, `/puesto/<slug>`.

### Cuentas de usuario

`POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/totp`,
`POST /api/auth/recover`, `POST /api/auth/logout`, y con sesión
`GET`/`PATCH`/`DELETE /api/me`, `POST`/`DELETE /api/me/totp`,
`GET`/`PUT`/`DELETE /api/me/sync`. El login es por handle; el email es opcional.

El correo se confirma: `PATCH /api/me` con `email` lo deja pendiente y manda un
código de seis cifras; `POST /api/me/email/confirm` (`{code}`) lo confirma y
`POST /api/me/email/resend` manda otro (uno por minuto). El usuario público trae
`email_verified` y `email_pending`. Sin proveedor de correo y con cookies
`Secure`, la API contesta 503 en vez de guardar nada.

Dispositivos con la sesión abierta: `GET /api/me/devices` (`id`, `browser`, `os`,
`country`, `label`, `created_at`, `last_seen`, `current`),
`PATCH /api/me/devices/:id` (`{label}`), `DELETE /api/me/devices/:id` (cierra esa
sesión; si es la propia, cierra sesión) y `DELETE /api/me/devices` (cierra todas
menos la actual). El `id` es un prefijo del sha256 del token: señala una fila y
no sirve para entrar. Ver la ADR "Lista de dispositivos" en `Architecture.md`.

### Sincronizar dispositivos (sin cuenta)

`POST /api/link/pair`, `POST /api/link/claim`, `POST /api/link/cancel` y
`GET`/`PUT`/`DELETE /api/link/blob` (con la cabecera `x-link-token`). No piden
sesión: el servidor guarda `sha256` de lo que autoriza y blobs que llegan
cifrados del navegador. Cada ruta tiene su balde por dirección (`lp`, `lc`,
`lw`). El protocolo está en [`sync-dispositivos.md`](sync-dispositivos.md).

### Panel de empresa

`/api/empresas/...`. Ver [`company-panel.md`](company-panel.md) para el flujo
completo y el [`README.md`](../README.md) para la tabla de rutas.

### Panel de administración

Todo bajo `/api/admin` y apagado entero si falta el hash. Incluye login, listado
y edición de empresas y ofertas, `/api/admin/usage` con el uso agregado y
`/api/admin/search-console` con las consultas de Google (opcional, ver
[`search-console.md`](search-console.md)).

### Ingesta y estadísticas

| Ruta                    | Descripción                         |
| ----------------------- | ----------------------------------- |
| `POST /api/ingest/jobs` | Recibe el `jobs.json` (pide token). |
| `POST /api/stats`       | Resumen anónimo de uso.             |
| `POST /api/events`      | Lote de hasta 20 eventos anónimos.  |

### Lectura de un sitio enlazado

| Ruta                  | Descripción                                                                                |
| --------------------- | ------------------------------------------------------------------------------------------ |
| `POST /api/link-read` | Lee una página pública y devuelve `{ site: { title, name, role, summary, city, links } }`. |

Cuerpo: `{ "url": "https://…" }`. Es un proxy con defensa SSRF (solo http/https,
puertos 80 y 443, IPs públicas revisadas tras resolver y conexión fijada a esa
IP, redirecciones revisadas una por una, 256 KB y 8 s) y **no guarda nada**.
Errores: `422 invalid_url`, `422 blocked`, `502 unreachable`, `502 not_html`,
`504 timeout`. Ver [`perfil-desde-sitios.md`](perfil-desde-sitios.md).

### Fuentes por API

| Ruta                     | Descripción                                                             |
| ------------------------ | ----------------------------------------------------------------------- |
| `POST /api/fuentes/treg` | Reenvía una búsqueda de treg.to con la clave de la persona (ver abajo). |

Es un reenvío, no una integración: el navegador no puede hablar con el gateway
porque no abre CORS. El cuerpo es `{ "country": "UY", "limit": 50 }` (el país
es fijo) y la clave va en el encabezado `X-Treg-Token`. La API la reenvía a
`treg.companies.jobs.search` con su propio tope de costo y devuelve el JSON
del gateway tal cual.

- No guarda nada: ni la clave, ni la consulta, ni la respuesta. No hay escritura
  a disco.
- No registra nada: no hay `console.log` de la clave ni del cuerpo. Los fallos
  vuelven como un código (`sin_clave`, `clave_invalida`, `sin_cupo`,
  `sin_respuesta`, `consulta_invalida`, `consulta_muy_grande`).
- No es un proxy abierto: solo existe esa búsqueda, con el país fijo.
- Presupuesto propio: 6 consultas por minuto por dirección.
- Cuerpo de hasta 2 KB y respuesta de hasta 1,5 MB; corte a los 12 segundos.

Ver [`integraciones.md`](integraciones.md).

### Test de autoconocimiento

| Ruta                         | Descripción                                                                |
| ---------------------------- | -------------------------------------------------------------------------- |
| `GET /api/selftest/duration` | Mediana de minutos que tarda el test, últimos 90 días. Público y cacheado. |

Respuesta: `{ "medianMinutes": 12, "n": 41 }`. `medianMinutes` es `null` hasta
que hay **20 o más** respuestas en la ventana; `n` cuenta las respuestas que
entraron. Sale de las filas `test_done` de `events.jsonl` (ver
[`autoconocimiento.md`](autoconocimiento.md)): solo el día y los minutos, nunca
quién. El caché es el de `api/src/cache.ts` (una hora).

## Límites de peticiones

Por dirección y en memoria (`api/src/limit.ts`):

| Bucket                   | Ventana    | Máximo |
| ------------------------ | ---------- | ------ |
| Lecturas                 | 1 minuto   | 120    |
| Escrituras               | 1 hora     | 20     |
| Eventos                  | 1 hora     | 60     |
| Auth (login, alta, TOTP) | 15 minutos | 10     |
| Lectura de links         | 1 hora     | 30     |
| Fuentes por API (treg)   | 1 minuto   | 6      |

## Test

```bash
bun run --cwd api test
```

Los tests usan `DB_FILE=:memory:` y no tocan la red. El servicio de correo, sin
`RESEND_API_KEY`, escribe en el log en vez de mandar.
