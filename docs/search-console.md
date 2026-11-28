# Google Search Console (opcional)

Muestra en `/admin` > Uso las consultas de Google que llevaron a JobIt. Es lo
único que la analítica propia no ve: las búsquedas que no terminaron en una
visita. Apagado por defecto; sin credenciales no hay llamada a Google.

No toca a quien visita el sitio: no suma scripts ni cookies. La API lee, con una
cuenta de servicio de solo lectura, las consultas agregadas que Google ya tiene
y se las muestra solo al admin. No guarda nada salvo seis horas de caché. Por
eso la política de privacidad no cambia.

## Prenderlo

1. En Search Console, agregá la propiedad (recomendado: dominio `wefaber.net`,
   verificada por DNS con un registro TXT; no hace falta tocar el código ni el
   HTML del sitio).
2. En Google Cloud, creá un proyecto, activá la **Google Search Console API** y
   creá una **cuenta de servicio**. Bajá su clave JSON.
3. En Search Console > Configuración > Usuarios y permisos, agregá el correo de
   la cuenta de servicio con permiso **Restringido** (solo lectura).
4. Guardá el JSON fuera del repo (por ejemplo `data/gsc-service-account.json`,
   que `.gitignore` ya excluye) y poné en `api/.env`:

```
GSC_SITE_URL=sc-domain:wefaber.net
GSC_SERVICE_ACCOUNT_FILE=../data/gsc-service-account.json
```

5. Reiniciá la API (`GET /api/admin/search-console` es una ruta nueva).

Para una propiedad por prefijo de URL, `GSC_SITE_URL` es la URL completa con la
barra final (`https://jobs.wefaber.net/`).

## Qué devuelve

`GET /api/admin/search-console?days=28` (con sesión de admin):

- `{ "enabled": false }` si falta alguna variable.
- `{ enabled: true, site, from, to, totals, rows }` con las 25 consultas de más
  impresiones. El rango termina tres días antes de hoy, porque Search Console
  publica con ese atraso. `totals` suma solo esas 25 filas.
- `502` con el motivo si Google rechaza la cuenta o la propiedad (403).

## Limitaciones

- Verificado con pruebas contra un Google simulado (firma RS256, intercambio de
  token, consulta, caché). No se probó contra una cuenta real: eso depende de
  las credenciales de Faku.
- Una sola dimensión (consulta). Páginas, países o dispositivos serían otra
  pasada.
