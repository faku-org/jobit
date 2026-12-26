import type { ChangelogEntry } from '../changelog.ts'

export const entry: ChangelogEntry = {
  version: '0.93.0',
  date: '2026-12-23',
  audience: 'public',
  title: {
    es: 'Los rótulos de los formularios ya no se separan de punta a punta',
    en: 'Form labels no longer stretch across the whole width',
    pt: 'Os rótulos dos formulários não se esticam mais de ponta a ponta',
  },
  summary: {
    es: 'Los nombres de cada campo vuelven a leerse juntos, alineados al inicio.',
    en: 'Each field name reads as one phrase again, aligned to the start.',
    pt: 'O nome de cada campo volta a ser lido junto, alinhado ao início.',
  },
  notes: [],
  issues: [375],
  where: {
    view: 'settings',
    check: {
      es: 'Abrí un formulario y mirá que los rótulos no tengan huecos entre palabras.',
      en: 'Open a form and check that labels have no gaps between words.',
      pt: 'Abra um formulário e veja se os rótulos não têm vãos entre as palavras.',
    },
  },
}
