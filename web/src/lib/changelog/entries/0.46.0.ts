import type { ChangelogEntry } from '../changelog.ts'

/** v0.46.0 · El panel de empresa y el de admin, en tres idiomas */
export const entry: ChangelogEntry = {
  version: '0.46.0',
  audience: 'public',
  date: '2026-12-04',
  title: {
    es: 'El panel de empresa y el de admin, en tres idiomas',
    en: 'The company and admin panels, in three languages',
    pt: 'O painel da empresa e o de admin, em três idiomas',
  },
  summary: {
    es: 'El panel completo de la empresa y el de administración hablan inglés y portugués: la entrada de cada panel aplica el idioma guardado antes de pintar, así que lo traducido se ve.',
    en: 'The whole company panel and the admin panel speak English and Portuguese: each panel entry applies the saved language before painting, so the translation actually shows.',
    pt: 'O painel completo da empresa e o de administração falam inglês e português: a entrada de cada painel aplica o idioma guardado antes de pintar, então o traduzido aparece.',
  },
  notes: [
    {
      es: 'El panel sigue al idioma que ya elegiste en Preferencias: si tenés la app en inglés o portugués, el panel también.',
      en: 'The panel follows the language you already chose in Preferences: if the app is in English or Portuguese, so is the panel.',
      pt: 'O painel segue o idioma que você já escolheu em Preferências: se o app está em inglês ou português, o painel também.',
    },
  ],
  issues: [149],
  where: {
    view: 'settings',
    check: {
      es: 'Entrá a Configuración → Idioma, pasá a inglés y abrí /empresas: la entrada y el resumen salen en inglés.',
      en: 'Open Settings → Language, switch to English and open /empresas: the login and the summary come out in English.',
      pt: 'Entre em Configuração → Idioma, passe para inglês e abra /empresas: a entrada e o resumo saem em inglês.',
    },
  },
}
