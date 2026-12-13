import type { ChangelogEntry } from '../changelog.ts'

/** v0.64.0 · Prensa: banners y variantes descargables */
export const entry: ChangelogEntry = {
  version: '0.64.0',
  audience: 'public',
  date: '2026-12-09',
  title: {
    es: 'Todo el material de marca, descargable desde Prensa',
    en: 'All brand material, downloadable from Press',
    pt: 'Todo o material da marca, baixável em Imprensa',
  },
  summary: {
    es: 'Las páginas de Prensa y Diseño ahora ofrecen también los banners y las variantes del logo que estaban en la carpeta de marca pero no se podían bajar. Quien escribe sobre JobIt o arma una publicación social tiene el material completo en un solo lugar, con las reglas de uso (#20).',
    en: 'The Press and Design pages now also offer the banners and logo variants that were in the brand folder but could not be downloaded. Anyone writing about JobIt or putting together a social post has the complete material in one place, with the usage rules (#20).',
    pt: 'As páginas de Imprensa e Design agora também oferecem os banners e as variantes do logo que estavam na pasta da marca, mas não podiam ser baixados. Quem escreve sobre a JobIt ou monta uma publicação social tem o material completo num só lugar, com as regras de uso (#20).',
  },
  notes: [
    {
      es: 'Interno: el documento de campaña (`docs/campana.md`) y las plantillas de self-hosting (`deploy/selfhost/`) quedan en el repo, sin cambio visible; las cuentas sociales, las capturas y el PDF de presentación siguen siendo pasos de Faku.',
      en: 'Internal: the campaign document (`docs/campana.md`) and the self-hosting templates (`deploy/selfhost/`) live in the repo with no visible change; social accounts, screenshots and the presentation PDF remain Faku\u2019s steps.',
      pt: 'Interno: o documento de campanha (`docs/campana.md`) e os modelos de self-hosting (`deploy/selfhost/`) ficam no repo, sem mudança visível; as contas sociais, as capturas e o PDF de apresentação continuam sendo etapas de Faku.',
    },
  ],
  issues: [20, 11],
  where: {
    view: 'all',
    check: {
      es: 'En /press y /design, la sección de material descargable incluye banners y variantes Alt del logo además de los íconos de siempre.',
      en: 'On /press and /design, the downloadable material section includes banners and Alt logo variants in addition to the usual icons.',
      pt: 'Em /press e /design, a seção de material baixável inclui banners e variantes Alt do logo além dos ícones de sempre.',
    },
  },
}
