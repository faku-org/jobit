import { DEFAULT_COUNTRY, mentionsCountry } from '../countries.ts'
import { DEPARTMENTS, fold, singleDepartment } from '../departments.ts'
import type { JobDetail, JobStub, Remote } from '../types.ts'

/**
 * Mapeo de las filas de treg.to, sin red: lo usan el scraper (`treg.ts`, con
 * las boards y la búsqueda paga del worker) y el navegador, que consulta la
 * búsqueda con la clave de la persona a través del proxy de la API
 * (`web/src/lib/sources/treg.ts`). Si cada lado tuviera su propio mapeo, las
 * dos listas del mismo proveedor contarían distinto.
 */

export type Provider = 'greenhouse' | 'lever' | 'ashby'

export interface Board {
  provider: Provider
  id: string
}

// --- guards sobre filas sin esquema ------------------------------------------

export type Row = Record<string, unknown>

export const isRow = (value: unknown): value is Row =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

/** Primer valor string no vacío entre las claves dadas. */
export function text(row: Row, ...keys: string[]): string | null {
  for (const key of keys) {
    const value = row[key]
    if (typeof value === 'string' && value.trim()) return value.trim()
    if (typeof value === 'number' && Number.isFinite(value))
      return String(value)
  }
  return null
}

function httpUrl(value: string | null): string | null {
  if (!value) return null
  try {
    const url = new URL(value)
    return url.protocol === 'https:' || url.protocol === 'http:'
      ? url.toString()
      : null
  } catch {
    return null
  }
}

/** La ubicación puede venir como string, {name}, o lista de ambas. */
function locationText(value: unknown): string {
  if (typeof value === 'string') return value
  if (Array.isArray(value)) return value.map(locationText).join(' | ')
  if (isRow(value)) {
    return [
      text(value, 'name', 'location', 'city', 'region', 'country'),
      text(value, 'addressLocality', 'addressRegion', 'addressCountry'),
      isRow(value.postalAddress) ? locationText(value.postalAddress) : null,
    ]
      .filter(Boolean)
      .join(', ')
  }
  return ''
}

/** Departamentos que también son lugares de otros países: piden "Uruguay"/"UY". */
const AMBIGUOUS = new Set(
  ['Florida', 'San José', 'Colonia', 'Flores', 'Salto', 'Rivera', 'Rocha'].map(
    fold,
  ),
)

/** ¿El texto libre de ubicación cae en Uruguay? */
export function isUruguay(location: string): boolean {
  const haystack = fold(location)
  if (!haystack) return false
  if (/\buruguay\b|\bmontevideo\b|\buy\b/.test(haystack)) return true
  return DEPARTMENTS.some(
    (name) =>
      !AMBIGUOUS.has(fold(name)) &&
      new RegExp(`\\b${fold(name)}\\b`).test(haystack),
  )
}

/** ¿La ubicación cae en el país pedido? Uruguay conserva su regla de siempre. */
export function isInCountry(
  location: string,
  country = DEFAULT_COUNTRY,
): boolean {
  const code = country.trim().toUpperCase()
  if (code === DEFAULT_COUNTRY) return isUruguay(location)
  return mentionsCountry(location, code)
}

function isRemoteText(value: string): Remote | null {
  const folded = fold(value)
  if (/\bhybrid\b|\bhibrido\b/.test(folded)) return 'hybrid'
  if (/\bremote\b|\bremoto\b|\bteletrabajo\b/.test(folded)) return 'remote'
  return null
}

const ENTITIES: Record<string, string> = {
  lt: '<',
  gt: '>',
  quot: '"',
  '#39': "'",
  '#x27': "'",
  amp: '&',
  nbsp: ' ',
}

const decodeEntities = (value: string): string =>
  value.replace(
    /&(lt|gt|quot|#39|#x27|amp|nbsp);/gi,
    (match, name: string) => ENTITIES[name.toLowerCase()] ?? match,
  )

function stripHtml(value: string): string {
  // Greenhouse entrega el HTML (a veces doblemente) escapado: se desescapa por
  // pasadas de una sola vuelta y se sacan las etiquetas al final.
  const once = decodeEntities(value)
    .replace(/<\s*(br|\/p|\/li|\/h[1-6]|\/div)\s*\/?>/gi, '\n')
    .replace(/<li[^>]*>/gi, '- ')
    .replace(/<[^>]+>/g, '')
  return decodeEntities(once)
    .replace(/<[^>]+>/g, '')
    .replace(/</g, '')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

function isoDate(value: unknown): string | null {
  const date =
    typeof value === 'number'
      ? new Date(value)
      : typeof value === 'string' && value.trim()
        ? new Date(value)
        : null
  return date && !Number.isNaN(date.getTime()) ? date.toISOString() : null
}

/** Las listas de los proveedores vienen en `jobs`, `postings`, `output.jobs` o sueltas. */
export function extractRows(payload: unknown): Row[] {
  const candidates: unknown[] = []
  if (Array.isArray(payload)) candidates.push(payload)
  if (isRow(payload)) {
    candidates.push(payload.jobs, payload.postings, payload.data)
    if (isRow(payload.output)) {
      candidates.push(payload.output.jobs, payload.output.postings)
    }
  }
  const list = candidates.find(Array.isArray) as unknown[] | undefined
  return (list ?? []).filter(isRow)
}

// --- mapeo a JobStub ---------------------------------------------------------

/** Fila ya mapeada + el crudo, que es lo que queda en el cache de detalle. */
export interface Mapped {
  stub: JobStub
  raw: Row
}

function stubOf(
  fields: {
    id: string
    title: string | null
    url: string | null
    company: string | null
    location: string
    date: string | null
    remote: Remote | null
  },
  raw: Row,
  today: string,
): Mapped | null {
  const url = httpUrl(fields.url)
  if (!fields.title || !url) return null
  return {
    raw,
    stub: {
      source: 'treg',
      source_id: fields.id,
      title: fields.title,
      company: fields.company,
      department: singleDepartment(fields.location),
      city: null,
      category_raw: 'otros',
      date_posted: fields.date ?? today,
      remote: fields.remote,
      job_type: null,
      no_experience: false,
      apply_url: url,
    },
  }
}

/** Boards gratis: solo se queda lo que la ubicación ubica en el país pedido. */
export function mapBoardRow(
  board: Board,
  row: Row,
  today = new Date().toISOString(),
  country = DEFAULT_COUNTRY,
): Mapped | null {
  const key = `${board.provider}:${board.id}:`
  let fields: Parameters<typeof stubOf>[0]
  let location: string

  if (board.provider === 'greenhouse') {
    const id = text(row, 'id')
    location = locationText(row.location)
    if (!id) return null
    fields = {
      id: key + id,
      title: text(row, 'title'),
      url: text(row, 'absolute_url'),
      company: text(row, 'company_name'),
      location,
      date: isoDate(row.first_published) ?? isoDate(row.updated_at),
      remote: isRemoteText(location),
    }
  } else if (board.provider === 'lever') {
    const id = text(row, 'id')
    const categories = isRow(row.categories) ? row.categories : {}
    location = [
      locationText(categories.location),
      locationText(categories.allLocations),
      text(row, 'country') ?? '',
    ].join(' | ')
    if (!id) return null
    fields = {
      id: key + id,
      title: text(row, 'text', 'title'),
      url: text(row, 'hostedUrl', 'applyUrl'),
      company: null,
      location,
      date: isoDate(row.createdAt),
      remote: isRemoteText(text(row, 'workplaceType') ?? location),
    }
  } else {
    const id = text(row, 'id') ?? text(row, 'jobUrl')
    location = [
      locationText(row.location),
      locationText(row.secondaryLocations),
      locationText(row.address),
    ].join(' | ')
    if (!id) return null
    fields = {
      id: key + id,
      title: text(row, 'title'),
      url: text(row, 'jobUrl', 'applyUrl'),
      company: null,
      location,
      date: isoDate(row.publishedAt),
      remote: row.isRemote === true ? 'remote' : isRemoteText(location),
    }
  }

  if (!isInCountry(location, country)) return null
  return stubOf(fields, row, today)
}

/** Búsqueda paga: filas nativas del proveedor, sin esquema único. El gateway ya
 * filtró por país, así que no se vuelve a filtrar por texto. */
export function mapSearchRow(
  row: Row,
  today = new Date().toISOString(),
): Mapped | null {
  const url = text(
    row,
    'absolute_url',
    'job_url',
    'jobUrl',
    'apply_url',
    'applyUrl',
    'hostedUrl',
    'application_link',
    'url',
    'link',
  )
  const location = locationText(
    row.location ??
      row.job_location ??
      row.location_raw ??
      row.city ??
      row.formatted_location,
  )
  const id =
    text(row, 'id', 'job_id', 'jobId', 'uuid', '_id', 'platform_job_id') ?? url
  if (!id) return null
  const workplace = text(row, 'location_type', 'workplace_type') ?? location
  return stubOf(
    {
      id: `search:${id}`,
      title: text(
        row,
        'title',
        'job_title',
        'jobTitle',
        'name',
        'position',
        'text',
      ),
      url,
      company: text(row, 'company_name', 'company', 'employer', 'organization'),
      location,
      date: isoDate(
        row.posted_at ??
          row.date_posted ??
          row.published_at ??
          row.publishedAt ??
          row.first_published ??
          row.created_at ??
          row.updated_at,
      ),
      remote:
        row.remote === true || row.is_remote === true || row.isRemote === true
          ? 'remote'
          : isRemoteText(workplace),
    },
    row,
    today,
  )
}

// --- detalle -----------------------------------------------------------------

function salaryOf(row: Row): JobDetail['salary'] {
  const range = isRow(row.salaryRange) ? row.salaryRange : null
  if (!range) return null
  const min = typeof range.min === 'number' ? range.min : null
  const max = typeof range.max === 'number' ? range.max : null
  if (min === null && max === null) return null
  return { min, max, currency: text(range, 'currency') ?? 'USD' }
}

/** El crudo es la fila del proveedor tal cual: parsearla nunca debe tirar. */
export function parseDetail(raw: unknown): JobDetail | null {
  if (!isRow(raw)) return null
  const plain = text(raw, 'descriptionPlain')
  const html = text(
    raw,
    'content',
    'descriptionHtml',
    'description',
    'job_description',
    'body',
  )
  const description = plain ?? (html ? stripHtml(html) : '')
  const commitment = isRow(raw.categories)
    ? text(raw.categories, 'commitment')
    : text(raw, 'employmentType', 'employment_type', 'job_type')
  const kind = fold(commitment ?? '')

  return {
    description,
    requirements: null,
    salary: salaryOf(raw),
    experience_years_min: null,
    education_level: null,
    schedule: null,
    vacancies: null,
    closes_at: null,
    opens_at: null,
    no_experience: false,
    job_type: /intern|pasant/.test(kind)
      ? 'internship'
      : /part.?time|medio/.test(kind)
        ? 'part_time'
        : /full.?time|completo/.test(kind)
          ? 'full_time'
          : null,
  }
}
