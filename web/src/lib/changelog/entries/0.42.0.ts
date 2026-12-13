import type { ChangelogEntry } from '../changelog.ts'

/** v0.42.0 · El changelog deja de chocar entre PRs */
export const entry: ChangelogEntry = {
  version: '0.42.0',
  audience: 'internal',
  date: '2026-12-05',
  title: {
    es: 'El changelog deja de chocar entre PRs',
    en: 'The changelog stops colliding between PRs',
    pt: 'O changelog deixa de colidir entre PRs',
  },
  summary: {
    es: 'Cada versión vive en su propio archivo, con el texto adentro en los tres idiomas. Dos PR abiertos a la vez ya no escriben la misma línea, y la versión de la app sale de la última entrada, no del package.json.',
    en: 'Every version lives in its own file, with its text inside in all three languages. Two pull requests open at once no longer write the same line, and the app version comes from the newest entry, not from package.json.',
    pt: 'Cada versão vive no próprio arquivo, com o texto dentro nos três idiomas. Dois PRs abertos ao mesmo tempo não escrevem mais a mesma linha, e a versão do app vem da última entrada, não do package.json.',
  },
  notes: [
    {
      es: 'Las entradas son `web/src/lib/changelog/entries/<versión>.ts`; `bun run changelog` arma el índice y la prueba falla si quedó viejo. `bun run release` pone la versión en el package.json al cerrar la tanda.',
      en: 'Entries are `web/src/lib/changelog/entries/<version>.ts`; `bun run changelog` builds the index and the test fails when it is stale. `bun run release` sets the version in package.json once a batch closes.',
      pt: 'As entradas são `web/src/lib/changelog/entries/<versão>.ts`; `bun run changelog` monta o índice e o teste falha se ficou velho. `bun run release` põe a versão no package.json ao fechar a leva.',
    },
  ],
  issues: [134],
  where: {
    view: 'changelog',
    check: {
      es: 'Abrí Novedades: las entradas viejas siguen igual y el orden es el de siempre.',
      en: 'Open News: the old entries look the same and the order is unchanged.',
      pt: 'Abra Novidades: as entradas antigas continuam iguais e a ordem é a mesma.',
    },
  },
}
