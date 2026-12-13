import { isReservedCompanySlug } from './companies.ts'
import { employerFacets, employerKey, employerProfile } from './employers.ts'
import { sameEmployerName } from './employer-page.ts'
import { escapeHtml, layout, publicOrigin } from './pages.ts'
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
    entries.push({
      slug: facet.value,
      label: facet.label,
      count: facet.count,
      sector: profile?.categories[0]?.label ?? null,
      department: profile?.departments[0]?.value ?? null,
      logo: account?.status === 'approved' ? logoUrl(account.logo) : null,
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

const entryCard = (entry: DirectoryEntry): string => {
  const meta = [entry.sector, entry.department].filter(Boolean).join(' · ')
  const logo = entry.logo
    ? `<img class="dir-logo" src="${escapeHtml(entry.logo)}" alt="" loading="lazy"/>`
    : ''
  return `<article class="card dir-card">${logo}<h3><a href="${escapeHtml(publicOrigin())}/empresas/${encodeURIComponent(entry.slug)}">${escapeHtml(entry.label)}</a></h3><p>${entry.count} ${plural(entry.count, 'oferta abierta', 'ofertas abiertas')}</p>${meta ? `<p class="muted">${escapeHtml(meta)}</p>` : ''}</article>`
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

  const form = `<form class="dir-form" method="get" action="${escapeHtml(publicOrigin())}/empresas">
<label>Buscar por nombre <input type="search" name="q" value="${escapeHtml(q)}" placeholder="Nombre de la empresa"/></label>
<label>Orden <select name="orden"><option value="ofertas"${sort === 'ofertas' ? ' selected' : ''}>Más ofertas</option><option value="nombre"${sort === 'nombre' ? ' selected' : ''}>Nombre</option></select></label>
<button class="btn" type="submit">Buscar</button>
</form>`

  const body =
    entries.length > 0
      ? `<div class="grid">${entries.map(entryCard).join('')}</div>`
      : `<p class="muted">${total === 0 && q ? `No encontramos empresas con “${escapeHtml(q)}”.` : 'Todavía no hay empresas con ofertas abiertas para mostrar.'}</p>`

  const pager =
    pages > 1
      ? `<nav class="dir-pager" aria-label="Páginas de empresas">${page > 1 ? `<a class="btn ghost" href="${pageHref(q, sort, page - 1)}">Anterior</a>` : ''}<span class="muted">Página ${page} de ${pages}</span>${page < pages ? `<a class="btn ghost" href="${pageHref(q, sort, page + 1)}">Siguiente</a>` : ''}</nav>`
      : ''

  const html = `<h1>Empresas</h1>
<p>Las empresas con ofertas abiertas en JobIt y cuántas son. La ficha de cada una resume sus puestos, sueldos y departamentos.</p>
${form}
<p class="muted">${total} ${plural(total, 'empresa', 'empresas')}${q ? ` con “${escapeHtml(q)}” en el nombre` : ''}.</p>
${body}
${pager}`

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
    { wide: true },
  )
}
