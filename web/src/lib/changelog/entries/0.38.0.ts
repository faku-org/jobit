import type { ChangelogEntry } from '../changelog.ts'

/** v0.38.0 · Los servicios, también en tres idiomas */
export const entry: ChangelogEntry = {
  version: '0.38.0',
  audience: 'public',
  date: '2026-12-04',
  title: {
    es: 'Los servicios, también en tres idiomas',
    en: 'Services, in three languages too',
    pt: 'Os serviços, também em três idiomas',
  },
  summary: {
    es: 'La lista, los filtros, la ficha de cada servicio, sus calificaciones y el formulario de alta se leen en español, inglés o portugués. Los precios y las fechas se formatean con el idioma elegido.',
    en: 'The list, the filters, each service sheet, its ratings and the publishing form read in Spanish, English or Portuguese. Prices and dates are formatted in the chosen language.',
    pt: 'A lista, os filtros, a ficha de cada serviço, suas avaliações e o formulário de publicação se leem em espanhol, inglês ou português. Os preços e as datas são formatados no idioma escolhido.',
  },
  notes: [
    {
      es: 'Los rótulos de un servicio —modalidad, tiempo de respuesta, unidad de precio, días de la semana— salen del diccionario; el aviso de un servicio no cambia.',
      en: 'The labels of a service —work mode, response time, price unit, weekdays— come from the dictionary; what a service says does not change.',
      pt: 'Os rótulos de um serviço —modalidade, tempo de resposta, unidade de preço, dias da semana— vêm do dicionário; o anúncio de um serviço não muda.',
    },
  ],
  issues: [146],
  where: {
    view: 'services',
    check: {
      es: 'Abrí Servicios y mirá los filtros; después elegí English en Preferencias y volvé.',
      en: 'Open Services and look at the filters; then pick English in Preferences and come back.',
      pt: 'Abra Serviços e veja os filtros; depois escolha English nas Preferências e volte.',
    },
  },
}
