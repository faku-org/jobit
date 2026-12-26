import { stat } from 'node:fs/promises'
import { CATEGORIES } from '@jobit/worker/categories'
import { ROLES } from '@jobit/worker/roles'
import { SECTION_VIEWS, eventsFilePath } from './events.ts'
import { loadFeed } from './feed.ts'
import { type ServiceDailyRow, serviceUsageRows } from './metrics.ts'
import { statsFilePath } from './stats.ts'
import type { Job } from './types.ts'

/**
 * Lo que se recibió en stats.jsonl y events.jsonl, leído de vuelta y sumado
 * para el panel. Los dos archivos se escriben sin identificador y sin hora, así
 * que acá no hay nada que reconstruir: se cuentan filas, no personas.
 *
 * Es de solo lectura a propósito. El panel mira lo que ya llegó; nada de lo de
 * acá escribe, borra ni corrige lo que hay en disco.
 */

/** Una fila del resumen diario, con los campos que puedan faltar en filas
 * viejas ya resueltos en cero. */
export interface StatsLine {
  day: string
  education: string
  degrees: number
  courses: number
  experienceYears: number | null
  saved: number
  applications: number
  interviews: number
  closed: number
  sources: string[]
}

export type EventLine =
  | {
      day: string
      kind: 'search'
      role: string
      category: string
      filters: string[]
      results: number
    }
  | {
      day: string
      kind: 'apply'
      job: string
      source: string
      category: string
    }
  | {
      day: string
      kind: 'service_search'
      category: string
      filters: string[]
      results: number
    }
  | { day: string; kind: 'service_contact'; category: string; channel: string }
  | { day: string; kind: 'section_view'; section: string }
  | { day: string; kind: 'test_done'; minutes?: number }

export interface Count {
  value: string
  count: number
}

/** Lo mismo, cuando existe un catálogo que le pone nombre al slug. */
export interface Labelled extends Count {
  label: string
}

export interface JobClicks {
  id: string
  /** Vacío cuando la oferta ya no está en el tablero: se cayó del scrapeo o se
   * archivó, y el id es lo único que queda de ella. */
  title: string
  company: string
  source: string
  url: string
  count: number
}

export interface DayPoint {
  day: string
  summaries: number
  searches: number
  applies: number
}

export interface ServiceClicks {
  id: string
  title: string
  views: number
  contacts: number
}

/** El corte de servicios. Los contadores salen de `service_daily` y las
 * búsquedas del archivo: ni uno ni otro tiene a nadie adentro. */
export interface ServicesUsage {
  published: number
  /** Cuántos servicios publicados tuvieron al menos una vista en la ventana. */
  viewed: number
  contacted: number
  views: number
  contacts: number
  searches: number
  /** Rubros con más demanda: búsquedas, vistas y contactos juntos. */
  demand: Labelled[]
  /** Rubros que se buscaron y no tienen ni un servicio publicado. */
  unmet: Labelled[]
  channels: Count[]
  top: ServiceClicks[]
}

export interface UsageReport {
  days: number
  from: string
  to: string
  /** Cuántos resúmenes diarios llegaron: una persona que abre la app tres días
   * manda tres, así que no es gente, es actividad. */
  summaries: number
  searches: number
  applies: number
  saved: number
  applications: number
  interviews: number
  closed: number
  /** Búsquedas que no devolvieron ni una oferta. Es lo único que dice qué se
   * está buscando y el tablero no tiene. */
  empty: number
  education: Count[]
  sources: Count[]
  roles: Labelled[]
  emptyRoles: Labelled[]
  filters: Count[]
  /** Secciones principales abiertas: nombres de la lista cerrada
   * (`SECTION_VIEWS` en `events.ts`), sin URL ni filtros. */
  sections: Count[]
  categories: Labelled[]
  jobs: JobClicks[]
  daily: DayPoint[]
  services: ServicesUsage
}

/** "otro" no es un puesto del catálogo: es lo que events.ts escribe cuando lo
 * que se buscó no nombra ninguno, y en el panel se lee como tal. */
const ROLE_LABEL = new Map<string, string>([
  ...ROLES.map((role): [string, string] => [role.slug, role.label]),
  ['otro', 'Otro puesto'],
])
const CATEGORY_LABEL = new Map(
  CATEGORIES.map((category) => [category.slug, category.label]),
)

/** Cuántas filas se muestran de cada corte. Más que esto deja de ser una
 * lectura y pasa a ser un volcado del archivo. */
const TOP = 12

const DAY_MS = 86_400_000

const asString = (value: unknown): string =>
  typeof value === 'string' ? value : ''

const asNumber = (value: unknown): number =>
  typeof value === 'number' && Number.isFinite(value)
    ? Math.max(Math.round(value), 0)
    : 0

const asStrings = (value: unknown): string[] =>
  Array.isArray(value)
    ? value.filter((item): item is string => typeof item === 'string')
    : []

const DAY = /^\d{4}-\d{2}-\d{2}$/

export function parseStatsLine(raw: unknown): StatsLine | null {
  if (typeof raw !== 'object' || raw === null) return null
  const row = raw as Record<string, unknown>
  const day = asString(row.day)
  if (!DAY.test(day)) return null

  return {
    day,
    education: asString(row.education),
    degrees: asNumber(row.degrees),
    courses: asNumber(row.courses),
    experienceYears:
      typeof row.experience_years === 'number'
        ? asNumber(row.experience_years)
        : null,
    saved: asNumber(row.saved),
    applications: asNumber(row.applications),
    /** Las filas anteriores a la telemetría de desenlaces no traen estos dos:
     * cuentan como cero, no como una fila inválida. */
    interviews: asNumber(row.interviews),
    closed: asNumber(row.closed),
    sources: asStrings(row.sources),
  }
}

export function parseEventLine(raw: unknown): EventLine | null {
  if (typeof raw !== 'object' || raw === null) return null
  const row = raw as Record<string, unknown>
  const day = asString(row.day)
  if (!DAY.test(day)) return null

  if (row.kind === 'search') {
    return {
      day,
      kind: 'search',
      role: asString(row.role),
      category: asString(row.category),
      filters: asStrings(row.filters),
      results: asNumber(row.results),
    }
  }

  if (row.kind === 'apply') {
    const job = asString(row.job)
    if (job === '') return null
    return {
      day,
      kind: 'apply',
      job,
      source: asString(row.source),
      category: asString(row.category),
    }
  }

  if (row.kind === 'service_search') {
    return {
      day,
      kind: 'service_search',
      category: asString(row.category),
      filters: asStrings(row.filters),
      results: asNumber(row.results),
    }
  }

  if (row.kind === 'service_contact') {
    return {
      day,
      kind: 'service_contact',
      category: asString(row.category),
      channel: asString(row.channel),
    }
  }

  if (row.kind === 'section_view') {
    return { day, kind: 'section_view', section: asString(row.section) }
  }

  if (row.kind === 'test_done') {
    const minutes =
      typeof row.minutes === 'number' && Number.isFinite(row.minutes)
        ? Math.min(Math.max(Math.round(row.minutes), 1), 60)
        : undefined
    return minutes === undefined
      ? { day, kind: 'test_done' }
      : { day, kind: 'test_done', minutes }
  }

  return null
}

/**
 * Suma por clave. La clave vacía se descarta salvo que se pida lo contrario: un
 * evento sin rubro no es un rubro llamado "", pero un resumen sin nivel
 * educativo sí es una respuesta, y es la más común mientras nadie completa el
 * perfil.
 */
function tally(
  values: Iterable<string>,
  keepEmpty = false,
): Map<string, number> {
  const counts = new Map<string, number>()
  for (const value of values) {
    if (value === '' && !keepEmpty) continue
    counts.set(value, (counts.get(value) ?? 0) + 1)
  }
  return counts
}

const ranked = (counts: Map<string, number>, top = TOP): Count[] =>
  [...counts]
    .map(([value, count]) => ({ value, count }))
    .sort((a, b) => b.count - a.count || a.value.localeCompare(b.value))
    .slice(0, top)

const labelled = (
  counts: Map<string, number>,
  labels: Map<string, string>,
  top = TOP,
): Labelled[] =>
  ranked(counts, top).map((row) => ({
    ...row,
    label: labels.get(row.value) ?? row.value,
  }))

const dayOf = (time: number): string =>
  new Date(time).toISOString().slice(0, 10)

/**
 * La ventana se arma con los días completos hacia atrás, hoy incluido, y la
 * serie diaria trae también los días sin nada: un día en cero es un dato, y si
 * se omite la línea lo dibuja como si no hubiera pasado.
 */
export function buildUsageReport(
  stats: StatsLine[],
  events: EventLine[],
  jobs: Job[],
  options: { days: number; today?: Date; services?: ServiceDailyRow[] } = {
    days: 30,
  },
): UsageReport {
  const days = Math.max(Math.floor(options.days), 1)
  const end = options.today ?? new Date()
  const to = dayOf(end.getTime())
  const from = dayOf(end.getTime() - (days - 1) * DAY_MS)

  const inWindow = (day: string): boolean => day >= from && day <= to
  const rows = stats.filter((row) => inWindow(row.day))
  const used = events.filter((event) => inWindow(event.day))
  const searches = used.filter((event) => event.kind === 'search')
  const applies = used.filter((event) => event.kind === 'apply')
  const knownSections = new Set<string>(SECTION_VIEWS)
  const sectionViews = used.filter(
    (event): event is Extract<EventLine, { kind: 'section_view' }> =>
      event.kind === 'section_view' && knownSections.has(event.section),
  )

  const daily = new Map<string, DayPoint>()
  for (let index = 0; index < days; index += 1) {
    const day = dayOf(end.getTime() - (days - 1 - index) * DAY_MS)
    daily.set(day, { day, summaries: 0, searches: 0, applies: 0 })
  }
  for (const row of rows) {
    const point = daily.get(row.day)
    if (point) point.summaries += 1
  }
  for (const event of used) {
    const point = daily.get(event.day)
    if (!point) continue
    if (event.kind === 'search') point.searches += 1
    else if (event.kind === 'apply') point.applies += 1
  }

  const byId = new Map(jobs.map((job) => [job.id, job]))
  const clicks = tally(applies.map((event) => event.job))
  const sourceOf = new Map(applies.map((event) => [event.job, event.source]))

  const total = (pick: (row: StatsLine) => number): number =>
    rows.reduce((sum, row) => sum + pick(row), 0)

  return {
    days,
    from,
    to,
    summaries: rows.length,
    searches: searches.length,
    applies: applies.length,
    saved: total((row) => row.saved),
    applications: total((row) => row.applications),
    interviews: total((row) => row.interviews),
    closed: total((row) => row.closed),
    empty: searches.filter((event) => event.results === 0).length,
    education: ranked(
      tally(
        rows.map((row) => row.education),
        true,
      ),
    ),
    sources: ranked(tally(rows.flatMap((row) => row.sources))),
    roles: labelled(tally(searches.map((event) => event.role)), ROLE_LABEL),
    emptyRoles: labelled(
      tally(
        searches
          .filter((event) => event.results === 0)
          .map((event) => event.role),
      ),
      ROLE_LABEL,
    ),
    filters: ranked(tally(searches.flatMap((event) => event.filters))),
    sections: ranked(tally(sectionViews.map((event) => event.section))),
    categories: labelled(
      tally(applies.map((event) => event.category)),
      CATEGORY_LABEL,
    ),
    jobs: ranked(clicks).map((row) => {
      const job = byId.get(row.value)
      return {
        id: row.value,
        title: job?.title ?? '',
        company: job?.company ?? '',
        source: job?.source ?? sourceOf.get(row.value) ?? '',
        url: job?.apply_url ?? '',
        count: row.count,
      }
    }),
    daily: [...daily.values()],
    services: buildServicesUsage(used, options.services ?? []),
  }
}

/**
 * Los servicios publicados con sus contadores de la ventana, más las búsquedas
 * y los contactos del archivo. Un rubro "sin servicio" es uno que se buscó y
 * del que no hay ni uno publicado, que es lo que el tablero de ofertas ya
 * hace con las búsquedas sin resultados.
 */
export function buildServicesUsage(
  events: EventLine[],
  rows: ServiceDailyRow[],
): ServicesUsage {
  const searches = events.filter((event) => event.kind === 'service_search')
  const contacts = events.filter((event) => event.kind === 'service_contact')

  const supply = new Set(rows.map((row) => row.category))
  const searched = tally(searches.map((event) => event.category))

  const demand = new Map(searched)
  for (const row of rows) {
    demand.set(
      row.category,
      (demand.get(row.category) ?? 0) + row.views + row.contacts,
    )
  }

  const unmet = new Map(
    [...searched].filter(([category]) => !supply.has(category)),
  )

  return {
    published: rows.length,
    viewed: rows.filter((row) => row.views > 0).length,
    contacted: rows.filter((row) => row.contacts > 0).length,
    views: rows.reduce((sum, row) => sum + row.views, 0),
    contacts: rows.reduce((sum, row) => sum + row.contacts, 0),
    searches: searches.length,
    demand: labelled(demand, CATEGORY_LABEL),
    unmet: labelled(unmet, CATEGORY_LABEL),
    channels: ranked(tally(contacts.map((event) => event.channel))),
    top: rows
      .filter((row) => row.views + row.contacts > 0)
      .sort(
        (a, b) =>
          b.contacts - a.contacts ||
          b.views - a.views ||
          a.title.localeCompare(b.title),
      )
      .slice(0, TOP)
      .map((row) => ({
        id: row.service_id,
        title: row.title,
        views: row.views,
        contacts: row.contacts,
      })),
  }
}

/**
 * Los .jsonl crecen para siempre, así que se lee la cola y no el archivo
 * entero: lo viejo no entra en ninguna ventana que el panel sepa pedir.
 */
const MAX_BYTES = 4_000_000

interface FileCache {
  key: string
  rows: unknown[]
}

const caches = new Map<string, FileCache>()

export async function readRows(path: string): Promise<unknown[]> {
  let info: { mtimeMs: number; size: number }
  try {
    info = await stat(path)
  } catch {
    /** Que todavía no exista es el estado normal de un despliegue nuevo. */
    return []
  }

  const key = `${info.mtimeMs}:${info.size}`
  const cached = caches.get(path)
  if (cached?.key === key) return cached.rows

  const file = Bun.file(path)
  const tail = info.size > MAX_BYTES
  const text = await (tail
    ? file.slice(info.size - MAX_BYTES).text()
    : file.text())
  const lines = text.split('\n')
  /** Cortar por bytes parte una línea al medio; esa se descarta entera. */
  if (tail) lines.shift()

  const rows: unknown[] = []
  for (const line of lines) {
    if (line.trim() === '') continue
    try {
      rows.push(JSON.parse(line))
    } catch {
      // Una línea rota no invalida el archivo: se saltea y sigue.
    }
  }

  caches.set(path, { key, rows })
  return rows
}

export function clearUsageCache(): void {
  caches.clear()
}

function servicesRows(
  days: number,
  today: Date = new Date(),
): ServiceDailyRow[] {
  const to = dayOf(today.getTime())
  const from = dayOf(
    today.getTime() - (Math.max(Math.floor(days), 1) - 1) * DAY_MS,
  )
  try {
    return serviceUsageRows(from, to)
  } catch {
    return []
  }
}

/** Lo que lee el panel: los dos archivos más el tablero, que es lo único que
 * le puede poner título a un id de oferta. */
export async function loadUsage(
  days: number,
  today?: Date,
): Promise<UsageReport> {
  const [stats, events, feed] = await Promise.all([
    readRows(statsFilePath()),
    readRows(eventsFilePath()),
    loadFeed(),
  ])

  return buildUsageReport(
    stats.map(parseStatsLine).filter((row): row is StatsLine => row !== null),
    events.map(parseEventLine).filter((row): row is EventLine => row !== null),
    /** Sin tablero el panel sigue: las ofertas salen con el id pelado y todo lo
     * demás se cuenta igual. */
    feed.ok ? feed.value.jobs : [],
    {
      days,
      today,
      /** Sin base todavía (despliegue nuevo) el corte sale vacío en vez de romper el panel. */
      services: servicesRows(days, today),
    },
  )
}

/**
 * El export de analítica (`GET /api/admin/analytics/export`, ver
 * `docs/analytics.md`). Es el mismo corte que arma el panel, más el detalle por
 * día y tipo y las secciones vistas: todo ya recortado contra vocabularios
 * cuando entró, así que exportar no agrega ninguna fila nueva ni ningún campo.
 * `schema_version` va en cada archivo para que quien lo lea en otro sistema
 * (LearnIt) sepa contra qué esquema parsear.
 */
export const ANALYTICS_SCHEMA_VERSION = 1

export interface AnalyticsExport {
  schema_version: typeof ANALYTICS_SCHEMA_VERSION
  days: number
  from: string
  to: string
  totals: {
    summaries: number
    searches: number
    applies: number
    saved: number
    applications: number
    interviews: number
    closed: number
    empty_searches: number
    service_searches: number
    empty_service_searches: number
    test_done: number
  }
  /** Cada par día/tipo con su conteo, en orden cronológico. */
  events_by_day_kind: { day: string; kind: string; count: number }[]
  by_kind: Count[]
  /** Secciones principales vistas, solo nombres de la lista cerrada. */
  sections: Count[]
  test_done_minutes: Count[]
  roles: Labelled[]
  empty_roles: Labelled[]
  filters: Count[]
  categories: Labelled[]
  education: Count[]
  sources: Count[]
  top_offers: JobClicks[]
  top_services: ServiceClicks[]
  services: ServicesUsage
}

export function buildAnalyticsExport(
  stats: StatsLine[],
  events: EventLine[],
  jobs: Job[],
  options: { days: number; today?: Date; services?: ServiceDailyRow[] } = {
    days: 30,
  },
): AnalyticsExport {
  const report = buildUsageReport(stats, events, jobs, options)
  const { from, to } = report
  const used = events.filter((event) => event.day >= from && event.day <= to)

  const byDayKind = new Map<string, number>()
  for (const event of used) {
    const key = `${event.day}|${event.kind}`
    byDayKind.set(key, (byDayKind.get(key) ?? 0) + 1)
  }

  const serviceSearches = used.filter(
    (event) => event.kind === 'service_search',
  )
  const testDone = used.filter(
    (event): event is Extract<EventLine, { kind: 'test_done' }> =>
      event.kind === 'test_done',
  )

  return {
    schema_version: ANALYTICS_SCHEMA_VERSION,
    days: report.days,
    from,
    to,
    totals: {
      summaries: report.summaries,
      searches: report.searches,
      applies: report.applies,
      saved: report.saved,
      applications: report.applications,
      interviews: report.interviews,
      closed: report.closed,
      empty_searches: report.empty,
      service_searches: serviceSearches.length,
      empty_service_searches: serviceSearches.filter(
        (event) => event.results === 0,
      ).length,
      test_done: testDone.length,
    },
    events_by_day_kind: [...byDayKind]
      .map(([key, count]) => {
        const [day, kind] = key.split('|') as [string, string]
        return { day, kind, count }
      })
      .sort(
        (a, b) => a.day.localeCompare(b.day) || a.kind.localeCompare(b.kind),
      ),
    by_kind: ranked(tally(used.map((event) => event.kind))),
    sections: report.sections,
    test_done_minutes: ranked(
      tally(
        testDone.flatMap((event) =>
          event.minutes === undefined ? [] : [String(event.minutes)],
        ),
      ),
    ),
    roles: report.roles,
    empty_roles: report.emptyRoles,
    filters: report.filters,
    categories: report.categories,
    education: report.education,
    sources: report.sources,
    top_offers: report.jobs,
    top_services: report.services.top,
    services: report.services,
  }
}

/** Lo mismo que `loadUsage` pero para el archivo: mismos archivos, mismo
 * recorte, ninguna lectura nueva. */
export async function loadAnalyticsExport(
  days: number,
  today?: Date,
): Promise<AnalyticsExport> {
  const [stats, events, feed] = await Promise.all([
    readRows(statsFilePath()),
    readRows(eventsFilePath()),
    loadFeed(),
  ])

  return buildAnalyticsExport(
    stats.map(parseStatsLine).filter((row): row is StatsLine => row !== null),
    events.map(parseEventLine).filter((row): row is EventLine => row !== null),
    feed.ok ? feed.value.jobs : [],
    { days, today, services: servicesRows(days, today) },
  )
}

/**
 * Los puestos más buscados en la ventana. Es el mismo corte que hace el panel
 * de uso, recortado a lo que una empresa puede ver: qué se busca, nunca quién
 * lo busca. Sale de los eventos anónimos que ya se reciben; no agrega nada.
 */
export async function topSearchRoles(
  days: number,
  today?: Date,
): Promise<Labelled[]> {
  const count = Math.max(Math.floor(days), 1)
  const end = today ?? new Date()
  const to = dayOf(end.getTime())
  const from = dayOf(end.getTime() - (count - 1) * DAY_MS)

  const rows = await readRows(eventsFilePath())
  const searches = rows
    .map(parseEventLine)
    .filter((row): row is EventLine => row !== null)
    .filter(
      (event): event is Extract<EventLine, { kind: 'search' }> =>
        event.kind === 'search',
    )
    .filter((event) => event.day >= from && event.day <= to)

  return labelled(tally(searches.map((event) => event.role)), ROLE_LABEL)
}
