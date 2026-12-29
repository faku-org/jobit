# Deploy

El detalle paso a paso está en [`../deploy/README.md`](../deploy/README.md):
usuario y carpetas, el servicio systemd, nginx, la agenda del scraper, la ingesta
y el egress. Acá va el resumen y lo específico del panel de empresa.

## Resumen

- El workflow `.github/workflows/deploy.yml` corre en un runner self-hosted
  cuando entra algo a `main` (o a mano), sube el estático a
  `/var/www/jobs.wefaber.net/`, sincroniza el repo a `/srv/jobit/`, reinstala
  dependencias y reinicia la API.
- La API corre como servicio `jobit-api` bajo `/srv/jobit`, escucha en
  `127.0.0.1:3200` y escribe en `/srv/jobit/data`.
- nginx es el único que ve internet, y en 443 solo contesta al edge de
  Cloudflare. `/admin` pide cuenta de admin con segundo paso y, si `CF_ACCESS_*`
  está configurado, pasa antes por Cloudflare Access; `/empresas` es público
  porque es autoservicio.

## Configuración que hay que tener en el servidor

| Qué                                | Dónde                                                                                                                                                         | Sin eso                                                                                                                                                                                                        |
| ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Hash heredado del panel (opcional) | `/srv/jobit/data/admin.hash`                                                                                                                                  | Solo prueba de acceso en la primera configuración; ver `deploy/README.md`.                                                                                                                                     |
| Token de ingesta                   | `/srv/jobit/data/ingest.token`                                                                                                                                | `/api/ingest` da 404.                                                                                                                                                                                          |
| Clave de cifrado                   | `/srv/jobit/data/secret.key` (la genera el primer arranque con la base vacía; el deploy la excluye del rsync)                                                 | Con datos ya cifrados y clave ausente o errónea la API no arranca; lo verifican `/ready` y `bun run --cwd api key:check`.                                                                                      |
| Correo                             | `/srv/jobit/api/.env` (proveedor: Cloudflare Email Service o Resend, y `MAIL_FROM`)                                                                           | Sin proveedor no se manda; con el correo apagado, el log lleva el correo completo solo con `ADMIN_INSECURE_COOKIES=true` (desarrollo); en cualquier otro caso, una línea sin destinatario ni cuerpo.           |
| Treg compartido (#265)             | `/srv/jobit/api/.env`: `TREG_DEFAULT_TOKEN` (o el alias `JOBIT_TREG_TOKEN`), `TREG_DEFAULT_DAILY_LIMIT` (default 3) y `TREG_PREMIUM_DAILY_LIMIT` (default 50) | Sin token, la clave compartida queda apagada y solo funciona la clave propia de cada persona. El token nunca sale de la API; el cupo diario por cuenta vive en `treg_usage` y el plan premium en `user_plans`. |

La unidad `deploy/jobit-api.service` ya apunta a los tres archivos y carga
`/srv/jobit/api/.env` como `EnvironmentFile` opcional.

La clave de Google Places del worker (`GOOGLE_MAPS_API_KEY`, ubicación de las
ofertas, ver `docs/worker.md`) va en `/srv/jobit/worker/.env`, que Bun carga
porque `jobit-scrape.service` corre con `WorkingDirectory=/srv/jobit/worker`.
Sin ella el scrapeo anda igual y las ofertas quedan sin ubicación. La caché
`worker/cache/geo.json` ya cae dentro de los `ReadWritePaths` de la unidad.

## nginx y los archivos

**Gate de origen.** El vhost de 443 solo contesta al edge de Cloudflare y al
propio host: incluye `/etc/nginx/snippets/cloudflare-edge-gate.conf` (y el
nginx del host incluye `cloudflare-realip.conf`); los dos snippets los genera
`deploy/refresh-cloudflare-ips.sh`, versionado en el repo, y no se editan a
mano. El deploy lo corre desde el repo con salidas en temporales, instala los
dos snippets antes de `nginx -t` y respalda vhost y snippets en `.prev`: si el
script, la validación o la recarga fallan, vuelven los anteriores. El gate corta
con 403 lo demás (`if ($cf_edge_allowed = 0)`). Un pedido directo a la IP del
servidor no pasa. Por eso el health check del deploy usa
`--resolve ...:443:127.0.0.1`: el vhost escucha también en loopback, y desde el
host la IP pública ya no está permitida. Los rangos oficiales se refrescan en
cada deploy; para aplicarlos sin esperar al próximo, correr
`sudo /home/hermes/deploy/refresh-cloudflare-ips.sh && sudo nginx -t && sudo systemctl reload nginx`.

`/api/empresas/media/` tiene su propio `location` con `client_max_body_size 16m`
(margen sobre los 15 MB de entrada que acepta el banner): el bloque general de
`/api/` corta en 16k y no dejaría subir el banner. `/api/ingest/jobs` tiene el
mismo tope de 16m para el `jobs.json` con los embeddings locales (~diez megas
la primera vez).

`/empresas` se sirve desde `empresas.html` con su propio `location =`, igual que
`/admin` y las legales: el catch-all devolvería la app del tablero.

El catch-all (`location /`) ya no cae en `index.html` con 200: una ruta que no
es un archivo del build ni de otro `location` contesta **404** con la app como
cuerpo (`error_page 404 /index.html`). Con 200 era un soft 404: Google lo
contaba como página y no podía descartarla. La home (`location = /`) y las
rutas de la API no pasan por acá.

## Logo del remitente (BIMI)

El logo que los clientes de correo que admiten BIMI muestran junto al
remitente es un SVG en el perfil SVG Tiny PS (el que exige BIMI):
`web/public/brand/jobit-bimi.svg`, servido como archivo estático del build.
Su URL pública es `https://jobs.wefaber.net/brand/jobit-bimi.svg`.

Registros DNS del dominio `jobs.wefaber.net`:

- `_dmarc.jobs.wefaber.net` (ya publicado el 13/12):
  `v=DMARC1; p=quarantine; pct=100; adkim=r; aspf=r; rua=…`
- `default._bimi.jobs.wefaber.net` (a publicar después del deploy que lleva
  el SVG): `v=BIMI1; l=https://jobs.wefaber.net/brand/jobit-bimi.svg;`

Gmail y Apple Mail no muestran el logo solo con el `l=`: exigen además un
certificado de autoridad de marca (VMC) o de consenso (CMC) en la etiqueta
`a=` del registro BIMI, y Apple Mail pide además el alta en Apple Business
Connect («Branded Mail»). Son pasos manuales del dueño, fuera del deploy.

## Migración de imágenes ya subidas

El pipeline de [`imagenes.md`](imagenes.md) rige desde el código: todo lo que
se sube después del deploy ya sale recodificado. Lo guardado antes (logo y
banner tal cual subieron, con sus metadatos) se recodifica con una migración
de una sola vez, idempotente: lo ya recodificado se saltea, así que correrla
dos veces no cambia nada la segunda. Por archivo escribe primero el archivo
nuevo, después actualiza la fila de la empresa y solo entonces borra el viejo.

Después del deploy, como el usuario `jobit` (el script usa la base y los
uploads de siempre, `/srv/jobit/data/`):

```bash
cd /srv/jobit/api
sudo -u jobit /opt/bun/bun run scripts/optimize-uploads.ts          # dry-run: no escribe nada
sudo -u jobit /opt/bun/bun run scripts/optimize-uploads.ts --apply  # aplica
```

El resumen impreso lleva solo conteos (procesados, salteados, errores) y bytes
antes/después: nunca datos de empresas. Las URL viejas sin hash siguen
resolviendo igual hasta que la migración actualiza la fila o se sube una
imagen nueva, así que no hay ventana de URLs rotas.

## Respaldos

La clave está en `/var/lib/jobit-claves/` si se aplicó
[la etapa 3a](contenedores.md#etapa-3-paso-a-la-clave-aparte).

La base (`/srv/jobit/data/jobit.db`) y **`secret.key`**, juntos: sin la clave
los secretos TOTP y los correos cifrados quedan ilegibles, y la API se niega
a arrancar si la clave falta o no descifra lo existente. Verificación sin
generar nada: `bun run --cwd api key:check`. Procedimiento completo en
[`database.md`](database.md#respaldo).
