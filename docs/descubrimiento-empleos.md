# Descubrimiento de páginas de empleo (Exa)

Los portales que scrapeamos no listan lo que las empresas publican solo en su
propio sitio ("Trabajá con nosotros"). Este paso las **descubre** con la API de
búsqueda de Exa. Solo encuentra páginas: scrapearlas es un paso posterior. No
está enganchado al deploy ni a ninguna agenda; se corre a mano.

## Correrlo

```bash
$env:JOBIT_EXA_TOKEN = "..."      # PowerShell; nunca va al repo
bun run --cwd worker discover:careers
bun run --cwd worker discover:careers --max-searches 15 --max-usd 0.5
```

| Variable / flag                       | Default                     | Qué hace                                            |
| ------------------------------------- | --------------------------- | --------------------------------------------------- |
| `JOBIT_EXA_TOKEN`                     | obligatoria                 | Clave de Exa (header `x-api-key`).                  |
| `--max-searches` / `EXA_MAX_SEARCHES` | `120`                       | Tope duro de búsquedas por corrida.                 |
| `--max-usd` / `EXA_MAX_USD`           | `1`                         | Corta cuando el `costDollars` acumulado lo alcanza. |
| `--out`                               | `output/careers-pages.json` | Archivo de salida (relativo a `worker/`).           |
| `EXA_FIXTURE`                         | —                           | `1` = páginas de prueba, sin red ni costo.          |

## Probar sin gastar

```bash
EXA_FIXTURE=1 bun run --cwd worker discover:careers --out output/careers-pages.prueba.json
```

Corre el paso entero contra una lista fija de páginas
([`fixtures.ts`](../worker/src/fixtures.ts)): sirve para ver el merge, el
agrupado por tenant y el scrapeo que viene después, sin clave y sin cuota. Las
URLs son de ejemplo y alguna puede no responder: lo que se prueba es el paso, no
las páginas. Se escribe en el archivo que diga `--out`, así no se mezcla con el
de verdad.

## Cómo funciona

- Una búsqueda por combinación rubro × departamento (12 × 9 = 108 posibles),
  recorridas en diagonal para que un tope chico igual cubra rubros y
  departamentos distintos. Cada búsqueda cuesta ~US$0,007; 120 ≈ US$0,84.
- Request: `query` + `contents.highlights` + `objective` + `userLocation: {country: "UY"}`.
  El `objective` pide la página propia de la empresa y excluye portales.
- Se normaliza por dominio registrable (`www.rrhh.anda.com.uy` → `anda.com.uy`) y
  se descartan portales, agregadores y redes
  ([`blocklist.ts`](../worker/src/discovery/blocklist.ts); agregar ahí lo que se cuele)
  y los dominios con ccTLD de otro país (`.cl`, `.es`, `.ar`...), salvo los de
  `FOREIGN_ALLOWLIST`.
- Los ATS multi-tenant (Gupy, Lever, Humand, Greenhouse, BambooHR...) se deduplican
  por **inquilino**, no por el dominio del proveedor: `fnc.gupy.io`,
  `lever.co/acme`. Lista en [`ats.ts`](../worker/src/discovery/ats.ts); una URL del
  proveedor sin inquilino se descarta.
- `429`: respeta `Retry-After` (o backoff exponencial, 3 reintentos). `402`: corta
  limpio y guarda lo encontrado. Timeout o error de red: se reintenta con backoff y,
  si la búsqueda no responde, se salta; tres seguidas sin respuesta cortan la
  corrida. En todos los casos el archivo se escribe con lo ya encontrado.
- Salida `worker/output/careers-pages.json` (ignorado por git), mezclada con la
  corrida anterior: `domain`, `url`, `title`, `company` (estimado del título),
  `query` (la que la encontró primero), `first_seen`, `last_seen`.

## Límites conocidos

- `company` es una heurística sobre el título; revisar antes de usarlo en la UI.
- Algunas URLs son llamados puntuales o PDF (organismos públicos), no la página
  de empleos. El paso de scraping tendrá que filtrarlas.

## Paso 2: leer las páginas y sumar las ofertas

`careers/` (en `worker/src/`) lee `careers-pages.json` y deja el resultado por
dominio en `worker/output/careers-state.json`.

```bash
bun run --cwd worker careers:scrape                       # lo que toque leer
bun run --cwd worker careers:scrape --max-pages 20 --force
bun run --cwd worker careers:scrape --only gupy           # una página puntual
```

Para que las ofertas lleguen a `jobs.json` (y a la API) con el scrapeo normal,
`JOBIT_CAREERS=1 bun run scrape`. Sin esa variable la fuente `sitio_propio` no
entra al pipeline (como `treg`). En la UI se rotula "Sitio de la empresa".
El descubrimiento y el filtro por departamento son de Uruguay: con
`JOBIT_COUNTRY` distinto de `UY`, `sitio_propio` se omite aunque
`JOBIT_CAREERS=1` (ver `worker/src/sources/capabilities.ts`).

Cada página sigue una cascada, de lo barato a lo caro:

1. **API pública del ATS**: Lever, Greenhouse, Workable, Ashby, Recruitee,
   BambooHR, SmartRecruiters y Gupy. Se filtran las ofertas fuera de Uruguay
   (los tableros globales listan todas las sedes).
2. **HTML propio** (`fetch`, respetando `robots.txt`, UA `JobItBot/1.0`): ofertas
   marcadas como JSON-LD `JobPosting`, descartando las vencidas (`validThrough`).
3. **Firecrawl**, solo si el HTML no trae ofertas: extracción con esquema. Sin
   `JOBIT_FIRECRAWL_TOKEN` esta etapa no corre y la página queda marcada
   `unstructured` (HTML estático) o `needs-render` (la arma JavaScript). Nunca se
   inventan ofertas.

| Variable / flag                                   | Default | Qué hace                                                                                       |
| ------------------------------------------------- | ------- | ---------------------------------------------------------------------------------------------- |
| `--max-pages` / `JOBIT_CAREERS_MAX_PAGES`         | `60`    | Páginas leídas por corrida (primero las nunca leídas, después las más viejas).                 |
| `JOBIT_FIRECRAWL_TOKEN`                           | vacía   | Enciende Firecrawl.                                                                            |
| `--max-firecrawl-usd` / `JOBIT_FIRECRAWL_MAX_USD` | `0.5`   | Tope de gasto de Firecrawl por corrida.                                                        |
| `JOBIT_FIRECRAWL_USD_PER_CREDIT`                  | `0.005` | USD por crédito de Firecrawl (la API informa créditos, no dólares; una extracción JSON son 5). |

Concurrencia 3, un pedido por segundo por host, timeout de 15 s. El error de una
página no corta la corrida. Una página con oferta se vuelve a leer a las 12 h;
sin ofertas o con error, a las 72 h.

### Estado por dominio

`careers-state.json` guarda, por dominio: `checked_at`, `status`
(`ok`, `no-offers`, `unstructured`, `needs-render`, `blocked-robots`, `error`),
`strategy`, `error`, `failures` y las ofertas vigentes con su `first_seen`.

### Duplicados y vencimiento

- La deduplicación contra los portales es la de siempre (título + empresa +
  lugar); ahora la empresa ignora sufijos legales ("Super S.A." = "Super"). Gana
  la oferta con la descripción más larga y la otra queda como enlace alternativo.
- Una oferta que desaparece de la página sale de `jobs.json` en la corrida
  siguiente. Si la página falla (error, robots, o necesita Firecrawl y no hay),
  se conservan sus ofertas hasta 3 corridas seguidas fallidas.
- Sin fecha en el sitio, la oferta se fecha con la primera vez que se vio, no
  con la fecha de cada corrida.

### Límites

- Gupy: solo se vio el caso vacío (FNC sin búsquedas); los campos se leen según
  el esquema público de Gupy.
- Humand, TeamTailor, Factorial y similares renderizan en el navegador: sin
  Firecrawl quedan `needs-render`.
- Firecrawl tiene un límite de 12 pedidos por minuto: los pedidos se espacian
  (5,5 s) y un 429 espera el `Retry-After`. Un 402 o un 429 persistente lo apagan
  por esa corrida. Una extracción JSON consume 5 créditos (`creditsUsed` en la
  respuesta); el tope en USD se calcula con esos créditos.
- Firecrawl a veces devuelve `mailto:` como enlace de postulación: se descarta y
  la oferta apunta a la página de empleo.
- Una página que es un PDF (ej. bases de un llamado) da 500 en Firecrawl y queda
  en `error`.
