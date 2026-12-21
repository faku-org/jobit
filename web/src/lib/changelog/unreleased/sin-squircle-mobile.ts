import type { ChangelogFragment } from '../changelog.ts'

export const entry: ChangelogFragment = {
  audience: 'public',
  title: {
    es: 'En el teléfono las esquinas vuelven a ser redondas',
    en: 'On phones, corners are round again',
    pt: 'No celular, os cantos voltam a ser redondos',
  },
  summary: {
    es: 'Quitamos el squircle que se aplicaba a toda la app en el teléfono y subimos los radios un escalón en mobile: tarjetas de 24px, campos y botones de 16px. Todo queda redondo, con la curva circular de siempre, y el logo de la isla vuelve a ser círculo.',
    en: 'We removed the squircle that applied to the whole app on phones and raised the radii one step on mobile: 24px cards, 16px fields and buttons. Everything is round with the usual circular curve, and the island logo is a circle again.',
    pt: 'Removemos o squircle que era aplicado ao app inteiro no celular e subimos os raios um degrau no mobile: cartões de 24px, campos e botões de 16px. Tudo fica redondo, com a curva circular de sempre, e o logo da ilha volta a ser círculo.',
  },
  notes: [
    {
      es: 'Sale de `web/src/index.css` (el bloque `@media` con `corner-shape: squircle`). En su lugar, debajo de `md` y con `pointer: coarse`, los tokens `--radius-2xl`, `--radius-xl` y `--radius-lg` pasan a 24, 16 y 12px; en escritorio siguen 16, 12 y 8. El aura vuelve a usar `--aura-radius` tal cual (`web/src/theme.css`).',
      en: 'Removed from `web/src/index.css` (the `@media` block with `corner-shape: squircle`). Instead, below `md` and with `pointer: coarse`, the `--radius-2xl`, `--radius-xl` and `--radius-lg` tokens become 24, 16 and 12px; on desktop they stay 16, 12 and 8. The aura uses `--aura-radius` as-is again (`web/src/theme.css`).',
      pt: 'Sai de `web/src/index.css` (o bloco `@media` com `corner-shape: squircle`). No lugar, abaixo de `md` e com `pointer: coarse`, os tokens `--radius-2xl`, `--radius-xl` e `--radius-lg` passam a 24, 16 e 12px; no desktop continuam 16, 12 e 8. A aura volta a usar `--aura-radius` como está (`web/src/theme.css`).',
    },
  ],
  issues: [359],
  where: {
    view: 'all',
    check: {
      es: 'Abrí JobIt en el teléfono: las tarjetas de oferta tienen esquinas redondas de 24px (no squircle) y la isla y el logo quedan redondos.',
      en: 'Open JobIt on a phone: job cards have 24px round corners (not squircle) and the island and logo stay round.',
      pt: 'Abra o JobIt no celular: os cartões de vaga têm cantos redondos de 24px (não squircle) e a ilha e o logo ficam redondos.',
    },
  },
}
