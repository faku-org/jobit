import type { ChangelogEntry } from '../changelog.ts'

/** v0.48.0 · Los rubros y los idiomas del CV, en tres idiomas */
export const entry: ChangelogEntry = {
  version: '0.48.0',
  audience: 'public',
  date: '2026-12-04',
  title: {
    es: 'Los rubros y los idiomas del CV, en tres idiomas',
    en: 'Categories and CV languages, in three languages',
    pt: 'As áreas e os idiomas do CV, em três idiomas',
  },
  summary: {
    es: 'Los rubros del tablero, de los filtros y de las ofertas se leen en inglés y portugués, igual que los idiomas del CV. Lo que buscás y guardás no cambia: los filtros siguen funcionando igual de un idioma al otro.',
    en: 'The board, filter and offer categories read in English and Portuguese, just like the languages in your CV. What you search for and save does not change: filters keep working the same across languages.',
    pt: 'As áreas do quadro, dos filtros e das ofertas se leem em inglês e português, assim como os idiomas do CV. O que você busca e guarda não muda: os filtros seguem funcionando igual de um idioma para outro.',
  },
  notes: [
    {
      es: 'Los rubros se traducen al mostrarse por su slug, así que cambiar de idioma no mueve ninguna búsqueda ni preferencia. Los departamentos y los títulos del catálogo educativo quedan como están: son nombres propios.',
      en: 'Categories are translated when shown, by slug, so switching language moves no search or preference. Departments and education catalog titles stay as they are: they are proper names.',
      pt: 'As áreas são traduzidas ao serem mostradas, pelo slug, então trocar de idioma não mexe em nenhuma busca nem preferência. Os departamentos e os títulos do catálogo educativo ficam como estão: são nomes próprios.',
    },
  ],
  issues: [151],
  where: {
    view: 'settings',
    check: {
      es: 'Pasá a inglés en Preferencias y mirá los chips de rubro y el filtro: cambian de nombre y los filtros elegidos siguen puestos.',
      en: 'Switch to English in Preferences and look at the category chips and the filter: the names change and the filters you picked stay on.',
      pt: 'Passe para inglês em Preferências e olhe os chips de área e o filtro: os nomes mudam e os filtros escolhidos continuam ligados.',
    },
  },
}
