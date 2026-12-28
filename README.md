# JobIt

![jobit_banner_horizontal_alt.png](https://cdn.wefaber.net/images/jobit_banner_horizontal_alt.png)

Sitio en vivo: [https://jobs.wefaber.net](https://jobs.wefaber.net)

Buscador de ofertas de trabajo de Uruguay, pensado para el primer empleo:
filtros por rubro, departamento y jornada, marca de "sin experiencia",
guardadas y descarte. Buscar trabajo no pide cuenta, y las guardadas, los
descartes y el perfil viven en el navegador.

El servidor guarda lo que hace falta para lo que sí pide cuenta o envío: las
cuentas, las empresas y sus ofertas, las postulaciones a ofertas de JobIt
(cifradas y con vencimiento), el feedback y contadores anónimos por día. La
lista completa está en [`Architecture.md`](Architecture.md#privacidad-zero-data-policy).

## Qué hace

La lista completa, con el documento de cada parte y qué está apagado, está en
[`docs/funciones.md`](docs/funciones.md).

**Para quien busca trabajo**

- Junta en un solo tablero las ofertas de BuscoJobs, Uruguay Concursa,
  Empleo.com.uy, Computrabajo, Gallito, Randstad y las que publican las
  empresas en JobIt.
- Ordena por primer empleo o según tu perfil, y busca por texto, por
  significado (Ctrl+K) o en un mapa.
- En cada oferta: en qué encajás, cuánto te queda en la mano, cómo llegar y
  cuánto cuesta el viaje.
- Perfil con importación y descarga del CV en PDF, test de autoconocimiento,
  guías de entrevista y recursos por rubro.
- Postulación por correo con el mensaje armado, o dentro de JobIt si la empresa
  cargó preguntas; después, seguimiento con notas y entrevistas.
- Interruptores de privacidad y un modo privado total. Los dispositivos se
  sincronizan con un QR, sin cuenta.

**Para empresas**

- Página pública, sitio verificado por DNS y segundo paso obligatorio.
- Ofertas con preguntas, postulaciones y conversación con quien se postuló.
- Métricas por oferta, con descarga y alertas por correo.
- Herramientas de IA para redactar avisos, responder preguntas y presentar el
  puesto. Necesitan una clave y un plan.

**Para el resto**

- Informe del mercado laboral e indicadores para emprender, con su fuente.
- API pública y servidor [MCP](mcp/README.md) de solo lectura en
  `https://jobs.wefaber.net/mcp`, para usar JobIt desde un agente.

Las ofertas de los portales no son en tiempo real: se actualizan cuando corre
el scraper (ver [`docs/worker.md`](docs/worker.md#agenda)).

## Estructura

| Carpeta   | Qué hace                                                                                                                                 |
| --------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| `web/`    | React 19 + Vite + TailwindCSS v4. Tablero, panel de empresa y panel de admin.                                                            |
| `api/`    | Bun + Elysia + SQLite. API, cuentas, paneles y páginas indexables.                                                                       |
| `worker/` | Scrapers, contenido curado y egress. Escribe `worker/output/jobs.json`.                                                                  |
| `mcp/`    | Servidor MCP de lectura contra la API, por stdio o HTTP hosteado.                                                                        |
| `deploy/` | Runbook de producción: systemd, nginx, contenedores y agenda. Para tu propia instancia, [`deploy/selfhost/`](deploy/selfhost/README.md). |
| `docs/`   | Documentación por sección (índice en [`docs/README.md`](docs/README.md)).                                                                |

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

El resto de los comandos está en
[`docs/README.md`](docs/README.md#comandos-de-la-raíz).

## Contribuir

Las ramas salen de `develop` y vuelven a `develop` por PR; `main` es
producción. Cada PR suma un fragmento al changelog con
`bun run changelog:new <slug>` y no toca la versión de `package.json`: el
detalle está en [`docs/changelog.md`](docs/changelog.md).

## Más

- Funciones: [`docs/funciones.md`](docs/funciones.md)
- Panorama y decisiones: [`Architecture.md`](Architecture.md) ·
  [`DESIGN.md`](DESIGN.md)
- Por sección: [`docs/README.md`](docs/README.md) (API, web, worker, base,
  panel de empresa, privacidad, deploy...)
- Producción: [`docs/deploy.md`](docs/deploy.md) y el runbook en
  [`deploy/README.md`](deploy/README.md)

## Licencia

Ver [`LICENSE`](LICENSE).
