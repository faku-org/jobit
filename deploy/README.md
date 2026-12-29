# Deploy

El workflow de `.github/workflows/deploy.yml` corre en un runner self-hosted
cuando entra algo a `main`, o a mano con `workflow_dispatch`. Sube el estático a
`/var/www/jobs.wefaber.net/`, sincroniza el repo a `/srv/jobit/`, reinstala
dependencias y reinicia la API.

Todo lo de acá es de una sola vez, en el VPS.

En producción la API, el MCP, la purga y las alertas corren en contenedores de Podman sin root, con una
red interna: los archivos están en [`podman/`](podman/) y los pasos, en
[`../docs/contenedores.md`](../docs/contenedores.md). Las unidades de systemd de
esta página quedan para una instalación nueva y para volver atrás.

## Usuario y carpetas

```bash
sudo useradd --system --home /srv/jobit --shell /usr/sbin/nologin jobit
sudo mkdir -p /srv/jobit/data /srv/jobit/worker/output /var/www/jobs.wefaber.net
sudo chown -R jobit:jobit /srv/jobit
```

El servicio corre como `jobit` con `ProtectHome=true`: necesita un bun propio,
fuera de `/home` (el de hermes vive en `~/.bun` y jobit no puede ejecutarlo):

```bash
sudo mkdir -p /opt/bun && sudo cp /home/hermes/.bun/bin/bun /opt/bun/bun
```

El usuario del runner necesita poder escribir en las dos rutas que sincroniza:

```bash
sudo setfacl -R -m u:<runner>:rwx /srv/jobit /var/www/jobs.wefaber.net
sudo setfacl -R -d -m u:<runner>:rwx /srv/jobit /var/www/jobs.wefaber.net
```

## Servicio

```bash
sudo cp deploy/jobit-api.service /etc/systemd/system/
sudo systemctl daemon-reload
sudo systemctl enable --now jobit-api
systemctl status jobit-api
```

El workflow reinicia el servicio, así que el usuario del runner necesita esa
única orden sin contraseña. Con `visudo`:

```
<runner> ALL=(root) NOPASSWD: /bin/systemctl restart jobit-api, /bin/systemctl status jobit-api
```

## El panel de admin

Vive en `https://jobs.wefaber.net/admin`. Las cuentas son filas de la tabla
`admins`: usuario, contraseña argon2id y un código de seis dígitos obligatorio.
No hay clave compartida en ningún lado.

**Necesita `JOBIT_SECRET_KEY_FILE`** (ver "El panel de empresa" más abajo): cifra
el secreto del segundo paso. Sin esa clave el alta y el ingreso contestan `503`
con el motivo; el panel falla cerrado, no abierto.

### La primera configuración

Mientras no exista ningún admin, `/admin` muestra "Primera configuración". Para
reclamarla hay que demostrar que se tiene el servidor, con una de dos pruebas:

1. **El token que deja la API.** Al arrancar sin admins, la API escribe un token
   de un solo uso en `admin-setup.token`, junto a la base
   (`/srv/jobit/data/admin-setup.token`, permisos 0600). El log dice solo la
   ruta (`journalctl -u jobit-api | grep admin:`), nunca el token:

   ```bash
   sudo cat /srv/jobit/data/admin-setup.token
   ```

2. **La clave de antes** (`ADMIN_PASSWORD_HASH_FILE`, ver abajo), para los
   despliegues que ya tenían panel.

Con cualquiera de las dos se elige usuario y contraseña, se escanea el QR y se
confirma el código: la cuenta recién existe en ese momento. Entonces la
configuración se cierra (`/api/admin/setup/*` pasa a dar 404), el archivo del
token se borra y la clave de antes deja de iniciar sesión.

### Migrar un despliegue que ya tenía panel

Pasos al actualizar a v0.71.0, en orden:

1. Confirmar que existe `JOBIT_SECRET_KEY_FILE` y apunta a un archivo legible
   (`bun run --cwd api key:check` verifica que descifre lo existente). Si el
   panel de empresa ya anda, está.
2. Desplegar. Al migrar se descartan las sesiones abiertas del panel (no tienen
   dueño) y `/admin` pasa a mostrar "Primera configuración". Hasta que alguien
   la complete, **el panel no tiene a nadie adentro**.
3. Entrar a `/admin`, pegar como prueba el token de `admin-setup.token` (o la
   clave de siempre) y crear el primer admin con su 2FA.
4. Sacar la clave heredada, que ya no hace nada y el log avisa que sobra:
   quitar `Environment=ADMIN_PASSWORD_HASH_FILE=...` de la unidad
   (`/etc/systemd/system/jobit-api.service`), `sudo systemctl daemon-reload`,
   `sudo rm /srv/jobit/data/admin.hash` y reiniciar el servicio.
5. Desde la pestaña Admins, invitar a quien más tenga que entrar.

Si se pierde el acceso de todos los admins, no hay recuperación por la API a
propósito: se borra la fila desde el servidor y la configuración se reabre.

```bash
sudo systemctl stop jobit-api
sqlite3 /srv/jobit/data/jobit.db 'DELETE FROM admin_sessions; DELETE FROM admin_invites; DELETE FROM admins;'
sudo systemctl start jobit-api   # deja un token nuevo en admin-setup.token
```

### La clave heredada

`ADMIN_PASSWORD_HASH_FILE` (o `ADMIN_PASSWORD_HASH`) ya no inicia sesión: sirve
únicamente de prueba de acceso para la primera configuración, y solo mientras no
haya admins. En una instalación nueva no hace falta.

El hash empieza con `$argon2id$` y **tiene varios `$` adentro**, que es
justamente lo que casi todo interpola en el camino (el shell, el parser de
`.env` de Bun). Por eso va a un archivo y no a una variable:

```bash
sudo -u jobit /opt/bun/bun -e 'await Bun.write("/srv/jobit/data/admin.hash", await Bun.password.hash(prompt("clave: ")))'
sudo chmod 600 /srv/jobit/data/admin.hash
```

### Sesiones

Para cerrar todas las sesiones abiertas, por ejemplo si se sospecha una fuga:

```bash
sqlite3 /srv/jobit/data/jobit.db 'DELETE FROM admin_sessions;'
```

Para sacar a una sola persona, revocarla desde la pestaña Admins: eso cierra
sus sesiones y no vuelve a entrar.

### Cloudflare Access (Zero Trust)

Delante del panel, además del gate de nginx (que ya corta lo que no viene del
edge de Cloudflare), va una aplicación de **Cloudflare Access**: nadie llega
a `/admin` ni a `/api/admin` sin autenticarse primero en Cloudflare. La API
vuelve a verificar el JWT que el edge agrega, así que ni siquiera pegándole
directo al origen se entra sin pasar por Access. Las cuentas del panel
(usuario + contraseña + TOTP) no cambian: son la segunda puerta.

El plan gratuito de Zero Trust cubre hasta **50 usuarios**, así que para el
panel no hace falta pagar nada.

Pasos, una sola vez, en el dashboard de Cloudflare:

1. **Zero Trust → Access → Applications → Add an application → Self-hosted.**
   Nombre: algo como «JobIt admin».
2. **Dominio y rutas.** En la misma pantalla (public hostname / paths), cargar
   el dominio `jobs.wefaber.net` con **dos rutas**: `admin` y `api/admin`.
   Las dos hacen falta: con solo `admin` el panel carga pero sus llamados a
   `/api/admin/*` no pasan por Access (y la API los rechaza); con solo
   `api/admin`, el navegador ni siquiera llega a la pantalla del panel.
   (La segunda ruta cubre todo `/api/admin/...`, también `/api/admin/ai`.)
3. **Política.** Agregar una política **Allow** con el selector **Emails** y
   las direcciones del dueño (una por línea): al entrar, Cloudflare manda un
   código de un solo uso (PIN) a esa casilla. Si preferís un proveedor de
   identidad (Google, GitHub, …), se configura en Zero Trust → Settings →
   Authentication y la política usa ese selector en vez de Emails.
4. **Duración de la sesión.** En la configuración de la aplicación, puesta en
   el tiempo de trabajo (`Session Duration`, por ejemplo 24 horas): vencida,
   Access vuelve a pedir el código aunque la sesión del panel siga abierta.
5. Guardar. En la pantalla de la aplicación (Overview) copiar el **Application
   Audience (AUD) tag** y, de la configuración de Zero Trust, el **team
   domain** (`<team>.cloudflareaccess.com`). El AUD no se comparte ni se
   loguea; el dominio sí puede salir en el log.

En el servidor, en `/srv/jobit/api/.env` (el mismo archivo de correo; sobrevive
a los despliegues):

```
CF_ACCESS_TEAM_DOMAIN=<team>.cloudflareaccess.com
CF_ACCESS_AUD=<application-audience-tag>
```

Y reiniciar: `sudo systemctl restart jobit-api`. Al arrancar, el log dice
siempre (también con `LOG_LEVEL=warn`) de qué lado quedó:

```bash
journalctl -u jobit-api | grep -i 'cloudflare access'
# admin: Cloudflare Access verificado (<team>.cloudflareaccess.com)
```

Si dice `admin: Cloudflare Access mal configurado, /api/admin cerrado`, falta
una de las dos variables (o quedó vacía): el panel contesta 403 a todo hasta
completarla. Con las dos vacías, el log dice `admin: sin Cloudflare Access
(CF_ACCESS_* vacías)` y no se verifica nada (así corre en local).

Verificación, sin haber entrado por el navegador:

```bash
curl -s -o /dev/null -w '%{http_code}\n' https://jobs.wefaber.net/api/admin/state
```

**No tiene que dar 200**: sin pasar por Access, Cloudflare redirige a su
pantalla de ingreso o corta con 403. Después, entrar desde el navegador a
`https://jobs.wefaber.net/admin`, autenticarse en Cloudflare (pin por correo
o el proveedor elegido) y seguir con usuario + contraseña + TOTP como siempre.

Para apagarla: vaciar las dos variables en `/srv/jobit/api/.env` y reiniciar
`jobit-api` (y, si se quiere, borrar la aplicación en Zero Trust).

## El panel de empresa

Vive en `https://jobs.wefaber.net/empresas/entrar` (entrada) y, con sesión,
en `https://jobs.wefaber.net/empresas/<slug>/admin` — el mismo bundle
`empresas.html`, servido por `= /empresas/entrar` y por el regex
`~ ^/empresas/[^/]+/admin/?$` de `deploy/nginx.conf` (sin `^~` en el prefijo
`/empresas/` de la API, o nginx nunca evaluaría el regex) — y es
autoservicio. El directorio público (`/empresas`) y la página de cada
empresa (`/empresas/<slug>`) los sirve la API; la dirección vieja
`/empresa/<slug>` contesta 301 ahí. Necesita dos cosas más que el resto:

**La clave de cifrado.** El segundo paso de las empresas es obligatorio. La
unidad ya apunta `JOBIT_SECRET_KEY_FILE` a `/srv/jobit/data/secret.key`
(clave de 32 bytes en base64, base64url o hex de 64; la genera el arranque en
base64url). Al arrancar, si el archivo falta **y la base todavía no tiene
ningún dato cifrado**, la API lo genera sola (escritura atómica, modo 600,
dueño el usuario del proceso, una línea de log sin la clave) y la primera
corrida no necesita ningún paso manual. Si la base ya tiene datos cifrados
y la clave falta, es inválida o no descifra una muestra, la API se niega a
arrancar: generar una clave nueva dejaría esos datos ilegibles. Una clave
existente nunca se sobrescribe, y el deploy tampoco la toca: el rsync del
workflow excluye `data/` entero, así que `/srv/jobit/data/secret.key`
sobrevive a cada despliegue. Verificación de ops, sin generar nada:

```bash
sudo -u jobit /opt/bun/bun run --cwd /srv/jobit/api key:check
```

Es la misma clave que cifra el email de las cuentas de usuario: **si se pierde,
se pierden los secretos TOTP y los correos cifrados**, y esas cuentas no pueden
entrar. Respaldarla junto con la base (`/srv/jobit/data/jobit.db` y sus
`-wal`/`-shm`); ver [`docs/database.md`](../docs/database.md#respaldo).

**El correo.** Los enlaces de verificación y de recuperación salen por
Cloudflare Email Service o por Resend, a elección (`MAIL_PROVIDER=cloudflare|resend`;
sin esa variable, Cloudflare si está configurado y, si no, Resend). La
configuración va en `/srv/jobit/api/.env`, que la unidad carga como
`EnvironmentFile`. El deploy lo excluye del `rsync --delete` (no está en el
repo), así que sobrevive a cada despliegue. Dueño `jobit`, modo 600:

```
# Cloudflare (hace falta el plan Workers Paid para mandar a cualquier
# destinatario: 3.000 correos/mes incluidos, después USD 0,35 cada 1.000).
# El token va a un archivo (en el VPS, /srv/jobit/data/cloudflare-email.token,
# de jobit y 600, como el resto de los secretos) o inline:
CLOUDFLARE_ACCOUNT_ID=<account_id>
CLOUDFLARE_EMAIL_TOKEN_FILE=/srv/jobit/data/cloudflare-email.token
# CLOUDFLARE_EMAIL_TOKEN=
# Resend, como alternativa:
# RESEND_API_KEY=re_...
MAIL_FROM=JobIt <no-reply@tudominio.net>
```

El dominio del remitente tiene que estar dado de alta en el proveedor
elegido (onboarded en Cloudflare Email Service, que suma los registros
SPF/DKIM, o verificado en Resend) o los correos caen en spam. El token de
Cloudflare es de API con permiso Email Sending. Un `MAIL_PROVIDER` explícito
pero incompleto apaga el correo en vez de caer al otro proveedor.

Sin proveedor configurado no se manda nada. Con el correo apagado, el log
lleva el correo completo solo con `ADMIN_INSECURE_COOKIES=true`
(desarrollo), que alcanza para probar; en cualquier otro caso, en el
journal queda solo `correo apagado: no se mandó «<asunto limpio>»`, sin
destinatario ni cuerpo: nada de direcciones, códigos ni enlaces de un solo
uso en `journalctl -u jobit-api`.

**Pagos (dLocal Go).** El cobro del destacado está apagado por defecto y solo se
prende con las cuatro variables juntas en el mismo `/srv/jobit/api/.env`:
`DLOCALGO_API_KEY`, `DLOCALGO_SECRET_KEY`, `PAYMENTS_PUBLIC_URL` y
`BOOST_PRICE_PER_DAY_UYU` (entero, precio por día en UYU). Opcionales:
`DLOCALGO_BASE_URL` (sin el valor, sandbox) y `DLOCALGO_SPLIT_CODE` (hoy sin
uso). En vivo además faltan CFE, Formulario 5000, la decisión de precio y
reescribir `terminos.html`; ver `docs/destacados-y-apoyo.md`, sección 5.1. Sin
las cuatro, la API contesta que los pagos no están configurados.

El logo y el banner se guardan en `/srv/jobit/data/uploads`, dentro de lo que la
unidad ya deja escribir. En nginx, `/api/empresas/media/` tiene su propio
`location` con `client_max_body_size 16m` (el banner acepta hasta 15 MB de
entrada: una foto de celular se recodifica a 1600 px al guardar): el bloque
general de `/api/` corta en 16k.

## nginx

El vhost lo instala el deploy (`Install nginx vhost and Cloudflare snippets` en
`.github/workflows/deploy.yml`): copia `deploy/nginx.conf` a
`/home/hermes/deploy/nginx/jobs.wefaber.net`, que es a donde apunta
`/etc/nginx/sites-available/jobs.wefaber.net`, corre
`deploy/refresh-cloudflare-ips.sh` desde el repo con salidas en temporales,
instala los snippets de Cloudflare en `/etc/nginx/snippets/` para refrescar los
rangos oficiales, corre `nginx -t`, recarga y pide `/sitemap.xml` al dominio. Si
el script, `nginx -t`, la recarga o el chequeo fallan, vuelven el vhost y los
snippets anteriores (`*.prev`). No se editan a mano en el server: el próximo
deploy los pisa.

El script escribe de forma atómica los dos snippets que dependen de los rangos:
`/etc/nginx/snippets/cloudflare-realip.conf` (`set_real_ip_from` y
`real_ip_header CF-Connecting-IP`) y
`/etc/nginx/snippets/cloudflare-edge-gate.conf` (`$cf_edge_allowed`, con
loopback y los rangos IPv4/IPv6 oficiales).

Antes de esto el vhost de producción era un archivo manual sin las rutas
indexables, y `/empleo/`, `/rubro/`, `/sitemap.xml` y el resto caían en la app.

Lo que el archivo asume del host:

- `listen` en `167.114.2.210:443` y la IPv6 pública: todos los vhosts de 443 de
  este host escuchan con IP explícita, y uno sin IP pierde contra ellos.
- `/etc/nginx/snippets/jobs-headers.conf` (headers de seguridad y CSP de JobIt).
- `/etc/nginx/snippets/cloudflare-edge-gate.conf` y
  `/etc/nginx/snippets/cloudflare-realip.conf`, generados por
  `deploy/refresh-cloudflare-ips.sh`.
- `/var/www/wellknown/jobs.wefaber.net/.well-known/security.txt`, que genera
  `~/deploy/wellknown/gen.py`. `llms.txt` sale del build, no de ahí.
- `/var/www/wellknown/jobs.wefaber.net/.well-known/ai-catalog.json`: el catálogo
  ARD que lista el MCP (`/mcp`) para agentes. Se sirve también como
  `/.well-known/ard.json`. Lo genera el mismo `gen.py` desde
  `~/deploy/wellknown/agents.json`, y la Server Card vive en
  `https://jobit.wefaber.net/.well-known/mcp/server-card.json`.
- Cloudflare en modo proxy delante: por eso `/admin` no filtra por IP.
- `/var/log/nginx/jobs.wefaber.net.access.log` con el formato `jobit_anon`: IP
  truncada, ruta sin query y sin user agent. Es lo que dice el punto 6 de
  `web/privacidad.html`; si se cambia el formato, se cambia la política. La
  retención la fija logrotate del host (`/etc/logrotate.d/nginx`): `daily` con
  `rotate 14`, las dos semanas que la política promete. Si cambia, cambian los
  puntos 6 y 11.

Primera instalación en un host nuevo:

```bash
sudo ln -s /home/hermes/deploy/nginx/jobs.wefaber.net /etc/nginx/sites-available/jobs.wefaber.net
sudo ln -s /etc/nginx/sites-available/jobs.wefaber.net /etc/nginx/sites-enabled/
sudo certbot certonly --nginx -d jobs.wefaber.net
```

El archivo ya apunta a los certificados donde los deja certbot; con
`certonly` certbot no reescribe el bloque.

`location = /` distingue el navegador de curl: si el User-Agent es curl (o
pide `text/plain`) nginx manda la query a `/api/cli` y el tablero sale en
texto. Un cambio de esa lista hay que repetirlo en `web/vite.config.ts`.

## Las ofertas

La API sirve lo que el worker haya dejado en `worker/output/jobs.json`, y ese
archivo queda fuera del deploy a propósito. La API relee el archivo cuando le
cambia el mtime, así que no hay que reiniciarla después de escribirlo.

Hoy el scraper corre en una PC y sube el resultado por la
[ingesta](#la-ingesta-sigue-existiendo): en el VPS no tiene que haber agenda (el
porqué está en [`../docs/worker.md`](../docs/worker.md#agenda)). Los dos
apartados que siguen son para cuando el scrapeo se mude al servidor.

### Desde dónde sale el scrapeo

BuscoJobs contesta 403 a la IP del VPS (es IP de datacenter). Su sitio es
Next.js detrás de Istio y el scrapeo pega a `/_next/data/*.json`, que es JSON
plano: desde una IP limpia entra sin navegador. Así que **el scrapeo corre en el
VPS y sale a internet por la PC**, que presta su IP con un proxy mínimo
(`worker/src/egress.ts`, solo CONNECT).

Dos piezas:

**En la PC**, el egress:

```bash
EGRESS_HOST=<ip-del-tailnet-de-la-pc> EGRESS_PORT=8787 EGRESS_TOKEN=<clave> \
  bun run egress
```

Se ata al tailnet para que el VPS lo alcance sin abrir nada a internet, y
conviene dejarlo arrancando solo (una tarea programada de Windows, o el servicio
que uses). Si la PC se apaga no se rompe nada: la corrida siguiente igual
refresca Uruguay Concursa y BuscoJobs conserva lo último que trajo
(`worker/src/keep.ts`).

**En el VPS**, la salida apunta al egress. Va en `worker/.env`, que es el que
Bun carga cuando el service corre con `WorkingDirectory=/srv/jobit/worker`:

```
JOBIT_SCRAPE_PROXY=http://:<clave>@<ip-del-tailnet-de-la-pc>:8787
JOBIT_HEARTBEAT_URL=https://hc-ping.com/...
```

`JOBIT_HEARTBEAT_URL` se pinguea **solo cuando BuscoJobs vino fresco**: es el
canario de que el egress sigue vivo. Si la señal deja de llegar, el monitor
avisa. Si algún día se contrata un proxy residencial pago, `JOBIT_SCRAPE_PROXY`
pasa a apuntar ahí y la PC deja de hacer falta: es cambiar una variable.

### La agenda

`deploy/jobit-scrape.timer` corre `jobit-scrape.service` cada seis horas
(00:15, 06:15, 12:15 y 18:15) y recupera la corrida si el VPS estuvo apagado.
systemd no solapa dos corridas del mismo unit, así que no hace falta un lock.

```bash
sudo cp deploy/jobit-scrape.service deploy/jobit-scrape.timer /etc/systemd/system/
sudo systemctl daemon-reload
sudo systemctl enable --now jobit-scrape.timer
systemctl list-timers jobit-scrape.timer
journalctl -u jobit-scrape.service -n 50
```

Con cron sería la misma corrida, con el `cd` a `worker/` para que Bun cargue
`worker/.env`:

```
15 */6 * * * cd /srv/jobit/worker && PATH=/opt/bun:$PATH /opt/bun/bun run src/index.ts
```

### Las alertas a empresas

`deploy/jobit-alerts.timer` corre `jobit-alerts.service` una vez por día
(09:30) y mira el día de ayer: una oferta con pico de vistas y nadie sale al
aviso, o una publicada que lleva siete días sin una visita. Manda un correo por
empresa a sus direcciones verificadas (menos la de recuperación) y anota qué
mandó, así que correrlo dos veces el mismo día, o cada día con la misma
situación, no repite nada (enfriamiento de siete días por oferta y clase). La
empresa las apaga desde Métricas. Usa el mismo `/srv/jobit/api/.env` que la API
para el proveedor de correo (Cloudflare o Resend) y `MAIL_FROM`; sin ellos no
se manda nada y el journal solo registra que el correo quedó apagado, sin
destinatario ni cuerpo.

```bash
sudo cp deploy/jobit-alerts.service deploy/jobit-alerts.timer /etc/systemd/system/
sudo systemctl daemon-reload
sudo systemctl enable --now jobit-alerts.timer
systemctl list-timers jobit-alerts.timer
journalctl -u jobit-alerts.service -n 50
# una corrida a mano, sin esperar al timer:
sudo systemctl start jobit-alerts.service
```

### El borrado de postulaciones vencidas

`deploy/jobit-purge.timer` corre `jobit-purge.service` una vez por día (04:10)
y borra las postulaciones de ofertas cerradas hace más de 30 días. La política de
privacidad lo promete (punto 11): sin este timer no se borra nada.

En producción la purga y las alertas corren en contenedores, con los
timers del usuario `jobit`: ver "Etapa 4" en
[`../docs/contenedores.md`](../docs/contenedores.md). Las unidades de acá quedan
para una instalación sin contenedores y para volver atrás.

```bash
sudo cp deploy/jobit-purge.service deploy/jobit-purge.timer /etc/systemd/system/
sudo systemctl daemon-reload
sudo systemctl enable --now jobit-purge.timer
systemctl list-timers jobit-purge.timer
# una corrida a mano, y qué borró:
sudo systemctl start jobit-purge.service
journalctl -u jobit-purge.service -n 5
```

### La ingesta sigue existiendo

`POST /api/ingest/jobs` queda para corridas sueltas desde otra máquina
(`bun run scrape:push`). Del lado del servidor la credencial es un token en un
archivo, por la misma razón que el hash del panel:

```bash
sudo -u jobit /opt/bun/bun -e 'await Bun.write("/srv/jobit/data/ingest.token", crypto.randomUUID() + crypto.randomUUID())'
sudo chmod 600 /srv/jobit/data/ingest.token
```

La unidad ya trae `Environment=INGEST_TOKEN_FILE=/srv/jobit/data/ingest.token`.
Sin ese archivo la ruta contesta 404, igual que `/api/admin`. Ese mismo valor va
en el `worker/.env` de la máquina que scrapea, junto con la URL; del otro lado
el comando es `bun run scrape:push`.

Dos cosas del servicio de la API existen por esto: `ReadWritePaths` incluye
`/srv/jobit/worker/output`, porque con `ProtectSystem=strict` la API no podría
escribir ahí, y `MemoryMax` subió a 768M, que es el pico de descomprimir y
parsear el JSON de la ingesta (hasta ~diez megas con los embeddings en base64
la primera vez). Y en nginx, `/api/ingest/jobs` tiene su propio `location` con
`client_max_body_size 16m`: el bloque general corta en 16k.

## Comprobar

```bash
curl -fsS https://jobs.wefaber.net/health
curl -fsS https://jobs.wefaber.net/ready
curl -fsS https://jobs.wefaber.net/api/meta | head -c 200
```

`/health` solo dice que el proceso responde; `/ready` exige además que la
base conteste y que la clave de cifrado descifre lo que ya hay cifrado
(503 con el detalle por chequeo si no). Es el chequeo que usa el workflow
después de reiniciar la API.

Que la API no conteste de afuera es lo correcto: escucha en `127.0.0.1` y solo
se llega por nginx. Eso es también lo que hace confiable el `x-forwarded-for`
con el que el limitador cuenta las peticiones.
