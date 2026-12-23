import type { ChangelogEntry } from '../changelog.ts'

export const entry: ChangelogEntry = {
  version: '0.93.0',
  date: '2026-12-23',
  audience: 'public',
  title: {
    es: 'Texto justificado en tarjetas y páginas de lectura',
    en: 'Justified text in cards and reading pages',
    pt: 'Texto justificado em cartões e páginas de leitura',
  },
  summary: {
    es: 'Las descripciones de ofertas, las tarjetas, la ayuda, las legales y las páginas de lectura ahora alinean los dos bordes del texto, con guionado automático y más aire interno en tarjetas, islas y sábanas.',
    en: 'Job descriptions, cards, help, legal pages and reading pages now align both edges of the text, with automatic hyphenation and more inner padding in cards, islands and sheets.',
    pt: 'Descrições de vagas, cartões, ajuda, páginas legais e páginas de leitura agora alinham os dois lados do texto, com hifenização automática e mais espaço interno em cartões, ilhas e folhas.',
  },
  notes: [
    {
      es: 'Regla base en `web/src/index.css` y `api/src/pages/css/base.css`: `text-align: justify`, `text-justify: inter-word` y `hyphens: auto`; títulos, chips y controles quedan a la izquierda. Padding interno de tarjetas y sábanas subido un escalón en la app (p. ej. `p-5` → `p-6`) y en `brand.css`, `job.css` y `base.css` de la SSR (#371).',
      en: 'Base rule in `web/src/index.css` and `api/src/pages/css/base.css`: `text-align: justify`, `text-justify: inter-word` and `hyphens: auto`; headings, chips and controls stay left-aligned. Inner padding of cards and sheets raised one step in the app (e.g. `p-5` → `p-6`) and in SSR `brand.css`, `job.css` and `base.css` (#371).',
      pt: 'Regra base em `web/src/index.css` e `api/src/pages/css/base.css`: `text-align: justify`, `text-justify: inter-word` e `hyphens: auto`; títulos, chips e controles ficam à esquerda. Padding interno de cartões e folhas aumentado um degrau no app (ex.: `p-5` → `p-6`) e nos `brand.css`, `job.css` e `base.css` da SSR (#371).',
    },
  ],
  issues: [367, 371],
  where: {
    view: 'all',
    check: {
      es: 'Abrí cualquier oferta o tarjeta: los párrafos ahora alinean los dos bordes y los títulos siguen a la izquierda.',
      en: 'Open any job or card: paragraphs now align on both edges and titles stay left-aligned.',
      pt: 'Abra qualquer vaga ou cartão: os parágrafos agora alinham nos dois lados e os títulos continuam à esquerda.',
    },
  },
}
