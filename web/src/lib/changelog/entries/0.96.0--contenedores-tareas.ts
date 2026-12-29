import type { ChangelogEntry } from '../changelog.ts'

export const entry: ChangelogEntry = {
  version: '0.96.0',
  date: '2026-12-29',
  audience: 'internal',
  title: {
    es: 'Purga y alertas en contenedores',
    en: 'Purge and alerts in containers',
    pt: 'Limpeza e alertas em contêineres',
  },
  summary: {
    es: 'Las tareas diarias pueden correr encerradas, sin ver la clave de cifrado.',
    en: 'The daily jobs can run confined, without seeing the encryption key.',
    pt: 'As tarefas diárias podem rodar isoladas, sem ver a chave de criptografia.',
  },
  notes: [
    {
      es: 'cambiar.sh suma --revisar-tareas, --tareas y --volver-tareas, con vuelta atrás automática.',
      en: 'cambiar.sh adds --revisar-tareas, --tareas and --volver-tareas, with automatic rollback.',
      pt: 'cambiar.sh ganha --revisar-tareas, --tareas e --volver-tareas, com reversão automática.',
    },
    {
      es: 'La purga no tiene red y las alertas reciben solo las variables del correo.',
      en: 'The purge has no network and the alerts get only the mail variables.',
      pt: 'A limpeza não tem rede e os alertas recebem só as variáveis de e-mail.',
    },
    {
      es: 'Se quita el workflow que corría el scrapeo en el servidor.',
      en: 'The workflow that ran the scraper on the server is removed.',
      pt: 'O workflow que rodava a coleta no servidor foi removido.',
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
