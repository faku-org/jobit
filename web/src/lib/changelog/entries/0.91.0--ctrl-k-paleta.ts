import type { ChangelogEntry } from '../changelog.ts'

/** Paleta Ctrl+K con búsqueda semántica de ofertas, comandos y Ether premium (#270). */
export const entry: ChangelogEntry = {
  version: '0.91.0',
  date: '2026-12-21',
  audience: 'public',
  title: {
    es: 'Ctrl+K abre la paleta: buscá ofertas por significado, movete por JobIt o preguntale a Ether',
    en: 'Ctrl+K opens the palette: search offers by meaning, move around JobIt or ask Ether',
    pt: 'Ctrl+K abre a paleta: busque vagas por significado, navegue pelo JobIt ou pergunte ao Ether',
  },
  summary: {
    es: 'Apretá Ctrl+K (o Cmd+K en Mac) en cualquier pantalla, o tocá el botón Buscar de la isla. Escribí lo que querés, por ejemplo "trabajo de software en Montevideo con jornada de 40 horas", y la paleta lista ofertas por significado además de los comandos para ir a Ofertas, Guardadas, Mercado, Novedades, Configuración y más. Con plan premium, "Preguntale a Ether" abre el asistente en el mismo panel: avisa que Anthropic procesa el mensaje, pide aceptarlo una vez y no guarda la conversación.',
    en: 'Press Ctrl+K (or Cmd+K on Mac) anywhere, or tap the Search button in the island. Type what you want, for example "software job in Montevideo with a 40-hour week", and the palette lists offers by meaning along with commands to go to Offers, Saved, Market, News, Settings and more. On a premium plan, "Ask Ether" opens the assistant in the same panel: it tells you Anthropic processes your message, asks you to accept once and does not store the conversation.',
    pt: 'Aperte Ctrl+K (ou Cmd+K no Mac) em qualquer tela, ou toque no botão Buscar da ilha. Escreva o que quer, por exemplo "trabalho de software em Montevidéu com jornada de 40 horas", e a paleta lista vagas por significado além dos comandos para ir a Vagas, Salvas, Mercado, Novidades, Configurações e mais. Com plano premium, "Pergunte ao Ether" abre o assistente no mesmo painel: avisa que a Anthropic processa a mensagem, pede para aceitar uma vez e não guarda a conversa.',
  },
  notes: [
    {
      es: 'La paleta no guarda tus búsquedas ni la conversación: se borran al cerrarla. Solo se recuerda en tu navegador si aceptaste el aviso de Anthropic, como un sí o un no.',
      en: 'The palette stores neither your searches nor the conversation: they are cleared when you close it. Only whether you accepted the Anthropic notice is remembered in your browser, as a yes or no.',
      pt: 'A paleta não guarda suas buscas nem a conversa: elas são apagadas ao fechá-la. Só fica lembrado no seu navegador se você aceitou o aviso da Anthropic, como um sim ou um não.',
    },
    {
      es: 'Interno: la paleta vive en `web/src/components/command/` (`CommandPalette`, `EtherChat`, `commands.ts`, `paletteSearch.ts`); usa `GET /api/search` con debounce de 300 ms y mínimo 2 letras, `GET /api/ether/status` al abrir y tras preguntar, y `POST /api/ether/ask`. El consentimiento es la clave local `jobit.ether.consent.v1`. El botón de la isla reemplaza el destino del foco al cerrar.',
      en: 'Internal: the palette lives in `web/src/components/command/` (`CommandPalette`, `EtherChat`, `commands.ts`, `paletteSearch.ts`); it uses `GET /api/search` with a 300 ms debounce and a 2-character minimum, `GET /api/ether/status` on open and after asking, and `POST /api/ether/ask`. Consent is the local key `jobit.ether.consent.v1`. The island button is the focus target restored on close.',
      pt: 'Interno: a paleta fica em `web/src/components/command/` (`CommandPalette`, `EtherChat`, `commands.ts`, `paletteSearch.ts`); usa `GET /api/search` com debounce de 300 ms e mínimo de 2 letras, `GET /api/ether/status` ao abrir e após perguntar, e `POST /api/ether/ask`. O consentimento é a chave local `jobit.ether.consent.v1`. O botão da ilha é o destino do foco restaurado ao fechar.',
    },
  ],
  issues: [270],
  where: {
    view: 'all',
    check: {
      es: 'Apretá Ctrl+K (o Cmd+K) en cualquier pantalla: escribí "software en Montevideo" para ver ofertas por significado y probá moverte con las flechas. En el teléfono, tocá el botón de lupa de la isla.',
      en: 'Press Ctrl+K (or Cmd+K) anywhere: type "software in Montevideo" to see offers by meaning and try moving with the arrow keys. On a phone, tap the magnifier button in the island.',
      pt: 'Aperte Ctrl+K (ou Cmd+K) em qualquer tela: escreva "software em Montevidéu" para ver vagas por significado e tente navegar com as setas. No celular, toque no botão de lupa da ilha.',
    },
  },
}
