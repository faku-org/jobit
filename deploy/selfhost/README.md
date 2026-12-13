# JobIt self-hosted

Cómo levantar tu propia instancia de JobIt en tu servidor, sin depender del
deploy de producción (`deploy/`, que es de WeFaber y no se toca). Acá hay
plantillas parametrizadas de las mismas units y el mismo vhost, con
`${VAR}` en lugar de rutas y dominios fijos.

## Requisitos

- **Bun** en el servidor. Nada más obligatorio: no hay Node, Redis ni
  servicios extra. La base es SQLite, un archivo en disco.
- Un **reverse proxy propio** con TLS para tu dominio (el `nginx.conf.template`
  de esta carpeta, si usás nginx), o el que ya tengas apuntando al puerto de
  la API.
- Opcional: una cuenta en Cloudflare Email Service o en
  [Resend](https://resend.com), el proveedor de correo que elijas, para los
  correos de verificación, y un certificado TLS válido para tu dominio (por
  ejemplo con certbot).

## Variables de las plantillas

| Variable               | Qué es                                   | Ejemplo                                         |
| ---------------------- | ---------------------------------------- | ----------------------------------------------- |
| `DOMAIN`               | Tu dominio, sin esquema                  | `empleo.tudominio.org`                          |
| `PUBLIC_ORIGIN`        | El origen público: `https://` + `DOMAIN` | `https://empleo.tudominio.org`                  |
| `JOBIT_HOME`           | Carpeta del clon                         | `/srv/jobit` u `/opt/jobit`                     |
| `DATA_DIR`             | Datos (SQLite, secretos, uploads)        | `${JOBIT_HOME}/data`                            |
| `DOCROOT`              | Dónde va el build de la web              | `/var/www/empleo.tudominio.org`                 |
| `BUN_BIN`              | Ruta al ejecutable de Bun                | `/opt/bun/bun` o `~/.bun/bin/bun`               |
| `JOBIT_USER`           | Usuario del servicio systemd             | `jobit`                                         |
| `API_PORT`             | Puerto loopback de la API                | `3200`                                          |
| `MCP_PORT`             | Puerto loopback del MCP                  | `3301`                                          |
| `SSL_CERT` / `SSL_KEY` | Certificado y clave TLS (solo nginx)     | `/etc/letsencrypt/live/${DOMAIN}/fullchain.pem` |

## Pasos

1. **Clonar e instalar**

   ```bash
   git clone <url-del-repo> ${JOBIT_HOME}
   cd ${JOBIT_HOME}
   bun install
   mkdir -p data worker/output worker/cache ${DOCROOT}
   ```

2. **Compilar la web con tu origen**

   La web lleva el origen público adentro del build: sin esto, los enlaces
   compartidos apuntan a `jobs.wefaber.net`.

   ```bash
   VITE_PUBLIC_ORIGIN=https://${DOMAIN} bun run build
   cp -r web/dist/. ${DOCROOT}/
   ```

3. **Renderizar las plantillas**

   Con `envsubst` (paquete `gettext`) y la lista explícita de variables —
   sin lista, envsubst también reemplaza las variables propias de nginx
   (`$host`, `$uri`) y rompe el archivo:

   ```bash
   export DOMAIN=empleo.tudominio.org
   export PUBLIC_ORIGIN=https://${DOMAIN}
   export JOBIT_HOME=/srv/jobit
   export DATA_DIR=${JOBIT_HOME}/data
   export DOCROOT=/var/www/${DOMAIN}
   export BUN_BIN=/opt/bun/bun
   export JOBIT_USER=jobit
   export API_PORT=3200 MCP_PORT=3301
   export SSL_CERT=/etc/letsencrypt/live/${DOMAIN}/fullchain.pem
   export SSL_KEY=/etc/letsencrypt/live/${DOMAIN}/privkey.pem
   VARS='${DOMAIN} ${PUBLIC_ORIGIN} ${JOBIT_HOME} ${DATA_DIR} ${DOCROOT} ${BUN_BIN} ${JOBIT_USER} ${API_PORT} ${MCP_PORT} ${SSL_CERT} ${SSL_KEY}'

   for f in deploy/selfhost/*.template; do
     envsubst "$VARS" < "$f" > "/tmp/$(basename "${f%.template}")"
   done
   envsubst "$VARS" < deploy/selfhost/env.example > api/.env
   ```

   Si no tenés `envsubst`, cualquier reemplazo de texto `${VAR}` →
   valor sirve: son plantillas de texto plano.

4. **Crear los secretos** (mismos comandos que documenta `deploy/README.md`)

   ```bash
   # La clave que cifra el 2FA y los correos de las cuentas NO se crea a
   # mano: la genera el primer arranque de la API en data/secret.key (600),
   # solo si la base no tiene datos cifrados todavía. Guardá una copia de
   # ese archivo junto con la base: si se pierde, se pierden los secretos
   # TOTP y los correos cifrados, y con datos cifrados la API no arranca
   # sin ella. Verificar: bun run --cwd api key:check

   # El hash del panel de admin. Sin esto /api/admin contesta 404.
   bun -e 'await Bun.write("data/admin.hash", await Bun.password.hash(prompt("clave: ")))'
   chmod 600 data/admin.hash

   # El token de ingesta, solo si vas a usar scrape:push (ver Límites).
   bun -e 'await Bun.write("data/ingest.token", crypto.randomUUID() + crypto.randomUUID())'
   chmod 600 data/ingest.token
   ```

   Después de copiar `api/.env`, los permisos quedan en manos de la unidad:
   si el servicio corre como otro usuario, `chown` los archivos de `data/`
   a ese usuario.

5. **Levantar los servicios**

   Con systemd de sistema (las plantillas traen `User=`/`Group=`):

   ```bash
   sudo cp /tmp/jobit-api.service /tmp/jobit-mcp.service \
           /tmp/jobit-scrape.service /tmp/jobit-scrape.timer \
           /tmp/jobit-alerts.service /tmp/jobit-alerts.timer \
           /etc/systemd/system/
   sudo systemctl daemon-reload
   sudo systemctl enable --now jobit-api jobit-mcp
   sudo systemctl enable --now jobit-scrape.timer jobit-alerts.timer
   ```

   Sin systemd de sistema (units de usuario o una máquina chica): sacá las
   líneas `User=`/`Group=` y las directivas de aislamiento del archivo
   renderizado, instalalo en `~/.config/systemd/user/` y arrancalo con
   `systemctl --user enable --now ...`. Sin systemd directamente, tres
   terminales con `screen`/`tmux` alcanzan para probar:

   ```bash
   bun run --cwd api start     # API (lee api/.env)
   bun run mcp/src/http.ts     # MCP, si lo querés
   # y el scrapeo, a mano o con cron: cd worker && bun run src/index.ts
   ```

6. **El reverse proxy**

   Apuntá tu proxy a `${DOCROOT}` para lo estático y a
   `http://127.0.0.1:${API_PORT}` para `/api/` y el resto de rutas
   server-rendered (la lista completa de locations está en
   `nginx.conf.template`; el MCP va a `${MCP_PORT}`). Si usás la plantilla:
   copiala renderizada a tus `sites-available`, pedí el certificado (por
   ejemplo `certbot certonly --nginx -d ${DOMAIN}`) y recargá nginx.

7. **Verificar**

   ```bash
   curl -fsS https://${DOMAIN}/health
   curl -fsS https://${DOMAIN}/api/meta | head -c 200
   ```

   Y abrí `https://${DOMAIN}` en el navegador: el tablero tiene que cargar
   con ofertas. La API escucha solo en loopback: de afuera se llega por el
   proxy, y eso es a propósito (el `x-forwarded-for` con el que el limitador
   cuenta las peticiones tiene que ser confiable).

## Actualizar

```bash
cd ${JOBIT_HOME}
git pull
bun install
VITE_PUBLIC_ORIGIN=https://${DOMAIN} bun run build
cp -r web/dist/. ${DOCROOT}/
sudo systemctl restart jobit-api jobit-mcp
curl -fsS https://${DOMAIN}/health
```

La base (`data/jobit.db`) y los secretos viven fuera del clon o en una
carpeta que `git pull` no pisa: no están versionados.

## Límites honestos

- **El scrapeo puede dar 403 desde tu servidor.** BuscoJobs contesta 403 a
  las IP de datacenter (es el comportamiento documentado en
  `deploy/README.md`, sección "Las ofertas"): desde una IP de centro de
  datos, el worker no trae esas ofertas. Uruguay Concursa y las demás
  fuentes sí suelen entrar. La vía alterna es correr el scrapeo desde una
  máquina con IP hogareña (`bun run egress` allá, `JOBIT_SCRAPE_PROXY` en
  `worker/.env` acá) o subir el resultado por ingesta:
  `POST /api/ingest/jobs` desde otra máquina con `bun run scrape:push`
  (necesita el token de `data/ingest.token`, paso 4).
- **Sin scrapeo ni ingesta, el contenido no se refresca solo.** El tablero
  muestra lo último que haya traído el worker; si nadie trae nada, las
  ofertas envejecen y el panel de empresa no tiene nada nuevo que contar.
- **`secret.key` se respalda con la base.** El 2FA de empresas es
  obligatorio y su secreto va cifrado con esa clave: el primer arranque la
  genera sola, pero si se pierde con datos ya cifrados, la API no arranca
  hasta restaurarla del respaldo. Buscar trabajo no se afecta.
- **Sin proveedor de correo configurado no sale correo** (Cloudflare Email
  Service o Resend). Con el correo apagado, el log lleva el correo completo
  solo con `ADMIN_INSECURE_COOKIES=true` (desarrollo): ahí los enlaces de
  verificación y recuperación quedan en el journal de la API
  (`journalctl -u jobit-api`) y sirve para probar, no para producción; en
  cualquier otro caso, una línea sin destinatario ni cuerpo.
- **El template de nginx es mínimo.** Trae headers básicos inline, no el
  CSP completo de producción (que en WeFaber vive en un snippet del host,
  `deploy/nginx.conf`). Si tu `?embed=` o tus fuentes externas se rompen,
  revisá el CSP de tu propio proxy.
