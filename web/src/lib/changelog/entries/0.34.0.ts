import type { ChangelogEntry } from '../changelog.ts'

/** v0.34.0 · La ficha de la oferta y el mensaje, también */
export const entry: ChangelogEntry = {
  version: '0.34.0',
  audience: 'public',
  date: '2026-12-04',
  title: {
    es: 'La ficha de la oferta y el mensaje, también',
    en: 'The offer sheet and the message too',
    pt: 'A ficha da vaga e a mensagem, também',
  },
  summary: {
    es: 'El encaje, los consejos, la descripción con sus beneficios y el armado del mensaje se leen en los tres idiomas. La plantilla que mandás a la empresa sigue en español.',
    en: 'The fit, the tips, the description with its perks and the message composer read in all three languages. The template you send to the company stays in Spanish.',
    pt: 'O encaixe, as dicas, a descrição com os benefícios e a montagem da mensagem se leem nos três idiomas. O modelo que você manda para a empresa continua em espanhol.',
  },
  notes: [
    {
      es: 'Las razones del encaje y los consejos se arman ya traducidos, así que cambiar de idioma no deja frases a medio camino.',
      en: 'Fit reasons and tips are built already translated, so switching languages never leaves half a sentence behind.',
      pt: 'As razões do encaixe e as dicas são montadas já traduzidas, então trocar de idioma não deixa frase pela metade.',
    },
  ],
  issues: [145],
  where: {
    view: 'all',
    check: {
      es: 'Abrí una oferta y mirá «Antes de postularte»; después tocá «Armar mensaje».',
      en: 'Open an offer and look at “Before you apply”; then hit “Write a message”.',
      pt: 'Abra uma vaga e veja «Antes de se candidatar»; depois toque em «Montar mensagem».',
    },
  },
}
