import type { ChangelogEntry } from '../changelog.ts'

export const entry: ChangelogEntry = {
  version: '0.93.0',
  date: '2026-12-23',
  audience: 'public',
  title: {
    es: 'El onboarding ya no aparece en la primera visita',
    en: 'Onboarding no longer appears on your first visit',
    pt: 'O onboarding não aparece mais na primeira visita',
  },
  summary: {
    es: 'Ahora podés abrir JobIt y mirar las ofertas primero. El recorrido de bienvenida aparece cuando ya usaste la app unas cuantas veces o cuando tocás una función que lo necesita, y Ether te recuerda sus beneficios sin tapar el tablero.',
    en: 'You can now open JobIt and browse offers first. The welcome flow appears after you have used the app a few times or when you tap a feature that needs it, and Ether reminds you of its benefits without covering the board.',
    pt: 'Agora você pode abrir o JobIt e ver as vagas primeiro. O tour de boas-vindas aparece depois de usar o app algumas vezes ou ao tocar numa função que precisa dele, e a Ether lembra os benefícios sem cobrir o painel.',
  },
  notes: [
    {
      es: 'El onboarding se abre solo en la tercera visita, se pospone siete días con «Ahora no» y el recordatorio de Ether aparece en la segunda visita, al guardar una oferta o al marcar una postulación. «Solo similares» sin preferencias abre el onboarding. El contador de visitas vive en el navegador, una por sesión, y no sale de ahí.',
      en: 'Onboarding opens by itself on the third visit, snoozes for seven days with "Not now", and Ether\'s reminder appears on the second visit, when saving an offer or when marking an application. "Only similar" without preferences opens onboarding. The visit counter lives in the browser, once per session, and never leaves it.',
      pt: 'O onboarding abre sozinho na terceira visita, é adiado por sete dias com «Agora não» e o lembrete da Ether aparece na segunda visita, ao salvar uma vaga ou ao marcar uma candidatura. «Só similares» sem preferências abre o onboarding. O contador de visitas fica no navegador, uma por sessão, e não sai dele.',
    },
  ],
  issues: [351],
  where: {
    view: 'all',
    check: {
      es: 'Abrí JobIt con datos vacíos: ves el tablero sin onboarding. Tocá «Solo similares» o guardá una oferta para ver el recordatorio de Ether; en la tercera visita se abre solo.',
      en: 'Open JobIt with empty data: you see the board without onboarding. Tap "Only similar" or save an offer to see Ether\'s reminder; on the third visit it opens on its own.',
      pt: 'Abra o JobIt com dados vazios: você vê o painel sem onboarding. Toque em «Só similares» ou salve uma vaga para ver o lembrete da Ether; na terceira visita ele abre sozinho.',
    },
  },
}
