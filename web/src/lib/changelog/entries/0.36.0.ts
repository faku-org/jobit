import type { ChangelogEntry } from '../changelog.ts'

/** v0.36.0 · Esquinas de iOS */
export const entry: ChangelogEntry = {
  version: '0.36.0',
  audience: 'public',
  date: '2026-12-04',
  title: {
    es: 'Esquinas de iOS',
    en: 'iOS corners',
    pt: 'Cantos de iOS',
  },
  summary: {
    es: 'Los bordes redondeados de toda la app pasan de cuarto de círculo a squircle, la curva de iOS: la esquina empieza más derecha y dobla antes de llegar al borde. Lo que es círculo o píldora sigue redondo.',
    en: 'Every rounded corner in the app goes from a quarter circle to a squircle, the iOS curve: the corner starts straighter and turns before it reaches the edge. Anything that is a circle or a pill stays round.',
    pt: 'Todos os cantos arredondados do app passam de quarto de círculo a squircle, a curva do iOS: o canto começa mais reto e dobra antes de chegar à borda. O que é círculo ou pílula continua redondo.',
  },
  notes: [
    {
      es: 'Sale de `corner-shape` en `web/src/index.css`, que no se hereda ni toca el `border-radius`: donde el navegador no lo entiende, queda el redondeo de siempre. Los selectores de `rounded-full` se excluyen porque un squircle con radio máximo deja de ser un círculo.',
      en: 'It comes from `corner-shape` in `web/src/index.css`, which is not inherited and leaves `border-radius` alone: where the browser does not understand it, the usual rounding stays. `rounded-full` selectors are excluded because a squircle at maximum radius stops being a circle.',
      pt: 'Vem de `corner-shape` em `web/src/index.css`, que não se herda e não mexe no `border-radius`: onde o navegador não entende, fica o arredondamento de sempre. Os seletores de `rounded-full` ficam de fora porque um squircle com raio máximo deixa de ser um círculo.',
    },
  ],
  issues: [114],
  where: {
    view: 'all',
    check: {
      es: 'Mirá una tarjeta de oferta y la isla: la esquina dobla distinto y las píldoras siguen redondas.',
      en: 'Look at a job card and the island: the corner turns differently and pills stay round.',
      pt: 'Olhe um cartão de oferta e a ilha: o canto dobra diferente e as pílulas continuam redondas.',
    },
  },
}
