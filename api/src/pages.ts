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
const STYLE = `
:root { color-scheme: light dark;
  --mist:#e3f2fd; --surface:#ffffff; --sky:#90caf9; --brand:#2196f3; --ink:#0d47a1;
  --panel:#0d47a1; --onpanel:#ffffff; --wash:#e3f2fd;
  --muted:color-mix(in srgb,var(--ink) 85%,#fff); --soft:color-mix(in srgb,var(--ink) 92%,#fff);
  --line:color-mix(in srgb,var(--ink) 10%,transparent); --edge:color-mix(in srgb,var(--sky) 55%,transparent);
  --sh-card:0 2px 10px rgba(13,71,161,.08); --sh-panel:0 8px 30px rgba(13,71,161,.28); }
@media (prefers-color-scheme: dark) { :root {
  --mist:#0a1220; --surface:#111c2e; --sky:#3e6fa3; --brand:#4c9ffe; --ink:#eef3f8;
  --panel:#17243a; --onpanel:#e6effb; --wash:#133152;
  --muted:#c5ced8; --soft:#d8e0e8;
  --line:color-mix(in srgb,var(--ink) 12%,transparent); --edge:color-mix(in srgb,var(--sky) 70%,transparent);
  --sh-card:0 2px 10px rgba(6,16,36,.48); --sh-panel:0 8px 30px rgba(6,16,36,.58); } }
* { box-sizing:border-box; }
html { -webkit-text-size-adjust:100%; }
body { margin:0; background:var(--mist); color:var(--ink); font:16px/1.6 -apple-system,BlinkMacSystemFont,"SF Pro Text","Segoe UI",system-ui,sans-serif; -webkit-font-smoothing:antialiased; }
a { color:var(--ink); text-decoration:underline; text-decoration-thickness:1px; text-underline-offset:.2em; }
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
.cta, .btn { display:inline-flex; align-items:center; justify-content:center; gap:.4rem; background:var(--panel); color:var(--onpanel); font-weight:600; font-size:.9rem; text-decoration:none; border-radius:.75rem; padding:.7rem 1.1rem; margin:.5rem .5rem .5rem 0; border:1px solid var(--brand); }
.cta:hover, .btn:hover { background:var(--brand); border-color:var(--brand); color:#fff; text-decoration:none; }
.cta.ghost, .btn.ghost { background:var(--surface); color:var(--ink); border-color:var(--sky); }
.cta.ghost:hover, .btn.ghost:hover { background:var(--mist); border-color:var(--brand); color:var(--ink); }
ul.jobs { list-style:none; padding:0; margin:1rem 0; }
ul.jobs li { border-top:1px solid var(--line); padding:.9rem 0; }
ul.jobs a { font-weight:600; }
ul.jobs .where { color:var(--muted); font-size:.875rem; }
table { width:100%; border-collapse:collapse; font-size:.9rem; }
td,th { text-align:left; padding:.4rem .5rem; border-bottom:1px solid var(--line); }
footer { border-top:1px solid var(--edge); background:var(--surface); padding:1.25rem 1rem; }
footer nav { display:flex; flex-wrap:wrap; gap:.5rem 1.25rem; font-size:.875rem; max-width:44rem; margin:0 auto; }

/* Las páginas de marca (/design, /press, /investors, /contacto). */
.lede { font-size:1.0625rem; line-height:1.5; color:var(--soft); max-width:38rem; }
.swatches { display:grid; grid-template-columns:repeat(auto-fit,minmax(min(100%,9.5rem),1fr)); gap:.6rem; margin:1rem 0; }
.swatch { border:1px solid var(--edge); border-radius:1rem; overflow:hidden; background:var(--surface); }
.swatch .pig { height:3rem; border-bottom:1px solid var(--line); }
.swatch .who { padding:.5rem .7rem; }
.swatch .who b { display:block; font-size:.8125rem; }
.swatch .who span { display:block; font-size:.75rem; color:var(--muted); line-height:1.35; }
.card { background:var(--surface); border:1px solid var(--edge); border-radius:1.25rem; box-shadow:var(--sh-card); padding:1rem 1.1rem; margin:1rem 0; }
.card h3 { margin-top:0; }
.quote { border-left:3px solid var(--sky); padding:.1rem 0 .1rem .9rem; margin:1rem 0; color:var(--soft); }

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
@media (prefers-reduced-motion:no-preference) { .btn, .cta, .similar li a { transition:background-color .15s,border-color .15s; } }
`

export interface PageMeta {
  title: string
  description: string
  path: string
  /** Uno o varios bloques JSON-LD: una ficha puede marcar el servicio y, con
   * el mismo proveedor, quién está atrás. */
  jsonLd?: Record<string, unknown> | Record<string, unknown>[] | null
}

export function layout(meta: PageMeta, body: string): string {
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
${jsonLd}
<style>${STYLE}</style>
</head>
<body>
<a class="skip" href="#main">Ir al contenido</a>
<header class="brand"><a class="logo" href="${escapeHtml(origin)}/">JobIt</a><span class="muted">Ofertas de trabajo en Uruguay</span></header>
<main class="wrap" id="main">
${body}
</main>
<footer>
<nav>
<a href="${escapeHtml(origin)}/">Buscar ofertas</a>
<a href="${escapeHtml(origin)}/mercado">Mercado</a>
<a href="${escapeHtml(origin)}/publicar">Publicar ofertas</a>
<a href="${escapeHtml(origin)}/design">Diseño</a>
<a href="${escapeHtml(origin)}/press">Prensa</a>
<a href="${escapeHtml(origin)}/investors">Inversores</a>
<a href="${escapeHtml(origin)}/contacto">Contacto</a>
<a href="${escapeHtml(origin)}/terminos">Términos</a>
<a href="${escapeHtml(origin)}/privacidad">Privacidad</a>
</nav>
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
 * La puerta indexable para quien quiere publicar. Quien busca trabajo y quien
 * contrata buscan cosas distintas ("ofertas de cajero" contra "dónde publicar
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
<h1>Publicá tus ofertas de trabajo en Uruguay</h1>
<p>JobIt es un buscador de ofertas pensado para quien busca su primer empleo o un puesto que no pide experiencia previa. Si tu empresa contrata, podés publicar acá tus ofertas, sin costo, y llegar a esas personas.</p>
<a class="cta" href="${escapeHtml(origin)}/empresas">Crear la cuenta de empresa</a>
<a class="cta ghost" href="${escapeHtml(origin)}/">Ver cómo se ve el tablero</a>
<h2>Qué hacés desde el panel</h2>
<ul>
<li>Publicás y editás tus ofertas: título, descripción, requisitos, rubro, departamento, jornada, sueldo y fecha de cierre.</li>
<li>Cada oferta sale en el tablero y tiene su propia página, con el marcado que usan los buscadores para mostrarla como oferta de empleo.</li>
<li>Ves las vistas y las postulaciones de cada oferta, día por día, y las palabras clave con las que te encuentran.</li>
</ul>
<h2>Cómo se cuida a quien busca</h2>
<ul>
<li>Cada empresa se revisa antes de que sus ofertas salgan al tablero.</li>
<li>JobIt no registra quién mira una oferta ni quién se postula: las métricas son contadores por oferta y por día, nunca por persona.</li>
<li>Los avisos de otros portales siguen enlazando al original; las ofertas publicadas acá son las de las empresas que las cargan.</li>
</ul>
<p class="muted">Más sobre qué se guarda y qué no en la <a href="${escapeHtml(origin)}/privacidad">política de privacidad</a>.</p>`

  return layout(
    {
      title,
      description,
      path: '/publicar',
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'WebPage',
        name: title,
        description,
        url: `${origin}/publicar`,
        inLanguage: 'es-UY',
      },
    },
    body,
  )
}

/**
 * Las páginas de marca: `/design`, `/press`, `/investors` y `/contacto`.
 *
 * Son la cara pública para quien escribe sobre el producto, para quien piensa
 * invertir o armar una alianza, y para quien necesita escribirnos. No prometen
 * nada que el producto no haga hoy: lo que todavía no existe se nombra como
 * parte del plan y no como una función.
 */

/** El correo de contacto: uno solo para prensa, alianzas, empresas y soporte. */
export const CONTACT_EMAIL = 'hola@wefaber.net'

const mailto = (subject: string): string =>
  `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}`

const SWATCHES: { token: string; css: string; role: string }[] = [
  {
    token: 'mist',
    css: 'var(--mist)',
    role: 'Fondo de la página y de los campos.',
  },
  {
    token: 'surface',
    css: 'var(--surface)',
    role: 'Tarjetas y superficies elevadas.',
  },
  { token: 'sky', css: 'var(--sky)', role: 'Bordes y acentos suaves.' },
  {
    token: 'brand',
    css: 'var(--brand)',
    role: 'Foco, enlaces e íconos. Nunca texto corrido.',
  },
  {
    token: 'ink',
    css: 'var(--ink)',
    role: 'Texto principal y bordes fuertes.',
  },
  {
    token: 'panel',
    css: 'var(--panel)',
    role: 'La isla del tablero y los botones llenos.',
  },
]

/** `/design`: los principios, los tokens y la marca, como se usan en la app. */
export function designPageHtml(): string {
  const origin = publicOrigin()
  const title = 'Cómo está diseñado JobIt · JobIt'
  const description =
    'Los principios, los colores, la tipografía, el movimiento y los archivos de marca con los que está hecha la interfaz de JobIt, el buscador de trabajo de Uruguay.'

  const body = `
<h1>Cómo está diseñado JobIt</h1>
<p class="lede">JobIt es un buscador de ofertas de trabajo de Uruguay para quien busca su primer empleo. Su diseño sale de una regla: buscar trabajo no pide nada. Esto es lo mismo que usan quienes programan la app, publicado para que se pueda leer, citar o discutir.</p>

<h2>Principios</h2>
<ol>
<li>Buscar trabajo no pide cuenta, ni registro, ni nada que aceptar.</li>
<li>La privacidad se ve en la interfaz: cada panel dice qué se guarda y dónde.</li>
<li>Primero el contenido. Las ofertas, los datos y las acciones; la decoración no compite.</li>
<li>Una cosa por pantalla, en áreas que se separan y se guardan solas.</li>
<li>En español rioplatense, sin jerga técnica hacia afuera.</li>
<li>Accesible por defecto: foco visible, contraste, teclado y lector de pantalla.</li>
</ol>

<h2>Color</h2>
<p>Seis tokens y sus derivados. El tema oscuro cambia los valores y deja los nombres, así un componente no necesita saber en qué tema está. El texto es tinta; el azul de marca queda para rellenos, foco e íconos, porque una letra en azul de marca no llega al contraste mínimo sobre blanco.</p>
<div class="swatches">
${SWATCHES.map(
  (swatch) =>
    `<div class="swatch"><div class="pig" style="background:${swatch.css}"></div><div class="who"><b>${swatch.token}</b><span>${swatch.role}</span></div></div>`,
).join('\n')}
</div>

<h2>Tipografía</h2>
<p>La pila del sistema, sin fuentes que descargar: <span class="muted">-apple-system, "SF Pro Text", "Segoe UI", system-ui</span>. Los tamaños van en pasos chicos y en <code>rem</code>, así la escala de accesibilidad agranda la interfaz entera; los números que se comparan —sueldos, fechas, contadores— van con <code>tabular-nums</code>.</p>

<h2>Esquinas, sombras y movimiento</h2>
<ul>
<li>Los radios son tres: tarjetas <code>rounded-2xl</code>, campos y botones <code>rounded-xl</code>, chips <code>rounded-lg</code> o píldora.</li>
<li>Las sombras son pelos y luces (<code>card</code>, <code>panel</code>, <code>hairline</code>, <code>match</code>), nunca un borde negro.</li>
<li>El movimiento es corto y con propósito, y se apaga solo si el sistema pide movimiento reducido.</li>
<li>En teléfono las esquinas pasan a <em>squircle</em>, la curva de iOS; en escritorio queda el redondeo de siempre.</li>
</ul>

<h2>Accesibilidad</h2>
<p>Todo el texto llega a AA en claro y en oscuro, el foco se ve siempre, se navega con teclado y las imágenes decorativas van sin nombre accesible. La app suma, sin reemplazar, lo que pida el sistema: movimiento reducido, alto contraste y subrayado de enlaces.</p>

<h2 id="marca">La marca</h2>
<p>El nombre es JobIt y es un producto de WeFaber. Estos son los archivos:</p>
<ul>
<li><a href="${escapeHtml(origin)}/logo.png">logo.png</a> — la marca, para fondos claros.</li>
<li><a href="${escapeHtml(origin)}/icon-512.png">icon-512.png</a> y <a href="${escapeHtml(origin)}/icon-192.png">icon-192.png</a> — el ícono de la app.</li>
<li><a href="${escapeHtml(origin)}/apple-touch-icon.png">apple-touch-icon.png</a> — el ícono para iOS.</li>
<li><a href="${escapeHtml(origin)}/og.png">og.png</a> — la imagen que se ve al compartir un enlace.</li>
</ul>
<p>Se usan tal cual: sin recolorear, sin estirar y sin ponerles nada encima. Para nombrar el producto en un texto, escribí <strong>JobIt</strong>, con mayúscula en la J y en la I.</p>
<p class="muted">Esta página es la versión pública de la guía de diseño de JobIt. Si algo de acá no coincide con la app, manda la app.</p>`

  return layout(
    {
      title,
      description,
      path: '/design',
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'WebPage',
        name: title,
        description,
        url: `${origin}/design`,
        inLanguage: 'es-UY',
      },
    },
    body,
  )
}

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

/** `/press`: quién es JobIt, qué hace y de dónde salen los archivos de marca. */
export function pressPageHtml(): string {
  const origin = publicOrigin()
  const title = 'Prensa · JobIt'
  const description =
    'Qué es JobIt, en una línea y en un párrafo, los datos del producto y los archivos de marca para quien escriba sobre el buscador de trabajo de Uruguay.'

  const body = `
<h1>JobIt en los medios</h1>
<p class="lede">Material para quien escriba sobre el producto. Se puede citar tal cual.</p>

<h2>En una línea</h2>
<p class="quote">JobIt es el buscador de ofertas de trabajo de Uruguay para quien busca su primer empleo: sin cuenta y sin dejar datos.</p>

<h2>En un párrafo</h2>
<p>JobIt es un buscador de ofertas de trabajo de Uruguay pensado para quien busca su primer empleo o un puesto que no pide experiencia previa. Reúne en un solo tablero las ofertas de los portales públicos y las que las empresas publican en su propio sitio, y deja buscar, filtrar, guardar y descartar sin pedir cuenta: lo que la persona guarda vive en su navegador y no viaja a ningún servidor. Quien contrata tiene su propio panel, con las vistas y las postulaciones de cada oferta. Es el producto principal de WeFaber.</p>

<h2>Los datos</h2>
<table>
${PRESS_FACTS.map(
  ([name, value]) => `<tr><th scope="row">${name}</th><td>${value}</td></tr>`,
).join('\n')}
</table>

<h2>Marca y material</h2>
<p>El logo, los íconos y la imagen para compartir están en <a href="${escapeHtml(origin)}/design#marca">la página de diseño</a>, con las reglas de uso. Si necesitás algo que no está ahí, pedilo por correo.</p>

<h2>Contacto de prensa</h2>
<p>Escribinos a <a href="${mailto('Prensa: JobIt')}">${CONTACT_EMAIL}</a> con el medio, el tema y la fecha de cierre.</p>
<p class="muted">Sobre qué se guarda y qué no, la referencia es la <a href="${escapeHtml(origin)}/privacidad">política de privacidad</a>.</p>`

  return layout(
    {
      title,
      description,
      path: '/press',
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'WebPage',
        name: title,
        description,
        url: `${origin}/press`,
        inLanguage: 'es-UY',
      },
    },
    body,
  )
}

const PARTNERSHIPS: [string, string][] = [
  [
    'Portales y medios de empleo',
    'Que sus ofertas lleguen a un tablero ordenado, con filtros que funcionan y sin pedirle una cuenta a quien busca.',
  ],
  [
    'Software de RRHH y ATS',
    'Publicar en JobIt desde donde ya cargan sus búsquedas, sin copiar y pegar, y ver las métricas en el mismo lugar.',
  ],
  [
    'Cámaras, gremios y programas de primer empleo',
    'Llevar las búsquedas de sus empresas a un solo lugar y medir qué se mueve.',
  ],
  [
    'Universidades, UTU y centros de formación',
    'Que quien termina un curso encuentre rápido lo que hay para su rubro y su departamento.',
  ],
]

/** `/investors`: la tesis, lo construido, cómo gana dinero y qué alianzas busca. */
export function investorsPageHtml(): string {
  const origin = publicOrigin()
  const title = 'Inversores y alianzas · JobIt'
  const description =
    'Qué es JobIt, qué está construido hoy, cómo piensa ganar dinero y qué alianzas busca: portales, ATS, cámaras, formación y empleo joven en Uruguay.'

  const body = `
<h1>Inversores y alianzas</h1>
<p class="lede">JobIt ordena la búsqueda de trabajo en Uruguay y le da a quien publica herramientas para llegar mejor. Esto es lo que hay hoy, cómo se sostiene y con quién queremos construirlo.</p>

<h2>La tesis</h2>
<p>En Uruguay, quien busca su primer empleo se encuentra con portales viejos: listas sin filtros útiles, avisos duplicados, cuentas obligatorias para guardar una oferta y formularios que no dicen qué pasa con los datos. Y quien contrata no tiene forma de saber a quién llegó. JobIt ataca las dos puntas: un tablero que se usa sin cuenta, con lo guardado en el navegador, y un panel para las empresas con las vistas, las postulaciones y las palabras clave de cada oferta.</p>

<h2>Qué está construido hoy</h2>
<ul>
<li>El <a href="${escapeHtml(origin)}/">tablero</a>: ofertas de los portales públicos y de los sitios propios de las empresas, con búsqueda, filtros, atajos de texto, guardadas, descartadas y seguimiento de postulaciones, todo en el navegador.</li>
<li>El <a href="${escapeHtml(origin)}/publicar">panel de empresa</a>: publicación y edición de ofertas, métricas por día, palabras clave y el estado de cada aviso.</li>
<li>El <a href="${escapeHtml(origin)}/mercado">mercado</a>: series de qué se busca y qué se publica, con los cortes que sirven para decidir.</li>
<li><a href="${escapeHtml(origin)}/?view=services">Servicios</a> de emprendedores y oficios, además de las ofertas.</li>
<li>Un conector MCP, para que un agente busque ofertas sin cuenta y sin dejar datos.</li>
</ul>

<h2>Cómo gana dinero</h2>
<p>Quien busca trabajo usa todo gratis y sin cuenta. Los ingresos vienen de quien publica: empresas, emprendedores y oficios que pagan por las funciones con IA —rutas de evaluación para un puesto, análisis de postulaciones que explica en qué se basa, un perfil con feed de novedades y un video de presentación por puesto—. El tablero, la búsqueda, el perfil básico y publicar una oferta siguen siendo gratis.</p>

<h2>Alianzas que buscamos</h2>
<table>
${PARTNERSHIPS.map(
  ([name, value]) => `<tr><th scope="row">${name}</th><td>${value}</td></tr>`,
).join('\n')}
</table>

<h2>Cómo tratamos los datos</h2>
<p>Buscar trabajo no deja nada en el servidor: ni la IP, ni el historial de lo que se miró. Las métricas del panel de empresa son contadores por oferta y por día, nunca una fila por persona. Las funciones de IA corren con laboratorios de Estados Unidos y el costo por uso entra en el precio del plan.</p>

<h2>Hablemos</h2>
<p>Si querés ver los números, entender el producto o proponer una alianza, escribinos a <a href="${mailto('Inversores y alianzas: JobIt')}">${CONTACT_EMAIL}</a>. Contamos qué hay construido, qué falta y con qué criterio se decide.</p>
<p class="muted">JobIt es un producto de WeFaber. La <a href="${escapeHtml(origin)}/design">página de diseño</a> cuenta cómo está hecho y la <a href="${escapeHtml(origin)}/privacidad">política de privacidad</a>, qué se guarda.</p>`

  return layout(
    {
      title,
      description,
      path: '/investors',
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'WebPage',
        name: title,
        description,
        url: `${origin}/investors`,
        inLanguage: 'es-UY',
      },
    },
    body,
  )
}

/** `/contacto`: un correo y qué escribir, sin formulario ni base de datos. */
export function contactPageHtml(): string {
  const origin = publicOrigin()
  const title = 'Contacto · JobIt'
  const description =
    'Cómo escribirle a JobIt: qué correo usar según el tema, qué contar y qué no hace falta mandar.'

  const body = `
<h1>Contacto</h1>
<p class="lede">Un correo, cuatro temas. No hay formulario: no hace falta dejar datos en una base para escribirnos.</p>

<h2>Escribinos a <a href="mailto:${CONTACT_EMAIL}">${CONTACT_EMAIL}</a></h2>
<p>En el asunto, una palabra que diga de qué se trata; en el cuerpo, lo que necesitás. Contestamos de lunes a viernes.</p>
<div class="card"><h3>Empresas y emprendedores</h3><p>Si querés publicar ofertas o servicios, entrar al panel o revisar una publicación, contanos el nombre de la empresa y qué querés hacer.</p></div>
<div class="card"><h3>Quien busca trabajo</h3><p>Si una oferta está cerrada, mal cargada o no es de Uruguay, mandá el enlace. Si algo de la app no funciona, contá qué mirabas y en qué navegador. No mandes datos personales: con el enlace alcanza.</p></div>
<div class="card"><h3>Prensa</h3><p>Material, datos y marca en <a href="${escapeHtml(origin)}/press">la página de prensa</a>. Para una entrevista o un dato puntual, escribí con el medio y la fecha de cierre.</p></div>
<div class="card"><h3>Inversores y alianzas</h3><p>Qué buscamos y qué hay construido está en <a href="${escapeHtml(origin)}/investors">inversores y alianzas</a>. Si querés proponer algo, contanos en dos líneas de qué se trata.</p></div>

<h2>Lo que no guardamos</h2>
<p>JobIt no pide cuenta para buscar y no registra quién mira qué oferta. Si escribís por correo, ese correo queda en la casilla de siempre y se borra cuando el tema se resuelve. Qué se guarda y qué no está en la <a href="${escapeHtml(origin)}/privacidad">política de privacidad</a>.</p>`

  return layout(
    {
      title,
      description,
      path: '/contacto',
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'WebPage',
        name: title,
        description,
        url: `${origin}/contacto`,
        inLanguage: 'es-UY',
      },
    },
    body,
  )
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
