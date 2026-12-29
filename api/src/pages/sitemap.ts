import { type JobsFile } from '../types.ts'
import { escapeHtml, publicOrigin } from './html.ts'
import { departmentOf } from '@jobit/worker/departments'
import { roleOf } from '@jobit/worker/roles'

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
/** Un listado entra al sitemap desde esta cantidad de ofertas: con menos, la
 * página es casi vacía y un buscador la trata como contenido flaco. */
export const MIN_LISTING_OFFERS = 3

/** Puesto y departamento juntos parten más fino: piden más ofertas. */
export const MIN_COMBO_OFFERS = 5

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
  const tally = (
    keys: (string | null | undefined)[],
    min = MIN_LISTING_OFFERS,
  ): string[] => {
    const counts = new Map<string, number>()
    for (const key of keys) if (key) counts.set(key, (counts.get(key) ?? 0) + 1)
    return [...counts]
      .filter(([, count]) => count >= min)
      .map(([key]) => key)
      .sort()
  }
  const listing = (prefix: string, priority: number) => (key: string) => ({
    path: `${prefix}/${encodeURIComponent(key)}`,
    changefreq: 'daily' as const,
    priority,
  })

  return [
    ...tally(
      feed.jobs.map((job) => departmentOf(job.department ?? undefined)),
    ).map(listing('/departamento', 0.7)),
    ...tally(feed.jobs.map((job) => job.category)).map(listing('/rubro', 0.7)),
    ...tally(feed.jobs.map((job) => roleOf(job.title)?.slug)).map(
      listing('/puesto', 0.6),
    ),
    ...tally(
      feed.jobs.map((job) => {
        const role = roleOf(job.title)?.slug
        const department = departmentOf(job.department ?? undefined)
        return role && department
          ? `${encodeURIComponent(role)}/${encodeURIComponent(department)}`
          : null
      }),
      MIN_COMBO_OFFERS,
    ).map((path) => ({
      path: `/puesto/${path}`,
      changefreq: 'daily' as const,
      priority: 0.6,
    })),
    ...feed.jobs.map((job) => ({
      path: `/empleo/${encodeURIComponent(job.id)}`,
      lastmod: postedDay(job.date_posted),
      changefreq: 'weekly' as const,
      priority: 0.5,
    })),
  ]
}
