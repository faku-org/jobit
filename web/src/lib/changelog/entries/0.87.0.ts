import type { ChangelogEntry } from '../changelog.ts'

/** v0.87.0 · Cabecera con búsqueda y conteo, y un pie con el sol de las ofertas */
export const entry: ChangelogEntry = {
  version: '0.87.0',
  audience: 'public',
  date: '2026-12-13',
  title: {
    es: 'Cabecera con búsqueda y conteo, y un pie con el sol de las ofertas',
    en: 'A header with search and a live count, and a footer with the offers sun',
    pt: 'Cabeçalho com busca e contagem, e um rodapé com o sol das vagas',
  },
  summary: {
    es: 'Las páginas de JobIt y el panel de empresa llevan la misma isla del tablero, no una barra aparte. Con un campo de búsqueda al centro (anda sin JavaScript y abre el tablero con tu búsqueda), cuántas ofertas hay hoy y los accesos a Empresas y Publicar; en el teléfono, un botón de búsqueda y un menú. El panel de empresa muestra su logo, su nombre y si su página es pública (o qué falta: dominio, segundo paso, aprobación), con Ver mi página y Salir como botones redondos y una sola fila de secciones debajo. El pie estrena una franja de arte: medio Sol de Mayo con rayos hechos del texto de las ofertas de hoy, y un cuerpo calmo debajo. Y el pie queda siempre abajo, aunque la página tenga poco contenido.',
    en: 'JobIt pages and the company panel now use the board’s own island instead of a separate bar. A search field in the middle (it works without JavaScript and opens the board with your search), how many offers there are today and shortcuts to Companies and Post a job; on a phone, a search button and a menu. The company panel shows its logo, its name and whether its page is public (or what is missing: domain, second step, approval), with View my page and Sign out as round buttons and a single row of sections below. The footer gets an art band: half a Sol de Mayo with rays made from today’s offer text, over a calm body. And the footer always sits at the bottom, even when the page has little content.',
    pt: 'As páginas do JobIt e o painel da empresa passam a usar a mesma ilha do quadro, em vez de uma barra à parte. Com um campo de busca no centro (funciona sem JavaScript e abre o quadro com a sua busca), quantas vagas há hoje e atalhos para Empresas e Publicar; no celular, um botão de busca e um menu. O painel da empresa mostra o logo, o nome e se a página é pública (ou o que falta: domínio, segundo passo, aprovação), com Ver minha página e Sair como botões redondos e uma única linha de seções abaixo. O rodapé ganha uma faixa de arte: meio Sol de Mayo com raios feitos do texto das vagas de hoje, sobre um corpo calmo. E o rodapé fica sempre embaixo, mesmo quando a página tem pouco conteúdo.',
  },
  notes: [
    {
      es: 'Interno: el marco de la isla vive en `components/page/island-chrome.ts` (isla y panel) y en `api/src/pages/css/header.css` (páginas del servidor); el arte del pie es la función pura `buildFooterArt` de `worker/src/footer-art.ts`, que importan la API y la app y que arma el mismo SVG para las mismas ofertas (tope de 900 glifos). El estado del panel sale de `empresas/visibility.ts`.',
      en: 'Internal: the island frame lives in `components/page/island-chrome.ts` (island and panel) and in `api/src/pages/css/header.css` (server pages); the footer art is the pure `buildFooterArt` function in `worker/src/footer-art.ts`, imported by the API and the app, which builds the same SVG for the same offers (900-glyph cap). Panel status comes from `empresas/visibility.ts`.',
      pt: 'Interno: o quadro da ilha vive em `components/page/island-chrome.ts` (ilha e painel) e em `api/src/pages/css/header.css` (páginas do servidor); a arte do rodapé é a função pura `buildFooterArt` de `worker/src/footer-art.ts`, importada pela API e pelo app, que monta o mesmo SVG para as mesmas vagas (limite de 900 glifos). O estado do painel vem de `empresas/visibility.ts`.',
    },
  ],
  issues: [186],
  where: {
    view: 'all',
    check: {
      es: 'Abrí `/publicar` y escribí en la búsqueda de la cabecera: te lleva al tablero con esa búsqueda. Bajá hasta el pie y mirá la franja del sol. En un panel de empresa, pasá el mouse por el estado debajo del nombre.',
      en: 'Open `/publicar` and type in the header search: it takes you to the board with that search. Scroll to the footer and look at the sun band. In a company panel, hover the status under the name.',
      pt: 'Abra `/publicar` e digite na busca do cabeçalho: ela leva ao quadro com essa busca. Role até o rodapé e veja a faixa do sol. No painel de uma empresa, passe o mouse no estado abaixo do nome.',
    },
  },
}
