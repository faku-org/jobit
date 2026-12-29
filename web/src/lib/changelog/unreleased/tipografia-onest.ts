import type { ChangelogFragment } from '../changelog.ts'

export const entry: ChangelogFragment = {
  audience: 'public',
  title: {
    es: 'JobIt tiene su propia letra',
    en: 'JobIt has its own typeface',
    pt: 'O JobIt tem sua própria letra',
  },
  summary: {
    es: 'Toda la interfaz pasa a Onest, igual en cualquier teléfono o computadora. Se sirve desde JobIt, así que ningún tercero se entera de tu visita.',
    en: 'The whole interface now uses Onest, the same on any phone or computer. It is served from JobIt, so no third party learns about your visit.',
    pt: 'Toda a interface passa a usar Onest, igual em qualquer celular ou computador. Ela é servida pelo JobIt, então nenhum terceiro fica sabendo da sua visita.',
  },
  notes: [
    {
      es: 'Interno: `public/assets/onest-v1.woff2` (21 KB, variable 400 a 700, latina, con `I_alt` como I por defecto) la usan `theme.css` y `api/src/pages/css/base.css`, con preload y `font-display: swap`. Los correos siguen con la letra del sistema.',
      en: 'Internal: `public/assets/onest-v1.woff2` (21 KB, variable 400 to 700, Latin, with `I_alt` as the default I) is used by `theme.css` and `api/src/pages/css/base.css`, with preload and `font-display: swap`. Emails keep the system font.',
      pt: 'Interno: `public/assets/onest-v1.woff2` (21 KB, variável 400 a 700, latina, com `I_alt` como I padrão) é usada por `theme.css` e `api/src/pages/css/base.css`, com preload e `font-display: swap`. Os e-mails continuam com a letra do sistema.',
    },
  ],
  issues: [473],
  where: {
    view: 'all',
    check: {
      es: 'Abrí el tablero y una oferta: la letra es la misma en los dos, y la I de JobIt tiene remates como la del logo.',
      en: 'Open the board and a job: the typeface is the same in both, and the I in JobIt has serifs like the logo.',
      pt: 'Abra o quadro e uma vaga: a letra é a mesma nos dois, e o I de JobIt tem serifas como o do logo.',
    },
  },
}
