import type { ChangelogEntry } from '../changelog.ts'

/** Alertas de code scanning cerradas en API, web y scraper. */
export const entry: ChangelogEntry = {
  version: '0.96.0',
  date: '2026-12-29',
  audience: 'internal',
  title: {
    es: 'Arreglos de CodeQL en API, web y scraper',
    en: 'CodeQL fixes across API, web and scraper',
    pt: 'Correções do CodeQL na API, web e scraper',
  },
  summary: {
    es: 'Se resuelven las alertas de code scanning: aleatoriedad sin sesgo, saneamiento de HTML y entidades, expresiones regulares lineales, permisos de workflows y escapes en el informe de analítica.',
    en: 'The code scanning alerts are resolved: unbiased randomness, HTML and entity sanitization, linear regular expressions, workflow permissions and escaping in the analytics digest.',
    pt: 'As alertas de code scanning são resolvidas: aleatoriedade sem viés, saneamento de HTML e entidades, expressões regulares lineares, permissões dos workflows e escapes no relatório de análise.',
  },
  notes: [
    {
      es: 'Sin cambios visibles: endurece el manejo de texto y azar, y fija el permiso del GITHUB_TOKEN en scrape y deploy.',
      en: 'No visible changes: hardens text and randomness handling, and pins GITHUB_TOKEN permissions in scrape and deploy.',
      pt: 'Sem mudanças visíveis: reforça o tratamento de texto e aleatoriedade, e fixa a permissão do GITHUB_TOKEN em scrape e deploy.',
    },
  ],
  issues: [447],
  where: {
    view: 'changelog',
    check: {
      es: 'Abrí el changelog: la entrada interna aparece en /admin y las alertas de code scanning quedan cerradas al mergear.',
      en: 'Open the changelog: the internal entry shows in /admin and the code scanning alerts close after merge.',
      pt: 'Abra o changelog: a entrada interna aparece no /admin e os alertas de code scanning fecham após o merge.',
    },
  },
}
