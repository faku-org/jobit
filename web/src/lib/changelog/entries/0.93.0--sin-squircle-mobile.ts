import type { ChangelogEntry } from '../changelog.ts'

export const entry: ChangelogEntry = {
  version: '0.93.0',
  date: '2026-12-23',
  audience: 'public',
  title: {
    es: 'Esquinas redondas en el teléfono y curva de Apple opcional',
    en: 'Round corners on phones and an optional Apple curve',
    pt: 'Cantos redondos no celular e curva da Apple opcional',
  },
  summary: {
    es: 'Quitamos el squircle que se aplicaba a toda la app en el teléfono: por defecto las esquinas vuelven al redondeo común, con radios más amplios en mobile (tarjetas de 24px). En Preferencias → Apariencia se puede elegir la curva de Apple, una esquina continua más suave que la de iOS.',
    en: 'We removed the squircle that applied to the whole app on phones: by default corners go back to standard rounding, with wider radii on mobile (24px cards). In Settings → Appearance you can choose the Apple curve, a softer continuous iOS-style corner.',
    pt: 'Removemos o squircle que era aplicado ao app inteiro no celular: por padrão os cantos voltam ao arredondamento comum, com raios mais amplos no mobile (cartões de 24px). Em Configurações → Aparência você pode escolher a curva da Apple, um canto contínuo mais suave no estilo iOS.',
  },
  notes: [
    {
      es: 'Por defecto, debajo de `md` y con `pointer: coarse`, los tokens `--radius-2xl`, `--radius-xl` y `--radius-lg` pasan a 24, 16 y 12px; en escritorio siguen 16, 12 y 8. La opción Curva de Apple (`display.corners`, `data-corners="apple"`) usa `corner-shape: superellipse(1.6)` con radio ×1,4 sobre la base 20 (28, 19,6 y 14px) solo dentro de `@supports`; si el navegador no lo soporta, queda el redondeo común. El aura vuelve a usar `--aura-radius` tal cual.',
      en: 'By default, below `md` and with `pointer: coarse`, the `--radius-2xl`, `--radius-xl` and `--radius-lg` tokens become 24, 16 and 12px; on desktop they stay 16, 12 and 8. The Apple curve option (`display.corners`, `data-corners="apple"`) uses `corner-shape: superellipse(1.6)` with a radius ×1.4 on the 20 base (28, 19.6 and 14px) only inside `@supports`; if the browser does not support it, standard rounding stays. The aura uses `--aura-radius` as-is again.',
      pt: 'Por padrão, abaixo de `md` e com `pointer: coarse`, os tokens `--radius-2xl`, `--radius-xl` e `--radius-lg` passam a 24, 16 e 12px; no desktop continuam 16, 12 e 8. A opção Curva da Apple (`display.corners`, `data-corners="apple"`) usa `corner-shape: superellipse(1.6)` com raio ×1,4 sobre a base 20 (28, 19,6 e 14px) só dentro de `@supports`; se o navegador não suportar, fica o arredondamento comum. A aura volta a usar `--aura-radius` como está.',
    },
  ],
  issues: [359, 361],
  where: {
    view: 'all',
    check: {
      es: 'Abrí JobIt en el teléfono: las tarjetas tienen esquinas redondas de 24px. En Preferencias → Apariencia probá «Curva de Apple»: las esquinas pasan a 28px con una curva más suave; «Redondeo común» vuelve a lo anterior.',
      en: 'Open JobIt on a phone: cards have 24px round corners. In Settings → Appearance try "Apple curve": corners become 28px with a softer curve; "Standard rounding" goes back.',
      pt: 'Abra o JobIt no celular: os cartões têm cantos redondos de 24px. Em Configurações → Aparência teste "Curva da Apple": os cantos passam a 28px com uma curva mais suave; "Arredondamento comum" volta ao anterior.',
    },
  },
}
