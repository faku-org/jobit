import {
  companySizeLabel,
  isBrandColor,
  isReservedCompanySlug,
} from './companies.ts'
import {
  employerDirectoryFacets,
  employerKey,
  employerSlug,
  groupEmployers,
} from './employers.ts'
import { escapeHtml, layout, publicOrigin } from './pages.ts'
import type { Job } from './types.ts'

/**
 * `/empresas`: el directorio de empresas con ofertas, servido por la API como
 * el resto de las páginas indexables.
 *
 * Qué empresa es pública sigue la misma regla que su página (`/empresas/<slug>`):
 * estar en el tablero con ofertas. La lista sale de las ofertas scrapeadas
 * (las facetas), así que una empresa de terceros está igual tenga cuenta o no.
 * La cuenta, si está lista para publicar (aprobada, con segundo paso y —si
 * cargó sitio— con el dominio verificado por TXT), suma logo, banner y
 * campos de perfil; una cuenta que no está lista **no aporta nada** —ni logo
 * ni bajada ni ofertas del panel— pero tampoco oculta a la empleadora: sigue
 * listada como empresa scrapeada, sin datos de la cuenta. Sin ofertas
 * scrapeadas no hay faceta y la cuenta sola no se lista. Los slugs reservados
 * (`entrar`, `admin`, …) tampoco se listan: su dirección es otra pantalla.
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
  /** Ausente en otras fuentes; `false` explícito es una cuenta sin 2FA. */
  totp_enabled?: boolean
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
  return logo.startsWith('/') ? logo : null
}

export function buildEmployerDirectory(
  jobs: Job[],
  accounts: readonly DirectoryAccount[],
): DirectoryEntry[] {
  const groups = groupEmployers(jobs)
  /** La cuenta se busca por el slug de su nombre; si dos cuentas dan el mismo
   * slug, manda la primera, igual que el `find` de antes. */
  const accountBySlug = new Map<string, DirectoryAccount>()
  for (const candidate of accounts) {
    const slug = employerSlug(candidate.name)
    if (!accountBySlug.has(slug)) accountBySlug.set(slug, candidate)
  }
  const entries: DirectoryEntry[] = []
  for (const facet of employerDirectoryFacets(groups)) {
    if (isReservedCompanySlug(facet.value)) continue
    const account = accountBySlug.get(facet.value)
    /** Lista para aportar datos públicos: aprobada, sin desactivar, con el
     * segundo paso activo y —si cargó sitio— con el dominio verificado. Una
     * cuenta que no está lista no oculta a la empleadora (que sigue como
     * empresa scrapeada, sin sus datos); sus ofertas del panel nunca llegan
     * acá porque publicar ya lo exige `canPublish` en el panel. */
    /** Solo una cuenta lista aporta; el resto entra como `undefined`. */
    const shown =
      account &&
      account.status === 'approved' &&
      !account.deactivated &&
      account.totp_enabled !== false &&
      (!account.website || account.website_verified)
        ? account
        : undefined
    const brandColor =
      shown?.brand_color && isBrandColor(shown.brand_color)
        ? shown.brand_color.toLowerCase()
        : ''
    entries.push({
      slug: facet.value,
      label: facet.label,
      count: facet.count,
      sector: facet.sector,
      department: facet.department,
      logo: shown ? logoUrl(shown.logo) : null,
      banner: shown?.banner ? logoUrl(shown.banner) : null,
      tagline: shown?.tagline ?? '',
      size: shown?.size ?? '',
      brandColor,
      highlights: shown?.highlights ?? [],
      featured: Boolean(shown?.website_verified && facet.count > 0),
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
 * La tarjeta es del sistema de JobIt; la marca es invitada, en dos lugares
 * acotados: el recuadro del banner (inserto, arriba) y el cuadrado del logo
 * (solapado abajo a la izquierda). Nunca fondo de tarjeta completa ni banda
 * de color: todo el texto va en tokens JobIt, en los dos temas.
 */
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
  const href = `/empresas/${encodeURIComponent(entry.slug)}`

  const bannerSlot = entry.banner
    ? `<span class="dir-bannerslot dir-bannerslot--img"><img class="dir-bannerimg" src="${escapeHtml(entry.banner)}" alt="" loading="lazy"/></span>`
    : `<span class="dir-bannerslot dir-bannerslot--wash"${entry.brandColor ? ` style="--dir-brand:${escapeHtml(entry.brandColor)}"` : ''} aria-hidden="true"><span class="dir-wash"></span></span>`
  const logoTile = entry.logo
    ? `<span class="dir-logotile"><img class="dir-logoimg" src="${escapeHtml(entry.logo)}" alt="" loading="lazy"/></span>`
    : `<span class="dir-logotile dir-logotile--initial" aria-hidden="true">${escapeHtml(entryInitial(entry.label))}</span>`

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

  return `<article class="dir-card dir-card--${variant}"><a class="dir-card-link" href="${href}" aria-label="${escapeHtml(entry.label)}">${bannerSlot}${logoTile}<span class="dir-body"><span class="dir-name">${escapeHtml(entry.label)}</span>${subtitle ? `<span class="dir-subtitle">${escapeHtml(subtitle)}</span>` : ''}<span class="dir-chips">${sizeChip}${mainChip}</span>${offersLine}</span></a></article>`
}

const pageHref = (q: string, sort: DirectorySort, page: number): string => {
  const params = new URLSearchParams()
  if (q) params.set('q', q)
  if (sort === 'nombre') params.set('orden', 'nombre')
  if (page > 1) params.set('pagina', String(page))
  const query = params.toString()
  return `/empresas${query ? `?${query}` : ''}`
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

  const form = `<form class="dir-controls" method="get" action="/empresas">
<label class="visually-hidden" for="dir-q">Buscar por nombre</label>
<input class="dir-search" id="dir-q" type="search" name="q" value="${escapeHtml(q)}" placeholder="Nombre de la empresa"/>
<label class="visually-hidden" for="dir-orden">Orden</label>
<select class="dir-sort" id="dir-orden" name="orden"><option value="ofertas"${sort === 'ofertas' ? ' selected' : ''}>Más ofertas</option><option value="nombre"${sort === 'nombre' ? ' selected' : ''}>Nombre</option></select>
<button class="btn dir-submit" type="submit">Buscar</button>
</form>`

  const featuredPanel =
    featured.length > 0
      ? `<section class="dir-featured" aria-labelledby="dir-featured-title"><h2 class="dir-featured-title" id="dir-featured-title">Destacadas</h2><div class="dir-featured-grid">${featured.map((entry) => entryCard(entry, 'featured')).join('')}</div></section>`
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
