import { type MarketReport } from '../market.ts'
import { type Job, type JobsFile } from '../types.ts'
import { button, hero, section, webPage } from './components.ts'
import { escapeHtml, publicOrigin } from './html.ts'
import { icon } from './icons.ts'
import { dateLabel, salaryLabel } from './job.ts'
import { layout } from './layout.ts'
import { MIN_COMBO_OFFERS, postedDay } from './sitemap.ts'
import { CATEGORIES, categoryLabel } from '@jobit/worker/categories'
import { companyDisplayName } from '@jobit/worker/company'
import { departmentOf } from '@jobit/worker/departments'
import { ROLES, roleOf } from '@jobit/worker/roles'

/** Rubro, departamento o puesto con su página propia: enlaza a ella en la fila. */
const rowLink = (href: string | null, label: string): string =>
  href ? `<a href="${href}">${escapeHtml(label)}</a>` : escapeHtml(label)

/** Lo que la fuente publica de una oferta: fecha, sueldo y requisitos. */
const jobFacts = (job: Job): string => {
  const posted = dateLabel(postedDay(job.date_posted) ?? null)
  const facts = [posted && `Publicado el ${posted}`, salaryLabel(job)]
    .filter(Boolean)
    .join(' · ')
  const requirements = job.requirements?.replace(/\s+/g, ' ').trim() ?? ''
  const short =
    requirements.length > 160
      ? `${requirements.slice(0, 160).trimEnd()}…`
      : requirements
  return [facts, short && `Requisitos: ${short}`]
    .filter(Boolean)
    .map((line) => `<div class="where">${escapeHtml(line as string)}</div>`)
    .join('')
}

export const jobListHtml = (jobs: Job[]): string =>
  jobs
    .slice(0, 100)
    .map((job) => {
      const where =
        [job.city, job.department].filter(Boolean).join(', ') || 'Uruguay'
      return `<li><a href="/empleo/${encodeURIComponent(job.id)}">${escapeHtml(job.title)}</a><div class="where"><span>${icon('building', 14)}${escapeHtml(companyDisplayName(job.company) ?? 'JobIt')}</span><span>${icon('pin', 14)}${escapeHtml(where)}</span></div>${jobFacts(job)}</li>`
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
  /** Cuándo se juntaron las ofertas (`scraped_at` del feed). */
  updated: string
  /** Secciones extra debajo del listado. */
  after?: string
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
  `${escapeHtml(options.intro)} Actualizado el ${dateLabel(options.updated)}.`,
  [
    button(`/${options.appQuery}`, 'Ver y filtrar en JobIt'),
    button('/mercado', 'Ver el mercado laboral', 'ghost'),
  ],
)}
${featuredHtml}${section('ofertas', options.jobsTitle ?? 'Ofertas abiertas', `<ul class="jobs">${jobListHtml(jobs)}</ul>`, jobCountNote(jobs.length))}${options.after ?? ''}`

  const base = webPage(options.title, options.description, options.path)
  const itemList = jobItemListLd(jobs)
  const jsonLd = [
    { ...(base.jsonLd as object), dateModified: options.updated },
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

const MONTH = new Intl.DateTimeFormat('es-UY', {
  month: 'long',
  year: 'numeric',
  timeZone: 'America/Montevideo',
})

/** El título que alguien escribe en un buscador, con la cantidad y el mes. */
const listingTitle = (what: string, count: number, updated: string): string =>
  `Ofertas de trabajo ${what}: ${count} ${count === 1 ? 'aviso' : 'avisos'} (${MONTH.format(new Date(updated))})`

const roleLabel = (slug: string): string =>
  ROLES.find((role) => role.slug === slug)?.label ?? slug

export const categoryPageHtml = (
  slug: string,
  jobs: Job[],
  updated: string,
): string =>
  listPageHtml({
    title: listingTitle(`en ${categoryLabel(slug)}`, jobs.length, updated),
    eyebrow: 'Rubro',
    description: `Todas las ofertas de ${categoryLabel(slug)} en Uruguay publicadas en JobIt, actualizadas con cada scrapeo.`,
    path: `/rubro/${encodeURIComponent(slug)}`,
    intro: `Estas son las ofertas de ${categoryLabel(slug)} que hay hoy en el tablero.`,
    jobs,
    updated,
    appQuery: `?category=${encodeURIComponent(slug)}`,
  })

export const departmentPageHtml = (
  department: string,
  jobs: Job[],
  updated: string,
): string => {
  const noExperience = jobs.filter((job) => job.no_experience)
  const common = {
    title: listingTitle(`en ${department}`, jobs.length, updated),
    eyebrow: 'Departamento',
    path: `/departamento/${encodeURIComponent(department)}`,
    jobs,
    updated,
  }
  if (noExperience.length === 0)
    return listPageHtml({
      ...common,
      description: `Ofertas de trabajo en ${department}, Uruguay, reunidas en JobIt y actualizadas con cada scrapeo.`,
      intro: `Estas son las ofertas publicadas para ${department}.`,
      appQuery: `?department=${encodeURIComponent(department)}`,
    })

  const count = noExperience.length
  const phrase = `${count} ${count === 1 ? 'oferta que no pide' : 'ofertas que no piden'} experiencia previa`
  return listPageHtml({
    ...common,
    description: `Ofertas de trabajo en ${department}, Uruguay: ${phrase} y el resto de las ofertas del departamento, actualizadas en JobIt.`,
    intro: `En ${department} hay ${phrase}. Abajo están primero esas ofertas y después todas las del departamento.`,
    jobsTitle: `Todas las ofertas en ${department}`,
    appQuery: `?department=${encodeURIComponent(department)}&no_experience=true`,
    featured: {
      id: 'sin-experiencia',
      title: `Ofertas sin experiencia en ${department}`,
      jobs: noExperience,
    },
  })
}

/** Enlaces a las páginas del puesto en cada departamento que llega al piso. */
const roleDepartmentLinks = (slug: string, jobs: Job[]): string => {
  const counts = new Map<string, number>()
  for (const job of jobs) {
    const department = departmentOf(job.department ?? undefined)
    if (department) counts.set(department, (counts.get(department) ?? 0) + 1)
  }
  const entries = [...counts]
    .filter(([, count]) => count >= MIN_COMBO_OFFERS)
    .sort((a, b) => b[1] - a[1])
    .map(([department, count]) => ({
      label: department,
      count,
      href: `/puesto/${encodeURIComponent(slug)}/${encodeURIComponent(department)}`,
    }))
  return entries.length
    ? section('por-departamento', 'Por departamento', rankList(entries))
    : ''
}

export const rolePageHtml = (
  slug: string,
  jobs: Job[],
  updated: string,
): string => {
  const label = roleLabel(slug)
  return listPageHtml({
    title: listingTitle(`de ${label} en Uruguay`, jobs.length, updated),
    eyebrow: 'Puesto',
    description: `Ofertas de ${label} en Uruguay, reunidas en JobIt.`,
    path: `/puesto/${encodeURIComponent(slug)}`,
    intro: `Estas son las ofertas para ${label} que hay hoy.`,
    jobs,
    updated,
    appQuery: `?q=${encodeURIComponent(label)}`,
    after: roleDepartmentLinks(slug, jobs),
  })
}

export const roleDepartmentPageHtml = (
  slug: string,
  department: string,
  jobs: Job[],
  updated: string,
): string => {
  const label = roleLabel(slug)
  return listPageHtml({
    title: listingTitle(`de ${label} en ${department}`, jobs.length, updated),
    eyebrow: 'Puesto y departamento',
    description: `Ofertas de ${label} en ${department}, Uruguay, con fecha, sueldo y requisitos cuando la fuente los publica.`,
    path: `/puesto/${encodeURIComponent(slug)}/${encodeURIComponent(department)}`,
    intro: `Estas son las ofertas para ${label} en ${department} que hay hoy.`,
    jobs,
    updated,
    appQuery: `?q=${encodeURIComponent(label)}&department=${encodeURIComponent(department)}`,
  })
}

export const categorySlugs = (): string[] =>
  CATEGORIES.map((category) => category.slug)
