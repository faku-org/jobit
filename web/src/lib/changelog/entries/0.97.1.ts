import type { ChangelogEntry } from '../changelog.ts'

/** v0.97.1 · Departamentos normalizados en páginas, sitemap y mercado */
export const entry: ChangelogEntry = {
  version: '0.97.1',
  audience: 'internal',
  date: '2026-12-18',
  title: {
    es: 'Un solo listado por departamento: Río Negro deja de estar duplicado y Uruguay sale del sitemap',
    en: 'One listing per department: Río Negro is no longer duplicated and Uruguay leaves the sitemap',
    pt: 'Uma única listagem por departamento: Río Negro deixa de estar duplicado e Uruguai sai do sitemap',
  },
  summary: {
    es: 'BuscoJobs guardaba el departamento tal cual venía y la API lo comparaba con `===`: eso creaba `/departamento/Río Negro` y `/departamento/Río negro` en el sitemap y una página `/departamento/Uruguay` armada con ofertas que traen el país en el campo departamento. Ahora todo pasa por `departmentOf()`: una sola forma canónica, variantes de capitalización con 301 a la canónica, y lo que no es un departamento oficial queda afuera.',
    en: 'BuscoJobs stored the department as received and the API compared it with `===`, which created `/departamento/Río Negro` and `/departamento/Río negro` in the sitemap and a `/departamento/Uruguay` page built from offers carrying the country in the department field. Everything now goes through `departmentOf()`: one canonical form, capitalization variants 301 to the canonical URL, and anything that is not an official department is dropped.',
    pt: 'O BuscoJobs guardava o departamento como recebido e a API comparava com `===`, o que criava `/departamento/Río Negro` e `/departamento/Río negro` no sitemap e uma página `/departamento/Uruguay` montada com ofertas que trazem o país no campo departamento. Agora tudo passa por `departmentOf()`: uma única forma canônica, variantes de capitalização com 301 para a canônica e o que não é departamento oficial fica de fora.',
  },
  notes: [
    {
      es: 'Interno: `worker/src/sources/buscojobs.ts` usa `departmentOf()` en `toStub`; `api/src/pages/listing.ts` (`jobsByDepartment`), `api/src/pages/sitemap.ts`, `api/src/site.ts` (ruta `/departamento/:slug`, 404 para un valor inválido y 301 si difiere en capitalización) y `api/src/market.ts` normalizan contra los 19 departamentos de `worker/src/departments.ts`. Tests nuevos en `worker/src/sources/buscojobs.test.ts`, `api/src/pages.test.ts` y `api/src/site.test.ts`.',
      en: 'Internal: `worker/src/sources/buscojobs.ts` uses `departmentOf()` in `toStub`; `api/src/pages/listing.ts` (`jobsByDepartment`), `api/src/pages/sitemap.ts`, `api/src/site.ts` (the `/departamento/:slug` route, 404 for an invalid value and 301 when capitalization differs) and `api/src/market.ts` normalize against the 19 departments in `worker/src/departments.ts`. New tests in `worker/src/sources/buscojobs.test.ts`, `api/src/pages.test.ts` and `api/src/site.test.ts`.',
      pt: 'Interno: `worker/src/sources/buscojobs.ts` usa `departmentOf()` em `toStub`; `api/src/pages/listing.ts` (`jobsByDepartment`), `api/src/pages/sitemap.ts`, `api/src/site.ts` (rota `/departamento/:slug`, 404 para valor inválido e 301 quando a capitalização difere) e `api/src/market.ts` normalizam contra os 19 departamentos de `worker/src/departments.ts`. Testes novos em `worker/src/sources/buscojobs.test.ts`, `api/src/pages.test.ts` e `api/src/site.test.ts`.',
    },
  ],
  issues: [256],
  where: {
    view: 'changelog',
    check: {
      es: 'Corré `bun run check`: el sitemap tiene un solo `/departamento/Río Negro` y ningún `/departamento/Uruguay`; `/departamento/montevideo` redirige 301 a `/departamento/Montevideo` y `/mercado` muestra un solo Río Negro.',
      en: 'Run `bun run check`: the sitemap has a single `/departamento/Río Negro` and no `/departamento/Uruguay`; `/departamento/montevideo` redirects 301 to `/departamento/Montevideo` and `/mercado` shows a single Río Negro.',
      pt: 'Rode `bun run check`: o sitemap tem apenas `/departamento/Río Negro` e nenhum `/departamento/Uruguay`; `/departamento/montevideo` redireciona 301 para `/departamento/Montevideo` e `/mercado` mostra apenas um Río Negro.',
    },
  },
}
