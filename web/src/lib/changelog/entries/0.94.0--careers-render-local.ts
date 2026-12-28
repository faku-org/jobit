import type { ChangelogEntry } from '../changelog.ts'

export const entry: ChangelogEntry = {
  version: '0.94.0',
  date: '2026-12-28',
  audience: 'internal',
  title: {
    es: 'Las páginas de empleo se leen con un navegador propio',
    en: 'Careers pages are read with our own browser',
    pt: 'As páginas de emprego são lidas com um navegador próprio',
  },
  summary: {
    es: 'Firecrawl sale: el sidecar de Scrapling renderiza la página y un modelo compatible con OpenAI lista las ofertas.',
    en: 'Firecrawl is gone: the Scrapling sidecar renders the page and an OpenAI-compatible model lists the openings.',
    pt: 'O Firecrawl saiu: o sidecar do Scrapling renderiza a página e um modelo compatível com OpenAI lista as vagas.',
  },
  notes: [
    {
      es: 'Interno: `JOBIT_LLM_URL`, `JOBIT_LLM_MODEL`, `JOBIT_LLM_TOKEN` y `JOBIT_RENDER_MAX_PAGES` reemplazan a `JOBIT_FIRECRAWL_*`. El servidor necesita `scrapling install`.',
      en: 'Internal: `JOBIT_LLM_URL`, `JOBIT_LLM_MODEL`, `JOBIT_LLM_TOKEN` and `JOBIT_RENDER_MAX_PAGES` replace `JOBIT_FIRECRAWL_*`. The server needs `scrapling install`.',
      pt: 'Interno: `JOBIT_LLM_URL`, `JOBIT_LLM_MODEL`, `JOBIT_LLM_TOKEN` e `JOBIT_RENDER_MAX_PAGES` substituem `JOBIT_FIRECRAWL_*`. O servidor precisa de `scrapling install`.',
    },
  ],
  issues: [396],
  where: {
    view: 'all',
    check: {
      es: 'Las ofertas de «Sitio de la empresa» siguen en la lista.',
      en: '"Company website" offers are still in the list.',
      pt: 'As vagas de «Site da empresa» continuam na lista.',
    },
  },
}
