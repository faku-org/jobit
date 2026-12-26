# jobit

Sitio en vivo: [https://jobs.wefaber.net](https://jobs.wefaber.net)

Buscador de ofertas de trabajo de Uruguay, pensado para el primer empleo:
filtros por rubro, departamento y jornada, marca de "sin experiencia",
guardadas y descarte. Buscar trabajo no pide cuenta y todo eso vive en el
navegador; el servidor guarda solo cuentas que publican, empresas y
contadores agregados por día (ver Zero Data Policy en
[`Architecture.md`](Architecture.md)).

## Estructura

| Carpeta   | Qué hace                                                                        |
| --------- | ------------------------------------------------------------------------------- |
| `web/`    | React 19 + Vite + TailwindCSS v4. Tablero, panel de empresa y panel de admin.   |
| `api/`    | Bun + Elysia + SQLite. API, cuentas, paneles, páginas indexables y MCP interno. |
| `worker/` | Scrapers, contenido curado y egress. Escribe `worker/output/jobs.json`.         |
| `mcp/`    | Servidor MCP de lectura contra la API, por stdio o HTTP hosteado.               |
| `deploy/` | Runbook de producción: systemd, nginx, agenda y verificación.                   |
| `docs/`   | Documentación por sección (índice en [`docs/README.md`](docs/README.md)).       |

## Local

Requisitos: [Bun](https://bun.sh). Nada más.

```bash
bun install
bun run scrape   # ofertas a worker/output/jobs.json (la primera corrida tarda)
bun run dev      # API en :3000 + web en :5173, un Ctrl+C para todo
```

La clave de cifrado se genera sola al arrancar la API si falta y la base no
tiene datos cifrados todavía (queda en `data/secret.key`, gitignoreado). Sin
`.env` la API corre con defaults locales; para tocar configuración, copiar
el ejemplo de cada workspace (abajo).

| URL                                     | Qué es                             |
| --------------------------------------- | ---------------------------------- |
| `http://localhost:5173/`                | El tablero (la web proxea `/api`). |
| `http://localhost:5173/empresas/entrar` | Ingreso al panel de empresa.       |
| `http://localhost:5173/admin`           | Panel de administración.           |

## Variables de entorno

Cada workspace tiene el suyo, agrupado por área, requerido vs. opcional y
con defaults locales seguros:

- [`api/.env.example`](api/.env.example) → copiar a `api/.env`
- [`web/.env.example`](web/.env.example) → copiar a `web/.env.local`
- [`worker/.env.example`](worker/.env.example) → copiar a `worker/.env`
- [`mcp/.env.example`](mcp/.env.example) → copiar a `mcp/.env`
- [`.env.example`](.env.example) → solo el runner `bun run dev` de la raíz

Un test de la API (`src/env-example.test.ts`) falla si el código lee una
variable que ningún ejemplo declara, o si un ejemplo declara una que nadie lee.

## Tests y chequeos

```bash
bun run check   # typecheck + lint + format:check + test de todos los workspaces
bun run build   # build de la web (web/dist)
bun run format  # oxfmt
```

## Más

- Panorama y decisiones: [`Architecture.md`](Architecture.md) ·
  [`DESIGN.md`](DESIGN.md)
- Por sección: [`docs/README.md`](docs/README.md) (API, web, worker, base,
  panel de empresa, privacidad, deploy...)
- Producción: [`docs/deploy.md`](docs/deploy.md) y el runbook en
  [`deploy/README.md`](deploy/README.md)

## Licencia

Ver [`LICENSE`](LICENSE).
