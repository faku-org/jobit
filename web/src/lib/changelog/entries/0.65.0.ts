import type { ChangelogEntry } from '../changelog.ts'

/** v0.65.0 · Sin vidrio esmerilado: fondos sólidos y ficha sin barra de scroll */
export const entry: ChangelogEntry = {
  version: '0.65.0',
  audience: 'public',
  date: '2026-12-12',
  title: {
    es: 'Sin vidrio esmerilado: todo fondo sólido, y la ficha sin barra de scroll',
    en: 'No frosted glass: solid backgrounds everywhere, and the job sheet without a scrollbar',
    pt: 'Sem vidro fosco: fundos sólidos em tudo, e a ficha sem barra de rolagem',
  },
  summary: {
    es: 'La barra inferior del celular, la isla, la barra de postular y el fondo de los modales ya no desenfocan lo que pasa detrás: usan fondos sólidos. La ficha de la oferta se desliza sin mostrar la barra de scroll, y su contenido reserva abajo el alto de la barra de postular para que el último renglón nunca quede tapado.',
    en: 'The phone bottom bar, the island, the apply bar and the modal scrims no longer blur what passes behind them: they use solid backgrounds. The job sheet scrolls without showing a scrollbar, and its content reserves space below for the apply bar so the last line is never covered.',
    pt: 'A barra inferior do celular, a ilha, a barra de candidatura e o fundo dos modais não desfoquem mais o que passa atrás: usam fundos sólidos. A ficha da vaga rola sem mostrar a barra de rolagem, e seu conteúdo reserva embaixo o espaço da barra de candidatura para que a última linha nunca fique coberta.',
  },
  notes: [
    {
      es: 'La página pública de una oferta (la que enlaza /empleo) también dejó el desenfoque escalonado detrás del botón de postular: ahora el fondo es el color sólido de la tarjeta.',
      en: 'The public job page (the one linked from /empleo) also dropped the stepped blur behind the apply button: the background is now the card\u2019s solid color.',
      pt: 'A página pública de uma vaga (a ligada de /empleo) também largou o desfoque em degraus atrás do botão de candidatura: o fundo agora é a cor sólida do cartão.',
    },
  ],
  issues: [186],
  where: {
    view: 'all',
    check: {
      es: 'Abrí cualquier ficha de oferta y deslizá hasta el final: no hay barra de scroll a la derecha y el último renglón se lee entero, por encima de la barra de postular. En el celular, la barra inferior y la isla se ven sólidas, sin difuminar el contenido de atrás.',
      en: 'Open any job sheet and scroll to the end: there is no scrollbar on the right and the last line reads in full, above the apply bar. On the phone, the bottom bar and the island look solid, without blurring the content behind them.',
      pt: 'Abra qualquer ficha de vaga e role até o fim: não há barra de rolagem à direita e a última linha se lê inteira, acima da barra de candidatura. No celular, a barra inferior e a ilha parecem sólidas, sem desfocar o conteúdo atrás delas.',
    },
  },
}
