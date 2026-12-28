import type { ChangelogEntry } from '../changelog.ts'

export const entry: ChangelogEntry = {
  version: '0.94.0',
  date: '2026-12-28',
  audience: 'internal',
  title: {
    es: 'El contenedor de la API ve el changelog para la fuente de estadísticas',
    en: 'The API container sees the changelog for the stats source',
    pt: 'O contêiner da API vê o changelog para a fonte de estatísticas',
  },
  summary: {
    es: 'La fuente de estadísticas lee las versiones públicas de `web/src/lib/changelog/entries`; ese directorio ahora se monta de solo lectura en el contenedor de la API.',
    en: 'The stats source reads the public versions from `web/src/lib/changelog/entries`; that directory is now mounted read-only in the API container.',
    pt: 'A fonte de estatísticas lê as versões públicas de `web/src/lib/changelog/entries`; esse diretório agora é montado como somente leitura no contêiner da API.',
  },
  notes: [
    {
      es: 'Sin el volumen, `GET /api/stats-source` fallaba con ENOENT sobre `/srv/jobit/web/src/lib/changelog/entries`.',
      en: 'Without the volume, `GET /api/stats-source` failed with ENOENT on `/srv/jobit/web/src/lib/changelog/entries`.',
      pt: 'Sem o volume, `GET /api/stats-source` falhava com ENOENT em `/srv/jobit/web/src/lib/changelog/entries`.',
    },
  ],
  issues: [401],
  where: {
    view: 'changelog',
    check: {
      es: 'Con el token configurado, `curl -H "authorization: Bearer …" "https://jobs.wefaber.net/api/stats-source?from=2026-12-01&to=2026-12-26"` devuelve las versiones públicas y los totales.',
      en: 'With the token set, `curl -H "authorization: Bearer …" "https://jobs.wefaber.net/api/stats-source?from=2026-12-01&to=2026-12-26"` returns the public versions and the totals.',
      pt: 'Com o token configurado, `curl -H "authorization: Bearer …" "https://jobs.wefaber.net/api/stats-source?from=2026-12-01&to=2026-12-26"` devolve as versões públicas e os totais.',
    },
  },
}
