import type { ChangelogEntry } from '../changelog.ts'

export const entry: ChangelogEntry = {
  version: '0.94.0',
  date: '2026-12-28',
  audience: 'public',
  title: {
    es: 'Búsqueda por significado con Cloudflare',
    en: 'Search by meaning runs on Cloudflare',
    pt: 'Busca por significado com a Cloudflare',
  },
  summary: {
    es: 'El texto que buscás se convierte en vector en Cloudflare Workers AI, sin ningún dato tuyo. Privacidad lo explica.',
    en: 'The text you search for is turned into a vector on Cloudflare Workers AI, with nothing about you. Privacy explains it.',
    pt: 'O texto que você busca vira um vetor no Cloudflare Workers AI, sem nenhum dado seu. A Privacidade explica.',
  },
  notes: [
    {
      es: 'Interno: el cliente del embedder manda `EMBEDDER_TOKEN` y entiende la respuesta de Workers AI. Se activa con `EMBEDDER_URL` en el servidor.',
      en: 'Internal: the embedder client sends `EMBEDDER_TOKEN` and reads the Workers AI reply. It is switched on with `EMBEDDER_URL` on the server.',
      pt: 'Interno: o cliente do embedder envia `EMBEDDER_TOKEN` e lê a resposta do Workers AI. Ativa-se com `EMBEDDER_URL` no servidor.',
    },
  ],
  issues: [390],
  where: {
    view: 'settings',
    section: 'privacidad',
    check: {
      es: 'El texto de «Lo que escribís en el buscador» nombra a Cloudflare.',
      en: 'The “What you type in the search box” text names Cloudflare.',
      pt: 'O texto da busca cita a Cloudflare.',
    },
  },
}
