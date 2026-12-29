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

| Variable                      | Por defecto                              | Qué hace                                                                                                                                                                                                                                                 |
| ----------------------------- | ---------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `PORT`                        | `3000`                                   | Puerto. En el VPS es `3200`.                                                                                                                                                                                                                             |
| `HOST`                        | `127.0.0.1`                              | Interfaz. No lo abras salvo que sepas por qué.                                                                                                                                                                                                           |
| `CORS_ORIGIN`                 | `http://localhost:5173`                  | Orígenes permitidos, separados por coma.                                                                                                                                                                                                                 |
| `JOBIT_COUNTRY`               | `UY`                                     | País activo (ISO 3166-1 alfa-2); se expone en `/api/meta` y lo usa el reenvío de Treg.                                                                                                                                                                   |
| `JOBIT_COUNTRIES`             | el país activo                           | Lista permitida separada por coma para el reenvío de Treg (el país activo siempre entra).                                                                                                                                                                |
| `JOBS_FILE`                   | `worker/output/jobs.json`                | El JSON del scraper.                                                                                                                                                                                                                                     |
| `DB_FILE`                     | `data/jobit.db`                          | SQLite de empresas, ofertas y cuentas.                                                                                                                                                                                                                   |
| `STATS_FILE`                  | `data/stats.jsonl`                       | Resúmenes anónimos de uso.                                                                                                                                                                                                                               |
| `EVENTS_FILE`                 | `data/events.jsonl`                      | Eventos anónimos de uso.                                                                                                                                                                                                                                 |
| `UPLOADS_DIR`                 | `data/uploads`                           | Logo y banner de empresas.                                                                                                                                                                                                                               |
| `ADMIN_SETUP_TOKEN_FILE`      | `<carpeta de DB_FILE>/admin-setup.token` | Dónde deja la API el token de la primera configuración del panel.                                                                                                                                                                                        |
| `ADMIN_PASSWORD_HASH_FILE`    | —                                        | **Heredada.** Hash de la clave de antes: ya no inicia sesión, solo vale para reclamar la primera configuración.                                                                                                                                          |
| `ADMIN_PASSWORD_HASH`         | —                                        | Lo mismo, inline (hay que escapar cada `$` como `\$`).                                                                                                                                                                                                   |
| `ADMIN_INSECURE_COOKIES`      | —                                        | `true` saca `Secure` de las cookies. Solo desarrollo.                                                                                                                                                                                                    |
| `CF_ACCESS_TEAM_DOMAIN`       | —                                        | Dominio del equipo de Zero Trust (`<team>.cloudflareaccess.com`, con o sin `https://`). Junto con `CF_ACCESS_AUD` enciende la verificación del JWT de Access en `/api/admin`; sin ninguna, no se verifica (local). Con una sola, el panel queda cerrado. |
| `CF_ACCESS_AUD`               | —                                        | Audience tag de la aplicación de Access (acepta lista por comas). Nunca va al log.                                                                                                                                                                       |
| `INGEST_TOKEN_FILE`           | —                                        | Token de ingesta. Sin él, `/api/ingest` da 404.                                                                                                                                                                                                          |
| `INGEST_TOKEN`                | —                                        | El token inline.                                                                                                                                                                                                                                         |
| `STATS_SOURCE_TOKEN_FILE`     | —                                        | Token de la fuente de estadísticas. Sin él, `/api/stats-source` da 404.                                                                                                                                                                                  |
| `STATS_SOURCE_TOKEN`          | —                                        | El token inline.                                                                                                                                                                                                                                         |
| `JOBIT_SECRET_KEY_FILE`       | Junto a la base (`secret.key`)           | Clave de 32 bytes que cifra email, TOTP, sync, BYOK y postulaciones. Si falta y la base no tiene datos cifrados, el arranque la genera sola; con datos cifrados y clave ausente/errónea, la API no arranca (ver [`database.md`](database.md#respaldo)).  |
| `JOBIT_SECRET_KEY`            | —                                        | La clave inline (base64, base64url o hex), solo desarrollo.                                                                                                                                                                                              |
| `MAIL_PROVIDER`               | —                                        | `cloudflare` o `resend`. Sin ella, Cloudflare si está configurado; si no, Resend.                                                                                                                                                                        |
| `CLOUDFLARE_ACCOUNT_ID`       | —                                        | Cuenta de Cloudflare Email Service (`<account_id>`). Junto con el token habilita el proveedor Cloudflare.                                                                                                                                                |
| `CLOUDFLARE_EMAIL_TOKEN`      | —                                        | Token inline de Cloudflare, con permiso Email Sending. Para desarrollo; en producción va el archivo.                                                                                                                                                     |
| `CLOUDFLARE_EMAIL_TOKEN_FILE` | —                                        | Archivo con el token de Cloudflare; gana sobre el inline.                                                                                                                                                                                                |
| `RESEND_API_KEY`              | —                                        | Clave de Resend. Sin ningún proveedor, los correos van al log.                                                                                                                                                                                           |
| `MAIL_FROM`                   | —                                        | Remitente de los correos, con el dominio dado de alta en el proveedor (onboarded en Cloudflare o verificado en Resend). Sin ella no se manda nada.                                                                                                       |
| `PUBLIC_ORIGIN`               | `https://jobs.wefaber.net`               | Origen de los enlaces en correos y del canonical.                                                                                                                                                                                                        |
| `ADMIN_NOTIFY_EMAIL`          | —                                        | Correo que avisa de empresas nuevas y ofertas publicadas.                                                                                                                                                                                                |
| `REDIS_URL`                   | —                                        | Redis para la caché de consultas. Sin él, memoria.                                                                                                                                                                                                       |
| `LECTOR_URL`                  | —                                        | Contenedor que lee los sitios ajenos (ver `contenedores.md`). Sin él, los lee la API.                                                                                                                                                                    |
| `GSC_SITE_URL`                | —                                        | Propiedad de Search Console (ver `search-console.md`).                                                                                                                                                                                                   |
| `GSC_SERVICE_ACCOUNT_FILE`    | —                                        | JSON de la cuenta de servicio de solo lectura.                                                                                                                                                                                                           |
| `TREG_DEFAULT_TOKEN`          | —                                        | Clave de treg.to para la búsqueda compartida (#265). Si falta, se acepta `JOBIT_TREG_TOKEN` como alias. Nunca sale al cliente; sin ella la clave por defecto queda apagada.                                                                              |
| `TREG_DEFAULT_DAILY_LIMIT`    | `3`                                      | Cupo diario por cuenta de usuario con la clave compartida de Treg.                                                                                                                                                                                       |
| `TREG_PREMIUM_DAILY_LIMIT`    | `50`                                     | Cupo diario con el plan premium de la cuenta vigente.                                                                                                                                                                                                    |

## Cloudflare Access

Delante del panel de admin puede ir una aplicación de **Cloudflare Access**
(Zero Trust): el edge autentica a la persona y, si pasa, agrega la cabecera
`Cf-Access-Jwt-Assertion` (JWT RS256). La API la vuelve a verificar en el
origen (`api/src/cf-access.ts`), antes de cualquier ruta de `/api/admin`
—incluidas las que no piden sesión (`state`, primera configuración,
invitaciones, ingreso) y las de `/api/admin/ai`—: sin JWT válido contesta
`403 { "error": "acceso restringido" }`. Es defensa en profundidad sobre las
cuentas del panel (usuario + contraseña + TOTP), que no cambian; y sobre el
gate de nginx, que ya corta todo lo que no viene del edge. Ninguna otra ruta
(`/api/empresas`, `/api/me`, …) pasa por esta verificación.

- **Configuración** (`CF_ACCESS_TEAM_DOMAIN` + `CF_ACCESS_AUD`): las dos
  encienden la verificación; las dos vacías la apagan (desarrollo local); una
  sola es mala configuración y **cierra `/api/admin` entero** (403 siempre).
  El arranque lo anuncia siempre, también en `LOG_LEVEL=warn`: `admin:
Cloudflare Access verificado (<team>)`, `admin: sin Cloudflare Access
(CF_ACCESS_* vacías)` o `admin: Cloudflare Access mal configurado,
/api/admin cerrado`. El dominio del equipo sale en el log; la audiencia,
  nunca.
- **Qué se verifica**: firma RS256 contra el JWKS público del equipo
  (`https://<team>/cdn-cgi/access/certs`, cacheado una hora en memoria, con
  refetch ante un `kid` desconocido —rotación— de como mucho uno por
  minuto), `aud` contra la configurada, `iss` contra el equipo, `exp`
  vigente y `nbf`/`iat` no futuros (60 s de tolerancia). Si el JWKS no se
  puede traer, rechaza: falla cerrado.
- **De dónde sale el token**: de la cabecera `cf-access-jwt-assertion` o, si
  falta, de la cookie `CF_Authorization`.
- **Datos**: el token y cualquier identidad del JWT (email, sub) no se
  guardan ni se loguean; los rechazos son un 403 genérico.

El paso a paso para darla de alta en Zero Trust y apagarla/encenderla en
producción va en [`deploy/README.md`](../deploy/README.md), sección
«Cloudflare Access» del panel de admin.

## Correo

Los enlaces de verificación, de recuperación y los códigos salen por un
proveedor HTTP (`fetch`, sin dependencia), elegido en `api/src/mail.ts`:

- **Cloudflare Email Service** (`POST
https://api.cloudflare.com/client/v4/accounts/<account_id>/email/sending/send`,
  bearer `CLOUDFLARE_EMAIL_TOKEN`). Necesita `CLOUDFLARE_ACCOUNT_ID` y el
  token, que en producción va a un archivo (`CLOUDFLARE_EMAIL_TOKEN_FILE` en
  `/srv/jobit/data`, que gana sobre el inline) con el permiso Email Sending.
  Para mandar a cualquier destinatario hace falta el plan Workers Paid: 3.000
  correos/mes incluidos y después USD 0,35 cada 1.000. El dominio remitente
  tiene que estar onboarded en Cloudflare Email Service, que suma los
  registros SPF/DKIM que hacen falta.
- **Resend**, con `RESEND_API_KEY` y el dominio verificado en Resend.

`MAIL_FROM` hace falta en los dos. `MAIL_PROVIDER=cloudflare|resend` fuerza
uno; sin esa variable manda Cloudflare si está configurado y, si no, Resend.
Un proveedor explícito pero incompleto apaga el correo en vez de caer al otro
en silencio. Al arrancar, la API deja una línea con el proveedor activo (o
que el correo está apagado), sin valores.

Sin proveedor configurado no se manda nada. Con el correo apagado, el log
lleva el correo completo solo con `ADMIN_INSECURE_COOKIES=true`
(desarrollo), para probar el recorrido; en cualquier otro caso, una línea
sin destinatario ni cuerpo:
`correo apagado: no se mandó «<asunto limpio>»`. Ahí van direcciones,
códigos y enlaces de un solo uso, y el journal no es un lugar para eso
(Zero Data Policy). Ningún asunto lleva códigos ni datos personales: el
código de confirmación de correo viaja solo en el cuerpo, y la limpieza de
esa línea queda como defensa ante cualquier asunto futuro.

### Plantillas

El HTML y el texto de cada correo se arman en `api/src/mail-layout.ts`, sin
dependencias: `renderMail` recibe el asunto, bloques tipados (encabezado,
párrafo, nota, código, botón, divisor, lista clave-valor) y el motivo del
envío para el pie, y devuelve `{ subject, html, text }`;
`codeMail` y `linkMail` son los atajos para los correos de código de un solo
uso y de enlace. La estructura es la que toleran los clientes: tablas con
`role="presentation"`, estilos en línea y un contenedor de 600px. Los
colores son los tokens de `DESIGN.md` resueltos a hex literal (las variables
CSS no existen en el correo), con el fondo `mist`, la tarjeta blanca, el
texto y los botones en `ink`/`panel` y los enlaces en `link`. Cada correo
lleva el logo (`<origen>/icon-192.png`), el pie con el porqué del envío,
`JobIt · WeFaber` y el enlace a `/privacidad`; el botón repite su URL en
texto debajo, para los clientes que bloquean botones.

Todo valor dinámico (nombre de la empresa, título de la oferta, textos de
los paneles) se escapa para HTML antes de entrar a la plantilla, y los
botones solo aceptan URL `http(s)` armadas por la API. La versión de texto
se genera bloque por bloque en paralelo y es la que leen los clientes sin
HTML.

Los llamadores son `account.ts` (código de confirmación de correo),
`empresas.ts` (verificación de correos de empresa, recuperación de acceso,
código de cambio de contraseña y cuenta desactivada), `alerts.ts` (alertas
de métricas por oferta) y `notify.ts` (avisos de administración);
`company-emails.ts` no manda: solo guarda los tokens.

Para ver cada plantilla como HTML suelto, sin mandar nada:

```bash
bun run --cwd api mail:preview   # genera api/.mail-preview/*.html
```

## Endpoints

### Públicos del tablero

| Ruta                            | Descripción                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `GET /health`                   | Proceso vivo.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| `GET /ready`                    | Base y clave de cifrado listas (503 con `checks` si no); lo usa el deploy.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| `GET /api/jobs`                 | Ofertas filtradas y paginadas (`format=txt` para texto).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| `GET /api/jobs/map`             | Las ofertas filtradas que tienen coordenadas, en formato compacto (hasta 5000 puntos), para el mapa de búsqueda. Acepta los mismos filtros que `/api/jobs` y `bbox=west,south,east,north` para recortar a la zona visible.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| `GET /api/search`               | Búsqueda semántica (por significado): `q` es obligatorio y acepta los filtros de `/api/jobs` más `rank_*`; devuelve `{ total, offset, limit, jobs }`. Responde 422 sin `q` y 503 si el modelo de embeddings no está disponible. La usa la paleta Ctrl+K con `limit=5` (`docs/ether.md`). Solo entran las ofertas con vector; la API los mantiene al día al arrancar, cada 15 minutos y al subir un scrapeo (ver `docs/worker.md`).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| `GET /api/jobs.txt`             | El mismo listado en texto.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| `GET /api/jobs/:id`             | Una oferta completa.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `GET /api/meta`                 | Conteo, fecha de scrape, país activo (`country`), fuentes y facetas.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `GET /api/market`               | El informe del mercado; con `?category=<slug>`, el de ese rubro, y con `?department=<nombre>`, el de ese departamento (se combinan).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `GET /api/market.csv` / `.xlsx` | Ese informe para bajar (también acepta `?category=` y `?department=`).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| `GET /api/market/history`       | La serie diaria del tablero (agregados), hasta 180 días.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| `GET /api/indicators/rates`     | Dólar, euro, real, peso argentino y UI del BCU, con su fecha. Una hora en memoria; 503 si el BCU no respondió nunca.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `GET /api/cli`                  | La URL del tablero, en texto, para `curl`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| `POST /api/feedback`            | Feedback de quien usa la app (`kind`: `bug`/`idea`/`other`/`report`, `message`, contacto y elemento opcionales). Opcionales: `context` (objeto acotado en el servidor: título, `viewport`, `scroll` y hasta 16 acciones recientes; el JSON guardado no pasa de 6000 caracteres y lo que no vale se descarta) y `screenshot` (data URL `data:image/(jpeg\|png\|webp);base64,…` de hasta 2,5 M caracteres; se recodifica a WebP antes de guardarla y si no vale el feedback igual se guarda, sin captura). Si viene con la sesión de usuario puesta, la fila queda atada a esa cuenta (la identidad sale solo de la cookie, nunca del body) y el panel muestra perfil y actividad de la cuenta. Límite propio de 5 por hora por cliente; un reporte abierto con el mismo mensaje, la misma página y la misma cuenta (o sin cuenta) devuelve el existente (`200`, `duplicate: true`) en vez de duplicarlo. Lo lee `/api/admin/feedback`. |

Parámetros de `/api/jobs`: `q`, `category`, `department`, `level`, `remote`,
`job_type`, `no_experience`, `days`, `source`, `sort`, `ids`, `limit`, `offset`,
`format` y `bbox` (`west,south,east,north`, solo ofertas con coordenadas dentro
del rectángulo). Los de lista aceptan varios valores separados por coma.
`/api/jobs/map` toma los mismos filtros sin `limit`/`offset` y devuelve `total`
más `jobs` compactos. `/api/search` toma los mismos filtros y además `rank_*`;
el vector de la consulta se recuerda una hora por hash del texto, sin nada por
persona. La interfaz que lo usa está en [`ether.md`](ether.md).

### Páginas indexables

Una oferta con `closes_at` anterior al día de hoy en Uruguay no está en el tablero: su `/empleo/<id>` responde 410. La página de empresa de un aviso anónimo («Importante empresa») responde con `noindex` y no entra al sitemap.

Servidas por la API y puestas delante de la app por nginx: `/empleo/<id>`,
`/mercado`, `/emprender`, `/emprender/<sector>`, `/servicios`, `/servicios/rubro/<rubro>`, `/rubro/<slug>`, `/departamento/<nombre>`, `/puesto/<slug>`, `/puesto/<slug>/<departamento>`.

### Cuentas de usuario

`POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/totp`,
`POST /api/auth/recover`, `POST /api/auth/logout`, y con sesión
`GET`/`PATCH`/`DELETE /api/me`, `POST`/`DELETE /api/me/totp`,
`GET`/`PUT`/`DELETE /api/me/sync`. El login es por handle; el email es opcional.

El alta de persona y la de empresa (`POST /api/empresas/auth/register`) piden
`accept_terms: true`; sin eso contestan 422. Se guarda la versión aceptada
(`TERMS_VERSION` en `api/src/legal.ts`) y el día.

`POST /api/me/export` (`{password}`) devuelve en un JSON todo lo que el servidor
guarda de la cuenta, en claro y sin hashes ni secretos, con `no-store`. Con la
contraseña mal, 401. Una tabla nueva atada a `users` se suma a
`api/src/account-export.ts`: el test falla si queda sin contemplar.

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

Todo bajo `/api/admin`. El panel tiene **cuentas** (`admins`): usuario,
contraseña argon2id y un segundo paso TOTP obligatorio. Sin
`JOBIT_SECRET_KEY(_FILE)` falla cerrado: la primera configuración, las
invitaciones y el ingreso contestan `503` con el motivo. Detrás de la sesión
está el listado y edición de empresas y ofertas, `/api/admin/usage` con el uso agregado,
`/api/admin/search-console` con las consultas de Google (opcional, ver
[`search-console.md`](search-console.md)), las claves de API pública
(`/api/admin/api-keys`, ver la sección siguiente) y el feedback de quien usa la
app (`GET /api/admin/feedback`, que devuelve cada fila enriquecida: `user_id`,
`user` con el perfil visible y la actividad de la cuenta si venía con sesión —
nunca el correo, la clave ni el payload de sync—, `context` ya parseado,
`screenshot_url` y `comments`; `PATCH /api/admin/feedback/:id` con
`{ status: 'open' | 'in_progress' | 'resolved' | 'dismissed' }`; `POST /api/admin/feedback/:id/comments` con
`{ body }` (1 a 2000 caracteres, el autor es la cuenta admin que comenta;
`404` si el feedback no existe) y `GET /api/admin/feedback/:id/screenshot`,
que sirve la captura WebP ya recodificada con `Cache-Control: private, no-store`
y `404` si no hay; en el panel los reportes repetidos del mismo
mensaje y página se agrupan en una sola tarjeta con su conteo).

Lo que no pide sesión (todo con límite de intentos por dirección y respuesta
`429` al pasarse):

| Ruta                                               | Descripción                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| -------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `GET /api/admin/state`                             | `{ ready, setup_required }`: si el servidor tiene la clave de cifrado y si falta la primera configuración. La pantalla decide con esto qué pintar.                                                                                                                                                                                                                                                                                               |
| `POST /api/admin/setup/start`                      | Primera configuración, paso 1. Body `{ proof, username, password }`. `proof` es el token de `admin-setup.token` o la clave heredada de `ADMIN_PASSWORD_HASH`. Valida usuario y contraseña (misma política que las empresas), devuelve `{ secret, otpauth }` y deja lo elegido en una cookie cifrada de 10 minutos; **no crea la cuenta**. `401` si la prueba no vale, `422` por usuario o contraseña, `404` si ya hay un admin, `503` sin clave. |
| `POST /api/admin/setup/confirm`                    | Paso 2. Body `{ code }`. Con el código correcto crea la cuenta, borra el token, abre sesión y responde `201`. `401` si el código es incorrecto o el paso venció.                                                                                                                                                                                                                                                                                 |
| `POST /api/admin/invite/check`                     | Body `{ token }`. `200` si la invitación vale, `404` si venció, se usó o no existe.                                                                                                                                                                                                                                                                                                                                                              |
| `POST /api/admin/invite/start` y `/invite/confirm` | Lo mismo que `setup/start` y `setup/confirm` pero con `{ token, username, password }` y sin prueba de servidor. La invitación se gasta al confirmar, de forma atómica. `409` si el usuario ya existe.                                                                                                                                                                                                                                            |
| `POST /api/admin/login`                            | Paso 1. Body `{ username, password }`. `401` `usuario o contraseña incorrectos` (la misma respuesta para el usuario que no existe), `403` si la cuenta está revocada (solo tras acertar la contraseña), `409` si todavía no hay admins. Responde `{ status: "totp_required" }` y una cookie de desafío firmada de 10 minutos; **no abre sesión**.                                                                                                |
| `POST /api/admin/login/totp`                       | Paso 2. Body `{ code }`. `401` `código incorrecto`, o `el segundo paso venció` si falta el desafío o venció. Con el código correcto abre la sesión (`jobit_admin`, 12 horas).                                                                                                                                                                                                                                                                    |
| `POST /api/admin/logout`                           | Cierra la sesión.                                                                                                                                                                                                                                                                                                                                                                                                                                |

Con sesión (una cuenta revocada pierde las suyas al instante):

| Ruta                               | Descripción                                                                                                                                                          |
| ---------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `GET /api/admin/session`           | `{ status, username }`.                                                                                                                                              |
| `GET /api/admin/admins`            | Las cuentas: `username`, `created_at`, `invited_by` (el nombre de quien invitó), `revoked_at` y `self`.                                                              |
| `POST /api/admin/admins/invites`   | Crea una invitación. `201` con `{ token, expires_at }`: **el token sale solo en esta respuesta**; en la base queda el sha256. Vence a las 48 horas y se usa una vez. |
| `DELETE /api/admin/admins/:id`     | Revoca la cuenta y le cierra todas las sesiones. `422` si es la propia, si ya estaba revocada o si es el último admin activo; `404` si no existe.                    |
| `GET /api/admin/user-plans`        | Planes premium de cuentas de usuario (#265): `{ plans: [{ user_id, handle, display_name, until, active }], max_days }`.                                              |
| `POST /api/admin/users/:id/plan`   | Otorga o extiende el plan premium. Body `{ days }` (1 a 90, acumulado hasta 365). `:id` acepta el id o el handle de la cuenta. `404` si no existe, `422` por días.   |
| `DELETE /api/admin/users/:id/plan` | Revoca el plan premium de la cuenta. `404` si no existe o si no tenía plan.                                                                                          |

Las cookies (`jobit_admin`, `jobit_admin_2fa`, `jobit_admin_enrol`) son
`HttpOnly`, `SameSite=Strict`, de ruta `/api/admin` y `Secure` salvo con
`ADMIN_INSECURE_COOKIES=true`. No se guarda IP, user agent ni historial de
ingresos.

### Ingesta y estadísticas

| Ruta                            | Descripción                                                                                                                                                                                                                                  |
| ------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `POST /api/ingest/jobs`         | Recibe el `jobs.json` (pide token), acepta los campos opcionales `embeddings` y `market_history` del worker, completa en segundo plano los vectores faltantes y suma el día al histórico de mercado.                                         |
| `GET /api/stats-source?from&to` | Cuentas creadas (usuario y empresa) y feedback recibido por día, abiertos y totales, versión y versiones públicas del changelog. Solo totales, pide token propio (`STATS_SOURCE_TOKEN_FILE`). La lee el producto `stats` de mcp.wefaber.net. |
| `POST /api/stats`               | Resumen anónimo de uso.                                                                                                                                                                                                                      |
| `POST /api/events`              | Lote de hasta 20 eventos anónimos.                                                                                                                                                                                                           |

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

| Ruta                           | Descripción                                                                                                                              |
| ------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------- |
| `POST /api/fuentes/treg`       | Reenvía una búsqueda de treg.to con la clave de la persona o con la clave compartida (#265).                                             |
| `GET /api/fuentes/treg/status` | Estado del cupo compartido: `default_key`, `signed_in`, `premium`, `daily_limit`, `used`, `remaining`. `no-store`, sin datos personales. |

Es un reenvío, no una integración: el navegador no puede hablar con el gateway
porque no abre CORS. El cuerpo es `{ "country": "UY", "limit": 10 }`: sin
`country` usa el país activo de la instancia (`JOBIT_COUNTRY`, UY por defecto),
y con `country` acepta solo los códigos de la lista permitida (`JOBIT_COUNTRIES`;
el país activo siempre está); cualquier otro responde 422. La clave va en el
encabezado `X-Treg-Token` o, si falta, se usa la clave compartida (#265). La API
la reenvía a `treg.companies.jobs.search` con `title: "*"` (el gateway pide una
identidad), su propio tope de costo y filtro estricto de país, y devuelve el
JSON del gateway tal cual.

- **Clave propia (BYOK)**: encabezado `X-Treg-Token`. Se valida igual que
  siempre, sirve sin cuenta y no gasta cupo. Si viene una clave propia con
  formato inválido responde `400 sin_clave`, como antes.
- **Clave compartida (#265)**: si no viene `X-Treg-Token`, la API usa
  `TREG_DEFAULT_TOKEN` (o `JOBIT_TREG_TOKEN` como alias) solo cuando hay sesión
  de usuario (`jobit_session`). Sin clave del servidor o sin sesión responde
  `400 sin_clave` y no llama al gateway. La clave del servidor nunca sale al
  cliente.
- **Cupo diario por cuenta** (`treg_usage (user_id, day, count)`; día UTC
  `YYYY-MM-DD`, nunca hora ni consulta): `TREG_DEFAULT_DAILY_LIMIT` (default 3)
  y `TREG_PREMIUM_DAILY_LIMIT` (default 50) si `userPlanActive` está vigente
  (`user_plans.plan_until`, tabla nueva). Al agotarlo responde `429 { "error":
"sin_cupo" }` con `X-Treg-Remaining: 0` y no llama al gateway. Las búsquedas
  exitosas descuentan una unidad y devuelven `X-Treg-Remaining`; si la llamada
  al gateway falla (red, timeout, respuesta no-2xx o demasiado grande) el cupo
  se devuelve, así solo cuentan las que el gateway respondió usable. Los días
  viejos se borran al reservar.
- **Plan premium**: todavía sin cobro; lo otorga el admin a mano desde
  `/api/admin/users/:id/plan` (o la pestaña Treg del panel). Cuando exista cobro,
  un pago confirmado llamará a `grantUserPlan` (`api/src/user-plan.ts`), con la
  misma fecha de vencimiento. `GET /api/fuentes/treg/status` devuelve `premium`
  y el cupo que corresponde; sin sesión devuelve `signed_in: false`, `used: 0`,
  `remaining: 0`.
- No guarda la clave propia ni la consulta ni la respuesta; de la clave
  compartida solo queda el contador diario de `treg_usage`.
- No registra nada: no hay `console.log` de la clave ni del cuerpo. Los fallos
  vuelven como un código (`sin_clave`, `clave_invalida`, `sin_cupo`,
  `sin_respuesta`, `consulta_invalida`, `consulta_muy_grande`).
- No es un proxy abierto: solo existe esa búsqueda y el país se limita a la
  lista permitida (`JOBIT_COUNTRIES`).
- Presupuesto propio: 6 consultas por minuto por dirección.
- Cuerpo de hasta 2 KB y respuesta de hasta 1,5 MB; corte a los 12 segundos.

JSearch (RapidAPI) no pasa por acá: su API abre CORS, así que el navegador la
consulta directo con la clave de la persona. Ver
[`integraciones.md`](integraciones.md).

### Asistente Ether (cuentas premium)

| Ruta                    | Descripción                                                                                                                                    |
| ----------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| `GET /api/ether/status` | Estado para la sesión actual (o anónimo): `{ signedIn, premium, available, dailyLimit, used, remaining }`. `no-store`, sin datos de nadie más. |
| `POST /api/ether/ask`   | Body `{ message }` (1 a 1000 letras, se recorta). Responde `{ answer, remaining }`. Efímero: no guarda mensaje ni respuesta.                   |

Puerta: `503` sin proveedor de texto (`ANTHROPIC_API_KEY`); `401` sin sesión
`jobit_session`; `403 { "error": "sin_plan_premium" }` si `userPlanActive` no
está vigente; `422` por mensaje vacío o demasiado largo; `429` con `Retry-After`
al agotar `AI_DAILY_ETHER` (default 20 por cuenta, ventana de 24 h en memoria);
`502`/`504` con fallos del proveedor traducidos (nunca la clave ni la respuesta
cruda). Ver [`ether.md`](ether.md) y [`ia-empresas.md`](ia-empresas.md).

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

Por dirección y en memoria (`api/src/limit.ts`). Con clave de API, la lectura y
la escritura pasan a ser por clave y por plan: ver "Claves de API y planes".

| Bucket                   | Ventana    | Máximo |
| ------------------------ | ---------- | ------ |
| Lecturas                 | 1 minuto   | 120    |
| Escrituras               | 1 hora     | 20     |
| Eventos                  | 1 hora     | 60     |
| Auth (login, alta, TOTP) | 15 minutos | 10     |
| Lectura de links         | 1 hora     | 30     |
| Fuentes por API (treg)   | 1 minuto   | 6      |

## Claves de API y planes

Los endpoints públicos se pueden usar sin clave, con el presupuesto por
dirección de la tabla de arriba. Quien consume la API desde afuera (un script,
otra integración) puede pedir una **clave de API**, y el presupuesto pasa a ser
**por clave y por plan**:

|                                       | Anónimo (sin clave) | `free`   | `paid`    |
| ------------------------------------- | ------------------- | -------- | --------- |
| Lectura (`r`: todo lo demás)          | 120 por minuto / IP | 600/min  | 6000/min  |
| Escritura (`w`: POST que no es panel) | 20 por hora / IP    | 100/hora | 1000/hora |

Un balde con clave no gasta el de la dirección, ni al revés: son presupuestos
separados. Los baldes de defensa (eventos, auth, links, fuentes, rastreador)
siguen siendo por dirección, con o sin clave. No hay cabeceras de cupo en la
respuesta: el único aviso es el `429` de siempre, con `Retry-After` en
segundos. Y no se guarda ningún registro de uso por clave ni por persona: los
contadores viven en memoria y se pierden al reiniciar (ver `api/src/limit.ts`).

### Cómo se presenta la clave

En cualquier endpoint, por `X-Api-Key` o por `Authorization: Bearer`:

```bash
curl -H "X-Api-Key: jobit_…" https://jobs.wefaber.net/api/jobs?limit=5
curl -H "Authorization: Bearer jobit_…" https://jobs.wefaber.net/api/meta
```

Si la petición presenta una clave, esa manda: válida y activa, presupuesto por
clave; **inválida o revocada, `401 { "error": "clave de API inválida" }`** — no
cae en silencio al presupuesto anónimo. (Excepción: la ingesta y el webhook de
dLocal no interpretan su `Authorization` como clave de API; es de otro sistema.)

### Cómo se consigue una clave

Las crea el admin desde el panel (`/api/admin/api-keys`, con la sesión del
panel — ver "Panel de administración" más arriba):

| Ruta                             | Qué hace                                                                                                                                                                                                                  |
| -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `POST /api/admin/api-keys`       | Crea una clave. Body: `{ "label": "…", "plan": "free" }` (`plan` opcional, `free` por defecto). Responde `201` con `{ id, label, plan, created_at, revoked_at, key }`: **la clave en claro sale solo en esta respuesta**. |
| `GET /api/admin/api-keys`        | Lista las claves sin material secreto (`id`, `label`, `plan`, `created_at`, `revoked_at`).                                                                                                                                |
| `DELETE /api/admin/api-keys/:id` | Revoca la clave (queda en la lista con fecha). Revocar dos veces es lo mismo; una clave que no existe da `404`.                                                                                                           |

En la base solo queda el `sha256` de la clave (tabla `api_keys`, ver
[`database.md`](database.md)): una copia de la base no alcanza para usarla, y
no hay forma de recuperar una clave perdida — se revoca y se crea otra.

El plan `paid` hoy **lo otorga el admin a mano** desde el panel, igual que el
plan de IA de las empresas: todavía no hay cobro detrás (precio y procesador
sin decidir, ver [`pricing.md`](pricing.md)). Cuando exista el cobro, el alta
paga se automatiza; el formato de la clave y los presupuestos de arriba no
cambian.

## Test

```bash
bun run --cwd api test
```

Los tests usan `DB_FILE=:memory:` y no tocan la red. El servicio de correo, sin
proveedor configurado, escribe en el log en vez de mandar (en desarrollo, el
correo completo; ver «Correo»).
