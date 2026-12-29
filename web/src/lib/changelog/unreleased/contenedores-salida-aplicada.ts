import type { ChangelogFragment } from '../changelog.ts'

export const entry: ChangelogFragment = {
  audience: 'internal',
  title: {
    es: 'Salida de la API cerrada en producción',
    en: 'API outbound access closed in production',
    pt: 'Saída da API fechada em produção',
  },
  summary: {
    es: 'La documentación refleja que la etapa 2 de contenedores ya corre en el servidor.',
    en: 'The docs reflect that container stage 2 is now running on the server.',
    pt: 'A documentação reflete que a etapa 2 de contêineres já roda no servidor.',
  },
  notes: [
    {
      es: 'docs/contenedores.md actualizado.',
      en: 'docs/contenedores.md updated.',
      pt: 'docs/contenedores.md atualizado.',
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
