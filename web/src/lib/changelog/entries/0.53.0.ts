import type { ChangelogEntry } from '../changelog.ts'

/** v0.53.0 · Móvil: el encabezado reúne los filtros y la barra inferior se ve y se oculta bien */
export const entry: ChangelogEntry = {
  version: '0.53.0',
  date: '2026-12-05',
  title: {
    es: 'Todo arriba, y la barra inferior se oculta de verdad',
    en: 'Everything up top, and the bottom bar really hides',
    pt: 'Tudo no topo, e a barra inferior some de verdade',
  },
  summary: {
    es: 'En el teléfono, los filtros pasan al encabezado con su nombre a la vista y no tapan la oferta que estás leyendo. Novedades deja de poner tarjetas dentro de tarjetas. La barra inferior tiene un velo de desenfoque y, al ocultarse, sale por completo.',
    en: 'On phones, filters move into the header with their name in sight and no longer cover the offer you are reading. News stops putting cards inside cards. The bottom bar has a blur veil and, when it hides, it leaves completely.',
    pt: 'No celular, os filtros passam para o cabeçalho com o nome à vista e não cobrem a oferta que você está lendo. Novidades deixa de pôr cartões dentro de cartões. A barra inferior tem um véu de desfoque e, ao se ocultar, sai por completo.',
  },
  notes: [
    {
      es: 'El control de filtros aparece debajo de `md` solo en las listas con barra de filtros, y se oculta mientras hay una oferta abierta. La barra inferior se oculta con la geometría real (alto, borde inferior y safe area), no con un alto fijo.',
      en: 'The filters control shows below `md` only on lists with the filter bar, and hides while an offer is open. The bottom bar hides using its real geometry (height, bottom offset and safe area), not a fixed height.',
      pt: 'O controle de filtros aparece abaixo de `md` só nas listas com a barra de filtros, e some enquanto há uma oferta aberta. A barra inferior se oculta com a geometria real (altura, borda inferior e safe area), não com uma altura fixa.',
    },
  ],
  issues: [166],
  where: {
    view: 'news',
    check: {
      es: 'En el teléfono, abrí Novedades: las secciones van sin recuadro alrededor. Volvé a Ofertas, bajá la lista y mirá que la barra inferior se oculte entera y que el encabezado tenga Filtros con su contador.',
      en: 'On a phone, open News: sections have no frame around them. Go back to Offers, scroll the list and check the bottom bar hides fully and the header has Filters with its counter.',
      pt: 'No celular, abra Novidades: as seções não têm moldura. Volte para Ofertas, role a lista e confira que a barra inferior some por completo e que o cabeçalho tem Filtros com o contador.',
    },
  },
}
