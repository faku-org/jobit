# Sidecar de correo de contacto

Busca el correo de postulación (RRHH/CV) en el sitio de cada empresa y se lo
devuelve al worker. Es Python + Scrapling, separado del worker de Bun
(`worker/src/contact-email.ts`) porque el fetch con stealth/impersonación lo
hace mucho mejor Scrapling. Sin este entorno el worker sigue igual, solo que
sin correos nuevos: todo falla suave.

## Instalar

Con [uv](https://docs.astral.sh/uv/), en esta carpeta:

```bash
uv venv .venv
uv pip install -r requirements.txt --python .venv/bin/python
```

En Windows el intérprete queda en `.venv\Scripts\python.exe` (el worker lo
busca en ese orden). El `.venv/` está ignorado en git (`worker/.gitignore`):
es entorno local de cada máquina (la PC del egress o el VPS).

Opcional, para apuntar a otro Python sin tocar rutas:

```
JOBIT_CONTACT_PYTHON=/ruta/al/python worker/.env
```

## Contrato

JSON por stdin, JSON por stdout. Por stdout sale **solo** el JSON (los logs
van a stderr), para que Bun lo parsee directo:

```bash
echo '{"targets":[{"id":"ejemplo.com.uy","url":"https://ejemplo.com.uy","name":"Ejemplo S.A."}]}' \
  | .venv/bin/python contact_email.py
```

Respuesta:

```json
{
  "results": [
    {
      "id": "ejemplo.com.uy",
      "ok": true,
      "email": {
        "address": "rrhh@ejemplo.com.uy",
        "kind": "rrhh",
        "source_url": "https://ejemplo.com.uy/trabaja-con-nosotros",
        "source": "mailto"
      },
      "candidates": [
        {
          "address": "info@ejemplo.com.uy",
          "kind": "generico",
          "priority": 4,
          "source_url": "https://ejemplo.com.uy",
          "source": "text"
        }
      ],
      "pages": 3,
      "error": null
    }
  ]
}
```

- `kind`: `rrhh` | `generico` | `otro` | `personal`.
- `source`: de dónde salió el correo en la página (`mailto`, `text` —texto
  visible/regex—, `cfemail` —Cloudflare—).
- `email: null` con `ok: true` = se miró el sitio y no apareció nada usable.
- `ok: false` = error transitorio en ese sitio (red, host inválido); no
  aborta la tanda y el worker no lo cachea como «sin correo».

## Cómo busca

1. Home con `Fetcher.get` (timeout 12 s, sin reintentos,
   `stealthy_headers=True`, `impersonate="chrome"`); si falla, prueba la
   otra forma (apex ↔ `www.`).
2. De la home salen los links internos de contacto/carreras (los de
   empleo/RRHH puntúan más): hasta 4, quedándose en el mismo dominio
   registrable. Máximo 7 páginas por sitio.
3. Si no apareció ningún correo, prueba `/contacto`, `/contactenos`,
   `/contact` y `/trabaja-con-nosotros`.
4. De cada página: `mailto:`, texto visible (sin script/style/comentarios,
   con entidades HTML decodificadas), regex sobre el HTML y `data-cfemail`.
   Se descarta basura (extensiones de imagen, dominios tipo w3.org,
   `noreply…`, locales con rachas largas de dígitos) y se clasifica por rol
   —`rrhh`, `cv`, `curriculum`, `empleo`, `trabajo`, `postulaciones`,
   `talento`, `reclutamiento`, `seleccion`, `recursoshumanos`…— vs genérico
   (`info`, `contacto`, `ventas`, `administracion`…), del mismo dominio o
   externo.

El mejor correo sigue la prioridad: RRHH propio > RRHH externo > genérico
propio > otro propio > personal. Un genérico externo nunca gana.

## Concurrencia y límites

`--workers N` (default 8) o `JOBIT_CONTACT_WORKERS=N` en el entorno. Cada
página se corta a 2 MB de HTML y cada pedido a 12 s; el worker mata el
proceso a los 120 s de la tanda. Los resultados se cachean del lado de Bun
(`worker/cache/contact-email.json`), no acá.

## Variables (lado worker)

| Variable                | Para qué                                                                        |
| ----------------------- | ------------------------------------------------------------------------------- |
| `JOBIT_CONTACT_MAX`     | Sitios nuevos por corrida (default 80; `0` = sin consultas nuevas, solo caché). |
| `JOBIT_CONTACT_PYTHON`  | Python a usar si no está el `.venv` de esta carpeta.                            |
| `JOBIT_CONTACT_WORKERS` | Hilos del sidecar (lo pasa el worker como `--workers`).                         |

## Renderizado de páginas de empleo (`render.py`)

`worker/src/careers/render.ts` lo usa cuando el HTML de una página de empleo no
trae ofertas: `python render.py <url>` devuelve `{"markdown": "..."}`. Necesita
el navegador de Scrapling, una vez por máquina:

```bash
.venv/bin/scrapling install
```

En Windows es `.venv\Scripts\scrapling.exe install`.
