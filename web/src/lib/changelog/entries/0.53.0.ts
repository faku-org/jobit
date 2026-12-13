import type { ChangelogEntry } from '../changelog.ts'

/** v0.53.0 · Móvil: el encabezado reúne los filtros y la barra inferior se ve y se oculta bien */
export const entry: ChangelogEntry = {
  version: '0.53.0',
  audience: 'public',
  date: '2026-12-05',
  title: {
    es: 'Todo arriba, filtros en una hoja y la barra inferior se oculta de verdad',
    en: 'Everything up top, filters in a sheet, and the bottom bar really hides',
    pt: 'Tudo no topo, filtros numa folha, e a barra inferior some de verdade',
  },
  summary: {
    es: 'En el teléfono, los filtros pasan al encabezado y se abren en una hoja: el listado arranca con la primera oferta a la vista, y las pastillas muestran lo que está puesto. Las tarjetas tienen botones de 44 px y "Ocultar" con su texto. Novedades deja de poner tarjetas dentro de tarjetas. La barra inferior tiene un velo de desenfoque y, al ocultarse, sale por completo.',
    en: 'On phones, filters move into the header and open in a sheet: the list starts with the first offer in view, and chips show what is on. Card buttons are 44 px and "Hide" has its label. News stops putting cards inside cards. The bottom bar has a blur veil and, when it hides, it leaves completely.',
    pt: 'No celular, os filtros passam para o cabeçalho e abrem numa folha: a lista começa com a primeira vaga à vista, e as pílulas mostram o que está aplicado. Os botões dos cartões têm 44 px e "Ocultar" tem o texto. Novidades deixa de pôr cartões dentro de cartões. A barra inferior tem um véu de desfoque e, ao se ocultar, sai por completo.',
  },
  notes: [
    {
      es: 'El control de filtros aparece debajo de `md` solo en las listas con barra de filtros, y se oculta mientras hay una oferta abierta. Debajo de `md` la barra muestra el buscador y los filtros activos, y los selectores van en la hoja "Filtros", con "Limpiar" y "Ver N ofertas". La barra inferior se oculta con la geometría real (alto, borde inferior y safe area), no con un alto fijo.',
      en: 'The filters control shows below `md` only on lists with the filter bar, and hides while an offer is open. Below `md` the bar shows the search and the active filters, and the selectors live in the "Filters" sheet, with "Clear" and "See N offers". The bottom bar hides using its real geometry (height, bottom offset and safe area), not a fixed height.',
      pt: 'O controle de filtros aparece abaixo de `md` só nas listas com a barra de filtros, e some enquanto há uma oferta aberta. Abaixo de `md` a barra mostra a busca e os filtros aplicados, e os seletores ficam na folha "Filtros", com "Limpar" e "Ver N vagas". A barra inferior se oculta com a geometria real (altura, borda inferior e safe area), não com uma altura fixa.',
    },
  ],
  issues: [166],
  where: {
    view: 'news',
    check: {
      es: 'En el teléfono, abrí Novedades: las secciones van sin recuadro alrededor. Volvé a Ofertas: tocá Filtros en el encabezado, elegí un rubro y mirá que la pastilla aparezca arriba con su X. Bajá la lista y mirá que la barra inferior se oculte entera.',
      en: 'On a phone, open News: sections have no frame around them. Go back to Offers: tap Filters in the header, pick a category and check the chip shows up above with its X. Scroll the list and check the bottom bar hides fully.',
      pt: 'No celular, abra Novidades: as seções não têm moldura. Volte para Ofertas: toque em Filtros no cabeçalho, escolha um setor e confira que a pílula aparece acima com o seu X. Role a lista e confira que a barra inferior some por completo.',
    },
  },
}
