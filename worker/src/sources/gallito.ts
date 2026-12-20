import { resolve } from 'node:path'
import { htmlToText } from '../careers/text.ts'
import { gallitoCategory } from '../categories.ts'
import { fold, singleDepartment } from '../departments.ts'
import { fetchText } from '../http.ts'
import type { JobDetail, JobStub, JobType, Remote, Source } from '../types.ts'
import { jobPostingFromHtml } from './json-ld.ts'

/**
 * Gallito Luis (trabajo.gallito.com.uy): el clasificado de trabajo de El País.
 *
 * El robots.txt prohíbe `/buscar/`, así que el listado no se raspa: se lee el
 * sitemap que el sitio publica (ordenado de más nuevo a más viejo) y cada aviso
 * se lee en su página `/anuncio/<slug>`, que sí está permitida y trae el
 * JSON-LD `JobPosting` más las secciones del aviso.
 *
 * Leer cada detalle tiene costo, así que lo parseado queda en
 * `worker/cache/gallito.json` por URL: una corrida nueva solo pide los avisos
 * que no estaban, y el sitemap manda el orden de recencia.
 */
export const ORIGIN = 'https://trabajo.gallito.com.uy'
export const SITEMAP_URL = `${ORIGIN}/sitemap.xml`
const CACHE_PATH = resolve(import.meta.dir, '../../cache/gallito.json')
const DETAIL_DELAY_MS = 200
const SITEMAP_DELAY_MS = 500
const DEFAULT_MAX_DETAILS = 900

const NO_EXPERIENCE =
  /\b(sin experiencia|no requiere experiencia|no se requiere experiencia|primer empleo|se entrena|te capacitamos)\b/i

type Row = Record<string, unknown>

interface Cached {
  [url: string]: GallitoRaw
}

/** Lo que se guarda en la caché y en el detalle: el aviso ya parseado. */
export interface GallitoRaw {
  url: string
  source_id: string
  title: string
  company: string | null
  location: string | null
  country: string | null
  area: string | null
  date_posted: string
  closes_at: string | null
  employment_type: string | null
  description: string
  requirements: string | null
  logo_url: string | null
  remote: Remote | null
  job_type: JobType | null
  no_experience: boolean
}

export interface GallitoSection {
  title: string
  text: string
}

const str = (value: unknown): string =>
  typeof value === 'string' ? value.trim() : ''

const isRow = (value: unknown): value is Row =>
  value !== null && typeof value === 'object' && !Array.isArray(value)

const httpUrl = (value: string | null): string | null => {
  if (!value) return null
  try {
    const url = new URL(value)
    return url.protocol === 'http:' || url.protocol === 'https:'
      ? url.toString()
      : null
  } catch {
    return null
  }
}

/** `2026-12-18` o ISO completo a ISO; null si no es fecha. */
function isoDate(value: unknown): string | null {
  if (typeof value === 'string' && value.trim()) {
    const date = new Date(value.trim())
    if (!Number.isNaN(date.getTime())) return date.toISOString()
  }
  return null
}

/** Las URLs de avisos del sitemap, sin duplicados y en el orden publicado. */
export function urlsFromSitemap(xml: string): string[] {
  const found: string[] = []
  const seen = new Set<string>()
  for (const match of xml.matchAll(/<loc>\s*([^<]+?)\s*<\/loc>/g)) {
    const raw = (match[1] ?? '').replaceAll('&amp;', '&').trim()
    if (!raw) continue
    try {
      const url = new URL(raw)
      if (url.origin !== ORIGIN) continue
      if (!url.pathname.startsWith('/anuncio/')) continue
      const href = `${ORIGIN}${url.pathname}`.replace(/\/+$/, '')
      if (!seen.has(href)) {
        seen.add(href)
        found.push(href)
      }
    } catch {
      /* una URL rota no corta el sitemap */
    }
  }
  return found
}

/** `https://trabajo.gallito.com.uy/anuncio/<slug>` -> `<slug>`. */
export function sourceIdFromUrl(url: string): string | null {
  try {
    const parts = new URL(url).pathname.split('/').filter(Boolean)
    if (parts[0] !== 'anuncio' || !parts[1]) return null
    return parts[1]
  } catch {
    return null
  }
}

/** Las secciones del aviso (Responsabilidades, Funciones, Requisitos...). */
export function sectionsFromHtml(html: string): GallitoSection[] {
  const sections: GallitoSection[] = []
  const pattern =
    /<div class="cuadro-aviso[^"]*">\s*<div class="cuadro-aviso-title">([\s\S]*?)<\/div>\s*<div class="cuadro-aviso-text">([\s\S]*?)<\/div>/g
  for (const match of html.matchAll(pattern)) {
    const title = htmlToText(match[1] ?? '')
      .replace(/\s+/g, ' ')
      .trim()
    const text = htmlToText(match[2] ?? '').trim()
    if (title && text) sections.push({ title, text })
  }
  return sections
}

function areaFromHtml(html: string): string | null {
  const match = html.match(
    /breadcrumb-ficha[\s\S]*?<a[^>]*href="\/buscar\/areas\/[^"]*"[^>]*>([\s\S]*?)<\/a>/,
  )
  const area = htmlToText(match?.[1] ?? '').trim()
  return area || null
}

function companyFromHtml(html: string): string | null {
  const match = html.match(/<div class="subtitle-puesto">([\s\S]*?)<\/div>/)
  const company = htmlToText(match?.[1] ?? '')
    .replace(/\s+/g, ' ')
    .trim()
  return company || null
}

function logoFromHtml(html: string): string | null {
  const tag = html.match(/<img[^>]*class="[^"]*\blogo-img\b[^"]*"[^>]*>/)?.[0]
  if (!tag) return null
  const src = tag.match(/\bsrc="([^"]+)"/)?.[1] ?? null
  return httpUrl(src?.replaceAll('&amp;', '&') ?? null)
}

function locationOf(posting: Row): {
  location: string | null
  country: string | null
} {
  const raw = Array.isArray(posting.jobLocation)
    ? posting.jobLocation[0]
    : posting.jobLocation
  if (!isRow(raw)) return { location: null, country: null }
  const address = isRow(raw.address) ? raw.address : raw
  const locality = str(address.addressLocality)
  const region = str(address.addressRegion)
  const country = str(address.addressCountry).toUpperCase() || null
  const location = [locality, region].filter(Boolean).join(', ') || null
  return { location, country }
}

function jobTypeOf(
  employmentType: string | null,
  text: string,
): JobType | null {
  const kind = fold(employmentType ?? '')
  if (/intern|pasant/.test(kind)) return 'internship'
  if (/part.?time|medio/.test(kind)) return 'part_time'
  if (/full.?time|completo/.test(kind)) return 'full_time'
  if (/\bpasant[ií]a\b|\bpasante\b/i.test(text)) return 'internship'
  if (/\bpart[\s-]?time\b|medio horario|media jornada/i.test(text))
    return 'part_time'
  if (
    /\bfull[\s-]?time\b|jornada completa|tiempo completo|\b4[0-8]\s*horas\b/i.test(
      text,
    )
  )
    return 'full_time'
  return null
}

function remoteOf(posting: Row, text: string): Remote | null {
  if (fold(str(posting.jobLocationType)) === 'telecommute') return 'remote'
  if (/\bteletrabajo\b|\bremoto\b|\bremote\b/i.test(text)) return 'remote'
  if (/h[ií]brid[oa]/i.test(text)) return 'hybrid'
  return null
}

/** Parsea la página `/anuncio/<slug>` a su registro estructurado. */
export function parseDetailPage(html: string, url: string): GallitoRaw | null {
  const posting = jobPostingFromHtml(html)
  if (!posting) return null
  const sourceId = sourceIdFromUrl(url)
  if (!sourceId) return null

  const title =
    str(posting.title) ||
    htmlToText(
      html.match(/<div class="title-puesto">([\s\S]*?)<\/div>/)?.[1] ?? '',
    ).trim()
  if (!title) return null

  const sections = sectionsFromHtml(html)
  const requirements =
    sections.find((section) => /requisito/i.test(section.title))?.text ?? null
  const description =
    sections.length > 0
      ? sections
          .map((section) => `${section.title}\n${section.text}`)
          .join('\n\n')
      : htmlToText(str(posting.description))
  if (!description) return null

  const company =
    companyFromHtml(html) ||
    (isRow(posting.hiringOrganization)
      ? str(posting.hiringOrganization.name)
      : null) ||
    null
  const employment = Array.isArray(posting.employmentType)
    ? posting.employmentType.map(str).filter(Boolean).join(' ')
    : str(posting.employmentType) || null
  const { location, country } = locationOf(posting)
  const datePosted = isoDate(posting.datePosted) ?? new Date().toISOString()
  const closesAt = isoDate(posting.validThrough)
  const text = `${title} ${description}`
  const applyUrl = httpUrl(url)
  if (!applyUrl) return null

  return {
    url: applyUrl,
    source_id: sourceId,
    title,
    company,
    location,
    country,
    area: areaFromHtml(html),
    date_posted: datePosted,
    closes_at: closesAt,
    employment_type: employment,
    description,
    requirements,
    logo_url: logoFromHtml(html),
    remote: remoteOf(posting, text),
    job_type: jobTypeOf(employment, text),
    no_experience: NO_EXPERIENCE.test(text),
  }
}

function titleCase(value: string): string {
  return value
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ')
}

function cityOf(
  location: string | null,
  department: string | null,
): string | null {
  const first = (location ?? '').split(',')[0]?.trim()
  if (!first) return null
  const city = titleCase(first)
  if (department && fold(city) === fold(department)) return department
  return city || null
}

/** El registro parseado convertido al stub canónico del worker. */
export function stubOf(raw: GallitoRaw): JobStub {
  const department = singleDepartment(raw.location ?? '')
  return {
    source: 'gallito',
    source_id: raw.source_id,
    title: raw.title,
    company: raw.company,
    department,
    city: cityOf(raw.location, department),
    category_raw: gallitoCategory(raw.area ?? '', raw.title),
    date_posted: raw.date_posted,
    remote: raw.remote,
    job_type: raw.job_type,
    no_experience: raw.no_experience,
    apply_url: raw.url,
  }
}

function isExpired(raw: GallitoRaw, now = Date.now()): boolean {
  if (!raw.closes_at) return false
  const closes = Date.parse(raw.closes_at)
  return Number.isFinite(closes) && closes < now
}

function isGallitoRaw(value: unknown): value is GallitoRaw {
  return (
    isRow(value) &&
    typeof value.url === 'string' &&
    typeof value.source_id === 'string' &&
    typeof value.title === 'string' &&
    typeof value.date_posted === 'string' &&
    typeof value.description === 'string'
  )
}

async function loadCache(): Promise<Cached> {
  try {
    const file = Bun.file(CACHE_PATH)
    if (!(await file.exists())) return {}
    const raw = (await file.json()) as unknown
    if (!isRow(raw)) return {}
    const cache: Cached = {}
    for (const [url, value] of Object.entries(raw)) {
      if (isGallitoRaw(value)) cache[url] = value
    }
    return cache
  } catch {
    return {}
  }
}

async function saveCache(cache: Cached): Promise<void> {
  try {
    await Bun.write(CACHE_PATH, JSON.stringify(cache))
  } catch (cause) {
    console.warn(`  ! no se pudo guardar la caché de Gallito: ${String(cause)}`)
  }
}

/** Lo recolectado en esta corrida, por source_id: lo que `fetchDetail` entrega. */
const rawBySourceId = new Map<string, GallitoRaw>()

function readMaxDetails(env: Record<string, string | undefined>): number {
  const value = Number((env.JOBIT_GALLITO_MAX ?? '').trim())
  return Number.isFinite(value) && value > 0
    ? Math.floor(value)
    : DEFAULT_MAX_DETAILS
}

async function collect(
  onProgress: (message: string) => void,
): Promise<JobStub[]> {
  rawBySourceId.clear()
  const xml = await fetchText(SITEMAP_URL, SITEMAP_DELAY_MS, {
    accept: 'application/xml,text/xml,*/*',
    retries: 1,
  })
  if (!xml) return []

  const all = urlsFromSitemap(xml)
  if (all.length === 0) return []
  const max = readMaxDetails(process.env)
  const urls = all.slice(0, max)
  const cache = await loadCache()
  const now = Date.now()
  const stubs: JobStub[] = []
  const keep = new Set(all)
  let fetched = 0
  let cached = 0
  let skipped = 0
  let sinceSave = 0

  for (const url of urls) {
    let raw = cache[url] ?? null
    if (raw && isExpired(raw, now)) {
      delete cache[url]
      skipped++
      continue
    }
    if (raw) {
      cached++
    } else {
      const html = await fetchText(url, DETAIL_DELAY_MS, {
        accept: 'text/html,*/*',
        retries: 1,
        quiet: true,
      })
      raw = html ? parseDetailPage(html, url) : null
      if (!raw) continue
      if (isExpired(raw, now)) {
        skipped++
        continue
      }
      cache[url] = raw
      fetched++
      sinceSave++
      if (sinceSave >= 25) {
        await saveCache(cache)
        sinceSave = 0
      }
    }
    if (!raw) continue
    if (rawBySourceId.has(raw.source_id)) continue
    rawBySourceId.set(raw.source_id, raw)
    stubs.push(stubOf(raw))
  }

  /** El sitemap es la lista vigente: lo que ya no está deja de ocupar caché. */
  for (const url of Object.keys(cache)) {
    if (!keep.has(url)) delete cache[url]
  }
  await saveCache(cache)
  onProgress(
    `  ${stubs.length} avisos vigentes (${fetched} nuevos, ${cached} en caché${skipped > 0 ? `, ${skipped} vencidos` : ''})`,
  )
  return stubs
}

export function parseDetail(raw: unknown): JobDetail | null {
  if (!isGallitoRaw(raw)) return null
  const detail = raw as GallitoRaw
  return {
    description: detail.description,
    ...(detail.company ? { company: detail.company } : {}),
    ...(detail.logo_url ? { company_logo_url: detail.logo_url } : {}),
    requirements: detail.requirements,
    salary: null,
    experience_years_min: null,
    education_level: null,
    schedule: null,
    vacancies: null,
    closes_at: detail.closes_at,
    opens_at: null,
    no_experience: detail.no_experience,
    job_type: detail.job_type,
  }
}

export const gallito: Source = {
  id: 'gallito',
  collect,
  fetchDetail: async (stub) => rawBySourceId.get(stub.source_id) ?? null,
  parseDetail,
}
