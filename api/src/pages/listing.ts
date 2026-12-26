import { type MarketReport } from '../market.ts'
import { type Job, type JobsFile } from '../types.ts'
import { button, hero, section, webPage } from './components.ts'
import { escapeHtml, publicOrigin } from './html.ts'
import { icon } from './icons.ts'
import { dateLabel } from './job.ts'
import { layout } from './layout.ts'
import { CATEGORIES, categoryLabel } from '@jobit/worker/categories'
import { companyDisplayName } from '@jobit/worker/company'
import { departmentOf } from '@jobit/worker/departments'
import { ROLES, roleOf } from '@jobit/worker/roles'

/** Rubro, departamento o puesto con su página propia: enlaza a ella en la fila. */
const rowLink = (href: string | null, label: string): string =>
  href ? `<a href="${href}">${escapeHtml(label)}</a>` : escapeHtml(label)

export const jobListHtml = (jobs: Job[]): string =>
  jobs
    .slice(0, 100)
    .map((job) => {
      const where =
        [job.city, job.department].filter(Boolean).join(', ') || 'Uruguay'
      return `<li><a href="/empleo/${encodeURIComponent(job.id)}">${escapeHtml(job.title)}</a><div class="where"><span>${icon('building', 14)}${escapeHtml(companyDisplayName(job.company) ?? 'JobIt')}</span><span>${icon('pin', 14)}${escapeHtml(where)}</span></div></li>`
    })
    .join('')

/** El pie del listado: cuántas ofertas hay y cuántas se muestran. */
export const jobCountNote = (count: number): string =>
  `${count} ${count === 1 ? 'oferta' : 'ofertas'}${count > 100 ? ' (mostrando las primeras 100)' : ''}`

/** `ItemList` con las mismas ofertas visibles del listado, en orden. */
export function jobItemListLd(jobs: Job[]): Record<string, unknown> | null {
  if (jobs.length === 0) return null
  const origin = publicOrigin()
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    numberOfItems: Math.min(jobs.length, 100),
    itemListElement: jobs.slice(0, 100).map((job, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      url: `${origin}/empleo/${encodeURIComponent(job.id)}`,
      name: job.title,
    })),
  }
}

export function listPageHtml(options: {
  title: string
  description: string
  path: string
  eyebrow: string
  intro: string
  jobs: Job[]
  appQuery: string
  /** Ofertas destacadas antes del listado completo (p. ej. sin experiencia). */
  featured?: { id: string; title: string; jobs: Job[] }
  /** Rótulo de la sección con todas las ofertas; por defecto «Ofertas abiertas». */
  jobsTitle?: string
}): string {
  const { jobs } = options
  const featured = options.featured
  const featuredHtml = featured?.jobs.length
    ? section(
        featured.id,
        featured.title,
        `<ul class="jobs">${jobListHtml(featured.jobs)}</ul>`,
        jobCountNote(featured.jobs.length),
      )
    : ''

  const body = `
${hero(
  escapeHtml(options.eyebrow),
  escapeHtml(options.title),
  escapeHtml(options.intro),
  [
    button(`/${options.appQuery}`, 'Ver y filtrar en JobIt'),
    button('/mercado', 'Ver el mercado laboral', 'ghost'),
  ],
)}
${featuredHtml}${section('ofertas', options.jobsTitle ?? 'Ofertas abiertas', `<ul class="jobs">${jobListHtml(jobs)}</ul>`, jobCountNote(jobs.length))}`

  const base = webPage(options.title, options.description, options.path)
  const itemList = jobItemListLd(jobs)
  const jsonLd = [
    ...(Array.isArray(base.jsonLd)
      ? base.jsonLd
      : base.jsonLd
        ? [base.jsonLd]
        : []),
    ...(itemList ? [itemList] : []),
  ]
  return layout({ ...base, jsonLd }, body, { wide: true })
}

interface RankEntry {
  label: string
  count: number
  href: string | null
}

const COUNT = new Intl.NumberFormat('es-UY')

/** Una fila del ranking del mercado: nombre, cantidad y una barra relativa a la más larga. */
const rankRow = (entry: RankEntry, max: number): string => {
  const width = max > 0 ? Math.max(2, Math.round((entry.count / max) * 100)) : 0
  return `<li><span class="rank-name">${rowLink(entry.href, entry.label)}</span><span class="rank-count">${COUNT.format(entry.count)}</span><span class="rank-bar" style="--w:${width}%" aria-hidden="true"></span></li>`
}

/** Una lista con barras; las filas van en el orden en que llegan. */
export const rankList = (entries: RankEntry[]): string => {
  const max = Math.max(0, ...entries.map((entry) => entry.count))
  return `<ol>${entries.map((entry) => rankRow(entry, max)).join('')}</ol>`
}

export function marketPageHtml(report: MarketReport): string {
  const rank = (id: string, title: string, entries: RankEntry[]): string =>
    `<section class="card rank" aria-labelledby="${id}"><h2 id="${id}">${title}</h2>${rankList(entries.slice(0, 15))}</section>`

  const body = `
${hero(
  'Mercado laboral',
  'El mercado laboral uruguayo, ahora',
  `Un resumen de las <strong>${report.count}</strong> ofertas que JobIt tiene publicadas, sin nada de quien pregunta. Se rearma con cada scrapeo.`,
  [
    button('/', 'Ver las ofertas'),
    button('/publicar', 'Publicar ofertas', 'ghost'),
  ],
)}
<div class="brand-grid two rank-grid">
${rank(
  'puestos',
  'Puestos más pedidos',
  report.roles.map((role) => ({
    label: role.label,
    count: role.count,
    href: `/puesto/${encodeURIComponent(role.slug)}`,
  })),
)}
${rank(
  'rubros',
  'Rubros con más ofertas',
  report.categories.map((category) => ({
    label: category.label,
    count: category.count,
    href: `/rubro/${encodeURIComponent(category.value)}`,
  })),
)}
${rank(
  'departamentos',
  'Departamentos',
  report.departments.map((entry) => ({
    label: entry.value,
    count: entry.count,
    href: `/departamento/${encodeURIComponent(entry.value)}`,
  })),
)}
${rank(
  'habilidades',
  'Habilidades más pedidas',
  report.skills.map((skill) => ({
    label: skill.label,
    count: skill.count,
    href: null,
  })),
)}
</div>
<p class="muted">Actualizado el ${dateLabel(report.scraped_at)}. Para el lado de quien contrata, los <a href="/emprender">datos para emprender en Uruguay</a>.</p>`

  return layout(
    {
      title: 'Mercado laboral en Uruguay · JobIt',
      description:
        'Totales, puestos, rubros y departamentos con más ofertas en Uruguay, armado con las ofertas publicadas en JobIt.',
      path: '/mercado',
    },
    body,
    { wide: true },
  )
}
export const notFoundPage = (): string =>
  layout(
    {
      title: 'No encontramos eso · JobIt',
      description: 'La página o la oferta no existe o ya no está publicada.',
      path: '/',
    },
    hero(
      'Error 404',
      'No encontramos eso',
      'La página o la oferta no existe, o ya no está publicada.',
      [button('/', 'Volver a las ofertas')],
    ),
  )

const feedJobs = (feed: JobsFile, predicate: (job: Job) => boolean): Job[] =>
  feed.jobs.filter(predicate)

export const jobsByCategory = (feed: JobsFile, slug: string): Job[] =>
  feedJobs(feed, (job) => job.category === slug)

export const jobsByDepartment = (feed: JobsFile, department: string): Job[] => {
  const canonical = departmentOf(department)
  return canonical
    ? feedJobs(
        feed,
        (job) => departmentOf(job.department ?? undefined) === canonical,
      )
    : []
}

export const jobsByRole = (feed: JobsFile, slug: string): Job[] =>
  feedJobs(feed, (job) => roleOf(job.title)?.slug === slug)

export const categoryPageHtml = (slug: string, jobs: Job[]): string =>
  listPageHtml({
    title: `Ofertas en ${categoryLabel(slug)}`,
    eyebrow: 'Rubro',
    description: `Todas las ofertas de ${categoryLabel(slug)} publicadas en JobIt, actualizadas con cada scrapeo.`,
    path: `/rubro/${encodeURIComponent(slug)}`,
    intro: `Estas son las ofertas de ${categoryLabel(slug)} que hay hoy en el tablero.`,
    jobs,
    appQuery: `?category=${encodeURIComponent(slug)}`,
  })

export const departmentPageHtml = (department: string, jobs: Job[]): string => {
  const noExperience = jobs.filter((job) => job.no_experience)
  const path = `/departamento/${encodeURIComponent(department)}`
  if (noExperience.length === 0)
    return listPageHtml({
      title: `Ofertas de trabajo en ${department}`,
      eyebrow: 'Departamento',
      description: `Ofertas de trabajo en ${department}, Uruguay, reunidas en JobIt y actualizadas con cada scrapeo.`,
      path,
      intro: `Estas son las ofertas publicadas para ${department}.`,
      jobs,
      appQuery: `?department=${encodeURIComponent(department)}`,
    })

  const count = noExperience.length
  return listPageHtml({
    title: `Trabajo sin experiencia en ${department}`,
    eyebrow: 'Departamento',
    description: `Ofertas de trabajo sin experiencia en ${department}, Uruguay: ${count} ${count === 1 ? 'oferta que no pide' : 'ofertas que no piden'} experiencia previa y el resto de las ofertas del departamento, actualizadas en JobIt.`,
    path,
    intro: `En ${department} hay ${count} ${count === 1 ? 'oferta que no pide' : 'ofertas que no piden'} experiencia previa. Abajo están primero esas ofertas y después todas las del departamento.`,
    jobs,
    jobsTitle: `Todas las ofertas en ${department}`,
    appQuery: `?department=${encodeURIComponent(department)}&no_experience=true`,
    featured: {
      id: 'sin-experiencia',
      title: `Ofertas sin experiencia en ${department}`,
      jobs: noExperience,
    },
  })
}

export const rolePageHtml = (slug: string, jobs: Job[]): string => {
  const label = ROLES.find((role) => role.slug === slug)?.label ?? slug
  return listPageHtml({
    title: `Ofertas de ${label}`,
    eyebrow: 'Puesto',
    description: `Ofertas de ${label} en Uruguay, reunidas en JobIt.`,
    path: `/puesto/${encodeURIComponent(slug)}`,
    intro: `Estas son las ofertas para ${label} que hay hoy.`,
    jobs,
    appQuery: `?q=${encodeURIComponent(label)}`,
  })
}

export const categorySlugs = (): string[] =>
  CATEGORIES.map((category) => category.slug)
