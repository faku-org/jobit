import type { ChangelogEntry } from '../changelog.ts'

export const entry: ChangelogEntry = {
  version: '0.93.0',
  date: '2026-12-23',
  audience: 'internal',
  title: {
    es: 'El directorio de empresas deja de tardar 4 segundos',
    en: 'The company directory stops taking 4 seconds',
    pt: 'O diretório de empresas deixa de levar 4 segundos',
  },
  summary: {
    es: 'GET /empresas reagrupaba todo el tablero una vez por empresa (O(n²)); ahora agrupa una sola vez y el directorio se arma en milisegundos. Suma un benchmark de toda la API con presupuesto de p95 por ruta.',
    en: 'GET /empresas regrouped the whole board once per company (O(n²)); now it groups once and the directory is built in milliseconds. Also adds a whole-API benchmark with a per-route p95 budget.',
    pt: 'GET /empresas reagrupava todo o quadro uma vez por empresa (O(n²)); agora agrupa uma única vez e o diretório é montado em milissegundos. Soma um benchmark de toda a API com orçamento de p95 por rota.',
  },
  notes: [
    {
      es: 'Análisis en docs/rendimiento-api.md; se corre con `bun run bench`. /mercado y sus derivados siguen en ~480–540 ms de p95: queda como candidato a cachear.',
      en: 'Analysis in docs/rendimiento-api.md; run with `bun run bench`. /mercado and its derivatives remain at ~480–540 ms p95: a candidate to cache next.',
      pt: 'Análise em docs/rendimiento-api.md; roda com `bun run bench`. /mercado e seus derivados continuam em ~480–540 ms de p95: fica como candidato a cachear.',
    },
  ],
  issues: [356],
  where: {
    view: 'changelog',
    check: {
      es: 'Corré `bun run bench` en el repo: las 52 rutas dan OK y /empresas queda en pocos milisegundos.',
      en: 'Run `bun run bench` in the repo: all 52 routes pass and /empresas lands in a few milliseconds.',
      pt: 'Rode `bun run bench` no repositório: as 52 rotas passam e /empresas fica em poucos milissegundos.',
    },
  },
}
