import type { ChangelogEntry } from '../changelog.ts'

/** v0.98.0 · El worker suma JSearch y prende Treg y las páginas propias de las empresas */
export const entry: ChangelogEntry = {
  version: '0.98.0',
  audience: 'public',
  date: '2026-12-19',
  title: {
    es: 'Más ofertas de trabajo: Computrabajo, Treg, JSearch y sitios de empresas',
    en: 'More job offers: Computrabajo, Treg, JSearch and company sites',
    pt: 'Mais ofertas de emprego: Computrabajo, Treg, JSearch e sites de empresas',
  },
  summary: {
    es: 'El tablero ahora suma ofertas de Computrabajo, de Treg, de JSearch (Google for Jobs) y de las páginas de empleo propias de las empresas. Aparecen con su origen en la ficha, como el resto de las fuentes.',
    en: 'The board now adds offers from Computrabajo, Treg, JSearch (Google for Jobs) and companies’ own careers pages. They show with their source on the job page, like the rest of the sources.',
    pt: 'O quadro agora soma ofertas do Computrabajo, do Treg, do JSearch (Google for Jobs) e das páginas de emprego próprias das empresas. Elas aparecem com a sua origem na ficha, como o resto das fontes.',
  },
  notes: [
    {
      es: 'Computrabajo entra como fuente `worker/src/sources/computrabajo.ts`: recorre los 19 departamentos (`/empleos-en-<depto>?p=N`) y saca descripción, jornada, sueldo y vigencia del JSON-LD `JobPosting` de cada detalle. JSearch entra como fuente del worker (`worker/src/sources/jsearch.ts`) con `JOBIT_RAPID_TOKEN` y pasa al endpoint actual `/search-v2` tanto en el worker como en el navegador: una página de 10 ofertas por corrida, sin reintentos de la búsqueda paga, y descarta filas de otro país o sin URL de postulación. Treg se enciende con `JOBIT_TREG_TOKEN` + `JOBIT_TREG_SEARCH=1` (búsqueda por país con `title: "*"`, filtro estricto y 30 filas por página para no pasar el tope de costo) y las páginas propias con `JOBIT_CAREERS=1`; Exa y Firecrawl leen `JOBIT_EXA_TOKEN` y `JOBIT_FIRECRAWL_TOKEN` (los nombres viejos `EXA_API_KEY` y `FIRECRAWL_API_KEY` siguen andando como respaldo).',
      en: 'Computrabajo joins as the `worker/src/sources/computrabajo.ts` source: it walks all 19 departments (`/empleos-en-<dept>?p=N`) and reads description, schedule, salary and expiry from each detail page’s `JobPosting` JSON-LD. JSearch joins as a worker source (`worker/src/sources/jsearch.ts`) with `JOBIT_RAPID_TOKEN` and moves to the current `/search-v2` endpoint in both worker and browser: one page of 10 offers per run, no retries for the paid search, dropping rows from other countries or without an apply URL. Treg turns on with `JOBIT_TREG_TOKEN` + `JOBIT_TREG_SEARCH=1` (country search with `title: "*"`, strict filter and 30 rows per page to stay under the cost cap) and own careers pages with `JOBIT_CAREERS=1`; Exa and Firecrawl read `JOBIT_EXA_TOKEN` and `JOBIT_FIRECRAWL_TOKEN` (the old `EXA_API_KEY` and `FIRECRAWL_API_KEY` names keep working as a fallback).',
      pt: 'O Computrabajo entra como fonte `worker/src/sources/computrabajo.ts`: percorre os 19 departamentos (`/empleos-en-<depto>?p=N`) e tira descrição, jornada, salário e vigência do JSON-LD `JobPosting` de cada detalhe. O JSearch entra como fonte do worker (`worker/src/sources/jsearch.ts`) com `JOBIT_RAPID_TOKEN` e passa ao endpoint atual `/search-v2` tanto no worker quanto no navegador: uma página de 10 ofertas por corrida, sem novas tentativas da busca paga, e descarta linhas de outro país ou sem URL de candidatura. O Treg liga com `JOBIT_TREG_TOKEN` + `JOBIT_TREG_SEARCH=1` (busca por país com `title: "*"`, filtro estrito e 30 linhas por página para não passar do teto de custo) e as páginas próprias com `JOBIT_CAREERS=1`; Exa e Firecrawl leem `JOBIT_EXA_TOKEN` e `JOBIT_FIRECRAWL_TOKEN` (os nomes antigos `EXA_API_KEY` e `FIRECRAWL_API_KEY` continuam funcionando como reserva).',
    },
  ],
  issues: [128],
  where: {
    view: 'all',
    check: {
      es: 'Abrí el tablero y mirá las ofertas con origen Computrabajo, Treg, JSearch o «Sitio de la empresa»: aparecen mezcladas con las demás y se filtran por fuente.',
      en: 'Open the board and look for offers from Computrabajo, Treg, JSearch or "Company site": they appear mixed with the rest and can be filtered by source.',
      pt: 'Abra o quadro e veja as ofertas com origem Computrabajo, Treg, JSearch ou "Site da empresa": aparecem misturadas com as demais e podem ser filtradas por fonte.',
    },
  },
}
