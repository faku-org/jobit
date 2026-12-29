import type { ChangelogFragment } from '../changelog.ts'

export const entry: ChangelogFragment = {
  audience: 'internal',
  title: {
    es: 'Diseño para separar la clave de los datos',
    en: 'Design for separating the key from the data',
    pt: 'Desenho para separar a chave dos dados',
  },
  summary: {
    es: 'Documento de la etapa 3 de contenedores, para aprobar antes de programarla.',
    en: 'Document for container stage 3, to be approved before building it.',
    pt: 'Documento da etapa 3 de contêineres, para aprovar antes de programar.',
  },
  notes: [
    {
      es: 'docs/claves.md: servicio de claves, pase del dueño, topes, cambio de datos y vuelta atrás.',
      en: 'docs/claves.md: key service, owner pass, limits, data migration and rollback.',
      pt: 'docs/claves.md: serviço de chaves, passe do dono, limites, migração e reversão.',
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
