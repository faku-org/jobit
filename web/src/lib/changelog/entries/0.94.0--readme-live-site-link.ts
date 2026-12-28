import type { ChangelogEntry } from '../changelog.ts'

/** El README apunta al sitio en vivo. */
export const entry: ChangelogEntry = {
  version: '0.94.0',
  date: '2026-12-28',
  audience: 'internal',
  title: {
    es: 'El README enlaza el sitio en vivo',
    en: 'The README links the live site',
    pt: 'O README aponta para o site ao vivo',
  },
  summary: {
    es: 'Arriba del README queda el enlace a https://jobs.wefaber.net.',
    en: 'The top of the README now links to https://jobs.wefaber.net.',
    pt: 'No topo do README fica o link para https://jobs.wefaber.net.',
  },
  notes: [
    {
      es: 'Interno: el enlace va debajo del título, en el mismo tono del README.',
      en: 'Internal: the link sits under the title, in the same tone as the README.',
      pt: 'Interno: o link fica abaixo do título, no mesmo tom do README.',
    },
  ],
  issues: [398],
  where: {
    view: 'changelog',
    check: {
      es: 'Abrí el README del repo: debajo del título está el enlace a https://jobs.wefaber.net.',
      en: 'Open the repo README: under the title is the link to https://jobs.wefaber.net.',
      pt: 'Abra o README do repositório: abaixo do título está o link para https://jobs.wefaber.net.',
    },
  },
}
