import type { ChangelogEntry } from '../changelog.ts'

export const entry: ChangelogEntry = {
  version: '0.96.0',
  date: '2026-12-29',
  audience: 'internal',
  title: {
    es: 'Estado de los contenedores al día',
    en: 'Container status brought up to date',
    pt: 'Estado dos contêineres atualizado',
  },
  summary: {
    es: 'La documentación dice qué corre en contenedores y qué no.',
    en: 'The docs say what runs in containers and what does not.',
    pt: 'A documentação diz o que roda em contêineres e o que não.',
  },
  notes: [
    {
      es: 'docs/contenedores.md, deploy/README.md y jobit-api.container reflejan que la etapa 1 está en producción.',
      en: 'docs/contenedores.md, deploy/README.md and jobit-api.container reflect that stage 1 is in production.',
      pt: 'docs/contenedores.md, deploy/README.md e jobit-api.container refletem que a etapa 1 está em produção.',
    },
  ],
  issues: [444],
  where: {
    view: 'changelog',
    check: {
      es: 'La entrada aparece en el panel de administración.',
      en: 'The entry shows up in the admin panel.',
      pt: 'A entrada aparece no painel de administração.',
    },
  },
}
