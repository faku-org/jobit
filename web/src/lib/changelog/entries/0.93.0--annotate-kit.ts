import type { ChangelogEntry } from '../changelog.ts'

export const entry: ChangelogEntry = {
  version: '0.93.0',
  date: '2026-12-23',
  audience: 'internal',
  title: {
    es: 'Anotaciones de UI con el paquete del kit',
    en: 'UI annotations from the kit package',
    pt: 'Anotações de UI com o pacote do kit',
  },
  summary: {
    es: 'La herramienta dev de anotaciones pasa a @wefaber/annotate 0.5.0: archivo y línea de cada elemento, selección múltiple o de área y notas que se resuelven.',
    en: 'The dev annotation tool is now @wefaber/annotate 0.5.0: file and line per element, multiple or area selection, and resolvable notes.',
    pt: 'A ferramenta dev de anotações passa a ser @wefaber/annotate 0.5.0: arquivo e linha de cada elemento, seleção múltipla ou de área e notas resolvíveis.',
  },
  notes: [],
  issues: [378],
  where: {
    view: 'all',
    check: {
      es: 'Con bun dev, tocá Anotar en el tablero y en /admin, escribí una nota y mirá que diga Guardado.',
      en: 'With bun dev, press Anotar on the board and on /admin, write a note and check it says Saved.',
      pt: 'Com bun dev, toque em Anotar no painel e em /admin, escreva uma nota e veja Salvo.',
    },
  },
}
