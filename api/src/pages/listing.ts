import { type MarketReport } from '../market.ts'
import { type Job, type JobsFile } from '../types.ts'
import { escapeHtml } from './html.ts'
import { dateLabel } from './job.ts'
import { layout } from './layout.ts'
import { CATEGORIES, categoryLabel } from '@jobit/worker/categories'
import { companyDisplayName } from '@jobit/worker/company'
import { departmentOf } from '@jobit/worker/departments'
import { ROLES, roleOf } from '@jobit/worker/roles'

export const jobListHtml = (jobs: Job[]): string =>
  jobs
    .slice(0, 100)
    .map((job) => {
      const where =
        [job.city, job.department].filter(Boolean).join(', ') || 'Uruguay'
      return `<li><a href="/empleo/${encodeURIComponent(job.id)}">${escapeHtml(job.title)}</a><div class="where">${escapeHtml(companyDisplayName(job.company) ?? 'JobIt')} · ${escapeHtml(where)}</div></li>`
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
<a class="cta" href="/${options.appQuery}">Ver y filtrar en JobIt</a>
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
export const notFoundPage = (): string =>
  layout(
    {
      title: 'No encontramos eso · JobIt',
      description: 'La página o la oferta no existe o ya no está publicada.',
      path: '/',
    },
    `<h1>No encontramos eso</h1><p>La página o la oferta no existe, o ya no está publicada.</p><a class="cta" href="/">Volver a las ofertas</a>`,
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
