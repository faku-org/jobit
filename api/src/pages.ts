import { CATEGORIES, categoryLabel } from '@jobit/worker/categories'
import {
  JOB_TYPE_LABEL,
  LEVEL_LABEL,
  SOURCE_LABEL,
  WORK_MODE_LABEL,
} from '@jobit/worker/labels'
import { lawUrl, normalizeDescription } from '@jobit/worker/description-text'
import { ROLES, roleOf } from '@jobit/worker/roles'
import { type PlaceState, directionsUrl, placeState, uberUrl } from './place.ts'
import type { ContentItem } from '@jobit/worker/content/types'
import { type MarketReport, buildMarketReport } from './market.ts'
import { loadFeed, lookupJob } from './feed.ts'
import type { Service } from './services.ts'
import type { Job, JobsFile } from './types.ts'

/**
 * Las páginas que un buscador puede leer sin ejecutar JavaScript.
 *
 * La app es una sola URL con query params, así que un scraper de WhatsApp o
 * LinkedIn solo ve la portada, y Google con suerte ve "Bienvenido a JobIt". Acá
 * cada cosa que se busca con intención alta tiene su dirección con contenido
 * real: la ficha de una oferta, el mercado, y los agregados por rubro,
 * departamento y puesto.
 *
 * Son documentos sueltos, sin React: el mismo patrón que /terminos y
 * /privacidad. La app sigue siendo la experiencia; esto es lo que se indexa y lo
 * que se previsualiza cuando alguien comparte un enlace.
 */
const DEFAULT_ORIGIN = 'https://jobs.wefaber.net'

export const publicOrigin = (): string =>
  (process.env.PUBLIC_ORIGIN ?? DEFAULT_ORIGIN).replace(/\/+$/, '')

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

/**
 * Los tokens de `DESIGN.md` / `web/src/index.css`, copiados como propiedades
 * CSS: los mismos nombres, claro por defecto y oscuro con `prefers-color-scheme`
 * (estas páginas no llevan el script del tema de la app). Dos valores no son los
 * de la app: `--muted` y `--soft` salen del `ink` con menos blanco, porque a
 * 55 % no llegan a AA (4,5:1) sobre `mist`, y el enlace va en `ink` y subrayado
 * (el `brand` sobre blanco da 3:1).
 */
/**
 * Tokens de `web/src/theme.css`, en hex. Los que la app saca de un `color-mix`
 * (muted, soft, faint) se calculan con la misma mezcla en sRGB contra blanco, así
 * lo que muestra `/design` son los números de la app y no una copia a mano.
 */
export type Token =
  | 'mist'
  | 'surface'
  | 'sky'
  | 'brand'
  | 'ink'
  | 'panel'
  | 'onpanel'
  | 'wash'
  | 'link'
  | 'muted'
  | 'soft'
  | 'faint'
  | 'danger'
  | 'dangerSolid'
  | 'ondanger'

const channels = (hex: string): [number, number, number] => {
  const digits = hex.replace('#', '')
  return [0, 2, 4].map((i) => parseInt(digits.slice(i, i + 2), 16)) as [
    number,
    number,
    number,
  ]
}

/** `color-mix(in srgb, hex <share>, #fff)`: la mezcla de la app, en hex. */
export const mixWhite = (hex: string, share: number): string =>
  `#${channels(hex)
    .map((c) =>
      Math.round(c * share + 255 * (1 - share))
        .toString(16)
        .padStart(2, '0'),
    )
    .join('')}`

export const LIGHT: Record<Token, string> = {
  mist: '#e3f2fd',
  surface: '#ffffff',
  sky: '#90caf9',
  brand: '#2196f3',
  ink: '#0d47a1',
  panel: '#0d47a1',
  onpanel: '#ffffff',
  wash: '#e3f2fd',
  link: '#1565c0',
  muted: mixWhite('#0d47a1', 0.86),
  soft: mixWhite('#0d47a1', 0.94),
  faint: mixWhite('#0d47a1', 0.8),
  danger: '#b91c1c',
  dangerSolid: '#b91c1c',
  ondanger: '#ffffff',
}

export const DARK: Record<Token, string> = {
  mist: '#0a1220',
  surface: '#111c2e',
  sky: '#3e6fa3',
  brand: '#4c9ffe',
  ink: '#eef3f8',
  panel: '#17243a',
  onpanel: '#e6effb',
  wash: '#133152',
  link: '#4c9ffe',
  muted: '#c5ced8',
  soft: '#d8e0e8',
  faint: '#9aa6b4',
  danger: '#fca5a5',
  dangerSolid: '#ef4444',
  ondanger: '#450a0a',
}

/** `#0d47a1` → `--ink:#0d47a1;` y así con cada token (`dangerSolid` → `--danger-solid`). */
const tokenVars = (tokens: Record<Token, string>): string =>
  Object.entries(tokens)
    .map(
      ([name, value]) =>
        `--${name.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`)}:${value};`,
    )
    .join('')

const LIGHT_VARS = `${tokenVars(LIGHT)}--line:color-mix(in srgb,var(--ink) 10%,transparent);--edge:color-mix(in srgb,var(--sky) 55%,transparent);--sh-card:0 2px 10px rgba(13,71,161,.08);--sh-panel:0 8px 30px rgba(13,71,161,.28);--sh-hairline:0 1px 2px rgba(13,71,161,.06);--sh-match:0 4px 20px rgba(33,150,243,.14);`
const DARK_VARS = `${tokenVars(DARK)}--line:color-mix(in srgb,var(--ink) 12%,transparent);--edge:color-mix(in srgb,var(--sky) 70%,transparent);--sh-card:0 2px 10px rgba(6,16,36,.48);--sh-panel:0 8px 30px rgba(6,16,36,.58);--sh-hairline:0 1px 2px rgba(6,16,36,.4);--sh-match:0 4px 20px rgba(76,159,254,.22);`

const STYLE = `
:root { color-scheme: light dark; ${LIGHT_VARS} }
[data-theme='dark'] { color-scheme: dark; ${DARK_VARS} }
/* Sin script (o antes de que corra): el sistema decide. Con script, data-theme manda. */
@media (prefers-color-scheme: dark) { :root:not([data-theme='light']) { color-scheme: dark; ${DARK_VARS} } }
/* Alto contraste de Preferencias (o prefers-contrast: more). Mismos nombres, valores más fuertes. */
[data-contrast='more'] { --ink:#06265f; --sky:#5b8fcb; --brand:#0b57c4; --link:#0b57c4; --muted:color-mix(in srgb,var(--ink) 88%,#fff); --soft:color-mix(in srgb,var(--ink) 94%,#fff); --faint:color-mix(in srgb,var(--ink) 72%,#fff); --line:color-mix(in srgb,var(--ink) 40%,transparent); --edge:var(--sky); }
[data-contrast='more'][data-theme='dark'] { --mist:#050b16; --sky:#7fb0ea; --brand:#8cc0ff; --ink:#ffffff; --muted:#e6edf5; --soft:#f0f4f9; --faint:#cbd5e1; --link:#8cc0ff; --surface:#0b1626; --panel:#12233d; --onpanel:#ffffff; --edge:var(--sky); }
/* Escala de Preferencias: el tamaño de la raíz escala todo lo que va en rem. */
html[data-scale='90'] { font-size:90%; }
html[data-scale='115'] { font-size:115%; }
html[data-scale='130'] { font-size:130%; }
* { box-sizing:border-box; }
html { -webkit-text-size-adjust:100%; }
body { margin:0; background:var(--mist); color:var(--ink); font:1rem/1.6 -apple-system,BlinkMacSystemFont,"SF Pro Text","Segoe UI",system-ui,sans-serif; -webkit-font-smoothing:antialiased; }
a { color:var(--link); text-decoration:underline; text-decoration-thickness:1px; text-underline-offset:.2em; }
code { white-space:nowrap; }
a:hover { text-decoration-thickness:2px; }
a:focus-visible, button:focus-visible { outline:3px solid var(--brand); outline-offset:2px; border-radius:.375rem; }
.skip { position:absolute; left:-999px; top:0; background:var(--panel); color:var(--onpanel); padding:.6rem 1rem; z-index:10; }
.skip:focus { left:.5rem; top:.5rem; }
.wrap { max-width:44rem; margin:0 auto; padding:1.25rem 1rem 4rem; }
header.brand { display:flex; align-items:center; gap:.6rem; padding:.85rem 1rem; background:var(--surface); border-bottom:1px solid var(--edge); }
header.brand a.logo { font-weight:700; font-size:1.05rem; text-decoration:none; letter-spacing:-.01em; }
header.brand .muted { margin-left:auto; }
h1 { font-size:1.5rem; line-height:1.25; letter-spacing:-.02em; margin:1.25rem 0 .5rem; }
h2 { font-size:1.1rem; line-height:1.3; letter-spacing:-.01em; margin:2rem 0 .5rem; }
h3 { font-size:.95rem; margin:1.25rem 0 .25rem; }
p { color:var(--ink); margin:.6rem 0; }
.muted { color:var(--muted); font-size:.875rem; }
.i { flex:none; vertical-align:-.15em; }
.chips { display:flex; flex-wrap:wrap; gap:.4rem; margin:.75rem 0 1rem; }
.chip { display:inline-flex; align-items:center; gap:.375rem; border-radius:999px; padding:.25rem .65rem; font-size:.75rem; font-weight:500; background:var(--wash); color:var(--muted); }
.chip.hot { background:color-mix(in srgb,var(--sky) 40%,transparent); color:var(--ink); }
.chip.on { background:color-mix(in srgb,var(--brand) 15%,transparent); color:var(--ink); }
.cta, .btn { display:inline-flex; align-items:center; justify-content:center; gap:.4rem; background:var(--panel); color:var(--onpanel); font-weight:600; font-size:.9rem; text-decoration:none; border-radius:.75rem; padding:.7rem 1.1rem; margin:.5rem .5rem .5rem 0; border:1px solid var(--panel); }
/* Hover oscurece el panel y conserva --onpanel: el texto blanco sobre --brand daba ~3:1. */
.cta:hover, .btn:hover { background:color-mix(in srgb,var(--panel) 85%,#000); border-color:color-mix(in srgb,var(--panel) 85%,#000); color:var(--onpanel); text-decoration:none; }
.cta.ghost, .btn.ghost { background:var(--surface); color:var(--ink); border-color:var(--sky); }
.cta.ghost:hover, .btn.ghost:hover { background:var(--mist); border-color:var(--brand); color:var(--ink); }
.btn.danger { background:var(--danger-solid); border-color:var(--danger-solid); color:var(--ondanger); }
.btn.danger:hover { background:color-mix(in srgb,var(--danger-solid) 85%,#000); border-color:color-mix(in srgb,var(--danger-solid) 85%,#000); color:var(--ondanger); }
/* Sobre la isla (panel) el botón lleno se invierte: onpanel de fondo, panel de letra. */
.island .btn { background:var(--onpanel); border-color:var(--onpanel); color:var(--panel); }
.island .btn:hover { background:color-mix(in srgb,var(--onpanel) 85%,var(--panel)); border-color:color-mix(in srgb,var(--onpanel) 85%,var(--panel)); color:var(--panel); }
.island .btn.ghost { background:transparent; border-color:color-mix(in srgb,var(--onpanel) 55%,transparent); color:var(--onpanel); }
.island .btn.ghost:hover { background:color-mix(in srgb,var(--onpanel) 14%,transparent); border-color:var(--onpanel); color:var(--onpanel); }
ul.jobs { list-style:none; padding:0; margin:1rem 0; }
ul.jobs li { border-top:1px solid var(--line); padding:.9rem 0; }
ul.jobs a { font-weight:600; }
ul.jobs .where { color:var(--muted); font-size:.875rem; }
table { width:100%; border-collapse:collapse; font-size:.9rem; }
td,th { text-align:left; padding:.4rem .5rem; border-bottom:1px solid var(--line); }
footer { border-top:1px solid var(--edge); background:var(--surface); padding:1.5rem 1rem 2rem; }
footer .groups { display:grid; gap:1.25rem 2rem; grid-template-columns:repeat(auto-fit,minmax(min(100%,11rem),1fr)); max-width:64rem; margin:0 auto; }
footer .groups p { margin:0 0 .4rem; font-size:.75rem; font-weight:600; letter-spacing:.06em; text-transform:uppercase; color:var(--muted); }
footer .groups ul { list-style:none; margin:0; padding:0; display:grid; gap:.35rem; font-size:.875rem; }
footer .groups a { color:var(--ink); }

/* Las páginas de marca (/design, /press, /investors, /contacto, /publicar): una
   isla de cabecera, una barra de páginas y secciones en grillas de tarjetas. */
.wrap.wide { max-width:64rem; }
.island { position:relative; background:var(--panel); color:var(--onpanel); border-radius:1rem; box-shadow:var(--sh-panel); padding:1.5rem 1.25rem 1.75rem; margin-top:1rem; }
.island h1 { color:var(--onpanel); font-size:1.75rem; line-height:1.15; letter-spacing:-.025em; margin:.25rem 0 .6rem; }
.island p { color:var(--onpanel); }
.island a { color:var(--onpanel); }
.island .lede { color:color-mix(in srgb,var(--onpanel) 88%,transparent); }
.island .ctas { display:flex; flex-wrap:wrap; gap:.25rem .5rem; margin-top:1rem; }
.island .ctas .btn { margin:.25rem 0; }
.eyebrow { margin:0; font-size:.75rem; font-weight:600; letter-spacing:.06em; text-transform:uppercase; color:var(--muted); }
.island .eyebrow { color:color-mix(in srgb,var(--onpanel) 78%,transparent); }
.lede { font-size:1.0625rem; line-height:1.5; color:var(--soft); max-width:42rem; margin:.5rem 0 0; }
.subnav { margin:1rem 0 0; }
.subnav ul { display:flex; gap:.4rem; overflow-x:auto; list-style:none; margin:0; padding:.2rem .1rem .4rem; scrollbar-width:thin; }
.subnav a { flex:none; display:inline-flex; align-items:center; min-height:2.5rem; padding:.4rem .95rem; border-radius:999px; border:1px solid var(--edge); background:var(--surface); color:var(--ink); font-size:.875rem; font-weight:500; text-decoration:none; white-space:nowrap; }
.subnav a:hover { border-color:var(--brand); }
.subnav a[aria-current='page'] { background:var(--panel); border-color:var(--panel); color:var(--onpanel); font-weight:600; }
.sec { margin-top:2.25rem; }
.sec > .lede { margin-top:.25rem; }
.grid { display:grid; gap:.75rem; grid-template-columns:repeat(auto-fit,minmax(min(100%,16rem),1fr)); margin:1rem 0 0; }
.grid.two { grid-template-columns:repeat(auto-fit,minmax(min(100%,20rem),1fr)); }
.prose { max-width:70ch; }
.card { background:var(--surface); border:1px solid var(--edge); border-radius:1rem; box-shadow:var(--sh-card); padding:1rem 1.1rem; margin:0; }
.card h3 { margin:0 0 .35rem; font-size:1rem; }
.card p { margin:.35rem 0 0; color:var(--soft); font-size:.9375rem; }
.card .i { color:var(--brand); }
.card .head { display:flex; align-items:center; gap:.5rem; }
.card .more { display:inline-flex; align-items:center; gap:.35rem; margin-top:.6rem; font-weight:600; font-size:.9rem; }
.card.tinted { background:var(--mist); }
.num { flex:none; display:grid; place-items:center; width:2rem; height:2rem; border-radius:999px; background:var(--panel); color:var(--onpanel); font-weight:600; font-size:.875rem; font-variant-numeric:tabular-nums; }
.tag { display:inline-flex; align-items:center; border-radius:999px; padding:.15rem .6rem; font-size:.75rem; font-weight:600; background:var(--wash); color:var(--ink); }
.chip.pass { background:var(--wash); color:var(--ink); border:1px solid var(--edge); }
.chip.fail { background:var(--surface); color:var(--danger); border:1px solid var(--danger); }
.pull { margin:1.25rem 0 0; padding:.9rem 1.1rem; border-radius:1rem; background:color-mix(in srgb,var(--onpanel) 10%,transparent); }
.pull p { font-size:1.375rem; line-height:1.35; letter-spacing:-.01em; font-weight:500; margin:0; color:var(--ink); }
.quote { padding:.8rem 1rem; margin:1rem 0; color:var(--soft); background:var(--wash); border-radius:1rem; }
.facts { display:grid; gap:.75rem; grid-template-columns:repeat(auto-fit,minmax(min(100%,14rem),1fr)); margin:1rem 0 0; }
.facts > div { background:var(--surface); border:1px solid var(--edge); border-radius:1rem; padding:.9rem 1rem; box-shadow:var(--sh-card); }
.facts dt { font-size:.75rem; font-weight:600; letter-spacing:.06em; text-transform:uppercase; color:var(--muted); }
.facts dd { margin:.25rem 0 0; font-size:.9375rem; color:var(--ink); }
.swatches { display:grid; grid-template-columns:repeat(auto-fit,minmax(min(100%,13rem),1fr)); gap:.75rem; margin:1rem 0 0; }
.swatch { border:1px solid var(--edge); border-radius:1rem; overflow:hidden; background:var(--surface); box-shadow:var(--sh-card); margin:0; }
.swatch .pig { display:grid; grid-template-columns:1fr 1fr; height:4.5rem; border-bottom:1px solid var(--line); }
.swatch .pig i { display:block; }
.swatch .who { padding:.65rem .8rem .8rem; }
.swatch .who b { display:block; font-size:.9375rem; }
.swatch .who span.role { display:block; font-size:.8125rem; color:var(--soft); line-height:1.4; margin-top:.15rem; }
.swatch dl { display:grid; grid-template-columns:auto 1fr; gap:.1rem .5rem; margin:.5rem 0 0; font-size:.75rem; font-variant-numeric:tabular-nums; }
.swatch dt { color:var(--muted); }
.swatch dd { margin:0; font-weight:600; }
.sample { margin:.5rem 0 0; padding:.4rem .55rem; border-radius:.5rem; background:var(--mist); font-size:.875rem; }
.spec { margin:0; }
.spec-row { display:flex; flex-wrap:wrap; align-items:center; gap:.75rem 1.25rem; padding:.75rem 0; border-top:1px solid var(--line); }
.spec-row:first-child { border-top:0; }
.spec-row .meta { min-width:9rem; font-size:.8125rem; color:var(--muted); font-variant-numeric:tabular-nums; }
.radius-box { width:6rem; height:4rem; background:var(--surface); border:1px solid var(--edge); }
.shadow-box { width:9rem; height:5rem; background:var(--surface); border-radius:1rem; display:grid; place-items:center; font-size:.8125rem; color:var(--soft); }
.table-wrap { overflow-x:auto; margin:1rem 0 0; border:1px solid var(--edge); border-radius:1rem; background:var(--surface); }
.table-wrap table { min-width:36rem; }
.table-wrap th, .table-wrap td { vertical-align:middle; }
.table-wrap thead th { font-size:.75rem; letter-spacing:.04em; text-transform:uppercase; color:var(--muted); font-weight:600; }
.table-wrap tr.no td:first-child { font-weight:600; }
.assets { display:grid; gap:.75rem; grid-template-columns:repeat(auto-fit,minmax(min(100%,13rem),1fr)); margin:1rem 0 0; }
.asset { margin:0; background:var(--surface); border:1px solid var(--edge); border-radius:1rem; box-shadow:var(--sh-card); overflow:hidden; display:flex; flex-direction:column; }
.asset .frame { display:grid; place-items:center; height:8.5rem; background:var(--mist); border-bottom:1px solid var(--line); padding:1rem; }
.asset .frame img { max-width:100%; max-height:100%; width:auto; height:auto; }
.asset figcaption { padding:.7rem .85rem .85rem; display:grid; gap:.25rem; }
.asset figcaption b { font-size:.9375rem; }
.asset figcaption span { font-size:.8125rem; color:var(--soft); }
.asset figcaption a { font-weight:600; font-size:.875rem; display:inline-flex; align-items:center; gap:.35rem; margin-top:.3rem; }
.specimen-btns { display:flex; flex-wrap:wrap; gap:.5rem; align-items:center; }
.specimen-btns .btn, .specimen-btns .cta { margin:0; }
.motion-table td { vertical-align:top; }
.check-list { list-style:none; margin:.5rem 0 0; padding:0; display:grid; gap:.5rem; }
.check-list li { display:flex; gap:.6rem; align-items:flex-start; color:var(--ink); }
.check-list .i { margin-top:.2rem; color:var(--brand); }
.do-dont { display:grid; gap:.75rem; grid-template-columns:repeat(auto-fit,minmax(min(100%,18rem),1fr)); margin:1rem 0 0; }
.do-dont .yes, .do-dont .no { border-radius:1rem; padding:.85rem 1rem; background:var(--surface); border:1px solid var(--edge); }
.do-dont .no { border-color:var(--danger); }
.do-dont b { display:block; margin-bottom:.35rem; }
.do-dont .yes b { color:var(--ink); }
.do-dont .no b { color:var(--danger); }
.sample.ink { color:var(--ink); background:var(--surface); }
.sample.brand-no { color:var(--brand); background:var(--surface); }
.card-link { display:block; text-decoration:none; color:inherit; }
.card-link:hover { border-color:var(--brand); }
.card-link strong { text-decoration:underline; text-decoration-thickness:1px; text-underline-offset:.2em; }
ol.grid, ul.grid { list-style:none; padding:0; }
.island .pull p { color:var(--onpanel); font-size:1.5rem; }
@media (min-width:48rem) { .island .pull p { font-size:2rem; } }
.island h2 { color:var(--onpanel); font-size:1.5rem; margin:.25rem 0 .5rem; }
.sp { margin-top:.35rem; }
.island .sec { margin-top:0; }

/* La ficha de una oferta: el mismo orden que el modal de la app. */
.back { display:inline-flex; align-items:center; gap:.4rem; font-size:.875rem; font-weight:500; }
.sheet { background:var(--surface); border:1px solid var(--edge); border-radius:1.5rem; box-shadow:var(--sh-card); padding:1.25rem 1.1rem 1.5rem; margin-top:.75rem; }
.sheet h1 { margin-top:0; font-size:1.375rem; }
.sheet .byline { display:flex; flex-wrap:wrap; gap:.25rem 1rem; color:var(--soft); font-size:.9rem; margin:.4rem 0 0; }
.sheet .byline span { display:inline-flex; align-items:center; gap:.4rem; }
.sheet .byline .i, .sheet h2 .i { color:var(--brand); }
.sheet .chips { margin:1rem 0 0; }
.facts { display:grid; gap:.6rem; margin:1.1rem 0 0; grid-template-columns:repeat(auto-fit,minmax(min(100%,12.5rem),1fr)); }
.fact { display:flex; gap:.7rem; align-items:flex-start; border:1px solid var(--edge); background:var(--mist); border-radius:1rem; padding:.7rem .85rem; }
.fact .i { margin-top:.15rem; color:var(--brand); }
.fact dl { margin:0; min-width:0; }
.fact dt { font-size:.7rem; font-weight:600; letter-spacing:.06em; text-transform:uppercase; color:var(--muted); }
.fact dd { margin:.1rem 0 0; font-weight:600; font-size:1rem; font-variant-numeric:tabular-nums; }
.fact dd small { display:block; font-weight:400; font-size:.8rem; color:var(--soft); }
.fact.urgent { border-color:var(--ink); }
.sec { margin-top:1.75rem; }
#job-fit:not(:empty) { margin-top:1.25rem; }
.fact.place dd { font-size:.9375rem; line-height:1.4; }
.fact.place { display:grid; grid-template-columns:auto minmax(0,1fr); column-gap:.7rem; }
.fact.place:has(.place-map:not([hidden])) { grid-column:1 / -1; }
.fact.place dd.none { font-weight:400; color:var(--muted); }
.acts { display:flex; flex-wrap:wrap; gap:.4rem .5rem; margin-top:.6rem; font-weight:500; }
.act { display:inline-flex; align-items:center; gap:.35rem; min-height:2.25rem; font:inherit; font-size:.8125rem; font-weight:500; padding:.3rem .75rem; border-radius:999px; border:1px solid var(--edge); background:var(--surface); color:var(--ink); text-decoration:none; cursor:pointer; }
.act:hover { border-color:var(--brand); }
.place-map { grid-column:1 / -1; min-width:0; margin-top:.6rem; }
.place-map[hidden] { display:none; }
.fact dd small[hidden] { display:none; }
.sec > h2 { margin:0 0 .6rem; font-size:.75rem; font-weight:600; letter-spacing:.06em; text-transform:uppercase; color:var(--muted); display:flex; align-items:center; gap:.45rem; }
.rich h3 { margin:1.25rem 0 .4rem; padding-left:.7rem; border-left:3px solid var(--brand); font-size:.9375rem; line-height:1.35; letter-spacing:-.005em; }
.rich h3:first-child { margin-top:0; }
.rich p { margin:.6rem 0 0; color:var(--soft); line-height:1.7; }
.rich ul.bullets { list-style:none; margin:.6rem 0 0; padding:0; display:grid; gap:.4rem; }
.rich ul.bullets li { display:flex; gap:.65rem; color:var(--soft); line-height:1.6; }
.rich ul.bullets li::before { content:""; flex:none; width:.375rem; height:.375rem; margin-top:.6rem; border-radius:999px; background:var(--brand); }
.rich dl.fields { margin:.7rem 0 0; padding:.7rem .85rem; border-radius:.75rem; background:var(--mist); display:grid; gap:0 .75rem; }
@media (min-width:30rem) { .rich dl.fields { grid-template-columns:auto 1fr; gap:.45rem .75rem; align-items:center; } .rich dl.fields dt { text-align:right; } }
.rich dl.fields dt { font-size:.75rem; font-weight:500; color:var(--muted); }
.rich dl.fields dd { margin:0; font-size:.875rem; color:var(--soft); }
@media (max-width:29.99rem) { .rich dl.fields dd { margin-bottom:.55rem; } }
.req { border:1px solid var(--brand); background:color-mix(in srgb,var(--brand) 6%,var(--surface)); border-radius:1rem; padding:1rem 1rem 1.1rem; }
.req > h2 { color:var(--ink); }
.req .rich h3 { font-size:.85rem; border-left-color:var(--ink); }
ul.checks { list-style:none; margin:.4rem 0 0; padding:0; display:grid; gap:.55rem; }
ul.checks li { display:flex; gap:.65rem; align-items:flex-start; color:var(--ink); line-height:1.55; font-size:.9375rem; }
ul.checks .tick { flex:none; display:grid; place-items:center; width:1.35rem; height:1.35rem; margin-top:.1rem; border-radius:999px; background:var(--panel); color:var(--onpanel); }
@media (prefers-color-scheme: dark) { ul.checks .tick { background:var(--brand); color:var(--mist); } }
/* Desenfoque escalonado detrás del botón: cinco capas con más blur hacia abajo,
   cada una enmascarada en su franja, para que el texto se vaya borrando sin un
   corte. Sin backdrop-filter queda el degradado de color. */
.apply-zone { position:sticky; bottom:0; z-index:5; margin:1.25rem -1.1rem -1.5rem; padding:3.5rem 1.1rem .75rem; pointer-events:none; border-radius:0 0 1.5rem 1.5rem; background:linear-gradient(to bottom,transparent,color-mix(in srgb,var(--surface) 80%,transparent)); }
.apply-zone i { position:absolute; inset:0; pointer-events:none; border-radius:inherit; }
.apply-zone i:nth-child(1) { -webkit-backdrop-filter:blur(1px); backdrop-filter:blur(1px); -webkit-mask-image:linear-gradient(to bottom,rgba(0,0,0,0) 0%,#000 12.5%,#000 25%,rgba(0,0,0,0) 37.5%); mask-image:linear-gradient(to bottom,rgba(0,0,0,0) 0%,#000 12.5%,#000 25%,rgba(0,0,0,0) 37.5%); }
.apply-zone i:nth-child(2) { -webkit-backdrop-filter:blur(2px); backdrop-filter:blur(2px); -webkit-mask-image:linear-gradient(to bottom,rgba(0,0,0,0) 12.5%,#000 25%,#000 37.5%,rgba(0,0,0,0) 50%); mask-image:linear-gradient(to bottom,rgba(0,0,0,0) 12.5%,#000 25%,#000 37.5%,rgba(0,0,0,0) 50%); }
.apply-zone i:nth-child(3) { -webkit-backdrop-filter:blur(4px); backdrop-filter:blur(4px); -webkit-mask-image:linear-gradient(to bottom,rgba(0,0,0,0) 25%,#000 37.5%,#000 50%,rgba(0,0,0,0) 62.5%); mask-image:linear-gradient(to bottom,rgba(0,0,0,0) 25%,#000 37.5%,#000 50%,rgba(0,0,0,0) 62.5%); }
.apply-zone i:nth-child(4) { -webkit-backdrop-filter:blur(8px); backdrop-filter:blur(8px); -webkit-mask-image:linear-gradient(to bottom,rgba(0,0,0,0) 37.5%,#000 50%,#000 62.5%,rgba(0,0,0,0) 75%); mask-image:linear-gradient(to bottom,rgba(0,0,0,0) 37.5%,#000 50%,#000 62.5%,rgba(0,0,0,0) 75%); }
.apply-zone i:nth-child(5) { -webkit-backdrop-filter:blur(16px); backdrop-filter:blur(16px); -webkit-mask-image:linear-gradient(to bottom,rgba(0,0,0,0) 50%,#000 62.5%,#000 100%,rgba(0,0,0,0) 100%); mask-image:linear-gradient(to bottom,rgba(0,0,0,0) 50%,#000 62.5%,#000 100%,rgba(0,0,0,0) 100%); }
.apply { position:relative; pointer-events:auto; display:flex; flex-wrap:wrap; gap:.5rem; align-items:center; padding:.6rem; background:color-mix(in srgb,var(--surface) 92%,transparent); border:1px solid var(--edge); border-radius:1rem; box-shadow:var(--sh-panel); }
.apply .btn { margin:0; flex:1 1 9rem; }
.apply .btn.main { flex:2 1 12rem; }
.keep { margin-top:1.75rem; background:var(--panel); color:var(--onpanel); border:1px solid var(--edge); border-radius:1.5rem; padding:1.25rem 1.1rem; box-shadow:var(--sh-panel); }
.keep h2 { margin:0; font-size:1.15rem; color:var(--onpanel); }
.keep p { color:color-mix(in srgb,var(--onpanel) 85%,transparent); font-size:.9rem; }
.keep a { color:var(--onpanel); }
.keep .btn { background:var(--onpanel); color:var(--panel); border-color:var(--onpanel); margin:.25rem .5rem .25rem 0; }
.keep .btn:hover { background:var(--sky); border-color:var(--sky); color:#0a1220; }
.keep .btn.ghost { background:transparent; color:var(--onpanel); border-color:color-mix(in srgb,var(--onpanel) 55%,transparent); }
.keep .btn.ghost:hover { background:color-mix(in srgb,var(--onpanel) 14%,transparent); color:var(--onpanel); border-color:var(--onpanel); }
.keep ul { list-style:none; margin:.5rem 0 0; padding:0; display:flex; flex-wrap:wrap; gap:.4rem; }
.keep ul a { display:inline-flex; align-items:center; gap:.35rem; font-size:.8125rem; font-weight:500; padding:.3rem .7rem; border-radius:999px; background:color-mix(in srgb,var(--onpanel) 14%,transparent); }
.similar { margin-top:1.75rem; }
.similar > h2 { margin:0 0 .4rem; font-size:.75rem; font-weight:600; letter-spacing:.06em; text-transform:uppercase; color:var(--muted); }
.similar ul { list-style:none; margin:0; padding:0; display:grid; gap:.5rem; }
.similar li a { display:block; text-decoration:none; background:var(--surface); border:1px solid var(--edge); border-radius:1rem; padding:.75rem .9rem; box-shadow:var(--sh-card); }
.similar li a:hover { border-color:var(--brand); }
.similar li strong { display:block; font-size:.95rem; text-decoration:underline; text-underline-offset:.2em; text-decoration-thickness:1px; }
.similar li span { color:var(--muted); font-size:.8125rem; }
.source { margin-top:1.5rem; }
@media (prefers-reduced-motion:no-preference) { .btn, .cta, .subnav a, .card-link, .similar li a { transition:background-color .15s,border-color .15s; } }
/* Preferencias → Reducir movimiento (data-motion) suma a lo del sistema. */
[data-motion='reduce'] .btn, [data-motion='reduce'] .cta, [data-motion='reduce'] .subnav a, [data-motion='reduce'] .card-link, [data-motion='reduce'] .similar li a { transition:none; }
@media (max-width:47.99rem) { .island { border-radius:1rem; padding:1.25rem 1rem 1.5rem; } }
@media (min-width:48rem) { .island { border-radius:1.5rem; } .island h1 { font-size:2.5rem; } }
`

export interface PageMeta {
  title: string
  description: string
  path: string
  /** Uno o varios bloques JSON-LD: una ficha puede marcar el servicio y, con
   * el mismo proveedor, quién está atrás. */
  jsonLd?: Record<string, unknown> | Record<string, unknown>[] | null
}

export interface LayoutOptions {
  /** Páginas de marca: contenedor de 64rem en vez de la columna de lectura. */
  wide?: boolean
}

/**
 * Pinta el tema que eligió la persona (`jobit.prefs.v1`, igual que `web/index.html`)
 * antes del primer render. Sin esto una página de marca en tema oscuro parpadea
 * en claro. No hay CSP en `deploy/nginx.conf`, así que el script inline corre.
 */
const THEME_SCRIPT = `<script>try{var s=JSON.parse(localStorage.getItem('jobit.prefs.v1')||'{}'),d=s.display||{},r=document.documentElement,t=s.theme==='light'||s.theme==='dark'?s.theme:matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';r.dataset.theme=t;if([90,115,130].includes(d.scale))r.dataset.scale=String(d.scale);if(d.reduceMotion===true)r.dataset.motion='reduce';if(d.highContrast===true||matchMedia('(prefers-contrast: more)').matches)r.dataset.contrast='more';}catch(e){}</script>`

export function layout(
  meta: PageMeta,
  body: string,
  options: LayoutOptions = {},
): string {
  const origin = publicOrigin()
  const url = `${origin}${meta.path}`
  const blocks = meta.jsonLd
    ? Array.isArray(meta.jsonLd)
      ? meta.jsonLd
      : [meta.jsonLd]
    : []
  const jsonLd = blocks
    // `<` escapado: un nombre con `</script>` no puede cerrar el bloque.
    .map(
      (block) =>
        `<script type="application/ld+json">${JSON.stringify(block).replace(/</g, '\\u003c')}</script>`,
    )
    .join('')

  return `<!doctype html>
<html lang="es-UY">
<head>
<meta charset="utf-8"/>
<meta name="viewport" content="width=device-width, initial-scale=1.0"/>
<title>${escapeHtml(meta.title)}</title>
<meta name="description" content="${escapeHtml(meta.description)}"/>
<link rel="canonical" href="${escapeHtml(url)}"/>
<meta name="robots" content="index, follow, max-image-preview:large"/>
<meta property="og:type" content="website"/>
<meta property="og:site_name" content="JobIt"/>
<meta property="og:locale" content="es_UY"/>
<meta property="og:url" content="${escapeHtml(url)}"/>
<meta property="og:title" content="${escapeHtml(meta.title)}"/>
<meta property="og:description" content="${escapeHtml(meta.description)}"/>
<meta property="og:image" content="${escapeHtml(origin)}/og.png"/>
<meta name="twitter:card" content="summary_large_image"/>
<meta name="twitter:title" content="${escapeHtml(meta.title)}"/>
<meta name="twitter:description" content="${escapeHtml(meta.description)}"/>
<link rel="icon" type="image/png" href="/logo.png"/>
${THEME_SCRIPT}
${jsonLd}
<style>${STYLE}</style>
</head>
<body>
<a class="skip" href="#main">Ir al contenido</a>
<header class="brand"><a class="logo" href="${escapeHtml(origin)}/">JobIt</a><span class="muted">Ofertas de trabajo en Uruguay</span></header>
<main class="wrap${options.wide ? ' wide' : ''}" id="main">
${body}
</main>
<footer>
<div class="groups">
<nav aria-label="JobIt">
<p>JobIt</p>
<ul>
<li><a href="${escapeHtml(origin)}/">Buscar ofertas</a></li>
<li><a href="${escapeHtml(origin)}/mercado">Mercado</a></li>
<li><a href="${escapeHtml(origin)}/publicar">Publicar ofertas</a></li>
</ul>
</nav>
<nav aria-label="WeFaber">
<p>WeFaber</p>
<ul>
<li><a href="${escapeHtml(origin)}/design">Diseño</a></li>
<li><a href="${escapeHtml(origin)}/press">Prensa</a></li>
<li><a href="${escapeHtml(origin)}/investors">Inversores y alianzas</a></li>
<li><a href="${escapeHtml(origin)}/contacto">Contacto</a></li>
</ul>
</nav>
<nav aria-label="Legal">
<p>Legal</p>
<ul>
<li><a href="${escapeHtml(origin)}/terminos">Términos</a></li>
<li><a href="${escapeHtml(origin)}/privacidad">Privacidad</a></li>
</ul>
</nav>
</div>
</footer>
</body>
</html>`
}

const htmlResponse = (body: string, status = 200): Response =>
  new Response(body, {
    status,
    headers: { 'content-type': 'text/html; charset=utf-8' },
  })

const dateLabel = (value: string | null): string => {
  if (!value) return ''
  const parsed = Date.parse(value)
  if (Number.isNaN(parsed)) return ''
  return new Date(parsed).toLocaleDateString('es-UY', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

const salaryLabel = (job: Job): string => {
  if (!job.salary) return ''
  const { min, max, currency } = job.salary
  if (min === null && max === null) return ''
  const format = (value: number): string =>
    new Intl.NumberFormat('es-UY').format(value)
  const range =
    min !== null && max !== null
      ? `${format(min)} – ${format(max)}`
      : format((min ?? max) as number)
  return `${range} ${currency} por mes`
}

/**
 * Una oferta marcada como propia solo cuando vive acá: es el caso en el que
 * Google acepta —y premia— un `JobPosting`. Si enlaza a otro lado, marcarla
 * sería lo que sanciona a los agregadores, así que no se marca.
 */
export const isNativeOffer = (job: Job): boolean =>
  job.source === 'jobit' && job.apply_url.trim() === ''

const EMPLOYMENT_TYPE: Record<string, string> = {
  full_time: 'FULL_TIME',
  part_time: 'PART_TIME',
  internship: 'INTERN',
}

export function jobPostingLd(job: Job): Record<string, unknown> | null {
  if (!isNativeOffer(job)) return null

  const address = {
    '@type': 'PostalAddress',
    addressLocality: job.city ?? job.department ?? 'Montevideo',
    addressRegion: job.department ?? '',
    addressCountry: 'UY',
  }

  const ld: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'JobPosting',
    title: job.title,
    description: job.description || job.requirements || job.title,
    datePosted: job.date_posted.slice(0, 10),
    hiringOrganization: {
      '@type': 'Organization',
      name: job.company ?? 'JobIt',
      ...(job.company_url ? { sameAs: job.company_url } : {}),
    },
    jobLocation: { '@type': 'Place', address },
    directApply: true,
    url: `${publicOrigin()}/empleo/${encodeURIComponent(job.id)}`,
  }

  if (job.closes_at) ld.validThrough = `${job.closes_at}T23:59:59-03:00`
  const employmentType = job.job_type
    ? EMPLOYMENT_TYPE[job.job_type]
    : undefined
  if (employmentType) ld.employmentType = employmentType

  if (job.salary) {
    ld.baseSalary = {
      '@type': 'MonetaryAmount',
      currency: job.salary.currency || 'UYU',
      value: {
        '@type': 'QuantitativeValue',
        ...(job.salary.min !== null ? { minValue: job.salary.min } : {}),
        ...(job.salary.max !== null ? { maxValue: job.salary.max } : {}),
        unitText: 'MONTH',
      },
    }
  }

  return ld
}

/**
 * Íconos de Lucide (ISC), copiados como SVG en línea: la ficha es HTML sin JS y
 * Lucide es el único set de la casa (`DESIGN.md`, "Iconografía").
 */
const ICON = {
  building:
    '<path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z"/><path d="M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2"/><path d="M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2"/><path d="M10 6h4"/><path d="M10 10h4"/><path d="M10 14h4"/><path d="M10 18h4"/>',
  pin: '<path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/>',
  clock:
    '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16.5 12"/>',
  tag: '<path d="M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z"/><circle cx="7.5" cy="7.5" r=".5" fill="currentColor"/>',
  wallet:
    '<path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1"/><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"/>',
  hourglass:
    '<path d="M5 22h14"/><path d="M5 2h14"/><path d="M17 22v-4.172a2 2 0 0 0-.586-1.414L12 12l-4.414 4.414A2 2 0 0 0 7 17.828V22"/><path d="M7 2v4.172a2 2 0 0 0 .586 1.414L12 12l4.414-4.414A2 2 0 0 0 17 6.172V2"/>',
  laptop:
    '<path d="M20 16V7a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v9m16 0H4m16 0 1.28 2.55a1 1 0 0 1-.9 1.45H3.62a1 1 0 0 1-.9-1.45L4 16"/>',
  cap: '<path d="M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0z"/><path d="M22 10v6"/><path d="M6 12.5V16a6 3 0 0 0 12 0v-3.5"/>',
  sparkles:
    '<path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z"/><path d="M20 3v4"/><path d="M22 5h-4"/><path d="M4 17v2"/><path d="M5 18H3"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  checks:
    '<path d="m3 17 2 2 4-4"/><path d="m3 7 2 2 4-4"/><path d="M13 6h8"/><path d="M13 12h8"/><path d="M13 18h8"/>',
  out: '<path d="M7 7h10v10"/><path d="M7 17 17 7"/>',
  back: '<path d="m12 19-7-7 7-7"/><path d="M19 12H5"/>',
  next: '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
  search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
  dashboard:
    '<rect width="7" height="9" x="3" y="3" rx="1"/><rect width="7" height="5" x="14" y="3" rx="1"/><rect width="7" height="9" x="14" y="12" rx="1"/><rect width="7" height="5" x="3" y="16" rx="1"/>',
  chart:
    '<path d="M3 3v16a2 2 0 0 0 2 2h16"/><path d="M18 17V9"/><path d="M13 17V5"/><path d="M8 17v-3"/>',
  briefcase:
    '<path d="M16 20V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/><rect width="20" height="14" x="2" y="6" rx="2"/>',
  mail: '<path d="m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7"/><rect x="2" y="4" width="20" height="16" rx="2"/>',
  newspaper:
    '<path d="M15 18h-5"/><path d="M18 14h-8"/><path d="M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-4 0v-9a2 2 0 0 1 2-2h2"/><rect width="8" height="4" x="10" y="6" rx="1"/>',
  handshake:
    '<path d="m11 17 2 2a1 1 0 1 0 3-3"/><path d="m14 14 2.5 2.5a1 1 0 1 0 3-3l-3.88-3.88a3 3 0 0 0-4.24 0l-.88.88a1 1 0 1 1-3-3l2.81-2.81a5.79 5.79 0 0 1 7.06-.87l.47.28a2 2 0 0 0 1.42.25L21 4"/><path d="m21 3 1 11h-2"/><path d="M3 3 2 14l6.5 6.5a1 1 0 1 0 3-3"/><path d="M3 4h8"/>',
  shieldCheck:
    '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/>',
  palette:
    '<path d="M12 22a1 1 0 0 1 0-20 10 9 0 0 1 10 9 5 5 0 0 1-5 5h-2.25a1.75 1.75 0 0 0-1.4 2.8l.3.4a1.75 1.75 0 0 1-1.4 2.8z"/><circle cx="13.5" cy="6.5" r=".5" fill="currentColor"/><circle cx="17.5" cy="10.5" r=".5" fill="currentColor"/><circle cx="6.5" cy="12.5" r=".5" fill="currentColor"/><circle cx="8.5" cy="7.5" r=".5" fill="currentColor"/>',
  type: '<path d="M12 4v16"/><path d="M4 7V5a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1v2"/><path d="M9 20h6"/>',
  layers:
    '<path d="M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z"/><path d="M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12"/><path d="M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17"/>',
  download:
    '<path d="M12 15V3"/><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/>',
  image:
    '<rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/>',
  globe:
    '<circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/>',
  lock: '<rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
  plug: '<path d="M12 22v-5"/><path d="M15 8V2"/><path d="M17 8a1 1 0 0 1 1 1v4a4 4 0 0 1-4 4h-4a4 4 0 0 1-4-4V9a1 1 0 0 1 1-1z"/><path d="M9 8V2"/>',
  circleCheck: '<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>',
  megaphone:
    '<path d="M11 6a13 13 0 0 0 8.4-2.8A1 1 0 0 1 21 4v12a1 1 0 0 1-1.6.8A13 13 0 0 0 11 14H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2z"/><path d="M6 14a12 12 0 0 0 2.4 7.2 2 2 0 0 0 3.2-2.4A8 8 0 0 1 10 14"/><path d="M8 6v8"/>',
  route:
    '<circle cx="6" cy="19" r="3"/><path d="M9 19h8.5a3.5 3.5 0 0 0 0-7h-11a3.5 3.5 0 0 1 0-7H15"/><circle cx="18" cy="5" r="3"/>',
  scale:
    '<path d="M12 3v18"/><path d="m19 8 3 8a5 5 0 0 1-6 0zV7"/><path d="M3 7h1a17 17 0 0 0 8-2 17 17 0 0 0 8 2h1"/><path d="m5 8 3 8a5 5 0 0 1-6 0zV7"/><path d="M7 21h10"/>',
  store:
    '<path d="M15 21v-5a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v5"/><path d="M17.774 10.31a1.12 1.12 0 0 0-1.549 0 2.5 2.5 0 0 1-3.451 0 1.12 1.12 0 0 0-1.548 0 2.5 2.5 0 0 1-3.452 0 1.12 1.12 0 0 0-1.549 0 2.5 2.5 0 0 1-3.77-3.248l2.889-4.184A2 2 0 0 1 7 2h10a2 2 0 0 1 1.653.873l2.895 4.192a2.5 2.5 0 0 1-3.774 3.244"/><path d="M4 10.95V19a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8.05"/>',
  users:
    '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><path d="M16 3.128a4 4 0 0 1 0 7.744"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><circle cx="9" cy="7" r="4"/>',
  fileText:
    '<path d="M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z"/><path d="M14 2v5a1 1 0 0 0 1 1h5"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/>',
  listChecks:
    '<path d="M13 5h8"/><path d="M13 12h8"/><path d="M13 19h8"/><path d="m3 17 2 2 4-4"/><path d="m3 7 2 2 4-4"/>',
  bookmark:
    '<path d="M17 3a2 2 0 0 1 2 2v15a1 1 0 0 1-1.496.868l-4.512-2.578a2 2 0 0 0-1.984 0l-4.512 2.578A1 1 0 0 1 5 20V5a2 2 0 0 1 2-2z"/>',
  quote:
    '<path d="M16 3a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2 1 1 0 0 1 1 1v1a2 2 0 0 1-2 2 1 1 0 0 0-1 1v2a1 1 0 0 0 1 1 6 6 0 0 0 6-6V5a2 2 0 0 0-2-2z"/><path d="M5 3a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2 1 1 0 0 1 1 1v1a2 2 0 0 1-2 2 1 1 0 0 0-1 1v2a1 1 0 0 0 1 1 6 6 0 0 0 6-6V5a2 2 0 0 0-2-2z"/>',
  user: '<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
  graduationCap:
    '<path d="M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0z"/><path d="M22 10v6"/><path d="M6 12.5V16a6 3 0 0 0 12 0v-3.5"/>',
  bot: '<path d="M12 8V4H8"/><rect width="16" height="12" x="4" y="8" rx="2"/><path d="M2 14h2"/><path d="M20 14h2"/><path d="M15 13v2"/><path d="M9 13v2"/>',
  handCoins:
    '<path d="M11 15h2a2 2 0 1 0 0-4h-3c-.6 0-1.1.2-1.4.6L3 17"/><path d="m7 21 1.6-1.4c.3-.4.8-.6 1.4-.6h4c1.1 0 2.1-.4 2.8-1.2l4.6-4.4a2 2 0 0 0-2.75-2.91l-4.2 3.9"/><path d="m2 16 6 6"/><circle cx="16" cy="9" r="2.9"/><circle cx="6" cy="5" r="3"/>',
  bookOpen:
    '<path d="M12 5v16"/><path d="M20.001 19A2 2 0 0 0 22 17V5a2 2 0 0 0-1.999-2L16 3.002A5 5 0 0 0 12 5a5 5 0 0 0-4-2H4a2 2 0 0 0-2 2v12a2 2 0 0 0 1.999 2H8a5 5 0 0 1 4 2 5 5 0 0 1 4-2z"/>',
  send: '<path d="M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z"/><path d="m21.854 2.147-10.94 10.939"/>',
  eyeOff:
    '<path d="M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49"/><path d="M14.084 14.158a3 3 0 0 1-4.242-4.242"/><path d="M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143"/><path d="m2 2 20 20"/>',
} as const

const icon = (name: keyof typeof ICON, size = 16): string =>
  `<svg class="i" aria-hidden="true" focusable="false" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICON[name]}</svg>`

const DAY_MS = 86_400_000

/**
 * Lo que dice el cierre de una oferta, como `closesIn` de la app: pasados 30
 * días es la fecha, antes es una cuenta regresiva. `urgent` marca hoy, mañana y
 * lo que ya cerró.
 */
export function closingLabel(
  closesAt: string | null,
  now: number = Date.now(),
): { text: string; urgent: boolean } | null {
  if (!closesAt) return null
  const closes = Date.parse(closesAt)
  if (Number.isNaN(closes)) return null

  const days = Math.ceil((closes - now) / DAY_MS)
  if (days < 0) return { text: 'Cerrada', urgent: true }
  if (days === 0) return { text: 'Cierra hoy', urgent: true }
  if (days === 1) return { text: 'Cierra mañana', urgent: true }
  if (days < 30) return { text: `Cierra en ${days} días`, urgent: false }
  return { text: `Cierra el ${dateLabel(closesAt)}`, urgent: false }
}

const chip = (label: string, name?: keyof typeof ICON, tone = ''): string =>
  `<span class="chip${tone ? ` ${tone}` : ''}">${name ? icon(name, 14) : ''}${escapeHtml(label)}</span>`

/** Los mismos chips que `JobChips` en la app, en el mismo orden. */
function jobChips(job: Job): string {
  const chips = [
    chip(job.category_label, 'tag'),
    job.no_experience ? chip('Sin experiencia', 'sparkles', 'hot') : '',
    job.job_type ? chip(JOB_TYPE_LABEL[job.job_type]) : '',
    job.remote
      ? chip(WORK_MODE_LABEL[job.remote], 'laptop', 'on')
      : chip(WORK_MODE_LABEL.onsite, 'laptop'),
    job.level ? chip(LEVEL_LABEL[job.level]) : '',
    job.education_level ? chip(job.education_level, 'cap') : '',
    job.schedule ? chip(job.schedule, 'clock') : '',
  ].filter(Boolean)

  return `<div class="chips">${chips.join('')}</div>`
}

/* --- Descripción con forma --------------------------------------------------
 * Las fuentes entregan un solo texto. Adentro hay estructura: viñetas, títulos
 * ("REQUISITOS:") y pares "Organismo: Facultad". Es una versión corta de
 * `web/src/lib/description.ts`: lo suficiente para dar listas y títulos sin
 * React. */

type Block =
  | { kind: 'heading'; text: string }
  | { kind: 'list'; items: string[] }
  | { kind: 'fields'; rows: { label: string; value: string }[] }
  | { kind: 'paragraph'; lines: string[] }

const BULLET = /^\s*(?:[-–—•*·▪●]|\d+[.)])\s+(.*)$/
const WORD = 'A-Za-zÁÉÍÓÚÑÜáéíóúñü'
const HEADING_COLON = new RegExp(
  `^([${WORD}][\\w${WORD} ¿?()/.,-]{2,48}):\\s*$`,
)
const FIELD = new RegExp(
  `^([${WORD}][\\w${WORD} ()/.-]{2,32}):\\s*(\\S.{0,100})$`,
)
const MD_HEADING = /^#{1,3}\s+(\S.*?)[\s#]*$/
const SECTION = new Set([
  'requisitos',
  'requerimientos',
  'responsabilidades',
  'funciones',
  'tareas',
  'ofrecemos',
  'se ofrece',
  'beneficios',
  'perfil',
  'condiciones',
  'conocimientos',
])

const sentenceCase = (text: string): string => {
  const lower = text.toLowerCase()
  return lower.charAt(0).toUpperCase() + lower.slice(1)
}

function headingOf(line: string): string | null {
  const md = MD_HEADING.exec(line)
  if (md) return md[1] ?? null
  const colon = HEADING_COLON.exec(line)
  if (colon) return colon[1] ?? null
  const bare = line.replace(/[:\s]+$/, '')
  if (SECTION.has(bare.toLowerCase())) return bare
  const shouting =
    line.length <= 48 &&
    line === line.toUpperCase() &&
    /[A-ZÁÉÍÓÚÑ]{3}/.test(line) &&
    !/[.!?]$/.test(line)
  return shouting ? sentenceCase(line) : null
}

export function parseBlocks(text: string): Block[] {
  const blocks: Block[] = []
  let current: Block | null = null
  const flush = (): void => {
    if (current) blocks.push(current)
    current = null
  }

  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim()
    if (!line) {
      flush()
      continue
    }

    const bullet = BULLET.exec(line)
    if (bullet) {
      if (current?.kind !== 'list') {
        flush()
        current = { kind: 'list', items: [] }
      }
      current.items.push(bullet[1] ?? '')
      continue
    }

    const heading = headingOf(line)
    if (heading) {
      flush()
      blocks.push({ kind: 'heading', text: heading })
      continue
    }

    const field = FIELD.exec(line)
    if (field && !field[2]?.startsWith('//')) {
      if (current?.kind !== 'fields') {
        flush()
        current = { kind: 'fields', rows: [] }
      }
      current.rows.push({ label: field[1] ?? '', value: field[2] ?? '' })
      continue
    }

    if (current?.kind !== 'paragraph') {
      flush()
      current = { kind: 'paragraph', lines: [] }
    }
    current.lines.push(line)
  }
  flush()
  return blocks
}

/** Texto con enlaces: las direcciones web y las leyes con su fecha. El `)` que
 * cierra un paréntesis y la puntuación final no entran en el enlace. */
const INLINE_LINKS =
  /(https?:\/\/[^\s<>()]+)|(Ley\s+(?:N[°º.]?\s*)?\d{2}\.?\d{3}\s+de\s+\d{1,2}\s+de\s+[a-záéíóúñ]+\s+de\s+\d{4})/gi

export function inline(text: string): string {
  let out = ''
  let last = 0
  for (const match of text.matchAll(INLINE_LINKS)) {
    const url = match[1]?.replace(/[.,;:!?]+$/, '')
    const law = match[2]
    const href = url ?? (law ? lawUrl(law) : null)
    const shown = url ?? law ?? ''
    out += escapeHtml(text.slice(last, match.index))
    out += href
      ? `<a href="${escapeHtml(href)}" rel="noopener noreferrer nofollow" target="_blank">${escapeHtml(shown)}</a>`
      : escapeHtml(shown)
    last = match.index + shown.length
  }
  return out + escapeHtml(text.slice(last))
}

const richBlock = (block: Block): string => {
  if (block.kind === 'heading') return `<h3>${escapeHtml(block.text)}</h3>`
  if (block.kind === 'list') {
    return `<ul class="bullets">${block.items.map((item) => `<li>${inline(item)}</li>`).join('')}</ul>`
  }
  if (block.kind === 'fields') {
    return `<dl class="fields">${block.rows
      .map(
        (row) =>
          `<dt>${escapeHtml(row.label)}</dt><dd>${inline(row.value)}</dd>`,
      )
      .join('')}</dl>`
  }
  return `<p>${block.lines.map(inline).join('<br/>')}</p>`
}

export const richText = (text: string): string =>
  `<div class="rich">${parseBlocks(text).map(richBlock).join('')}</div>`

/** Los requisitos son una lista de cosas que se tienen o no: cada línea es un
 * ítem con su tilde, no un párrafo más. */
export function requirementsHtml(text: string): string {
  const tick = `<span class="tick">${icon('check', 12)}</span>`
  const items = (list: string[]): string =>
    `<ul class="checks">${list.map((item) => `<li>${tick}<span>${item}</span></li>`).join('')}</ul>`

  const out: string[] = []
  for (const block of parseBlocks(text)) {
    if (block.kind === 'heading') {
      out.push(`<div class="rich"><h3>${escapeHtml(block.text)}</h3></div>`)
    } else if (block.kind === 'list') {
      out.push(items(block.items.map(inline)))
    } else if (block.kind === 'fields') {
      out.push(
        items(
          block.rows.map(
            (row) =>
              `<strong>${escapeHtml(row.label)}:</strong> ${inline(row.value)}`,
          ),
        ),
      )
    } else {
      out.push(items(block.lines.map(inline)))
    }
  }
  return out.join('')
}

export const paragraphs = (text: string): string =>
  text
    .split(/\n{2,}/)
    .map((block) => block.trim())
    .filter(Boolean)
    .map((block) => `<p>${escapeHtml(block).replace(/\n/g, '<br/>')}</p>`)
    .join('')

/**
 * Ofertas parecidas, del feed que ya está en memoria: mismo puesto pesa más
 * que mismo rubro, y el mismo departamento desempata. Sin rubro ni puesto en
 * común no hay parecido, así que no se rellena con cualquier cosa.
 */
export function similarJobs(feed: JobsFile, job: Job, limit = 4): Job[] {
  const role = roleOf(job.title)?.slug
  return feed.jobs
    .filter((other) => other.id !== job.id)
    .map((other) => {
      const sameRole = role !== undefined && roleOf(other.title)?.slug === role
      const sameCategory = other.category === job.category
      if (!sameRole && !sameCategory) return { other, score: 0 }
      return {
        other,
        score:
          (sameRole ? 4 : 0) +
          (sameCategory ? 2 : 0) +
          (other.department && other.department === job.department ? 1 : 0),
      }
    })
    .filter((entry) => entry.score > 0)
    .sort(
      (a, b) =>
        b.score - a.score ||
        b.other.date_posted.localeCompare(a.other.date_posted),
    )
    .slice(0, limit)
    .map((entry) => entry.other)
}

const mapUrl = (place: string, job: Job): string =>
  `https://www.openstreetmap.org/search?query=${encodeURIComponent(
    [place, job.department, 'Uruguay'].filter(Boolean).join(', '),
  )}`

const whereOf = (job: Job): string =>
  [job.city, job.department].filter(Boolean).join(', ') || 'Uruguay'

/** Para que la persona siga en JobIt: más de lo mismo, en la página del puesto,
 * el rubro y el departamento, y la búsqueda de la app con ese filtro. */
function keepSearching(job: Job, similar: Job[]): string {
  const origin = escapeHtml(publicOrigin())
  const role = roleOf(job.title)
  const links = [
    role
      ? `<li><a href="${origin}/puesto/${encodeURIComponent(role.slug)}">${icon('next', 14)}${escapeHtml(role.label)}</a></li>`
      : '',
    `<li><a href="${origin}/rubro/${encodeURIComponent(job.category)}">${icon('next', 14)}${escapeHtml(job.category_label)}</a></li>`,
    job.department
      ? `<li><a href="${origin}/departamento/${encodeURIComponent(job.department)}">${icon('next', 14)}${escapeHtml(job.department)}</a></li>`
      : '',
  ].filter(Boolean)

  const query = new URLSearchParams({ category: job.category })
  if (job.department) query.set('department', job.department)

  const list =
    similar.length > 0
      ? `<section class="similar" aria-labelledby="similar-title"><h2 id="similar-title">Ofertas parecidas</h2><ul>${similar
          .map(
            (other) =>
              `<li><a href="${origin}/empleo/${encodeURIComponent(other.id)}"><strong>${escapeHtml(other.title)}</strong><span>${escapeHtml(other.company ?? 'JobIt')} · ${escapeHtml(whereOf(other))}</span></a></li>`,
          )
          .join('')}</ul></section>`
      : ''

  return `<section class="keep" aria-labelledby="keep-title">
<h2 id="keep-title">Seguí buscando en JobIt</h2>
<p>Filtrá por rubro, departamento y jornada, guardá las que te interesan y seguí tus postulaciones. No pide cuenta.</p>
<a class="btn" href="${origin}/?${escapeHtml(query.toString())}">${icon('search')}Buscar en JobIt</a>
${job.apply_url ? `<a class="btn ghost" href="${origin}/?job=${encodeURIComponent(job.id)}">Abrir esta oferta en JobIt</a>` : ''}
<p>Ver más ofertas como esta:</p>
<ul>${links.join('')}</ul>
</section>${list}`
}

const EXTERNAL = 'rel="noopener noreferrer" target="_blank"'

/**
 * "Dónde se trabaja": la dirección, el horario de atención y qué se puede hacer
 * con ella. Todo lo que sale de acá a un tercero es un enlace que la persona
 * toca: la página no pide nada hasta entonces. El mapa propio solo se ofrece
 * con coordenadas y con la isla (`mapReady`); el clic lo carga (`islands/job.ts`).
 */
function placeFact(
  job: Job,
  state: PlaceState,
  hours: string | null,
  mapReady: boolean,
): string {
  if (state.kind === 'region') return ''
  const head = `<div class="fact place">${icon('pin', 20)}<dl><dt>Dónde se trabaja</dt>`
  if (state.kind === 'none')
    return `${head}<dd class="none">Sin ubicación publicada</dd></dl></div>`

  const text = state.text || whereOf(job)
  const geo = state.kind === 'geo' ? state.geo : null
  const destination =
    geo ?? [state.text, job.department, 'Uruguay'].filter(Boolean).join(', ')
  const link = (href: string, label: string): string =>
    `<a class="act" href="${escapeHtml(href)}" ${EXTERNAL}>${label}${icon('out', 14)}</a>`

  const openMap = geo
    ? `https://www.openstreetmap.org/?mlat=${geo.lat}&mlon=${geo.lng}#map=17/${geo.lat}/${geo.lng}`
    : mapUrl(text, job)
  const showMap =
    geo && mapReady
      ? `<button type="button" class="act" data-map-open aria-expanded="false" aria-controls="place-map" data-open-label="Ver en el mapa" data-close-label="Ocultar el mapa">${icon('pin', 14)}<span data-map-label>Ver en el mapa</span></button>`
      : link(openMap, 'Ver en el mapa')

  const acts = [
    showMap,
    link(directionsUrl(destination, 'transit'), 'Cómo llegar'),
    link(directionsUrl(destination, 'driving'), 'En auto'),
    geo ? link(uberUrl(geo, text), 'Pedir un Uber') : '',
  ]
    .filter(Boolean)
    .join('')

  return `${head}<dd>${escapeHtml(text)}${hours ? `<small>Atención: ${escapeHtml(hours)}</small>` : ''}<span class="acts">${acts}</span>${geo && mapReady ? '<small data-map-note>El mapa se carga desde CARTO/OpenStreetMap solo si lo abrís.</small>' : ''}</dd></dl>${geo && mapReady ? `<div class="place-map" id="place-map" data-map-slot data-lat="${geo.lat}" data-lng="${geo.lng}" hidden></div>` : ''}</div>`
}

/** Los datos de la oferta para la isla, dentro de un `<script>` que no se
 * ejecuta: el `<` y los separadores de línea escapados no pueden cerrarlo. */
const islandData = (job: Job): string =>
  `<script type="application/json" id="job-data">${JSON.stringify(job)
    .replace(/</g, '\\u003c')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029')}</script>`

/**
 * `island` es la dirección del script que arma "En qué encajás" con el perfil
 * que la persona guarda en este navegador (`web/src/islands`). Sin ella la
 * ficha sale igual, sin el hueco ni los datos.
 */
export function jobPageHtml(
  job: Job,
  similar: Job[] = [],
  island: string | null = null,
): string {
  const title = job.company
    ? `${job.title} · ${job.company}`
    : `${job.title} · JobIt`
  const where = whereOf(job)
  const pay = salaryLabel(job)
  const description = job.description.replace(/\s+/g, ' ').trim().slice(0, 155)
  const origin = escapeHtml(publicOrigin())
  const inApp = `${origin}/?job=${encodeURIComponent(job.id)}`
  const meta: PageMeta = {
    title,
    description:
      `${job.title} en ${where}.${pay ? ` ${pay}.` : ''} ${description}`.slice(
        0,
        300,
      ),
    path: `/empleo/${encodeURIComponent(job.id)}`,
    jsonLd: jobPostingLd(job),
  }

  const closing = closingLabel(job.closes_at)
  const {
    text: descriptionText,
    place,
    hours,
  } = normalizeDescription(job.description, { extractPlace: true })
  const requirementsText = job.requirements
    ? normalizeDescription(job.requirements).text
    : ''
  const facts = [
    pay
      ? `<div class="fact">${icon('wallet', 20)}<dl><dt>Sueldo</dt><dd>${escapeHtml(pay)}</dd></dl></div>`
      : '',
    closing && job.closes_at
      ? `<div class="fact${closing.urgent ? ' urgent' : ''}">${icon('hourglass', 20)}<dl><dt>Cierre</dt><dd>${escapeHtml(closing.text)}${closing.text.includes(dateLabel(job.closes_at)) ? '' : `<small>${dateLabel(job.closes_at)}</small>`}</dd></dl></div>`
      : '',
    placeFact(job, placeState(job, place), hours, island !== null),
  ].filter(Boolean)

  const body = `
<a class="back" href="${origin}/">${icon('back')}Volver a las ofertas</a>
<article class="sheet">
<header>
<h1>${escapeHtml(job.title)}</h1>
<p class="byline"><span>${icon('building')}${escapeHtml(job.company ?? 'JobIt')}</span><span>${icon('pin')}${escapeHtml(where)}</span>${job.date_posted ? `<span>${icon('clock')}Publicada el ${dateLabel(job.date_posted)}</span>` : ''}</p>
</header>
${jobChips(job)}
${facts.length > 0 ? `<div class="facts">${facts.join('')}</div>` : ''}
${island ? '<div id="job-fit"></div>' : ''}
<section class="sec" aria-labelledby="desc-title">
<h2 id="desc-title">Descripción</h2>
${descriptionText ? richText(descriptionText) : '<p class="muted">La fuente no publicó una descripción. Podés abrir el aviso original.</p>'}
</section>
${
  requirementsText
    ? `<section class="sec req" aria-labelledby="req-title">
<h2 id="req-title">${icon('checks')}Requisitos</h2>
${requirementsHtml(requirementsText)}
</section>`
    : ''
}
<div class="apply-zone"><i></i><i></i><i></i><i></i><i></i>
<div class="apply">
${
  job.apply_url
    ? `<a class="btn main" href="${escapeHtml(job.apply_url)}" rel="noopener nofollow" target="_blank">Postularme en el aviso original${icon('out')}</a>`
    : `<a class="btn main" href="${inApp}">Abrir en JobIt y postularme${icon('out')}</a>`
}
</div>
</div>
<p class="muted source">Fuente: ${escapeHtml(SOURCE_LABEL[job.source] ?? job.source)}${job.vacancies && job.vacancies > 1 ? ` · ${job.vacancies} vacantes` : ''}. JobIt reúne avisos de portales uruguayos y llamados del Estado, y siempre enlaza al aviso original.</p>
</article>
${keepSearching(job, similar)}${
    island
      ? `
${islandData(job)}
<script type="module" src="${escapeHtml(island)}"></script>`
      : ''
  }`

  return layout(meta, body)
}

/* --- Servicios ------------------------------------------------------------- */

const PRICE_UNIT_TEXT: Record<string, string> = {
  hora: 'por hora',
  jornada: 'por jornada',
  semana: 'por semana',
  mes: 'por mes',
  proyecto: 'por proyecto',
  unidad: 'por unidad',
}

const MODE_LABEL: Record<string, string> = {
  onsite: 'Presencial',
  remote: 'Remoto',
  hybrid: 'Híbrido',
}

const WEEKDAY_LABEL = [
  'Domingo',
  'Lunes',
  'Martes',
  'Miércoles',
  'Jueves',
  'Viernes',
  'Sábado',
]

const serviceKind = (service: Service): string =>
  [
    categoryLabel(service.category),
    MODE_LABEL[service.remote] ?? '',
    service.department,
  ]
    .filter(Boolean)
    .join(' · ')

export const serviceLocation = (service: Service): string =>
  [service.city, service.department].filter(Boolean).join(', ') || 'Uruguay'

const formatAmount = (amount: number): string =>
  new Intl.NumberFormat('es-UY').format(amount)

const priceText = (price: Service['prices'][number]): string => {
  const unit = price.unit
    ? ` ${PRICE_UNIT_TEXT[price.unit] ?? `por ${price.unit}`}`
    : ''
  return `${formatAmount(price.amount)} ${price.currency}${unit}`
}

/**
 * El `Service` vive acá, así que marcarlo es legítimo —al contrario de las
 * ofertas, que son de terceros—. `AggregateRating` solo entra con votos de
 * verdad: marcarlo con cero, o con uno solo, es lo que Google castiga.
 */
export function serviceJsonLd(service: Service): Record<string, unknown>[] {
  const origin = publicOrigin()
  const url = `${origin}/servicios/${encodeURIComponent(service.slug)}`
  const provider: Record<string, unknown> = {
    '@type': 'Person',
    name: service.owner_name,
    alternateName: service.owner_handle,
    url,
  }

  const base = service.prices.filter((price) => price.kind === 'base')
  const listed = base.length > 0 ? base : service.prices
  const offers = listed.map((price) => ({
    '@type': 'Offer',
    price: price.amount,
    priceCurrency: price.currency,
    ...(price.label ? { name: price.label } : {}),
  }))

  const where = [service.city, service.department].filter(Boolean).join(', ')
  const marked: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: service.title,
    description: service.description || service.summary || service.title,
    url,
    serviceType: categoryLabel(service.category),
    provider,
    ...(where ? { areaServed: { '@type': 'Place', name: where } } : {}),
    ...(offers.length > 0
      ? { offers: offers.length === 1 ? offers[0] : offers }
      : {}),
  }

  if (service.rating_count >= 2) {
    marked.aggregateRating = {
      '@type': 'AggregateRating',
      ratingValue: service.rating_avg,
      ratingCount: service.rating_count,
      bestRating: 5,
      worstRating: 1,
    }
  }

  const profile: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'ProfilePage',
    url,
    dateCreated: service.created_at.slice(0, 10),
    dateModified: (service.published_at || service.updated_at).slice(0, 10),
    mainEntity: provider,
  }

  return [marked, profile]
}

export function servicePageHtml(service: Service): string {
  const origin = publicOrigin()
  const where = serviceLocation(service)
  const kind = serviceKind(service)
  const base = service.prices.filter((price) => price.kind === 'base')
  const extras = service.prices.filter((price) => price.kind === 'extra')
  const rating =
    service.rating_count > 0
      ? `${service.rating_avg.toFixed(1)} de 5 · ${service.rating_count} ${
          service.rating_count === 1 ? 'calificación' : 'calificaciones'
        }`
      : 'Todavía sin calificaciones'
  const description = (service.description || service.summary || service.title)
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 155)

  const meta: PageMeta = {
    title: `${service.title} · ${service.owner_name} · JobIt`,
    description: `${service.title} en ${where}. ${description}`.slice(0, 300),
    path: `/servicios/${encodeURIComponent(service.slug)}`,
    jsonLd: serviceJsonLd(service),
  }

  const priceRows = (prices: Service['prices']): string =>
    prices
      .map(
        (price) =>
          `<tr><td>${escapeHtml(price.label || 'Precio')}${
            price.notes
              ? `<br/><span class="muted">${escapeHtml(price.notes)}</span>`
              : ''
          }</td><td>${escapeHtml(priceText(price))}</td></tr>`,
      )
      .join('')

  const hours = service.hours
    .slice()
    .sort((a, b) => a.weekday - b.weekday || a.from.localeCompare(b.from))
    .map(
      (hour) =>
        `<tr><td>${escapeHtml(WEEKDAY_LABEL[hour.weekday] ?? '')}</td><td>${escapeHtml(
          `${hour.from} a ${hour.to}`,
        )}</td></tr>`,
    )
    .join('')

  const body = `
<article>
<h1>${escapeHtml(service.title)}</h1>
<p class="muted">${escapeHtml(service.owner_name)} · ${escapeHtml(where)}</p>
<div class="chips">${[kind, rating]
    .filter(Boolean)
    .map((label) => `<span class="chip">${escapeHtml(label)}</span>`)
    .join('')}</div>
${service.summary ? `<p>${escapeHtml(service.summary)}</p>` : ''}
<a class="cta" href="${escapeHtml(origin)}/?service=${encodeURIComponent(service.slug)}">Ver en JobIt</a>
${
  base.length > 0
    ? `<h2>Precios</h2><table><tbody>${priceRows(base)}</tbody></table>${
        service.fixed_price
          ? ''
          : `<p class="muted">Los precios son de referencia: se terminan de acordar con la persona.</p>`
      }`
    : ''
}
${extras.length > 0 ? `<h2>Extras</h2><table><tbody>${priceRows(extras)}</tbody></table>` : ''}
${
  service.skills.length > 0
    ? `<h2>Habilidades</h2><div class="chips">${service.skills
        .map((skill) => `<span class="chip">${escapeHtml(skill)}</span>`)
        .join('')}</div>`
    : ''
}
<h2>Qué hace</h2>
${service.description ? paragraphs(service.description) : `<p>${escapeHtml(service.summary || service.title)}</p>`}
${hours ? `<h2>Horarios</h2><table><tbody>${hours}</tbody></table>` : ''}
${
  service.availability_note
    ? `<p class="muted">${escapeHtml(service.availability_note)}</p>`
    : ''
}
</article>
<p class="muted">JobIt no guarda datos de contacto de quien publica: el contacto se arregla adentro.</p>`

  return layout(meta, body)
}

export interface SitemapEntry {
  path: string
  /** El día, no el momento. */
  lastmod?: string
  changefreq?: 'daily' | 'weekly' | 'monthly' | 'yearly'
  priority?: number
}

export function sitemapXml(entries: SitemapEntry[]): string {
  const origin = publicOrigin()
  const urls = entries
    .map((entry) => {
      const lastmod = entry.lastmod
        ? `<lastmod>${escapeHtml(entry.lastmod.slice(0, 10))}</lastmod>`
        : ''
      const changefreq = entry.changefreq
        ? `<changefreq>${entry.changefreq}</changefreq>`
        : ''
      const priority =
        entry.priority !== undefined
          ? `<priority>${entry.priority}</priority>`
          : ''
      return `<url><loc>${escapeHtml(`${origin}${entry.path}`)}</loc>${lastmod}${changefreq}${priority}</url>`
    })
    .join('')

  return `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`
}

export const jobListHtml = (jobs: Job[]): string =>
  jobs
    .slice(0, 100)
    .map((job) => {
      const where =
        [job.city, job.department].filter(Boolean).join(', ') || 'Uruguay'
      return `<li><a href="${escapeHtml(publicOrigin())}/empleo/${encodeURIComponent(job.id)}">${escapeHtml(job.title)}</a><div class="where">${escapeHtml(job.company ?? 'JobIt')} · ${escapeHtml(where)}</div></li>`
    })
    .join('')

export function listPageHtml(options: {
  title: string
  description: string
  path: string
  intro: string
  jobs: Job[]
  appQuery: string
}): string {
  const { jobs } = options
  const items = jobListHtml(jobs)

  const body = `
<h1>${escapeHtml(options.title)}</h1>
<p>${escapeHtml(options.intro)}</p>
<a class="cta" href="${escapeHtml(publicOrigin())}/${options.appQuery}">Ver y filtrar en JobIt</a>
<ul class="jobs">${items}</ul>
<p class="muted">${jobs.length} ofertas${jobs.length > 100 ? ' (mostrando las primeras 100)' : ''}.</p>`

  return layout(
    {
      title: options.title,
      description: options.description,
      path: options.path,
    },
    body,
  )
}

export function marketPageHtml(report: MarketReport): string {
  const rows = (entries: { label: string; count: number }[]): string =>
    entries
      .slice(0, 15)
      .map(
        (entry) =>
          `<tr><td>${escapeHtml(entry.label)}</td><td>${entry.count}</td></tr>`,
      )
      .join('')

  const body = `
<h1>El mercado laboral uruguayo, ahora</h1>
<p>Un resumen de las <strong>${report.count}</strong> ofertas que JobIt tiene publicadas, sin nada de quien pregunta. Se rearma con cada scrapeo.</p>
<h2>Puestos más pedidos</h2>
<table><tbody>${rows(report.roles.map((role) => ({ label: role.label, count: role.count })))}</tbody></table>
<h2>Rubros con más ofertas</h2>
<table><tbody>${rows(report.categories.map((category) => ({ label: category.label, count: category.count })))}</tbody></table>
<h2>Departamentos</h2>
<table><tbody>${rows(report.departments.map((entry) => ({ label: entry.value, count: entry.count })))}</tbody></table>
<h2>Habilidades más pedidas</h2>
<table><tbody>${rows(report.skills.map((skill) => ({ label: skill.label, count: skill.count })))}</tbody></table>
<p class="muted">Actualizado el ${dateLabel(report.scraped_at)}.</p>`

  return layout(
    {
      title: 'Mercado laboral en Uruguay · JobIt',
      description:
        'Totales, puestos, rubros y departamentos con más ofertas en Uruguay, armado con las ofertas publicadas en JobIt.',
      path: '/mercado',
    },
    body,
  )
}

/**
 * El `FAQPage` de una página de entrevista. Solo con preguntas reales: una
 * lista vacía no se marca, porque un marcado sin contenido es justo lo que se
 * penaliza.
 */
export function faqPageLd(
  items: ContentItem[],
): Record<string, unknown> | null {
  const faqs = items.filter((item) => item.kind === 'faq')
  if (faqs.length === 0) return null

  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((item) => ({
      '@type': 'Question',
      name: item.title,
      acceptedAnswer: { '@type': 'Answer', text: item.body },
    })),
  }
}

/** Un puesto con guía propia, para enlazarlo desde la guía de su rubro. */
export interface RoleGuideLink {
  role: string
  name: string
}

/**
 * La guía de entrevista de un rubro: las preguntas que más se repiten, las
 * habilidades que importan y las ofertas de ese rubro. Es contenido de
 * intención alta ("preguntas de entrevista para X en Uruguay"), así que va con
 * `FAQPage` en JSON-LD y enlace a la vista filtrada de la app.
 */
export function interviewPageHtml(
  slug: string,
  jobs: Job[],
  items: ContentItem[],
  guides: RoleGuideLink[] = [],
): string {
  const label = categoryLabel(slug)
  const questions = items.filter((item) => item.kind === 'faq')
  const topics = items.filter((item) => item.kind === 'topic')

  const questionBlocks = questions
    .map((item) => `<h3>${escapeHtml(item.title)}</h3>${paragraphs(item.body)}`)
    .join('')
  const topicBlocks = topics
    .map((item) => `<h3>${escapeHtml(item.title)}</h3>${paragraphs(item.body)}`)
    .join('')

  const body = `
<h1>Preguntas de entrevista de ${escapeHtml(label)} en Uruguay</h1>
<p>Las preguntas que más se repiten en las entrevistas de ${escapeHtml(label)}, y las habilidades y temas que conviene tener a mano.</p>
<a class="cta" href="${escapeHtml(publicOrigin())}/?category=${encodeURIComponent(slug)}">Ver las ofertas de ${escapeHtml(label)} en JobIt</a>
${questionBlocks ? `<h2>Preguntas frecuentes</h2>${questionBlocks}` : ''}
${topicBlocks ? `<h2>Habilidades y temas</h2>${topicBlocks}` : ''}
${
  guides.length > 0
    ? `<h2>Guías por puesto</h2><ul>${guides
        .map(
          (guide) =>
            `<li><a href="${escapeHtml(publicOrigin())}/entrevista/${encodeURIComponent(slug)}/${encodeURIComponent(guide.role)}">Entrevista de ${escapeHtml(guide.name)}</a></li>`,
        )
        .join('')}</ul>`
    : ''
}
${
  jobs.length > 0
    ? `<h2>Ofertas de ${escapeHtml(label)}</h2><ul class="jobs">${jobListHtml(jobs)}</ul><p class="muted">${jobs.length} ofertas${jobs.length > 100 ? ' (mostrando las primeras 100)' : ''}.</p>`
    : ''
}`

  return layout(
    {
      title: `Preguntas de entrevista de ${label} en Uruguay · JobIt`,
      description: `Las preguntas más repetidas en entrevistas de ${label} en Uruguay, con respuestas, habilidades que importan y las ofertas del rubro.`,
      path: `/entrevista/${encodeURIComponent(slug)}`,
      jsonLd: faqPageLd(items),
    },
    body,
  )
}

/**
 * `/publicar`: la puerta indexable para quien quiere publicar. Quien busca trabajo
 * y quien contrata buscan cosas distintas ("ofertas de cajero" contra "dónde publicar
 * una oferta de trabajo en Uruguay"), y hasta acá había una sola dirección para
 * los dos. El panel (`/empresas`) es una app: no tiene texto que un buscador
 * pueda leer, así que esta página dice qué es y manda al panel.
 *
 * Solo promete lo que el panel hace hoy.
 */
export function publishPageHtml(): string {
  const origin = publicOrigin()
  const title = 'Publicá ofertas de trabajo en Uruguay · JobIt'
  const description =
    'Publicá las ofertas de tu empresa en JobIt, un buscador de trabajo de Uruguay pensado para quien busca su primer empleo. Sin costo y sin datos de quien mira.'

  const body = `
${hero(
  'Para empresas',
  'Publicá tus ofertas de trabajo en Uruguay',
  'JobIt es un buscador de ofertas pensado para quien busca su primer empleo o un puesto que no pide experiencia previa. Si tu empresa contrata, podés publicar acá tus ofertas, sin costo, y llegar a esas personas.',
  [
    button('/empresas', 'Crear la cuenta de empresa'),
    button('/', 'Ver cómo se ve el tablero', 'ghost'),
  ],
)}
${section(
  'panel',
  'Qué hacés desde el panel',
  grid([
    card(
      'fileText',
      'Publicás y editás',
      'Publicás y editás tus ofertas: título, descripción, requisitos, rubro, departamento, jornada, sueldo y fecha de cierre.',
    ),
    card(
      'globe',
      'Cada oferta tiene su página',
      'Cada oferta sale en el tablero y tiene su propia página, con el marcado que usan los buscadores para mostrarla como oferta de empleo.',
    ),
    card(
      'chart',
      'Vistas y postulaciones',
      'Ves las vistas y las postulaciones de cada oferta, día por día, y las palabras clave con las que te encuentran.',
    ),
  ]),
)}
${section(
  'cuidado',
  'Cómo se cuida a quien busca',
  grid([
    card(
      'shieldCheck',
      'Revisión previa',
      'Cada empresa se revisa antes de que sus ofertas salgan al tablero.',
    ),
    card(
      'eyeOff',
      'Nadie queda registrado',
      'JobIt no registra quién mira una oferta ni quién se postula: las métricas son contadores por oferta y por día, nunca por persona.',
    ),
    card(
      'route',
      'Los otros avisos siguen su camino',
      'Los avisos de otros portales siguen enlazando al original; las ofertas publicadas acá son las de las empresas que las cargan.',
    ),
  ]),
)}
<p class="muted">Más sobre qué se guarda y qué no en la <a href="${origin}/privacidad">política de privacidad</a>.</p>`

  return layout(webPage(title, description, '/publicar'), body, { wide: true })
}

/* ---------- Páginas de marca: /design, /press, /investors, /contacto ---------- */

/** El correo de contacto: uno solo para prensa, alianzas, empresas y soporte. */
export const CONTACT_EMAIL = 'hola@wefaber.net'

const mailto = (subject: string): string =>
  `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}`

type BrandPage = '/design' | '/press' | '/investors' | '/contacto'

const BRAND_PAGES: { path: BrandPage; label: string }[] = [
  { path: '/design', label: 'Diseño' },
  { path: '/press', label: 'Prensa' },
  { path: '/investors', label: 'Inversores y alianzas' },
  { path: '/contacto', label: 'Contacto' },
]

/** Una ruta interna pasa a URL absoluta; un mailto o una URL completa va tal cual. */
const absolute = (href: string): string =>
  href.startsWith('/') ? `${publicOrigin()}${href}` : href

const webPage = (
  title: string,
  description: string,
  path: string,
): PageMeta => ({
  title,
  description,
  path,
  jsonLd: {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: title,
    description,
    url: `${publicOrigin()}${path}`,
    inLanguage: 'es-UY',
  },
})

/** Botón: `primary` sobre fondo claro; `ghost` para las acciones secundarias. */
const button = (href: string, label: string, variant = ''): string =>
  `<a class="btn${variant ? ` ${variant}` : ''}" href="${absolute(href)}">${label}</a>`

/** Cabecera de isla: eyebrow, h1, lede y hasta dos botones. */
const hero = (
  eyebrow: string,
  title: string,
  lede: string,
  ctas: string[] = [],
): string =>
  `<section class="island"><p class="eyebrow">${eyebrow}</p><h1>${title}</h1><p class="lede">${lede}</p>${
    ctas.length ? `<div class="ctas">${ctas.join('')}</div>` : ''
  }</section>`

/** Pastillas de las páginas de marca; la actual lleva `aria-current`. */
const subnav = (current: BrandPage): string =>
  `<nav class="subnav" aria-label="Páginas de marca"><ul>${BRAND_PAGES.map(
    (page) =>
      `<li><a href="${absolute(page.path)}"${
        page.path === current ? ' aria-current="page"' : ''
      }>${page.label}</a></li>`,
  ).join('')}</ul></nav>`

const section = (id: string, title: string, inner: string, lede = ''): string =>
  `<section class="sec" id="${id}"><h2>${title}</h2>${
    lede ? `<p class="lede">${lede}</p>` : ''
  }${inner}</section>`

const grid = (cards: string[], two = false): string =>
  `<div class="grid${two ? ' two' : ''}">${cards.join('')}</div>`

const card = (
  name: keyof typeof ICON,
  title: string,
  text: string,
  more?: { href: string; label: string },
): string =>
  `<article class="card"><div class="head">${icon(name, 20)}<h3>${title}</h3></div><p>${text}</p>${
    more
      ? `<a class="more" href="${absolute(more.href)}">${more.label}${icon('next', 16)}</a>`
      : ''
  }</article>`

/* Contraste: la misma cuenta de WCAG que usa el navegador, sobre los hex reales. */

/** sRGB linealizado, como lo define WCAG 2.x. */
const linear = (c: number): number => {
  const v = c / 255
  return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
}

/** Luminancia relativa de WCAG 2.x. */
export const relativeLuminance = (hex: string): number => {
  const [r, g, b] = channels(hex).map(linear) as [number, number, number]
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

/** Razón de contraste entre dos colores, de 1 a 21. */
export const contrastRatio = (a: string, b: string): number => {
  const la = relativeLuminance(a)
  const lb = relativeLuminance(b)
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05)
}

/** Con coma decimal, como se escribe en español: `7,56:1`. */
const ratioText = (ratio: number): string =>
  `${ratio.toFixed(2).replace('.', ',')}:1`

/** AA para texto normal: 4,5:1. Lo que no llega se marca con texto, no solo con color. */
const aaChip = (ratio: number): string =>
  ratio >= 4.5
    ? `<span class="chip pass">Pasa AA · ${ratioText(ratio)}</span>`
    : `<span class="chip fail">No pasa AA · ${ratioText(ratio)}</span>`

const CONTRAST_PAIRS: {
  label: string
  text: Token
  bg: Token
  no?: boolean
}[] = [
  { label: 'Texto principal sobre la página', text: 'ink', bg: 'mist' },
  { label: 'Texto principal sobre una tarjeta', text: 'ink', bg: 'surface' },
  { label: 'Etiqueta sobre la página', text: 'muted', bg: 'mist' },
  { label: 'Texto secundario sobre una tarjeta', text: 'soft', bg: 'surface' },
  { label: 'Enlace en texto sobre una tarjeta', text: 'link', bg: 'surface' },
  { label: 'Texto sobre la isla', text: 'onpanel', bg: 'panel' },
  {
    label: 'Azul de marca como letra (no hacer)',
    text: 'brand',
    bg: 'surface',
    no: true,
  },
]

const contrastRow = (pair: (typeof CONTRAST_PAIRS)[number]): string => {
  const cell = (theme: Record<Token, string>): string => {
    const ratio = contrastRatio(theme[pair.text], theme[pair.bg])
    return `<td><span class="sample" style="background:${theme[pair.bg]};color:${theme[pair.text]}">Texto de ejemplo</span><div class="sp">${aaChip(ratio)}</div></td>`
  }
  return `<tr${pair.no ? ' class="no"' : ''}><th scope="row">${pair.label}<br><span class="muted">${pair.text} sobre ${pair.bg}</span></th>${cell(LIGHT)}${cell(DARK)}</tr>`
}

/** Un color de la app: mitad claro, mitad oscuro, con sus hex y su uso. */
const swatch = (
  name: string,
  light: string,
  dark: string,
  role: string,
  sample: string,
  labels: [string, string] = [light, dark],
): string =>
  `<div class="swatch"><div class="pig"><i style="background:${light}" title="Claro"></i><i style="background:${dark}" title="Oscuro"></i></div><div class="who"><b>${name}</b><span class="role">${role}</span><dl><dt>Claro</dt><dd>${labels[0]}</dd><dt>Oscuro</dt><dd>${labels[1]}</dd></dl>${sample}</div></div>`

const ASSETS: { file: string; title: string; use: string; alt: string }[] = [
  {
    file: 'logo.png',
    title: 'Logo',
    use: 'Para fondos claros. Es la marca principal.',
    alt: 'Logo de JobIt',
  },
  {
    file: 'icon-512.png',
    title: 'Ícono 512',
    use: 'El ícono de la app en su tamaño grande.',
    alt: 'Ícono de JobIt, 512 píxeles',
  },
  {
    file: 'icon-192.png',
    title: 'Ícono 192',
    use: 'El ícono de la app para pantallas medianas.',
    alt: 'Ícono de JobIt, 192 píxeles',
  },
  {
    file: 'apple-touch-icon.png',
    title: 'Ícono iOS',
    use: 'El ícono de pantalla de inicio en iPhone.',
    alt: 'Ícono de JobIt para iOS',
  },
  {
    file: 'og.png',
    title: 'Imagen para compartir',
    use: 'La que se ve al compartir un enlace de JobIt.',
    alt: 'Imagen para compartir JobIt',
  },
]

/** Tarjetas de archivos de marca: vista previa, nombre, uso y descarga. */
const assetTiles = (): string => {
  const origin = publicOrigin()
  return `<div class="assets">${ASSETS.map(
    (asset) =>
      `<figure class="asset"><div class="frame"><img src="${origin}/${asset.file}" alt="${asset.alt}" loading="lazy" width="128" height="128"></div><figcaption><b>${asset.title}</b><span>${asset.use}</span><a href="${origin}/${asset.file}" download>${icon('download', 16)}Descargar ${asset.file}</a></figcaption></figure>`,
  ).join('')}</div>`
}

const PRESS_ONE_LINER =
  'JobIt es el buscador de ofertas de trabajo de Uruguay para quien busca su primer empleo: sin cuenta y sin dejar datos.'

const PRESS_PARAGRAPH =
  'JobIt es un buscador de ofertas de trabajo de Uruguay pensado para quien busca su primer empleo o un puesto que no pide experiencia previa. Reúne en un solo tablero las ofertas de los portales públicos y las que las empresas publican en su propio sitio, y deja buscar, filtrar, guardar y descartar sin pedir cuenta: lo que la persona guarda vive en su navegador y no viaja a ningún servidor. Quien contrata tiene su propio panel, con las vistas y las postulaciones de cada oferta. Es el producto principal de WeFaber.'

const PRESS_FACTS: [string, string][] = [
  [
    'Qué es',
    'Un buscador de ofertas de trabajo de Uruguay, pensado para el primer empleo.',
  ],
  [
    'Para quien busca',
    'Gratis y sin cuenta. Lo que guarda vive en su navegador.',
  ],
  [
    'Para quien publica',
    'Panel de empresa para publicar ofertas, con métricas por día y las palabras clave con las que la encuentran.',
  ],
  ['Quién lo hace', 'WeFaber. JobIt es su producto principal.'],
  ['Dónde', 'Uruguay.'],
  ['Idiomas', 'Español, inglés y portugués.'],
  [
    'Precio',
    'Hoy publicar es gratis y buscar también. Las funciones con IA para empresas están en preparación.',
  ],
]

const PARTNERSHIPS: [string, string, keyof typeof ICON][] = [
  [
    'Portales y medios de empleo',
    'Que sus ofertas lleguen a un tablero ordenado, con filtros que funcionan y sin pedirle una cuenta a quien busca.',
    'globe',
  ],
  [
    'Software de RRHH y ATS',
    'Publicar en JobIt desde donde ya cargan sus búsquedas, sin copiar y pegar, y ver las métricas en el mismo lugar.',
    'plug',
  ],
  [
    'Cámaras, gremios y programas de primer empleo',
    'Llevar las búsquedas de sus empresas a un solo lugar y medir qué se mueve.',
    'users',
  ],
  [
    'Universidades, UTU y centros de formación',
    'Que quien termina un curso encuentre rápido lo que hay para su rubro y su departamento.',
    'graduationCap',
  ],
]

/** `/design`: los principios, los tokens con sus contrastes y la marca, como se usan en la app. */
export function designPageHtml(): string {
  const title = 'Cómo está diseñado JobIt · JobIt'
  const description =
    'Los principios, los colores con su contraste, la tipografía, el movimiento y los archivos de marca con los que está hecha la interfaz de JobIt, el buscador de trabajo de Uruguay.'

  const principles = [
    [
      'Buscar trabajo no pide nada',
      'No hay cuenta, registro ni nada que aceptar para mirar ofertas.',
    ],
    [
      'La privacidad se ve en la interfaz',
      'Cada panel dice qué se guarda y dónde.',
    ],
    [
      'Primero el contenido',
      'Ofertas, datos y acciones. La decoración no compite.',
    ],
    [
      'Una cosa por pantalla',
      'Las áreas se separan y cada una se guarda sola.',
    ],
    ['En español rioplatense', 'Sin jerga técnica hacia afuera.'],
    [
      'Accesible por defecto',
      'Foco visible, contraste, teclado y lector de pantalla.',
    ],
  ]

  const colors = [
    swatch(
      'mist',
      LIGHT.mist,
      DARK.mist,
      'Fondo de la página y de los campos.',
      `<p class="sample" style="background:var(--mist);color:var(--ink)">Texto principal</p>`,
    ),
    swatch(
      'surface',
      LIGHT.surface,
      DARK.surface,
      'Tarjetas y superficies elevadas.',
      `<p class="sample" style="background:var(--surface);color:var(--ink)">Texto principal</p>`,
    ),
    swatch(
      'sky',
      LIGHT.sky,
      DARK.sky,
      'Bordes y acentos suaves. Nunca letra.',
      `<p class="sample" style="background:var(--surface);border:2px solid var(--sky)">Borde y acento</p>`,
    ),
    swatch(
      'brand',
      LIGHT.brand,
      DARK.brand,
      'Foco, íconos y rellenos. Nunca letra.',
      `<p class="sample" style="background:var(--surface);color:var(--brand)">${icon('circleCheck', 16)} Foco e ícono</p>`,
    ),
    swatch(
      'ink',
      LIGHT.ink,
      DARK.ink,
      'Texto principal y bordes fuertes.',
      `<p class="sample" style="background:var(--surface);color:var(--ink)">Texto y bordes</p>`,
    ),
    swatch(
      'panel',
      LIGHT.panel,
      DARK.panel,
      'La isla de cabecera y los botones llenos.',
      `<p class="sample" style="background:var(--panel);color:var(--onpanel)">Botón lleno</p>`,
    ),
    swatch(
      'onpanel',
      LIGHT.onpanel,
      DARK.onpanel,
      'Texto y botones sobre el panel.',
      `<p class="sample" style="background:var(--panel);color:var(--onpanel)">Texto sobre el panel</p>`,
    ),
    swatch(
      'link',
      LIGHT.link,
      DARK.link,
      'Enlaces y avisos en texto.',
      `<p class="sample" style="background:var(--surface);color:var(--link)">Enlace en texto</p>`,
    ),
    swatch(
      'line',
      'color-mix(in srgb, #0d47a1 10%, #ffffff)',
      'color-mix(in srgb, #eef3f8 12%, #111c2e)',
      'Un pelo, no un recuadro. Ink al 10 % (12 % en oscuro).',
      `<p class="sample" style="background:var(--surface);border-bottom:1px solid var(--line)">Divisor</p>`,
      ['ink 10 %', 'ink 12 %'],
    ),
  ]

  const ratioLightBrand = ratioText(contrastRatio(LIGHT.brand, LIGHT.surface))

  const body = `
${hero(
  'Diseño y marca',
  'Cómo está diseñado JobIt',
  'Buscar trabajo no pide nada, y eso se ve en cada decisión de la interfaz. Esta es la guía pública: los principios, los colores con su contraste, el movimiento y los archivos de marca.',
  [
    button('#color', 'Ver los colores'),
    button('#marca', 'Descargar la marca', 'ghost'),
  ],
)}
${subnav('/design')}
${section(
  'principios',
  'Principios',
  `<ol class="grid">${principles
    .map(
      ([head, text], i) =>
        `<li class="card"><div class="head"><span class="num">${i + 1}</span><h3>${head}</h3></div><p>${text}</p></li>`,
    )
    .join('')}</ol>`,
)}
${section(
  'color',
  'Color',
  `<div class="swatches">${colors.join('')}</div>
<h3>Contraste de los pares de texto</h3>
<p class="prose">El texto normal necesita 4,5:1 para pasar AA. Los números salen de los hex de la app (<code>web/src/theme.css</code>): los que son mezcla de tinta se calculan con la misma fórmula. Lo que no pasa se marca con texto, no solo con color.</p>
<div class="table-wrap"><table>
<thead><tr><th scope="col">Par</th><th scope="col">Claro</th><th scope="col">Oscuro</th></tr></thead>
<tbody>${CONTRAST_PAIRS.map(contrastRow).join('')}</tbody>
</table></div>
<h3>El texto es tinta</h3>
<div class="do-dont">
<div class="yes"><b>Sí</b><p class="sample ink">Texto en tinta sobre la página, con el contraste de la tabla en los dos temas.</p></div>
<div class="no"><b>No</b><p class="sample brand-no">Azul de marca como letra: en claro da ${ratioLightBrand}, por debajo de 4,5:1.</p></div>
</div>
<p class="prose">El azul de marca queda para rellenos, foco e íconos. En oscuro el mismo azul sí llega a AA, pero la regla no cambia entre temas: el texto es tinta en los dos.</p>`,
)}
${section(
  'tipografia',
  'Tipografía',
  `<p class="prose">La pila del sistema, sin fuentes que descargar. Los tamaños van en <code>rem</code> para que la escala de Preferencias agrande la interfaz entera. Los números que se comparan van con <code>tabular-nums</code>.</p>
<div class="card">
<div class="spec-row"><span class="meta">Título · 1.5rem · 700</span><span style="font-size:1.5rem;line-height:1.25;font-weight:700;letter-spacing:-.02em">Buscar trabajo no pide nada</span></div>
<div class="spec-row"><span class="meta">Subtítulo · 1.1rem · 600</span><span style="font-size:1.1rem;line-height:1.3;font-weight:600">Principios de la interfaz</span></div>
<div class="spec-row"><span class="meta">Cuerpo · 1rem · 1.6</span><span style="font-size:1rem;line-height:1.6">Un buscador de ofertas para el primer empleo, en Uruguay.</span></div>
<div class="spec-row"><span class="meta">Ayuda · .875rem</span><span style="font-size:.875rem;color:var(--muted)">Así se lee un texto de ayuda, debajo de un campo.</span></div>
<div class="spec-row"><span class="meta">Números · tabular-nums</span><span style="font-size:1rem;font-variant-numeric:tabular-nums;font-weight:600">1.234 · 56.789 · 08:30</span></div>
</div>`,
)}
${section(
  'formas',
  'Esquinas, sombras y movimiento',
  `<div class="card">
<div class="spec-row"><div class="radius-box" style="border-radius:1rem" aria-hidden="true"></div><span class="meta">Tarjeta · 1rem (rounded-2xl)</span></div>
<div class="spec-row"><div class="radius-box" style="border-radius:.75rem" aria-hidden="true"></div><span class="meta">Campo y botón · .75rem (rounded-xl)</span></div>
<div class="spec-row"><div class="radius-box" style="border-radius:999px;height:2.5rem;width:7rem" aria-hidden="true"></div><span class="meta">Chip · píldora</span></div>
</div>
<div class="spec-row" style="margin-top:1rem;display:flex;flex-wrap:wrap;gap:1rem">
<div class="shadow-box" style="box-shadow:var(--sh-card)">Tarjeta</div>
<div class="shadow-box" style="box-shadow:var(--sh-panel)">Isla</div>
<div class="shadow-box" style="box-shadow:var(--sh-hairline)">Pelo</div>
<div class="shadow-box" style="box-shadow:var(--sh-match)">Coincidencia</div>
</div>
<p class="prose">Las sombras son luces y pelos, no bordes negros. En teléfono las esquinas pasan a squircle en la app; acá quedan en el radio de arriba.</p>`,
)}
${section(
  'movimiento',
  'Movimiento',
  `<p class="prose">Las páginas de marca casi no se mueven: el movimiento es solo de respuesta al puntero y al teclado. Cuando el sistema o Preferencias piden movimiento reducido, las transiciones se apagan.</p>
<div class="table-wrap"><table class="motion-table">
<thead><tr><th scope="col">Patrón</th><th scope="col">Qué se mueve</th><th scope="col">Por qué</th><th scope="col">Con movimiento reducido</th></tr></thead>
<tbody>
<tr><th scope="row">Botón al pasar el puntero</th><td>Fondo y borde, 150 ms.</td><td>Confirma que es una acción.</td><td>Sin transición.</td></tr>
<tr><th scope="row">Pastilla de página y tarjeta enlazada</th><td>Borde hacia el azul de marca, 150 ms.</td><td>Muestra que es un enlace.</td><td>Sin transición.</td></tr>
<tr><th scope="row">Foco de teclado</th><td>Contorno de 3 px. No se anima.</td><td>Tiene que verse al instante.</td><td>No cambia.</td></tr>
<tr><th scope="row">Enlaces en texto</th><td>Grosor del subrayado al pasar. No se anima.</td><td>Sin retraso al leer.</td><td>No cambia.</td></tr>
</tbody></table></div>
<p class="muted">No hay animaciones de entrada ni de desplazamiento en estas páginas. La app usa su propia política (<code>DESIGN.md</code>, "Movimiento"); acá no se copia.</p>`,
)}
${section(
  'botones',
  'Botones',
  `<div class="card"><div class="specimen-btns" aria-hidden="true"><span class="btn">Primario</span><span class="btn ghost">Secundario</span><span class="btn danger">Destructivo</span></div>
<ul class="check-list" style="margin-top:1rem">
<li>${icon('circleCheck', 16)}<span><b>Primario</b>: relleno panel con texto onpanel. Una sola acción primaria por área.</span></li>
<li>${icon('circleCheck', 16)}<span><b>Secundario</b>: borde sky, texto ink y fondo mist al pasar.</span></li>
<li>${icon('circleCheck', 16)}<span><b>Destructivo</b>: rojo con confirmación cuando borra de verdad.</span></li>
</ul></div>
<p class="muted">Son muestras: aquí no hacen nada.</p>`,
)}
${section(
  'accesibilidad',
  'Accesibilidad',
  `<ul class="check-list">
<li>${icon('circleCheck', 16)}<span>El texto va en tinta o en un tono derivado de ella. Los pares de la tabla pasan AA en claro y en oscuro; el único que no pasa es el de ejemplo.</span></li>
<li>${icon('circleCheck', 16)}<span>El foco se ve siempre: contorno de 3 px en azul de marca, o en blanco sobre la isla.</span></li>
<li>${icon('circleCheck', 16)}<span>Todo se usa con teclado, y el orden de lectura sigue al orden visual.</span></li>
<li>${icon('circleCheck', 16)}<span>Movimiento reducido, alto contraste y escala se respetan, tanto los del sistema como los de Preferencias.</span></li>
<li>${icon('circleCheck', 16)}<span>Las imágenes decorativas van ocultas para el lector de pantalla; las que muestran algo llevan texto alternativo.</span></li>
</ul>`,
)}
${section(
  'marca',
  'La marca',
  `<p class="prose">El nombre es JobIt y es un producto de WeFaber. Se usan los archivos tal cual: sin recolorear, sin estirar y sin ponerles nada encima. Para nombrar el producto en un texto, escribí <strong>JobIt</strong>, con mayúscula en la J y en la I.</p>
${assetTiles()}`,
)}
<p class="muted">Esta página es la versión pública de la guía de diseño de JobIt. Si algo de acá no coincide con la app, manda la app.</p>`

  return layout(webPage(title, description, '/design'), body, { wide: true })
}

/** `/press`: quién es JobIt, qué hace y de dónde salen los archivos de marca. */
export function pressPageHtml(): string {
  const origin = publicOrigin()
  const title = 'Prensa · JobIt'
  const description =
    'Qué es JobIt, en una línea y en un párrafo, los datos del producto y los archivos de marca para quien escriba sobre el buscador de trabajo de Uruguay.'

  const body = `
<section class="island"><p class="eyebrow">Prensa</p><h1>JobIt para prensa</h1>
<blockquote class="pull"><p>${PRESS_ONE_LINER}</p></blockquote>
<div class="ctas">${button(mailto('Prensa: JobIt'), 'Escribir a prensa')}${button('/design#marca', 'Descargar la marca', 'ghost')}</div></section>
${subnav('/press')}
${section(
  'parrafo',
  'En un párrafo',
  `<div class="card prose"><p style="color:var(--ink);font-size:1rem">${PRESS_PARAGRAPH}</p></div>`,
  'Se puede citar tal cual, con el nombre del producto y WeFaber.',
)}
${section(
  'datos',
  'Los datos',
  `<dl class="facts">${PRESS_FACTS.map(
    ([name, value]) => `<div><dt>${name}</dt><dd>${value}</dd></div>`,
  ).join('')}</dl>`,
)}
${section(
  'material',
  'Marca y material',
  `<p class="prose">El logo, los íconos y la imagen para compartir están en <a href="${origin}/design#marca">la página de diseño</a>, con las reglas de uso. Estos son los mismos archivos:</p>${assetTiles()}`,
)}
${section(
  'contacto',
  'Contacto de prensa',
  grid([
    `<article class="card"><div class="head">${icon('mail', 20)}<h3>Escribinos</h3></div><p>Escribinos con el medio, el tema y la fecha de cierre. Contestamos de lunes a viernes.</p><div class="ctas" style="margin-top:.75rem">${button(mailto('Prensa: JobIt'), 'Escribir a prensa')}</div><p class="muted">Correo: ${CONTACT_EMAIL}</p></article>`,
    card(
      'shieldCheck',
      'Qué se guarda',
      `Sobre qué se guarda y qué no, la referencia es la <a href="${origin}/privacidad">política de privacidad</a>.`,
    ),
  ]),
)}`

  return layout(webPage(title, description, '/press'), body, { wide: true })
}

/** `/investors`: la tesis, lo construido, cómo gana dinero y qué alianzas busca. */
export function investorsPageHtml(): string {
  const origin = publicOrigin()
  const title = 'Inversores y alianzas · JobIt'
  const description =
    'Qué es JobIt, qué está construido hoy, cómo piensa ganar dinero y qué alianzas busca: portales, ATS, cámaras, formación y empleo joven en Uruguay.'

  const body = `
${hero(
  'Tesis y alianzas',
  'Inversores y alianzas',
  'JobIt ordena la búsqueda de trabajo en Uruguay y le da a quien publica herramientas para llegar mejor. Esto es lo que hay hoy, cómo se sostiene y con quién queremos construirlo.',
  [
    button(mailto('Inversores y alianzas: JobIt'), 'Escribir por alianzas'),
    button('#construido', 'Ver lo construido', 'ghost'),
  ],
)}
${subnav('/investors')}
${section(
  'tesis',
  'La tesis',
  grid(
    [
      card(
        'route',
        'El problema',
        'En Uruguay, quien busca su primer empleo se encuentra con portales viejos: listas sin filtros útiles, avisos duplicados, cuentas obligatorias para guardar una oferta y formularios que no dicen qué pasa con los datos. Y quien contrata no tiene forma de saber a quién llegó.',
      ),
      card(
        'layers',
        'Lo que hace JobIt',
        'JobIt ataca las dos puntas: un tablero que se usa sin cuenta, con lo guardado en el navegador, y un panel para las empresas con las vistas, las postulaciones y las palabras clave de cada oferta.',
      ),
    ],
    true,
  ),
)}
${section(
  'construido',
  'Qué está construido hoy',
  grid([
    card(
      'dashboard',
      'Tablero',
      'Ofertas de los portales públicos y de los sitios propios de las empresas, con búsqueda, filtros, atajos de texto, guardadas, descartadas y seguimiento de postulaciones, todo en el navegador.',
      { href: '/', label: 'Abrir el tablero' },
    ),
    card(
      'briefcase',
      'Panel de empresa',
      'Publicación y edición de ofertas, métricas por día, palabras clave y el estado de cada aviso. Gratis para publicar.',
      { href: '/publicar', label: 'Cómo publicar' },
    ),
    card(
      'chart',
      'Mercado',
      'Series de qué se busca y qué se publica, con los cortes que sirven para decidir.',
      { href: '/mercado', label: 'Ver el mercado' },
    ),
    card(
      'store',
      'Servicios',
      'Servicios de emprendedores y oficios, además de las ofertas.',
      { href: '/?view=services', label: 'Ver servicios' },
    ),
    card(
      'bot',
      'Conector MCP',
      'Para que un agente busque ofertas sin cuenta y sin dejar datos.',
    ),
  ]),
)}
${section(
  'modelo',
  'Cómo gana dinero',
  grid(
    [
      `<article class="card"><div class="head">${icon('handCoins', 20)}<h3>Gratis</h3></div><p>Quien busca trabajo usa todo sin pagar y sin cuenta.</p><ul class="check-list" style="margin-top:.6rem">
<li>${icon('circleCheck', 16)}<span>El tablero y la búsqueda.</span></li>
<li>${icon('circleCheck', 16)}<span>El perfil básico.</span></li>
<li>${icon('circleCheck', 16)}<span>Publicar una oferta.</span></li></ul></article>`,
      `<article class="card"><div class="head">${icon('sparkles', 20)}<h3>Pago</h3><span class="tag" style="margin-left:auto">En preparación</span></div><p>Funciones con IA para quien publica: rutas de evaluación para un puesto, análisis de postulaciones que explica en qué se basa, un perfil con feed de novedades y un video de presentación por puesto. Empresas, emprendedores y oficios pagan por ellas; todavía no están activas.</p></article>`,
    ],
    true,
  ),
)}
${section(
  'alianzas',
  'Alianzas que buscamos',
  grid(PARTNERSHIPS.map(([name, text, icon_]) => card(icon_, name, text))),
)}
${section(
  'datos',
  'Cómo tratamos los datos',
  grid([
    card(
      'shieldCheck',
      'Buscar no deja nada',
      'Buscar trabajo no deja nada en el servidor: ni la IP, ni el historial de lo que se miró. Las métricas del panel de empresa son contadores por oferta y por día, nunca una fila por persona. Las funciones de IA corren con laboratorios de Estados Unidos y el costo por uso entra en el precio del plan.',
    ),
  ]),
)}
<section class="island" id="hablemos"><h2>Hablemos</h2><p class="lede">Si querés ver los números, entender el producto o proponer una alianza, escribinos. Contamos qué hay construido, qué falta y con qué criterio se decide.</p>
<div class="ctas">${button(mailto('Inversores y alianzas: JobIt'), 'Escribir por alianzas')}${button('/design', 'Cómo está diseñado', 'ghost')}</div>
<p class="muted" style="color:color-mix(in srgb,var(--onpanel) 78%,transparent)">La <a href="${origin}/privacidad">política de privacidad</a> dice qué se guarda.</p></section>`

  return layout(webPage(title, description, '/investors'), body, { wide: true })
}

/** `/contacto`: un correo y qué escribir, sin formulario ni base de datos. */
export function contactPageHtml(): string {
  const origin = publicOrigin()
  const title = 'Contacto · JobIt'
  const description =
    'Cómo escribirle a JobIt: qué correo usar según el tema, qué contar y qué no hace falta mandar.'

  const topic = (
    name: string,
    subject: string,
    text: string,
    extra = '',
  ): string =>
    `<article class="card"><div class="head"><h3>${name}</h3></div><p>${text}</p>${extra}<div class="ctas" style="margin-top:.75rem">${button(mailto(subject), `Escribir por ${name.toLowerCase()}`)}</div></article>`

  const body = `
${hero(
  'Contacto',
  'Contacto',
  'Un correo, cuatro temas. No hay formulario: no hace falta dejar datos en una base para escribirnos.',
  [
    button(`mailto:${CONTACT_EMAIL}`, `Escribir a ${CONTACT_EMAIL}`),
    button('#privacidad', 'Qué no guardamos', 'ghost'),
  ],
)}
${subnav('/contacto')}
${section(
  'temas',
  'Cuatro temas',
  grid(
    [
      topic(
        'Empresas',
        'Empresas: JobIt',
        'Si querés publicar ofertas o servicios, entrar al panel o revisar una publicación, contanos el nombre de la empresa y qué querés hacer.',
        `<p class="muted"><a href="${origin}/publicar">Cómo publicar ofertas</a></p>`,
      ),
      topic(
        'Quien busca trabajo',
        'Quien busca trabajo: JobIt',
        'Si una oferta está cerrada, mal cargada o no es de Uruguay, mandá el enlace. Si algo de la app no funciona, contá qué mirabas y en qué navegador. No mandes datos personales: con el enlace alcanza.',
      ),
      topic(
        'Prensa',
        'Prensa: JobIt',
        'Material, datos y marca en la página de prensa. Para una entrevista o un dato puntual, escribí con el medio y la fecha de cierre.',
        `<p class="muted"><a href="${origin}/press">Material para prensa</a></p>`,
      ),
      topic(
        'Inversores y alianzas',
        'Inversores y alianzas: JobIt',
        'Qué buscamos y qué hay construido está en inversores y alianzas. Si querés proponer algo, contanos en dos líneas de qué se trata.',
        `<p class="muted"><a href="${origin}/investors">Inversores y alianzas</a></p>`,
      ),
    ],
    true,
  ),
)}
${section(
  'como',
  'Cómo escribir',
  grid([
    card(
      'mail',
      'El asunto y el cuerpo',
      'En el asunto, una palabra que diga de qué se trata; en el cuerpo, lo que necesitás. Contestamos de lunes a viernes.',
    ),
  ]),
)}
${section(
  'privacidad',
  'Lo que no guardamos',
  grid([
    card(
      'eyeOff',
      'Sin registro de quién escribe',
      `JobIt no pide cuenta para buscar y no registra quién mira qué oferta. Si escribís por correo, ese correo queda en la casilla de siempre y se borra cuando el tema se resuelve. Qué se guarda y qué no está en la <a href="${origin}/privacidad">política de privacidad</a>.`,
    ),
  ]),
)}`

  return layout(webPage(title, description, '/contacto'), body, { wide: true })
}

export const notFoundPage = (): string =>
  layout(
    {
      title: 'No encontramos eso · JobIt',
      description: 'La página o la oferta no existe o ya no está publicada.',
      path: '/',
    },
    `<h1>No encontramos eso</h1><p>La página o la oferta no existe, o ya no está publicada.</p><a class="cta" href="${escapeHtml(publicOrigin())}/">Volver a las ofertas</a>`,
  )

const feedJobs = (feed: JobsFile, predicate: (job: Job) => boolean): Job[] =>
  feed.jobs.filter(predicate)

export const jobsByCategory = (feed: JobsFile, slug: string): Job[] =>
  feedJobs(feed, (job) => job.category === slug)

export const jobsByDepartment = (feed: JobsFile, department: string): Job[] =>
  feedJobs(feed, (job) => job.department === department)

export const jobsByRole = (feed: JobsFile, slug: string): Job[] =>
  feedJobs(feed, (job) => roleOf(job.title)?.slug === slug)

export const categoryPageHtml = (slug: string, jobs: Job[]): string =>
  listPageHtml({
    title: `Ofertas en ${categoryLabel(slug)}`,
    description: `Todas las ofertas de ${categoryLabel(slug)} publicadas en JobIt, actualizadas con cada scrapeo.`,
    path: `/rubro/${encodeURIComponent(slug)}`,
    intro: `Estas son las ofertas de ${categoryLabel(slug)} que hay hoy en el tablero.`,
    jobs,
    appQuery: `?category=${encodeURIComponent(slug)}`,
  })

export const departmentPageHtml = (department: string, jobs: Job[]): string =>
  listPageHtml({
    title: `Ofertas de trabajo en ${department}`,
    description: `Ofertas de trabajo en ${department}, Uruguay, reunidas en JobIt y actualizadas con cada scrapeo.`,
    path: `/departamento/${encodeURIComponent(department)}`,
    intro: `Estas son las ofertas publicadas para ${department}.`,
    jobs,
    appQuery: `?department=${encodeURIComponent(department)}`,
  })

export const rolePageHtml = (slug: string, jobs: Job[]): string => {
  const label = ROLES.find((role) => role.slug === slug)?.label ?? slug
  return listPageHtml({
    title: `Ofertas de ${label}`,
    description: `Ofertas de ${label} en Uruguay, reunidas en JobIt.`,
    path: `/puesto/${encodeURIComponent(slug)}`,
    intro: `Estas son las ofertas para ${label} que hay hoy.`,
    jobs,
    appQuery: `?q=${encodeURIComponent(label)}`,
  })
}

export const categorySlugs = (): string[] =>
  CATEGORIES.map((category) => category.slug)

/** Un listado entra al sitemap desde esta cantidad de ofertas: con menos, la
 * página es casi vacía y un buscador la trata como contenido flaco. */
export const MIN_LISTING_OFFERS = 3

/**
 * El día de publicación, nunca uno futuro. Una fuente publica con fecha de
 * mañana y Google, al toparse con una fecha que todavía no pasó, descarta el
 * lastmod de todo el sitemap y deja de creerle a los siguientes.
 */
export function postedDay(value: string | undefined): string | undefined {
  if (!value) return undefined
  const day = value.slice(0, 10)
  const today = new Date().toISOString().slice(0, 10)
  return day > today ? today : day
}

/**
 * Lo que alguien busca como "trabajo en Montevideo" o "ofertas de ventas": un
 * listado por rubro, departamento y puesto con ofertas hoy, y la ficha de cada
 * oferta con la fecha en que se publicó.
 */
export function listingSitemapEntries(feed: JobsFile): SitemapEntry[] {
  const tally = (keys: (string | null | undefined)[]): string[] => {
    const counts = new Map<string, number>()
    for (const key of keys) if (key) counts.set(key, (counts.get(key) ?? 0) + 1)
    return [...counts]
      .filter(([, count]) => count >= MIN_LISTING_OFFERS)
      .map(([key]) => key)
      .sort()
  }
  const listing = (prefix: string, priority: number) => (key: string) => ({
    path: `${prefix}/${encodeURIComponent(key)}`,
    changefreq: 'daily' as const,
    priority,
  })

  return [
    ...tally(feed.jobs.map((job) => job.department)).map(
      listing('/departamento', 0.7),
    ),
    ...tally(feed.jobs.map((job) => job.category)).map(listing('/rubro', 0.7)),
    ...tally(feed.jobs.map((job) => roleOf(job.title)?.slug)).map(
      listing('/puesto', 0.6),
    ),
    ...feed.jobs.map((job) => ({
      path: `/empleo/${encodeURIComponent(job.id)}`,
      lastmod: postedDay(job.date_posted),
      changefreq: 'weekly' as const,
      priority: 0.5,
    })),
  ]
}
export { buildMarketReport }
export { loadFeed, lookupJob }
export { htmlResponse }
