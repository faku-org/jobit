import type { ChangelogEntry } from '../changelog.ts'

export const entry: ChangelogEntry = {
  version: '0.94.0',
  date: '2026-12-28',
  audience: 'internal',
  title: {
    es: 'Los asistentes de IA pueden leer JobIt',
    en: 'AI assistants can read JobIt',
    pt: 'Os assistentes de IA podem ler o JobIt',
  },
  summary: {
    es: 'robots.txt nombra los crawlers de IA y se publica llms-full.txt.',
    en: 'robots.txt names the AI crawlers and llms-full.txt is published.',
    pt: 'O robots.txt nomeia os crawlers de IA e o llms-full.txt é publicado.',
  },
  notes: [
    {
      es: 'Cada crawler repite las reglas de `*`, así /api/ sigue cerrada salvo /api/jobs.txt. La portada enlaza llms.txt como alternate.',
      en: 'Each crawler repeats the `*` rules, so /api/ stays closed except /api/jobs.txt. The home page links llms.txt as an alternate.',
      pt: 'Cada crawler repete as regras de `*`, então /api/ continua fechada exceto /api/jobs.txt. A página inicial liga o llms.txt como alternate.',
    },
  ],
  issues: [421],
  where: {
    view: 'all',
    check: {
      es: 'Abrí /robots.txt y /llms-full.txt.',
      en: 'Open /robots.txt and /llms-full.txt.',
      pt: 'Abra /robots.txt e /llms-full.txt.',
    },
  },
}
