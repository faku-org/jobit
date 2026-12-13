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
- nginx es el único que ve internet. `/admin` y `/api/admin` están limitados a
  la VPN interna (Tailscale); `/empresas` es público porque es autoservicio.

## Configuración que hay que tener en el servidor

| Qué                                | Dónde                                                                                                         | Sin eso                                                                                                                                                                                              |
| ---------------------------------- | ------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Hash heredado del panel (opcional) | `/srv/jobit/data/admin.hash`                                                                                  | Solo prueba de acceso en la primera configuración; ver `deploy/README.md`.                                                                                                                           |
| Token de ingesta                   | `/srv/jobit/data/ingest.token`                                                                                | `/api/ingest` da 404.                                                                                                                                                                                |
| Clave de cifrado                   | `/srv/jobit/data/secret.key` (la genera el primer arranque con la base vacía; el deploy la excluye del rsync) | Con datos ya cifrados y clave ausente o errónea la API no arranca; lo verifican `/ready` y `bun run --cwd api key:check`.                                                                            |
| Correo                             | `/srv/jobit/api/.env` (proveedor: Cloudflare Email Service o Resend, y `MAIL_FROM`)                           | Sin proveedor no se manda; con el correo apagado, el log lleva el correo completo solo con `ADMIN_INSECURE_COOKIES=true` (desarrollo); en cualquier otro caso, una línea sin destinatario ni cuerpo. |

La unidad `deploy/jobit-api.service` ya apunta a los tres archivos y carga
`/srv/jobit/api/.env` como `EnvironmentFile` opcional.

La clave de Google Places del worker (`GOOGLE_MAPS_API_KEY`, ubicación de las
ofertas, ver `docs/worker.md`) va en `/srv/jobit/worker/.env`, que Bun carga
porque `jobit-scrape.service` corre con `WorkingDirectory=/srv/jobit/worker`.
Sin ella el scrapeo anda igual y las ofertas quedan sin ubicación. La caché
`worker/cache/geo.json` ya cae dentro de los `ReadWritePaths` de la unidad.

## nginx y los archivos

**Gate de origen.** El vhost de 443 solo contesta al edge de Cloudflare y al
propio host: incluye `/etc/nginx/snippets/cloudflare-edge-gate.conf` (lo genera
`~/deploy/refresh-cloudflare-ips.sh`, no se edita a mano) y corta con 403 lo
demás (`if ($cf_edge_allowed = 0)`). Un pedido directo a la IP del servidor no
pasa. Por eso el health check del deploy usa `--resolve ...:443:127.0.0.1`: el
vhost escucha también en loopback, y desde el host la IP pública ya no está
permitida. Si Cloudflare publica rangos nuevos hay que correr el script y
recargar nginx, o el edge nuevo recibe 403.

`/api/empresas/media/` tiene su propio `location` con `client_max_body_size 5m`:
el bloque general de `/api/` corta en 16k y no dejaría subir el banner.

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

## Respaldos

La base (`/srv/jobit/data/jobit.db`) y **`secret.key`**, juntos: sin la clave
los secretos TOTP y los correos cifrados quedan ilegibles, y la API se niega
a arrancar si la clave falta o no descifra lo existente. Verificación sin
generar nada: `bun run --cwd api key:check`. Procedimiento completo en
[`database.md`](database.md#respaldo).
