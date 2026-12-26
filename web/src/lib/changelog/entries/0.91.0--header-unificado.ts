import type { ChangelogEntry } from '../changelog.ts'

/** La isla del tablero agrupa preferencias, novedades y ayuda en un solo menú (#315). */
export const entry: ChangelogEntry = {
  version: '0.91.0',
  date: '2026-12-21',
  audience: 'public',
  title: {
    es: 'La cabecera más liviana: preferencias, novedades y ayuda en un solo menú',
    en: 'A lighter header: preferences, news and help in a single menu',
    pt: 'O cabeçalho mais leve: preferências, novidades e ajuda em um só menu',
  },
  summary: {
    es: 'La isla del tablero ya no tiene botones sueltos para la campana y la ayuda: las preferencias (tema e idioma), las páginas (Configuración, Novedades, Ayuda y Novedades de JobIt) y las acciones (feedback e instalar) se agrupan en un solo botón Menú, con secciones claras y accesibles por teclado. Buscar (Ctrl+K), publicar y los filtros del teléfono siguen a mano.',
    en: 'The board island no longer has loose bell and help buttons: preferences (theme and language), pages (Settings, News, Help and JobIt News) and actions (feedback and install) are grouped in a single Menu button, with clear sections and keyboard access. Search (Ctrl+K), posting and phone filters stay at hand.',
    pt: 'A ilha do tabuleiro não tem mais botões soltos para a campainha e a ajuda: as preferências (tema e idioma), as páginas (Configurações, Novidades, Ajuda e Novidades do JobIt) e as ações (feedback e instalar) ficam agrupadas em um só botão Menu, com seções claras e acessíveis pelo teclado. Buscar (Ctrl+K), publicar e os filtros do celular continuam à mão.',
  },
  notes: [
    {
      es: 'El menú abre con Enter o Espacio, se recorre con Tab y se cierra con Esc o tocando afuera. En las páginas de Configuración, Novedades, Ayuda y Novedades de JobIt el botón se ve encendido.',
      en: 'The menu opens with Enter or Space, moves with Tab and closes with Esc or a tap outside. On Settings, News, Help and JobIt News pages the button lights up.',
      pt: 'O menu abre com Enter ou Espaço, percorre com Tab e fecha com Esc ou tocando fora. Nas páginas de Configurações, Novidades, Ajuda e Novidades do JobIt o botão fica aceso.',
    },
    {
      es: 'Interno: `DynamicIsland` deja de renderizar los botones de Novedades y Ayuda; `PreferencesMenu` suma los grupos Páginas y Más, con prefetch al enfocar o pasar el mouse y un alto máximo con scroll para pantallas bajas. La cabecera del servidor (`api/src/pages/header.ts`, `header.css`) no cambia.',
      en: 'Internal: `DynamicIsland` stops rendering the News and Help buttons; `PreferencesMenu` adds the Pages and More groups, with prefetch on focus or hover and a max height with scroll for short screens. The server header (`api/src/pages/header.ts`, `header.css`) is unchanged.',
      pt: 'Interno: `DynamicIsland` deixa de renderizar os botões de Novidades e Ajuda; `PreferencesMenu` ganha os grupos Páginas e Mais, com prefetch ao focar ou passar o mouse e altura máxima com rolagem para telas baixas. O cabeçalho do servidor (`api/src/pages/header.ts`, `header.css`) não muda.',
    },
  ],
  issues: [315],
  where: {
    view: 'all',
    check: {
      es: 'Abrí el tablero y tocá el botón Menú arriba a la derecha: probá tema, idioma, Configuración, Novedades, Ayuda, Novedades de JobIt, feedback e instalar; cerrá con Esc y probá también en el teléfono.',
      en: 'Open the board and tap the Menu button at the top right: try theme, language, Settings, News, Help, JobIt News, feedback and install; close with Esc and try on a phone too.',
      pt: 'Abra o tabuleiro e toque no botão Menu no canto superior direito: teste tema, idioma, Configurações, Novidades, Ajuda, Novidades do JobIt, feedback e instalar; feche com Esc e teste também no celular.',
    },
  },
}
