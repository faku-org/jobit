import type { ChangelogEntry } from '../changelog.ts'

/** v0.56.0 · El aura de las tarjetas ya no se apaga con Dark Reader */
export const entry: ChangelogEntry = {
  version: '0.56.0',
  audience: 'public',
  date: '2026-12-07',
  title: {
    es: 'El aura de las tarjetas se ve igual con Dark Reader',
    en: 'The card aura looks the same with Dark Reader',
    pt: 'A aura dos cartões fica igual com o Dark Reader',
  },
  summary: {
    es: 'Quien usa la extensión Dark Reader veía apagado el aura de "Para vos" y los demás degradados. JobIt ya tiene su propio modo oscuro, así que ahora le avisa a la extensión que no toque los colores.',
    en: 'People using the Dark Reader extension saw the "For you" aura and other gradients muted. JobIt already has its own dark mode, so it now tells the extension not to touch the colors.',
    pt: 'Quem usa a extensão Dark Reader via a aura de "Para você" e outros degradês apagados. O JobIt já tem seu próprio modo escuro, então agora avisa à extensão para não mexer nas cores.',
  },
  notes: [
    {
      es: '`web/index.html` suma `<meta name="darkreader-lock">`, la señal que Dark Reader respeta para no reescribir colores, degradados ni sombras de la página. No cambia nada para quien no usa la extensión.',
      en: '`web/index.html` adds `<meta name="darkreader-lock">`, the signal Dark Reader honors to avoid rewriting the page colors, gradients and shadows. Nothing changes for people not using the extension.',
      pt: '`web/index.html` ganha `<meta name="darkreader-lock">`, o sinal que o Dark Reader respeita para não reescrever cores, degradês e sombras da página. Nada muda para quem não usa a extensão.',
    },
  ],
  issues: [172],
  where: {
    view: 'all',
    check: {
      es: 'Con Dark Reader activado, abrí jobs.wefaber.net: las tarjetas "Para vos" mantienen el aura y sus colores.',
      en: 'With Dark Reader on, open jobs.wefaber.net: the "For you" cards keep their aura and colors.',
      pt: 'Com o Dark Reader ativado, abra jobs.wefaber.net: os cartões "Para você" mantêm a aura e as cores.',
    },
  },
}
