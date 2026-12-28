import type { ChangelogEntry } from '../changelog.ts'

export const entry: ChangelogEntry = {
  version: '0.95.0',
  date: '2026-12-28',
  audience: 'internal',
  title: {
    es: 'IndexNow avisa a Bing cuando cambian las ofertas',
    en: 'IndexNow tells Bing when jobs change',
    pt: 'IndexNow avisa o Bing quando as vagas mudam',
  },
  summary: {
    es: 'La API publica la clave de IndexNow y avisa las URLs de ofertas nuevas, cambiadas o retiradas al subir un scrapeo o tocar una oferta propia.',
    en: 'The API serves the IndexNow key and notifies URLs of new, changed or removed jobs on scrape ingestion or own offer edits.',
    pt: 'A API publica a chave do IndexNow e avisa as URLs de vagas novas, alteradas ou retiradas ao subir um scrape ou editar uma vaga própria.',
  },
  notes: [
    {
      es: 'La clave vive en `web/public/ca3a97e0a502451280e779e2dfc94ad6.txt`. En `jobs.wefaber.net` va encendido; `INDEXNOW_ENABLED=0` lo apaga y `INDEXNOW_ENABLED=1` lo prende en otro dominio. Detalle en `docs/worker.md` y `api/src/indexnow.ts`.',
      en: 'The key lives in `web/public/ca3a97e0a502451280e779e2dfc94ad6.txt`. It is on for `jobs.wefaber.net`; `INDEXNOW_ENABLED=0` turns it off and `INDEXNOW_ENABLED=1` turns it on for another domain. Details in `docs/worker.md` and `api/src/indexnow.ts`.',
      pt: 'A chave fica em `web/public/ca3a97e0a502451280e779e2dfc94ad6.txt`. Em `jobs.wefaber.net` fica ligado; `INDEXNOW_ENABLED=0` desliga e `INDEXNOW_ENABLED=1` liga em outro domínio. Detalhes em `docs/worker.md` e `api/src/indexnow.ts`.',
    },
  ],
  issues: [437],
  where: {
    view: 'all',
    check: {
      es: 'Abrí `https://jobs.wefaber.net/ca3a97e0a502451280e779e2dfc94ad6.txt`: devuelve la clave.',
      en: 'Open `https://jobs.wefaber.net/ca3a97e0a502451280e779e2dfc94ad6.txt`: it returns the key.',
      pt: 'Abra `https://jobs.wefaber.net/ca3a97e0a502451280e779e2dfc94ad6.txt`: devolve a chave.',
    },
  },
}
