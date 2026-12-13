import type { ChangelogEntry } from '../changelog.ts'

/** v0.33.0 · El tablero, en tres idiomas */
export const entry: ChangelogEntry = {
  version: '0.33.0',
  audience: 'public',
  date: '2026-12-04',
  title: {
    es: 'El tablero, en tres idiomas',
    en: 'The board, in three languages',
    pt: 'O mural, em três idiomas',
  },
  summary: {
    es: 'Las pestañas, los filtros, las tarjetas y el seguimiento se leen en español, inglés o portugués. Cambiá el idioma en Preferencias: las ofertas siguen en el idioma en que se publicaron.',
    en: 'Tabs, filters, cards and follow-up read in Spanish, English or Portuguese. Switch the language in Preferences: offers stay in the language they were published in.',
    pt: 'As abas, os filtros, os cartões e o acompanhamento se leem em espanhol, inglês ou português. Troque o idioma nas Preferências: as vagas continuam no idioma em que foram publicadas.',
  },
  notes: [
    {
      es: 'Todo el texto del tablero sale del diccionario, y las fechas —«hace 3 días», «cierra mañana»— y los sueldos se formatean con el idioma elegido.',
      en: 'All the board text comes from the dictionary, and dates —“3 days ago”, “closes tomorrow”— and salaries are formatted in the chosen language.',
      pt: 'Todo o texto do mural vem do dicionário, e as datas —«há 3 dias», «encerra amanhã»— e os salários são formatados no idioma escolhido.',
    },
  ],
  issues: [140],
  where: {
    view: 'all',
    check: {
      es: 'En Preferencias elegí English y volvé a Ofertas: filtrá por un rubro y prendé «Only similar».',
      en: 'In Preferences pick English and come back to Offers: filter by an industry and turn on “Only similar”.',
      pt: 'Nas Preferências escolha English e volte a Vagas: filtre por uma área e ligue «Só similares».',
    },
  },
}
