# Arquitectura

Este documento describe cómo está armado JobIt y por qué. Es el mapa para
entender el sistema completo antes de tocar una parte. Para el detalle de cada
pieza, ver [`docs/`](docs/) y el [`README.md`](README.md).

## Qué es

Un buscador de ofertas de trabajo de Uruguay. Se puede usar sin cuenta: buscar,
filtrar, guardar y descartar vive en el navegador. El servidor guarda lo que
necesita quien crea una cuenta, publica, se postula dentro de JobIt o manda un
feedback, más contadores anónimos. La lista está en
[Privacidad](#privacidad-zero-data-policy).

Qué hace cada parte del producto, por tipo de usuario, está en
[`docs/funciones.md`](docs/funciones.md).

## Las piezas

```
worker/   Scrapers de portales. Escribe worker/output/jobs.json.
api/      Bun + Elysia. Sirve el tablero, las cuentas, las empresas y las páginas indexables.
web/      React 19 + Vite + Tailwind v4. Tres apps (el tablero, el panel de empresa y el de admin) y dos páginas legales.
mcp/      Servidor MCP de solo lectura. No toca la base: le pregunta a la API.
data/     Lo que el servidor posee: SQLite, .jsonl de uso, la clave de cifrado y las imágenes subidas.
deploy/   nginx, systemd, contenedores de Podman, la guía para tu propia instancia y la puesta en producción.
scripts/  El runner de desarrollo que levanta la API y la web juntas.
docs/     Documentación por sección, con pasos y FAQ.
```

## Flujo de una petición

```
navegador ──▶ Cloudflare ──▶ nginx ──▶ API (127.0.0.1:3200)
                               │         │
                               │         ├─ jobs.json       (ofertas scrapeadas; las escribe la ingesta)
                               │         ├─ jobit.db        (empresas, ofertas propias, cuentas, sesiones, postulaciones)
                               │         ├─ data/uploads/   (logo y banner de empresas)
                               │         └─ stats/events    (.jsonl anónimos)
                               │
                               └──▶ estático (index.html, /empresas/entrar y /empresas/<slug>/admin, /admin, legales)
```

nginx es el único que ve internet, y en 443 solo contesta al edge de Cloudflare
y al propio host. La API escucha en loopback y por eso el `x-forwarded-for` con
el que se cuentan los intentos es confiable.

Un agente entra por otro lado y termina en la misma API:

```
agente ──▶ Cloudflare ──▶ nginx (/mcp) ──▶ MCP (127.0.0.1:3301) ──▶ API
```

La API y el MCP pueden correr como servicios de systemd o en contenedores de
Podman sin root, con una red interna. Las dos formas están en
[`deploy/README.md`](deploy/README.md) y [`docs/contenedores.md`](docs/contenedores.md).

## Cómo llegan las ofertas

```
portales ──▶ worker (PC) ──▶ POST /api/ingest/jobs ──▶ jobs.json ──┐
                                                                   ├─▶ tablero
empresas ──▶ panel ──▶ jobit.db (offers) ──────────────────────────┘
```

1. El worker lee las fuentes, normaliza cada oferta y calcula su vector para la
   búsqueda por significado. Hoy corre en una PC, porque algunos portales
   rechazan la IP del servidor.
2. `bun run scrape:push` sube el resultado con un token propio. Sin token
   configurado en el servidor, la ruta contesta 404.
3. La API reescribe `jobs.json` y lo relee cuando le cambia la fecha, sin
   reiniciar. Al servir, lo junta con las ofertas propias de SQLite.
4. Guarda los vectores que falten y, si IndexNow está encendido, avisa a los
   buscadores qué fichas cambiaron.

Las ofertas de los portales son tan nuevas como la última corrida. Las propias
aparecen cuando se publican. Las fuentes y la agenda están en
[`docs/worker.md`](docs/worker.md).

## Búsqueda

- **Texto y filtros** (`/api/jobs`): se resuelven en memoria sobre el tablero ya
  junto (`api/src/filter.ts`), con el orden de `api/src/rank.ts`.
- **Por significado** (`/api/search`, Ctrl+K): el texto buscado se convierte en un
  vector y se compara contra los de `offer_embeddings`. Sin un servicio de
  embeddings configurado contesta 503 y el resto del tablero sigue andando.
- **Para vos**: el puntaje contra el perfil se calcula en el navegador
  (`web/src/lib/recommend.ts`).

## Almacenamiento

| Dónde                                   | Qué guarda                                                                                                                                                                        | Lo escribe                       |
| --------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------- |
| `worker/output/jobs.json`               | Las ofertas scrapeadas. Se reescribe entero en cada corrida.                                                                                                                      | El worker, o la API por ingesta. |
| `data/jobit.db` (SQLite)                | Empresas, ofertas propias, cuentas, sesiones, correos, miembros, postulaciones, servicios, feedback y vectores. Tabla por tabla en [`docs/database.md`](docs/database.md#tablas). | La API.                          |
| `data/secret.key`                       | La clave que cifra correos, TOTP, postulaciones y claves propias. Se respalda junto con la base.                                                                                  | La API, la primera vez.          |
| `data/uploads/`                         | Logo y banner de cada empresa.                                                                                                                                                    | La API.                          |
| `data/market-history.jsonl`             | Un resumen del mercado por día, para la historia del informe.                                                                                                                     | El worker, en cada corrida.      |
| `data/stats.jsonl`, `data/events.jsonl` | Uso anónimo, sin identificador.                                                                                                                                                   | La API.                          |
| `localStorage`                          | Guardadas, descartes, perfil, preferencias, seguimiento, test, claves de IA propias.                                                                                              | El navegador.                    |

El JSON del scraper no es lugar para algo que la app edita: se reescribe entero
y no tiene transacciones. Por eso las empresas y las ofertas propias viven en
SQLite, aparte.

## Identidad y sesiones

Hay **tres identidades que no se cruzan**, cada una con su cookie y su tabla:

| Quién                   | Cookie          | Alcance         | Cómo entra                                                                                                                                             |
| ----------------------- | --------------- | --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Panel de administración | `jobit_admin`   | `/api/admin`    | Usuario + contraseña + **2FA obligatorio**; y, si `CF_ACCESS_*` está configurado, **Cloudflare Access** delante (JWT verificado también en el origen). |
| Una persona             | `jobit_session` | `/api`          | Handle + contraseña; 2FA opcional.                                                                                                                     |
| Una empresa             | `jobit_company` | `/api/empresas` | Correo o slug + contraseña; **2FA obligatorio**.                                                                                                       |

La cuenta de una persona hace falta para postularse a una oferta con preguntas,
publicar un servicio o sincronizar con usuario y contraseña. Para buscar, no.

Reglas comunes:

- El token nunca se guarda: solo su sha256. Una copia de la base no alcanza
  para hacerse pasar por una sesión abierta.
- Las cookies son `HttpOnly`, `SameSite` (Lax para cuentas, Strict para paneles)
  y `Secure` salvo en desarrollo (`ADMIN_INSECURE_COOKIES=true`).
- Los intentos de login están limitados por dirección.
- Nada de IP, user agent ni historial de inicios: las filas se estampan con el
  día, y solo cuando hace falta. La única excepción es la lista de dispositivos
  (ADR más abajo).

El segundo paso es TOTP (RFC 6238) con HMAC-SHA1, armado sobre `crypto.subtle`.
El secreto se cifra en reposo con AES-256-GCM y una clave que vive en
`JOBIT_SECRET_KEY_FILE` (por defecto, junto a la base). El arranque la genera
sola solo si falta y la base no tiene datos cifrados todavía; con ciphertext
existente y clave ausente o errónea, la API no arranca. Sin clave válida, el
2FA de empresa falla cerrado: no hay alta, y el panel de administración
tampoco abre (503).

## Privacidad (Zero Data Policy)

- Buscar trabajo no pide cuenta ni deja datos personales en el servidor.
- Lo que sí se guarda, y por qué:
  - **Cuentas**: usuario, nombre, hash de la contraseña, correo opcional cifrado y
    sesiones. Si se prende, también la copia sincronizada.
  - **Empresas**: su perfil, miembros, correos y ofertas.
  - **Postulaciones con preguntas**: respuestas y conversación, cifradas, hasta 30
    días después de que cierra la oferta, salvo que las dos partes acepten
    conservarlas.
  - **Feedback**: lo que la persona escribe y, si lo manda, contacto y captura.
  - **Dispositivos sin cuenta**: un bloque cifrado que el servidor no puede leer.
    Se borra a los 90 días sin uso.
  - **Uso**: contadores y eventos anónimos, 395 días.

  La versión legal, con cada plazo, es
  [`web/privacidad.html`](web/privacidad.html), y dónde se verifica cada frase
  está en [`docs/legal.md`](docs/legal.md).
- El uso que sale del navegador va sin identificador, en lote y con el día y
  nunca la hora. La API lo recorta contra vocabularios antes de escribirlo, así
  que un archivo no puede terminar guardando texto libre.
- La búsqueda por significado manda el texto buscado (y nada más: ni IP ni
  cuenta) a Cloudflare Workers AI para convertirlo en vector. Los vectores de
  las ofertas se calculan en la PC que scrapea.
- El email y el secreto TOTP se cifran en reposo. El sync entre navegadores es
  un JSON opaco que el servidor no interpreta. El sync **entre dispositivos sin
  cuenta** va cifrado en el navegador con una clave que el servidor nunca ve
  (ver [`docs/sync-dispositivos.md`](docs/sync-dispositivos.md)).
- Las métricas de una empresa son contadores por oferta y por día: dicen
  cuántas veces, nunca quién.
- Lo opcional que sale del navegador se decide en un solo módulo
  (`web/src/lib/privacy.ts`) con un interruptor por categoría y un modo ZDR que
  apaga y bloquea todo. Todo transporte consulta `allows()` antes de armar el
  pedido; ver [`docs/privacidad.md`](docs/privacidad.md).
- Leer un sitio enlazado del perfil es opt-in por link y pasa por un proxy de la
  API con defensa SSRF que no guarda nada (`POST /api/link-read`); ver
  [`docs/perfil-desde-sitios.md`](docs/perfil-desde-sitios.md).
- Las imágenes subidas (logo y banner de empresa, y el logo que se baja solo de
  su sitio) pierden todos los metadatos al recodificarse: nada de EXIF, GPS ni
  datos de cámara sale publicado; ver [`docs/imagenes.md`](docs/imagenes.md).
- La clave propia de IA de quien busca trabajo (BYOK) vive solo en el
  navegador y viaja en un header por pedido para esa llamada; la API no la
  guarda ni la registra en logs. Las claves de empresa van cifradas en la base.
  Ver «BYOK» en [`docs/ia-empresas.md`](docs/ia-empresas.md).

## Correo

Los enlaces de verificación de correo, de recuperación y los códigos de cambio
de contraseña salen por **Cloudflare Email Service** o por **Resend** (API HTTP
con `fetch`, sin dependencia; se elige con `MAIL_PROVIDER`, y sin esa variable
manda Cloudflare si está configurado y, si no, Resend). Sin proveedor
configurado no se manda: con el correo apagado, el log lleva el correo
completo solo con `ADMIN_INSECURE_COOKIES=true` (desarrollo), que alcanza
para probar el recorrido en local; en cualquier otro caso, una línea sin
destinatario ni cuerpo —direcciones, códigos y enlaces de un solo uso nunca
van al journal—, solo con el asunto limpio de códigos y tokens. Ver
«Correo» en [`docs/api.md`](docs/api.md).

## Verificación de dominio

El sitio de una empresa se verifica con un registro DNS TXT
(`_jobit.<dominio>` con valor `jobit-verify=<token>`). La API consulta el TXT al
guardar, a pedido y cada 24 horas: si el registro desaparece, la verificación se
cae. Es un estado vivo, no una marca que se saca una vez.

## Tareas programadas

| Unidad               | Cuándo                | Qué hace                                                                                          |
| -------------------- | --------------------- | ------------------------------------------------------------------------------------------------- |
| `jobit-alerts.timer` | 09:30, todos los días | Manda las alertas de métricas a las empresas.                                                     |
| `jobit-purge.timer`  | 04:10, todos los días | Borra las postulaciones vencidas.                                                                 |
| `jobit-scrape.timer` | Cada seis horas       | Solo si el scraper se muda al servidor. Hoy no va: ver [`docs/worker.md`](docs/worker.md#agenda). |

## Servicios externos

Todos son opcionales: sin configurarlos, JobIt levanta y busca igual.

| Servicio                          | Para qué                                           | Detalle                                                         |
| --------------------------------- | -------------------------------------------------- | --------------------------------------------------------------- |
| Cloudflare Email Service o Resend | Correos de verificación, recuperación y alertas    | [Correo](#correo)                                               |
| Cloudflare Workers AI             | Convertir en vector el texto buscado               | [`docs/api.md`](docs/api.md)                                    |
| Cloudflare Access                 | Una puerta más delante del panel de administración | [`deploy/README.md`](deploy/README.md)                          |
| Anthropic y ElevenLabs            | IA y voz para empresas, y Ether                    | [`docs/ia-empresas.md`](docs/ia-empresas.md)                    |
| treg.to, JSearch y Exa            | Más ofertas y páginas de empleo de empresas        | [`docs/worker.md`](docs/worker.md#fuentes)                      |
| Google Places                     | Ubicar las ofertas en el mapa, desde el worker     | [`docs/worker.md`](docs/worker.md#ubicación-de-las-ofertas-geo) |
| Google Search Console             | Datos de búsqueda en el panel de administración    | [`docs/search-console.md`](docs/search-console.md)              |
| dLocal Go                         | Cobrar destacados. Apagado                         | [`docs/destacados-y-apoyo.md`](docs/destacados-y-apoyo.md)      |

## Decisiones que conviene no revertir sin pensar

- **Better Auth quedó descartado**: exige email para todo usuario, guarda el
  token sin hashear y no cifra el secreto TOTP, las tres cosas que la política
  de datos evita.
- **El email es opcional** en las cuentas de usuario (se entra por handle), para
  que quien no quiera dar un correo pueda igual publicar.
- **El 2FA es obligatorio solo para empresas**, porque publican en nombre de un
  tercero.
- **Las redes sociales aceptan usuario o URL**: el servidor decide y normaliza,
  así nadie tiene que adivinar el formato.
- **La verificación de dominio es DNS TXT y no un correo**: no hace falta que el
  dominio tenga casilla, y se re-chequea sola.
- **Lista de dispositivos (ADR, v0.57.0).** Es la única excepción a "sin user
  agent ni IP", y se pidió a propósito: cada sesión de una cuenta guarda
  `browser`, `os`, `country` y `label` en `user_sessions`. Reglas: (1) el user
  agent y la IP se leen en `device.ts` y se tiran, solo sale un resumen
  ("Chrome", "Windows"); (2) el país viene de la cabecera `CF-IPCountry` del
  edge, nunca de geolocalizar la IP, y no hay ciudad; (3) viven lo que vive la
  sesión: se borran al cerrarla, al vencer y al borrar la cuenta; (4) el nombre
  lo pone la persona; (5) no hay historial: una sesión cerrada no deja rastro.
  Revertir esto exige una ADR nueva y tocar `privacidad.html`.
- **El correo de una cuenta no cuenta hasta confirmarlo.** Un correo nuevo queda
  en `email_pending_enc` con un código de seis cifras (sha256, 15 minutos, cinco
  intentos, un reenvío por minuto); `email_enc` es siempre el último confirmado.
  Sin proveedor de correo en producción la API contesta 503 en vez de dejar un
  código que nunca llega.
- **El panel de administración son cuentas con 2FA obligatorio (v0.71.0).**
  Antes colgaba de una sola clave en el entorno: compartida, sin forma de saber
  quién hizo qué ni de sacar a una persona sin cambiarla para todos. Ahora cada
  admin es una fila de `admins` (usuario, contraseña argon2id, secreto TOTP
  cifrado que no admite nulo) y se suma o se saca sin tocar el servidor: un
  admin crea un enlace de invitación (48 horas, un solo uso, solo el sha256 en
  la base) y puede revocar a otro, lo que le cierra las sesiones. Nadie se
  revoca a sí mismo ni deja el panel sin un admin activo. Una cuenta recién
  existe cuando se confirma el código del segundo paso; hasta entonces lo
  elegido viaja en una cookie cifrada, nada en la base. **La primera cuenta se
  reclama probando acceso al servidor**: mientras `admins` está vacío la API
  deja un token de un solo uso en `admin-setup.token`, junto a la base, con
  permisos 0600 y logueando solo la ruta; también vale la clave heredada de
  `ADMIN_PASSWORD_HASH`, para que los despliegues que ya existen sigan
  andando. Con el primer admin creado la configuración deja de existir (404),
  el token se borra y la clave heredada no inicia sesión nunca más. Sin
  `JOBIT_SECRET_KEY(_FILE)` el panel falla cerrado. No se agrega historial de
  ingresos: sigue valiendo "sin IP ni user agent".
- **Cloudflare Access delante del panel, y JWT re-verificado en el origen
  (v0.73.0).** nginx ya corta todo lo que no viene del edge de Cloudflare, y
  encima una aplicación de Access (Zero Trust) autentica a la persona en
  `/admin` y `/api/admin` antes de dejar pasar el pedido. La API vuelve a
  verificar acá el JWT RS256 que el edge agrega (`Cf-Access-Jwt-Assertion`):
  firma contra el JWKS del equipo, `aud`, `iss` y vencimiento. Hacen falta
  las dos capas porque la cabecera, sin la verificación de firma, sería
  falsificable por cualquiera que llegara al origen salteando el edge; y
  hacen falta las dos configuradas, porque callar una sola convertiría un
  error de tipeo en un panel abierto en silencio: media configuración
  (`CF_ACCESS_TEAM_DOMAIN` o `CF_ACCESS_AUD` sola) cierra `/api/admin`
  entero. Las cuentas del panel con TOTP obligatorio se quedan como están:
  Access es el portero de afuera, no reemplaza la identidad de adentro. El
  token y la identidad que trae no se guardan ni se loguean, como el resto.
- **El panel de empresa es su propio bundle**: quien busca trabajo no se baja el
  código de administrar empresas.

## Dónde mirar primero

| Querés tocar…                 | Andá a                                                                           |
| ----------------------------- | -------------------------------------------------------------------------------- |
| El tablero, filtros o ranking | `api/src/filter.ts`, `api/src/rank.ts`, `web/src/App.tsx`                        |
| Las cuentas                   | `api/src/users.ts`, `api/src/account.ts`, `web/src/components/account/`          |
| El panel de empresa           | `api/src/empresas.ts`, `api/src/company-*.ts`, `web/src/empresas/`               |
| El panel de administración    | `api/src/admin.ts`, `api/src/admins.ts`, `api/src/auth.ts`, `web/src/admin/`     |
| Las postulaciones             | `api/src/postulaciones.ts`, `api/src/applications.ts`, `api/src/conversation.ts` |
| La búsqueda por significado   | `api/src/search.ts`, `api/src/embeddings.ts`, `api/src/embed-sync.ts`            |
| La IA de empresas y Ether     | `api/src/ai/`, `api/src/ether.ts`                                                |
| Las páginas indexables        | `api/src/site.ts`, `api/src/pages/`                                              |
| La privacidad en el navegador | `web/src/lib/privacy.ts`                                                         |
| El scraper                    | `worker/src/`                                                                    |
| El servidor MCP               | `mcp/src/`                                                                       |
| El diseño                     | [`DESIGN.md`](DESIGN.md)                                                         |
| El despliegue                 | [`deploy/README.md`](deploy/README.md)                                           |
