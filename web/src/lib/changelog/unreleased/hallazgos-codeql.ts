import type { ChangelogFragment } from '../changelog.ts'

export const entry: ChangelogFragment = {
  audience: 'internal',
  title: {
    es: 'Se resolvieron los hallazgos de CodeQL',
    en: 'CodeQL findings fixed',
    pt: 'Achados do CodeQL resolvidos',
  },
  summary: {
    es: 'Limpieza de código señalada por el análisis de calidad y seguridad. No cambia nada de lo que se ve.',
    en: 'Code cleanup flagged by the quality and security analysis. Nothing visible changes.',
    pt: 'Limpeza de código apontada pela análise de qualidade e segurança. Nada visível muda.',
  },
  notes: [],
  issues: [471],
  where: {
    view: 'changelog',
    check: {
      es: 'La entrada aparece en el panel de administración.',
      en: 'The entry shows up in the admin panel.',
      pt: 'A entrada aparece no painel de administração.',
    },
  },
}
