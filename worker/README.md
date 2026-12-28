# worker

Scrapers y contenido curado. Escribe `output/jobs.json` (el feed que lee la
API) y, si se lo pide, lo sube por HTTP a la ingesta. También exporta los
tipos y vocabularios que comparten la API y la web.

Las fuentes fijas son BuscoJobs, Uruguay Concursa, Empleo.com.uy, Computrabajo,
Gallito y Randstad. treg.to, JSearch y los sitios de empleo de las empresas se
suman con variables. Hoy corre en una PC y sube el resultado con
`bun run scrape:push`: ver [Agenda](../docs/worker.md#agenda).

## Local

```bash
bun install                                  # desde la raíz
bun run scrape                               # raíz: scrapeo completo
bun run --cwd worker scrape                  # igual, desde worker/
bun run --cwd worker content                 # contenido curado (guías/recursos)
bun run --cwd worker push                    # subir el output a la API configurada
bun run patrones                             # raíz: qué piden las ofertas de un puesto
bun run --cwd worker egress                  # proxy CONNECT en la PC (IP limpia)
bun run dev                                  # raíz: no levanta el worker
```

## Variables de entorno

Ver [`.env.example`](.env.example): ingesta, proxy/egress, geo (Google
Places/Serper), descubrimiento Exa y el renderizado de páginas y la fuente treg.to. Sin
ninguna variable el scrapeo corre directo, sin ubicación ni descubrimiento.

## Tests y chequeos

```bash
bun run --cwd worker test
bun run --cwd worker typecheck
```

## Más

- Scrapers, agenda y egress: [`docs/worker.md`](../docs/worker.md)
- Agregar o revisar una fuente: [`docs/worker.md`](../docs/worker.md#fuentes)
- Páginas de empleo propias: [`docs/descubrimiento-empleos.md`](../docs/descubrimiento-empleos.md)
- Deploy con agenda systemd: [`deploy/README.md`](../deploy/README.md)
