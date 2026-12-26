import type { ChangelogEntry } from '../changelog.ts'

export const entry: ChangelogEntry = {
  version: '0.93.0',
  date: '2026-12-23',
  audience: 'internal',
  title: {
    es: 'Digest de analítica para agentes y Search Console con páginas',
    en: 'Analytics digest for agents and Search Console with pages',
    pt: 'Digest de analytics para agentes e Search Console com páginas',
  },
  summary: {
    es: 'Se agrega `GET /api/admin/analytics/digest` y `bun run --cwd api analytics:digest` para leer la analítica propia y Search Console juntas, y la pestaña Uso ahora muestra las páginas de Google además de las consultas.',
    en: 'Adds `GET /api/admin/analytics/digest` and `bun run --cwd api analytics:digest` to read own analytics and Search Console together, and the Usage tab now shows Google pages in addition to queries.',
    pt: 'Adiciona `GET /api/admin/analytics/digest` e `bun run --cwd api analytics:digest` para ler analytics próprias e Search Console juntos, e a aba Uso agora mostra as páginas do Google além das consultas.',
  },
  notes: [
    {
      es: 'Interno: `api/src/analytics-digest.ts` arma `{ schema_version, days, from, to, analytics, search_console }` con el export existente + `searchReport` (queries, pages y quick wins); el CLI imprime Markdown o JSON. `api/src/searchconsole.ts` consulta dimensiones `query` y `page` y cachea ambas; `web/src/admin/SearchConsole.tsx` dibuja dos tablas. No agrega scripts ni identificadores al navegador.',
      en: 'Internal: `api/src/analytics-digest.ts` builds `{ schema_version, days, from, to, analytics, search_console }` with the existing export + `searchReport` (queries, pages and quick wins); the CLI prints Markdown or JSON. `api/src/searchconsole.ts` queries `query` and `page` dimensions and caches both; `web/src/admin/SearchConsole.tsx` renders two tables. It adds no scripts or identifiers to the browser.',
      pt: 'Interno: `api/src/analytics-digest.ts` monta `{ schema_version, days, from, to, analytics, search_console }` com o export existente + `searchReport` (queries, pages e quick wins); o CLI imprime Markdown ou JSON. `api/src/searchconsole.ts` consulta as dimensões `query` e `page` e cacheia ambas; `web/src/admin/SearchConsole.tsx` desenha duas tabelas. Não adiciona scripts nem identificadores ao navegador.',
    },
  ],
  issues: [355],
  where: {
    view: 'changelog',
    check: {
      es: 'Corré `bun run --cwd api analytics:digest --days 30` o abrí `/admin` > Uso y mirá la tabla «Páginas» dentro de «Búsquedas en Google».',
      en: 'Run `bun run --cwd api analytics:digest --days 30` or open `/admin` > Usage and check the "Pages" table inside "Google searches".',
      pt: 'Rode `bun run --cwd api analytics:digest --days 30` ou abra `/admin` > Uso e veja a tabela "Páginas" dentro de "Buscas no Google".',
    },
  },
}
