import type { ChangelogEntry } from '../changelog.ts'

/** Los esqueletos conservan su margen y el pie deja de subirse al cargar (#308, #309). */
export const entry: ChangelogEntry = {
  version: '0.91.0',
  date: '2026-12-21',
  audience: 'public',
  title: {
    es: 'Los esqueletos de carga ya respetan su margen y el pie queda firme abajo',
    en: 'Loading skeletons keep their spacing and the footer stays put at the bottom',
    pt: 'Os esqueletos de carregamento respeitam sua margem e o rodapé fica firme embaixo',
  },
  summary: {
    es: 'Mientras carga una vista, las tarjetas fantasma ya no se pegan al borde del contenedor; el pie de la página queda siempre debajo de una pantalla completa de contenido y deja de subir de golpe al cambiar de vista o al terminar una carga.',
    en: 'While a view loads, the ghost cards no longer stick to the container edge; the footer now sits below a full screen of content and no longer jumps up when switching views or finishing a load.',
    pt: 'Enquanto uma tela carrega, os cartões fantasma não ficam mais colados à borda do contêiner; o rodapé fica sempre abaixo de uma tela inteira de conteúdo e para de subir de repente ao trocar de tela ou terminar um carregamento.',
  },
  notes: [
    {
      es: 'Configuración y Test usan el margen de su página (`mt-2`), el Mapa `mt-4` y Changelog, Sueldo, Ayuda y Postulaciones `mt-6`; los skeletons de Ofertas, Noticias, Mercado y Seguimiento conservan el que ya tenían. El área de contenido de la app mide al menos el viewport (`100dvh`), así con contenido corto el pie queda debajo del pliegue en escritorio y en el teléfono.',
      en: 'Settings and Test use their page margin (`mt-2`), Map `mt-4` and Changelog, Salary, Help and Applications `mt-6`; the Offers, News, Market and Tracking skeletons keep the spacing they already had. The app content area is at least one viewport tall (`100dvh`), so with short content the footer sits below the fold on desktop and on phones.',
      pt: 'Configurações e Teste usam a margem da própria tela (`mt-2`), o Mapa `mt-4` e Changelog, Salário, Ajuda e Candidaturas `mt-6`; os esqueletos de Vagas, Novidades, Mercado e Acompanhamento mantêm o que já tinham. A área de conteúdo do app mede ao menos uma tela (`100dvh`), então com pouco conteúdo o rodapé fica abaixo da dobra no computador e no celular.',
    },
  ],
  issues: [308, 309],
  where: {
    view: 'all',
    check: {
      es: 'Abrí Ayuda o Mis postulaciones con la red lenta: el esqueleto arranca con el mismo margen que la página y el pie no aparece en la primera pantalla; bajá hasta el final para verlo.',
      en: 'Open Help or My applications on a slow connection: the skeleton starts with the same margin as the page and the footer is not on the first screen; scroll to the end to see it.',
      pt: 'Abra Ajuda ou Minhas candidaturas com a rede lenta: o esqueleto começa com a mesma margem da tela e o rodapé não aparece na primeira dobra; role até o final para vê-lo.',
    },
  },
}
