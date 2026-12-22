import type { ChangelogFragment } from '../changelog.ts'

export const entry: ChangelogFragment = {
  audience: 'public',
  title: {
    es: 'Texto justificado en tarjetas y páginas de lectura',
    en: 'Justified text in cards and reading pages',
    pt: 'Texto justificado em cartões e páginas de leitura',
  },
  summary: {
    es: 'Las descripciones de ofertas, las tarjetas, la ayuda, las legales y las páginas de lectura ahora alinean los dos bordes del texto, con guionado automático para no abrir huecos.',
    en: 'Job descriptions, cards, help, legal pages and reading pages now align both edges of the text, with automatic hyphenation so no gaps open up.',
    pt: 'Descrições de vagas, cartões, ajuda, páginas legais e páginas de leitura agora alinham os dois lados do texto, com hifenização automática para não abrir buracos.',
  },
  notes: [
    {
      es: 'Regla base en `web/src/index.css` y `api/src/pages/css/base.css`: `text-align: justify`, `text-justify: inter-word` y `hyphens: auto`; títulos, chips y controles quedan a la izquierda. Probado en las tarjetas de ofertas, el panel de empresa y las páginas SSR.',
      en: 'Base rule in `web/src/index.css` and `api/src/pages/css/base.css`: `text-align: justify`, `text-justify: inter-word` and `hyphens: auto`; headings, chips and controls stay left-aligned. Tested on job cards, the company panel and SSR pages.',
      pt: 'Regra base em `web/src/index.css` e `api/src/pages/css/base.css`: `text-align: justify`, `text-justify: inter-word` e `hyphens: auto`; títulos, chips e controles ficam à esquerda. Testado nos cartões de vagas, no painel da empresa e nas páginas SSR.',
    },
  ],
  issues: [367],
  where: {
    view: 'all',
    check: {
      es: 'Abrí cualquier oferta o tarjeta: los párrafos ahora alinean los dos bordes y los títulos siguen a la izquierda.',
      en: 'Open any job or card: paragraphs now align on both edges and titles stay left-aligned.',
      pt: 'Abra qualquer vaga ou cartão: os parágrafos agora alinham nos dois lados e os títulos continuam à esquerda.',
    },
  },
}
