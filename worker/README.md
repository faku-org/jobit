# worker

Scrapers y contenido curado. Escribe `output/jobs.json` (el feed que lee la
API) y, si se lo pide, lo sube por HTTP a la ingesta. También exporta los
tipos y vocabularios que comparten la API y la web.

## Local

```bash
bun install                                  # desde la raíz
bun run scrape                               # raíz: scrapeo completo
bun run --cwd worker scrape                  # igual, desde worker/
bun run --cwd worker content                 # contenido curado (guías/recursos)
bun run --cwd worker push                    # subir el output a la API configurada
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
- Páginas de empleo propias: [`docs/descubrimiento-empleos.md`](../docs/descubrimiento-empleos.md)
- Deploy con agenda systemd: [`deploy/README.md`](../deploy/README.md)
