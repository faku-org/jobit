import type { ChangelogEntry } from '../changelog.ts'

/** v0.64.5 · El deploy ya no borra la configuración del servidor */
export const entry: ChangelogEntry = {
  version: '0.64.5',
  audience: 'internal',
  date: '2026-12-12',
  title: {
    es: 'Cada despliegue conserva la configuración del correo',
    en: 'Every deploy keeps the mail configuration',
    pt: 'Cada deploy mantém a configuração do e-mail',
  },
  summary: {
    es: 'El despliegue sincronizaba el servidor borrando todo lo que no estaba en el repositorio, y eso incluía el archivo con la configuración del correo. Ahora queda afuera, así los códigos de verificación y de recuperación siguen saliendo después de cada actualización.',
    en: 'Deploys synced the server by deleting everything not in the repository, including the file with the mail settings. It is now left alone, so verification and recovery codes keep going out after every update.',
    pt: 'O deploy sincronizava o servidor apagando tudo que não estava no repositório, incluindo o arquivo com a configuração do e-mail. Agora ele fica de fora, então os códigos de verificação e recuperação continuam saindo depois de cada atualização.',
  },
  notes: [
    {
      es: 'Es un cambio del despliegue: en la app no se ve nada distinto.',
      en: 'This is a deploy change: nothing looks different in the app.',
      pt: 'É uma mudança do deploy: nada muda no app.',
    },
  ],
  issues: [186],
  where: {
    view: 'all',
    check: {
      es: 'Pedí un código por correo desde tu cuenta: llega también después de una actualización.',
      en: 'Ask for a code by email from your account: it still arrives after an update.',
      pt: 'Peça um código por e-mail na sua conta: ele chega também depois de uma atualização.',
    },
  },
}
