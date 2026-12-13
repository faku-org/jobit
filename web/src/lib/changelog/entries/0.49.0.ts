import type { ChangelogEntry } from '../changelog.ts'

/** v0.49.0 · Las esquinas de escritorio, el contacto en la ayuda y las páginas de marca */
export const entry: ChangelogEntry = {
  version: '0.49.0',
  audience: 'public',
  date: '2026-12-05',
  title: {
    es: 'Las esquinas de escritorio y un correo para escribirnos',
    en: 'Desktop corners and an address to write to us',
    pt: 'Os cantos do desktop e um endereço para nos escrever',
  },
  summary: {
    es: 'En escritorio vuelve el redondeo de siempre: la curva tipo iOS queda solo en el teléfono. La ayuda suma una tarjeta de contacto y las páginas de diseño, prensa e inversores ya se pueden visitar y enlazar.',
    en: 'Desktop gets its usual rounding back: the iOS-style curve now lives only on phones. Help gains a contact card, and the design, press and investors pages can be visited and linked.',
    pt: 'O desktop recupera o arredondamento de sempre: a curva do iOS fica só no telefone. A ajuda ganha um cartão de contato, e as páginas de design, imprensa e investidores já podem ser visitadas e compartilhadas.',
  },
  notes: [
    {
      es: 'El squircle de v0.36.0 se aplica solo debajo de `md` y en pantallas de dedo (`pointer: coarse`), así que una ventana angosta de escritorio no cambia. El correo de contacto vive en un solo lugar (`web/src/lib/contact.ts`) y es el mismo que publican `/contacto`, `/press` e `/investors`.',
      en: 'The v0.36.0 squircle now applies only below `md` and on touch screens (`pointer: coarse`), so a narrow desktop window stays the same. The contact address lives in one place (`web/src/lib/contact.ts`) and is the same one published on `/contacto`, `/press` and `/investors`.',
      pt: 'O squircle da v0.36.0 agora se aplica apenas abaixo de `md` e em telas de toque (`pointer: coarse`), então uma janela estreita de desktop não muda. O endereço de contato fica em um só lugar (`web/src/lib/contact.ts`) e é o mesmo publicado em `/contacto`, `/press` e `/investors`.',
    },
    {
      es: 'Las páginas de diseño, prensa, inversores, contacto y publicar tienen un diseño nuevo: una cabecera como la isla del tablero, tarjetas en vez de texto corrido y el tema que elegiste en la app. `/design` muestra el contraste real de cada color. En Preferencias, una sección con pocos bloques ya no deja una columna vacía: los reparte a lo ancho.',
      en: 'The design, press, investors, contact and publish pages have a new look: a header like the board island, cards instead of running text, and the theme you picked in the app. `/design` shows the real contrast of each color. In Preferences, a section with few blocks no longer leaves an empty column: it spreads them across the width.',
      pt: 'As páginas de design, imprensa, investidores, contato e publicar ganharam um visual novo: um cabeçalho como a ilha do quadro, cartões em vez de texto corrido e o tema que você escolheu no app. `/design` mostra o contraste real de cada cor. Nas Preferências, uma seção com poucos blocos não deixa mais uma coluna vazia: distribui os blocos pela largura.',
    },
  ],
  issues: [11],
  where: {
    view: 'help',
    check: {
      es: 'Abrí Ayuda desde el menú de Preferencias: al final está el correo de contacto. En escritorio, mirá las tarjetas del tablero: la esquina vuelve a ser un cuarto de círculo; en el teléfono sigue la curva de iOS.',
      en: 'Open Help from the Preferences menu: the contact address is at the end. On desktop, look at the board cards: corners are quarter circles again; on a phone the iOS curve stays.',
      pt: 'Abra Ajuda no menu de Preferências: o endereço de contato está no final. No desktop, olhe os cartões do quadro: os cantos voltam a ser quarto de círculo; no telefone a curva do iOS continua.',
    },
  },
}
