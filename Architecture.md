# Arquitectura

Este documento describe cómo está armado JobIt y por qué. Es el mapa para
entender el sistema completo antes de tocar una parte. Para el detalle de cada
pieza, ver [`docs/`](docs/) y el [`README.md`](README.md).

## Qué es

Un buscador de ofertas de trabajo de Uruguay. Se puede usar sin cuenta: buscar,
filtrar, guardar y descartar vive en el navegador. Lo único que se guarda en el
servidor son las cuentas que publican (usuarios) y las empresas.

## Las piezas

```
worker/   Scrapers de portales. Escribe worker/output/jobs.json.
api/      Bun + Elysia. Sirve el tablero, las cuentas, las empresas y las páginas indexables.
web/      React 19 + Vite + Tailwind v4. Tres entradas: la app, el panel de empresa y el panel de admin.
data/     Lo que el servidor posee: SQLite, .jsonl de uso y las imágenes subidas.
deploy/   nginx, systemd y las notas de puesta en producción.
docs/     Documentación por sección, con pasos y FAQ.
```

## Flujo de una petición

```
navegador ──▶ nginx ──▶ API (127.0.0.1:3200)
                │            │
                │            ├─ jobs.json       (ofertas scrapeadas, solo lectura)
                │            ├─ jobit.db        (empresas, ofertas propias, cuentas, sesiones)
                │            ├─ data/uploads/   (logo y banner de empresas)
                │            └─ stats/events    (.jsonl anónimos)
                │
                └──▶ estático (index.html, /empresas/entrar y /empresas/<slug>/admin, /admin, legales)
```

nginx es el único que ve internet. La API escucha en loopback y por eso el
`x-forwarded-for` con el que se cuentan los intentos es confiable.

## Almacenamiento

| Dónde                                   | Qué guarda                                                       | Lo escribe                       |
| --------------------------------------- | ---------------------------------------------------------------- | -------------------------------- |
| `worker/output/jobs.json`               | Las ofertas scrapeadas. Se reescribe entero en cada corrida.     | El worker, o la API por ingesta. |
| `data/jobit.db` (SQLite)                | Empresas, ofertas propias, cuentas, sesiones, correos, miembros. | La API.                          |
| `data/uploads/`                         | Logo y banner de cada empresa.                                   | La API.                          |
| `data/stats.jsonl`, `data/events.jsonl` | Uso anónimo, sin identificador.                                  | La API.                          |
| `localStorage`                          | Guardadas, descartes, perfil, preferencias, seguimiento.         | El navegador.                    |

El JSON del scraper no es lugar para algo que la app edita: se reescribe entero
y no tiene transacciones. Por eso las empresas y las ofertas propias viven en
SQLite, aparte.

## Identidad y sesiones

Hay **tres identidades que no se cruzan**, cada una con su cookie y su tabla:

| Quién                     | Cookie          | Alcance         | Cómo entra                                                                                                                                             |
| ------------------------- | --------------- | --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Panel de administración   | `jobit_admin`   | `/api/admin`    | Usuario + contraseña + **2FA obligatorio**; y, si `CF_ACCESS_*` está configurado, **Cloudflare Access** delante (JWT verificado también en el origen). |
| Quien publica un servicio | `jobit_session` | `/api`          | Handle + contraseña; 2FA opcional.                                                                                                                     |
| Una empresa               | `jobit_company` | `/api/empresas` | Correo o slug + contraseña; **2FA obligatorio**.                                                                                                       |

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

- Buscar trabajo no pide cuenta ni deja nada en el servidor.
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

| Querés tocar…                 | Andá a                                                                       |
| ----------------------------- | ---------------------------------------------------------------------------- |
| El tablero, filtros o ranking | `api/src/filter.ts`, `api/src/rank.ts`, `web/src/App.tsx`                    |
| Las cuentas                   | `api/src/users.ts`, `api/src/account.ts`, `web/src/components/account/`      |
| El panel de empresa           | `api/src/empresas.ts`, `api/src/company-*.ts`, `web/src/empresas/`           |
| El panel de administración    | `api/src/admin.ts`, `api/src/admins.ts`, `api/src/auth.ts`, `web/src/admin/` |
| El scraper                    | `worker/src/`                                                                |
| El diseño                     | [`DESIGN.md`](DESIGN.md)                                                     |
| El despliegue                 | [`deploy/README.md`](deploy/README.md)                                       |
