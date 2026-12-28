import type { ChangelogEntry } from '../changelog.ts'

export const entry: ChangelogEntry = {
  version: '0.94.0',
  date: '2026-12-28',
  audience: 'public',
  title: {
    es: 'Armar tu perfil, a la vista desde el primer día',
    en: 'Build your profile, visible from day one',
    pt: 'Montar o seu perfil, à vista desde o primeiro dia',
  },
  summary: {
    es: 'La invitación a armar el perfil aparece desde la primera visita y el Menú tiene «Armar mi perfil» mientras no lo tengas. Ether aparece junto con su mensaje y conserva sus colores.',
    en: 'The invitation to build your profile shows from the first visit, and the Menu has "Build my profile" until you have one. Ether appears together with its message and keeps its own colors.',
    pt: 'O convite para montar o perfil aparece desde a primeira visita, e o Menu tem «Montar meu perfil» enquanto você não tiver um. Ether aparece junto com a mensagem e mantém as próprias cores.',
  },
  notes: [],
  issues: [392, 393, 394],
  where: {
    view: 'all',
    check: {
      es: 'Entrá con el navegador limpio: arriba de la lista está «¿Armamos tu perfil?» y en el Menú, «Armar mi perfil».',
      en: 'Open with a clean browser: "Shall we build your profile?" sits above the list and the Menu has "Build my profile".',
      pt: 'Abra com o navegador limpo: «Montamos o seu perfil?» está acima da lista e o Menu tem «Montar meu perfil».',
    },
  },
}
