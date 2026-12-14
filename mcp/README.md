# mcp

Servidor [MCP](https://modelcontextprotocol.io) de solo lectura: expone la
búsqueda de JobIt a agentes contra la API por HTTP, sin importar su código.
Por stdio para un cliente local; hosteado en `https://jobs.wefaber.net/mcp`
(Streamable HTTP sin sesión) detrás de nginx en producción.

## Herramientas

| Herramienta       | Llama a             | Qué devuelve                           |
| ----------------- | ------------------- | -------------------------------------- |
| `search_jobs`     | `GET /api/jobs`     | Ofertas filtradas y paginadas.         |
| `get_job`         | `GET /api/jobs/:id` | Una oferta completa con su enlace.     |
| `market_overview` | `GET /api/market`   | Puestos, rubros, zonas y sueldos.      |
| `list_filters`    | `GET /api/meta`     | Rubros, departamentos, fuentes, total. |

## Local

```bash
bun install                                  # desde la raíz
bun run --cwd mcp start                      # stdio, contra producción por defecto
JOBIT_API_URL=http://127.0.0.1:3000 bun run --cwd mcp start   # contra la API local
bun run --cwd mcp start:http                 # HTTP en PORT (default 3300)
```

En el VPS corre como `jobit-mcp.service` en `127.0.0.1:3301` (el puerto está
en la unidad systemd, no es el default del código).

## Variables de entorno

Ver [`.env.example`](.env.example): `JOBIT_API_URL`, y para `start:http`,
`PORT` y `HOST`.

## Tests y chequeos

```bash
bun run --cwd mcp test
bun run --cwd mcp typecheck
curl -fsS http://127.0.0.1:3301/health       # modo HTTP (deploy)
```

Los tests no tocan la red: inyectan un fetch falso y usan transporte en memoria.

## Más

- Configuración en clientes (Cursor, VS Code, Claude): arriba en la cuenta,
  sección Agentes; los formatos salen de `web/src/lib/mcpLinks.ts`.
- Deploy: [`deploy/README.md`](../deploy/README.md)
