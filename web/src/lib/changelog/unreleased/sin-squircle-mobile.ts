import type { ChangelogFragment } from '../changelog.ts'

export const entry: ChangelogFragment = {
  audience: 'public',
  title: {
    es: 'En el teléfono las esquinas vuelven a ser redondas',
    en: 'On phones, corners are round again',
    pt: 'No celular, os cantos voltam a ser redondos',
  },
  summary: {
    es: 'Quitamos el squircle que se aplicaba a toda la app en el teléfono: las tarjetas, botones y campos vuelven al redondeo de siempre, también en mobile. El logo de la isla queda redondo, igual que en escritorio.',
    en: 'We removed the squircle that applied to the whole app on phones: cards, buttons and fields go back to the usual rounding, on mobile too. The island logo is round again, same as on desktop.',
    pt: 'Removemos o squircle que era aplicado ao app inteiro no celular: cartões, botões e campos voltam ao arredondamento de sempre, também no mobile. O logo da ilha fica redondo, igual ao desktop.',
  },
  notes: [
    {
      es: 'Sale de `web/src/index.css` (el bloque `@media` con `corner-shape: squircle`), y el aura vuelve a usar el radio tal cual (`web/src/theme.css`). `DESIGN.md` ahora pide radios de Tailwind en todos los dispositivos.',
      en: 'Removed from `web/src/index.css` (the `@media` block with `corner-shape: squircle`), and the aura uses the radius as-is again (`web/src/theme.css`). `DESIGN.md` now calls for Tailwind radii on every device.',
      pt: 'Sai de `web/src/index.css` (o bloco `@media` com `corner-shape: squircle`), e a aura volta a usar o raio como está (`web/src/theme.css`). O `DESIGN.md` agora pede raios do Tailwind em todos os dispositivos.',
    },
  ],
  issues: [359],
  where: {
    view: 'all',
    check: {
      es: 'Abrí JobIt en el teléfono: las tarjetas de oferta y la isla tienen esquinas de cuarto de círculo, no squircle.',
      en: 'Open JobIt on a phone: job cards and the island have quarter-circle corners, not squircle.',
      pt: 'Abra o JobIt no celular: os cartões de vaga e a ilha têm cantos de quarto de círculo, não squircle.',
    },
  },
}
