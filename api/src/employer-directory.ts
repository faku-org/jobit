import {
  companySizeLabel,
  isBrandColor,
  isReservedCompanySlug,
} from './companies.ts'
import { employerFacets, employerKey, employerProfile } from './employers.ts'
import { sameEmployerName } from './employer-page.ts'
import { escapeHtml, layout, publicOrigin } from './pages.ts'
import { compositeOver, textOnColor } from './pages/contrast.ts'
import { LIGHT } from './pages/tokens.ts'
import type { Job } from './types.ts'

/**
 * `/empresas`: el directorio de empresas con ofertas, servido por la API como
 * el resto de las páginas indexables.
 *
 * Qué empresa es pública sigue la misma regla que su página (`/empresas/<slug>`):
 * estar en el tablero con ofertas. La cuenta de la empresa, si existe, suma el
 * logo y el sitio solo cuando está aprobada; una cuenta pendiente, suspendida
 * o desactivada no se lista, aunque el nombre aparezca en avisos de terceros.
 * Los slugs reservados (`entrar`, `admin`, …) tampoco se listan: su dirección
 * es otra pantalla.
 */

export interface DirectoryAccount {
  name: string
  status: string
  logo: string
  website: string
  deactivated?: boolean
  banner?: string
  tagline?: string
  size?: string
  brand_color?: string
  highlights?: string[]
  website_verified?: boolean
}

export interface DirectoryEntry {
  slug: string
  label: string
  count: number
  /** El rubro más repetido en sus ofertas, si lo hay. */
  sector: string | null
  /** El departamento más repetido, si lo hay. */
  department: string | null
  /** URL completa del logo de la cuenta aprobada, si lo tiene. */
  logo: string | null
  /** URL completa del banner de la cuenta aprobada, si lo tiene. */
  banner: string | null
  /** Bajada cargada en el panel, o '' si no cargó ninguna. */
  tagline: string
  /** Código de tamaño (`COMPANY_SIZES`) o '' si no cargó ninguno. */
  size: string
  /** `#rrggbb` de marca o '' si no tiene. */
  brandColor: string
  /** Proyectos o productos destacados (hasta 3), texto plano. */
  highlights: string[]
  /** Puede ir a Destacadas: aprobada, con sitio verificado y ofertas. */
  featured: boolean
}

export type DirectorySort = 'ofertas' | 'nombre'

export const DIRECTORY_PER_PAGE = 50

const logoUrl = (logo: string): string | null => {
  if (!logo) return null
  if (/^https?:\/\//i.test(logo)) return logo
  return logo.startsWith('/') ? `${publicOrigin()}${logo}` : null
}

export function buildEmployerDirectory(
  jobs: Job[],
  accounts: readonly DirectoryAccount[],
): DirectoryEntry[] {
  const entries: DirectoryEntry[] = []
  for (const facet of employerFacets(
    jobs,
    undefined,
    Number.POSITIVE_INFINITY,
  )) {
    if (isReservedCompanySlug(facet.value)) continue
    const account = accounts.find((candidate) =>
      sameEmployerName(candidate.name, facet.value),
    )
    if (account && (account.status !== 'approved' || account.deactivated))
      continue
    const profile = employerProfile(jobs, facet.value)
    const approved = account?.status === 'approved' && !account.deactivated
    const brandColor =
      approved && account.brand_color && isBrandColor(account.brand_color)
        ? account.brand_color.toLowerCase()
        : ''
    entries.push({
      slug: facet.value,
      label: facet.label,
      count: facet.count,
      sector: profile?.categories[0]?.label ?? null,
      department: profile?.departments[0]?.value ?? null,
      logo: approved ? logoUrl(account.logo) : null,
      banner: approved && account.banner ? logoUrl(account.banner) : null,
      tagline: approved ? (account.tagline ?? '') : '',
      size: approved ? (account.size ?? '') : '',
      brandColor,
      highlights: approved ? (account.highlights ?? []) : [],
      featured: Boolean(
        approved && account.website_verified && facet.count > 0,
      ),
    })
  }
  return entries
}

export function filterEmployerDirectory(
  entries: readonly DirectoryEntry[],
  query: string,
): DirectoryEntry[] {
  const needle = employerKey(query)
  if (!needle) return [...entries]
  return entries.filter(
    (entry) =>
      employerKey(entry.label).includes(needle) || entry.slug.includes(needle),
  )
}

export function sortEmployerDirectory(
  entries: readonly DirectoryEntry[],
  sort: DirectorySort,
): DirectoryEntry[] {
  const byName = (a: DirectoryEntry, b: DirectoryEntry): number =>
    a.label.localeCompare(b.label, 'es')
  return [...entries].sort((a, b) =>
    sort === 'nombre'
      ? byName(a, b) || b.count - a.count
      : b.count - a.count || byName(a, b),
  )
}

/**
 * Destacadas: hasta 4 con cuenta aprobada, sitio verificado y ofertas abiertas,
 * ordenadas por cantidad de ofertas. Sin candidatas no hay panel.
 */
export function selectFeaturedDirectory(
  entries: readonly DirectoryEntry[],
  limit: number = 4,
): DirectoryEntry[] {
  return entries
    .filter((entry) => entry.featured && entry.count > 0)
    .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label, 'es'))
    .slice(0, limit)
}

export interface DirectoryPage {
  entries: DirectoryEntry[]
  page: number
  pages: number
  total: number
}

export function paginateEmployerDirectory(
  entries: readonly DirectoryEntry[],
  page: number,
  perPage: number = DIRECTORY_PER_PAGE,
): DirectoryPage {
  const total = entries.length
  const pages = Math.max(1, Math.ceil(total / perPage))
  const current = Math.min(Math.max(1, Math.trunc(page) || 1), pages)
  return {
    entries: entries.slice((current - 1) * perPage, current * perPage),
    page: current,
    pages,
    total,
  }
}

const plural = (count: number, one: string, many: string): string =>
  count === 1 ? one : many

/**
 * La banda inferior es vidrio: un tinte claro translúcido sobre la marca, con
 * blur. El texto se elige contra el color EFECTIVO (tinte compuesto sobre la
 * marca), así que pasa AA en los dos temas con cualquier marca. Con banner los
 * colores de atrás se desconocen: ahí el tinte sube a 85% blanco, que sobre el
 * peor fondo posible (negro) deja canales >= 217 y la tinta oscura queda
 * holgadamente sobre 4,5:1; el sólido de respaldo es esa misma cuenta sobre un
 * gris medio.
 */
export const DIR_BAND_ALPHA = 0.62
export const DIR_BAND_BANNER_ALPHA = 0.85

const entryInitial = (label: string): string =>
  ([...label.trim()][0] ?? '?').toUpperCase()

const offersText = (entry: DirectoryEntry): string =>
  `${entry.count} ${plural(entry.count, 'oferta abierta', 'ofertas abiertas')}`

const entryCard = (
  entry: DirectoryEntry,
  variant: 'featured' | 'grid' = 'grid',
): string => {
  const meta = [entry.sector, entry.department].filter(Boolean).join(' · ')
  const subtitle = entry.tagline.trim() || meta
  const href = `${escapeHtml(publicOrigin())}/empresas/${encodeURIComponent(entry.slug)}`

  const banner = entry.banner
    ? `<img class="dir-banner dir-banner--band" src="${escapeHtml(entry.banner)}" alt="" loading="lazy"/><img class="dir-banner dir-banner--top" src="${escapeHtml(entry.banner)}" alt="" loading="lazy"/>`
    : ''
  const brandStyle = entry.brandColor
    ? ` style="--dir-brand:${escapeHtml(entry.brandColor)};--dir-brand-on:${textOnColor(entry.brandColor)}"`
    : ''
  const layerClass = entry.banner
    ? 'dir-brandlayer dir-brandlayer--banner'
    : entry.brandColor
      ? 'dir-brandlayer dir-brandlayer--brand'
      : 'dir-brandlayer dir-brandlayer--neutral'
  let topInner = ''
  if (entry.logo) {
    topInner = `<img class="dir-logo" src="${escapeHtml(entry.logo)}" alt="" loading="lazy"/>`
  } else if (entry.brandColor && !entry.banner) {
    topInner = `<span class="dir-initial-on-brand" aria-hidden="true">${escapeHtml(entryInitial(entry.label))}</span>`
  } else {
    topInner = `<span class="dir-initial" aria-hidden="true">${escapeHtml(entryInitial(entry.label))}</span>`
  }
  const brandlayer = `<span class="${layerClass}" aria-hidden="true">${banner}</span>`
  const topzone = `<span class="dir-topzone">${topInner}</span>`

  // Banda: sólido efectivo como respaldo; el vidrio translúcido va por CSS.
  let bandClass = 'dir-band dir-band--neutral'
  let bandStyle = ''
  if (entry.banner) {
    const solid = compositeOver('#ffffff', DIR_BAND_BANNER_ALPHA, '#808080')
    bandClass = 'dir-band dir-band--brand dir-band--banner-glass'
    bandStyle = ` style="--dir-band-bg:${solid};--dir-band-on:${LIGHT.ink}"`
  } else if (entry.brandColor) {
    const effective = compositeOver('#ffffff', DIR_BAND_ALPHA, entry.brandColor)
    bandClass = 'dir-band dir-band--brand'
    bandStyle = ` style="--dir-band-bg:${effective};--dir-band-on:${textOnColor(effective)}"`
  }

  const sizeLabel = companySizeLabel(entry.size)
  const sizeChip = sizeLabel
    ? `<span class="dir-chip dir-chip--size">${escapeHtml(sizeLabel)}</span>`
    : ''
  const highlights = entry.highlights.filter(Boolean)
  let mainChip = ''
  let offersLine = ''
  if (highlights.length > 0) {
    const joined = highlights.join(', ')
    mainChip = `<span class="dir-chip dir-chip--main dir-chip--highlights"><span class="dir-chip-text" aria-hidden="true">${escapeHtml(joined)}</span><span class="visually-hidden">${escapeHtml(joined)}</span></span>`
    offersLine = `<span class="dir-offers-line">${escapeHtml(offersText(entry))}</span>`
  } else {
    mainChip = `<span class="dir-chip dir-chip--main">${escapeHtml(offersText(entry))}</span>`
  }

  return `<article class="dir-card dir-card--${variant}"><a class="dir-card-link" href="${href}" aria-label="${escapeHtml(entry.label)}"${entry.banner ? '' : brandStyle}>${brandlayer}${topzone}<span class="${bandClass}"${bandStyle}><span class="dir-name">${escapeHtml(entry.label)}</span>${subtitle ? `<span class="dir-subtitle">${escapeHtml(subtitle)}</span>` : ''}<span class="dir-chips">${sizeChip}${mainChip}</span>${offersLine}</span></a></article>`
}

const pageHref = (q: string, sort: DirectorySort, page: number): string => {
  const params = new URLSearchParams()
  if (q) params.set('q', q)
  if (sort === 'nombre') params.set('orden', 'nombre')
  if (page > 1) params.set('pagina', String(page))
  const query = params.toString()
  return `${escapeHtml(publicOrigin())}/empresas${query ? `?${query}` : ''}`
}

export function companiesDirectoryHtml(
  filtered: readonly DirectoryEntry[],
  options: { q: string; sort: DirectorySort; page: number },
): string {
  const { q, sort } = options
  const result = paginateEmployerDirectory(filtered, options.page)
  const { entries, page, pages, total } = result

  const title = 'Empresas con ofertas de trabajo en Uruguay · JobIt'
  const description =
    'Las empresas que publican ofertas en JobIt: cuántas ofertas abiertas tiene cada una y a qué se dedica.'

  const featured = selectFeaturedDirectory(filtered)

  const form = `<form class="dir-controls" method="get" action="${escapeHtml(publicOrigin())}/empresas">
<label class="visually-hidden" for="dir-q">Buscar por nombre</label>
<input class="dir-search" id="dir-q" type="search" name="q" value="${escapeHtml(q)}" placeholder="Nombre de la empresa"/>
<label class="visually-hidden" for="dir-orden">Orden</label>
<select class="dir-sort" id="dir-orden" name="orden"><option value="ofertas"${sort === 'ofertas' ? ' selected' : ''}>Más ofertas</option><option value="nombre"${sort === 'nombre' ? ' selected' : ''}>Nombre</option></select>
<button class="btn dir-submit" type="submit">Buscar</button>
</form>`

  const featuredPanel =
    featured.length > 0
      ? `<section class="dir-featured" aria-labelledby="dir-featured-title"><span class="dir-glow" aria-hidden="true"></span><h2 class="dir-featured-title" id="dir-featured-title">Destacadas</h2><div class="dir-featured-grid">${featured.map((entry) => entryCard(entry, 'featured')).join('')}</div></section>`
      : ''

  const body =
    entries.length > 0
      ? `<div class="dir-grid">${entries.map((entry) => entryCard(entry)).join('')}</div>`
      : `<p class="muted dir-empty">${total === 0 && q ? `No encontramos empresas con “${escapeHtml(q)}”.` : 'Todavía no hay empresas con ofertas abiertas para mostrar.'}</p>`

  const pager =
    pages > 1
      ? `<nav class="dir-pager" aria-label="Páginas de empresas">${page > 1 ? `<a class="btn ghost" href="${pageHref(q, sort, page - 1)}">Anterior</a>` : ''}<span class="muted">Página ${page} de ${pages}</span>${page < pages ? `<a class="btn ghost" href="${pageHref(q, sort, page + 1)}">Siguiente</a>` : ''}</nav>`
      : ''

  const html = `<div class="dir-page">
<h1 class="dir-title">Empresas en JobIt</h1>
${featuredPanel}
<div class="dir-head-row"><h2 class="dir-section-title">Uruguay</h2>${form}</div>
<p class="muted dir-count">${total} ${plural(total, 'empresa', 'empresas')}${q ? ` con “${escapeHtml(q)}” en el nombre` : ''}.</p>
${body}
${pager}
</div>`

  return layout(
    {
      title,
      description,
      path: '/empresas',
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'WebPage',
        name: title,
        description,
        url: `${publicOrigin()}/empresas`,
        inLanguage: 'es-UY',
      },
    },
    html,
    { wide: true, xwide: true },
  )
}
