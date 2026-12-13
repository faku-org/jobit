import { type Cell, toCsv } from './csv.ts'
import { db } from './db.ts'
import { loadFeed } from './feed.ts'
import { change, shiftDay } from './metrics.ts'
import type { Job } from './types.ts'
import { type UsageReport, loadUsage } from './usage.ts'

/**
 * Panel de métricas del dueño (`/admin`, pestaña Métricas) y su resumen para
 * inversores. Ver `docs/metricas-admin.md`: cada número de acá sale de una
 * fuente que ya existía, con su definición y sus caveats al lado.
 *
 * Nada de lo que entra es nuevo: el tablero armado (`feed.ts`: lo scrapeado
 * más lo propio publicado), los contadores por oferta/día de la base
 * (`offer_daily`/`service_daily`, vía `metrics.ts`/`usage.ts`), los dos
 * `.jsonl` anónimos ya recortados (`stats.jsonl`/`events.jsonl` vía
 * `usage.ts`) y las tablas que ya guardan empresas, ofertas propias,
 * servicios y cuentas. Este módulo solo suma y cuenta; no escribe nada y no
 * agrega ningún identificador, hora ni texto libre a ningún lado.
 *
 * La regla de privacidad es la de siempre (Zero Data Policy): el uso se lee
 * como eventos por día, sin usuarios únicos, y ningún dato personal (correos,
 * nombres, sesiones) sale de acá. Las empresas salen agregadas, nunca una por
 * una.
 */

export interface MetricCount {
  value: string
  label: string
  count: number
}

export interface DayCount {
  day: string
  count: number
}

export interface SalaryMedian {
  currency: string
  count: number
  median: number | null
}

export interface Growth {
  /** Últimos 7 días contra los 7 anteriores. `pct: null` si no había nada antes. */
  week: { previous: number; delta: number; pct: number | null }
  /** Últimos 30 días contra los 30 anteriores. */
  month: { previous: number; delta: number; pct: number | null }
}

export interface AdminMetrics {
  /** `0` en la entrada es "todo": acá se baja a la ventana de retención. */
  days: number
  from: string
  to: string
  generated_at: string
  offers: {
    /** Ofertas en el tablero armado hoy (scrapeadas + propias publicadas). */
    active: number
    activeBeforeWindow: number
    newInWindow: number
    newPerDay: DayCount[]
    bySource: MetricCount[]
    byCategory: MetricCount[]
    byDepartment: MetricCount[]
    noExperience: number
    noExperienceShare: number
    withSalary: number
    withSalaryShare: number
    salaryMedians: SalaryMedian[]
    growth: Growth
  }
  companies: {
    total: number
    scrapedOrDirectory: number
    withAccount: number
    withoutAccount: number
    verifiedDomain: number
    byStatus: MetricCount[]
    /** Ofertas de la tabla `offers` publicadas hoy, y cuántas empresas las tienen. */
    publishedOffers: number
    publishedOffersByCompanies: number
    newInWindow: number
    newPerDay: DayCount[]
    growth: Growth
  }
  demand: {
    label: 'eventos_por_dia_sin_usuarios_unicos'
    summaries: number
    searches: number
    emptySearches: number
    applies: number
    saved: number
    applications: number
    interviews: number
    closed: number
    /** El embudo por oferta que ya guardan los contadores (sin persona). */
    offerViews: number
    offerClicks: number
    confirmedApplies: number
    daily: {
      day: string
      summaries: number
      searches: number
      applies: number
    }[]
    offerDaily: {
      day: string
      views: number
      clicks: number
      applies: number
    }[]
    topRoles: MetricCount[]
    topCategories: MetricCount[]
    growth: Growth & { views: Growth }
  }
  services: {
    total: number
    byStatus: MetricCount[]
    published: number
    pending: number
    providers: number
    newInWindow: number
    /** De `usage.ts`: servicios con actividad en la ventana. */
    viewed: number
    contacted: number
    views: number
    contacts: number
    searches: number
  }
  health: {
    scrapedAt: string
    sources: MetricCount[]
    feedCount: number
    /** Segundos desde que arrancó este proceso de API. Proxy de uptime, no uptime histórico. */
    apiUptimeSeconds: number
  }
}

const DAY_MS = 86_400_000
const DAY = /^\d{4}-\d{2}-\d{2}$/
/** "Todo" baja a esto: es la retención que `docs/analytics.md` ya declara. */
export const ALL_DAYS = 395
const CACHE_MS = 60_000

const dayOf = (time: number): string =>
  new Date(time).toISOString().slice(0, 10)

const jobDay = (job: Job): string => job.date_posted.slice(0, 10)

function tally(values: Iterable<string>): Map<string, number> {
  const out = new Map<string, number>()
  for (const value of values) out.set(value, (out.get(value) ?? 0) + 1)
  return out
}

function ranked(
  counts: Map<string, number>,
  labelOf: (value: string) => string,
  limit = 15,
): MetricCount[] {
  return [...counts.entries()]
    .map(([value, count]) => ({ value, label: labelOf(value), count }))
    .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label))
    .slice(0, limit)
}

function series(daysList: string[], counts: Map<string, number>): DayCount[] {
  return daysList.map((day) => ({ day, count: counts.get(day) ?? 0 }))
}

function windowDays(from: string, to: string): string[] {
  const out: string[] = []
  let day = from
  // Con una cota dura: una fecha corrupta no puede armar una serie infinita.
  for (let i = 0; i < 400 && day <= to; i += 1) {
    out.push(day)
    day = shiftDay(day, 1)
  }
  return out
}

function growthOf(perDay: Map<string, number>, to: string): Growth {
  const sum = (from: string, until: string): number => {
    let total = 0
    let day = from
    for (let i = 0; i < 40 && day <= until; i += 1) {
      total += perDay.get(day) ?? 0
      day = shiftDay(day, 1)
    }
    return total
  }
  const weekNow = sum(shiftDay(to, -6), to)
  const monthNow = sum(shiftDay(to, -29), to)
  return {
    week: change(weekNow, sum(shiftDay(to, -13), shiftDay(to, -7))),
    month: change(monthNow, sum(shiftDay(to, -59), shiftDay(to, -30))),
  }
}

function median(values: number[]): number | null {
  if (values.length === 0) return null
  const sorted = [...values].sort((a, b) => a - b)
  const mid = Math.floor(sorted.length / 2)
  const value =
    sorted.length % 2 === 1
      ? (sorted[mid] ?? 0)
      : ((sorted[mid - 1] ?? 0) + (sorted[mid] ?? 0)) / 2
  return Math.round(value * 100) / 100
}

/** Lo que las consultas de base devuelven; todo sale ya agregado. */
export interface DbAggregates {
  companyStatus: { status: string; n: number }[]
  companiesTotal: number
  companiesWithAccount: number
  companiesVerifiedDomain: number
  companiesCreatedDays: string[]
  publishedOffers: number
  publishedOffersByCompanies: number
  serviceStatus: { status: string; n: number }[]
  servicesTotal: number
  servicesCreatedInWindow: number
  providers: number
  offerDaily: { day: string; views: number; clicks: number; applies: number }[]
  offerDailyByDay: Map<
    string,
    { views: number; clicks: number; applies: number }
  >
}

function safe<T>(run: () => T, fallback: T): T {
  try {
    return run()
  } catch {
    return fallback
  }
}

function dbAggregates(from: string, to: string): DbAggregates {
  const emptyDaily = new Map<string, DbAggregates['offerDaily'][number]>()
  return safe<DbAggregates>(
    () => {
      const database = db()
      const one = <T>(sql: string): T => database.query<T, []>(sql).get() as T
      const many = <T>(sql: string, ...params: string[]): T[] =>
        database.query<T, string[]>(sql).all(...params)

      const offerDailyRows = many<DbAggregates['offerDaily'][number]>(
        `SELECT day, SUM(views) AS views, SUM(clicks) AS clicks,
              SUM(applies) AS applies
       FROM offer_daily WHERE day >= ? AND day <= ? GROUP BY day ORDER BY day`,
        from,
        to,
      ).map((row) => ({
        day: row.day,
        views: row.views ?? 0,
        clicks: row.clicks ?? 0,
        applies: row.applies ?? 0,
      }))

      return {
        companyStatus: many<{ status: string; n: number }>(
          'SELECT status, COUNT(*) AS n FROM companies GROUP BY status ORDER BY status',
        ),
        companiesTotal: one<{ n: number }>(
          'SELECT COUNT(*) AS n FROM companies',
        ).n,
        companiesWithAccount: one<{ n: number }>(
          `SELECT COUNT(*) AS n FROM companies c
         WHERE EXISTS (SELECT 1 FROM company_accounts a WHERE a.company_id = c.id)`,
        ).n,
        companiesVerifiedDomain: one<{ n: number }>(
          'SELECT COUNT(*) AS n FROM companies WHERE website_verified = 1',
        ).n,
        companiesCreatedDays: many<{ day: string }>(
          "SELECT substr(created_at, 1, 10) AS day FROM companies WHERE created_at <> ''",
        ).map((row) => row.day),
        publishedOffers: one<{ n: number }>(
          "SELECT COUNT(*) AS n FROM offers WHERE status = 'published'",
        ).n,
        publishedOffersByCompanies: one<{ n: number }>(
          "SELECT COUNT(DISTINCT company_id) AS n FROM offers WHERE status = 'published'",
        ).n,
        serviceStatus: many<{ status: string; n: number }>(
          'SELECT status, COUNT(*) AS n FROM services GROUP BY status ORDER BY status',
        ),
        servicesTotal: one<{ n: number }>('SELECT COUNT(*) AS n FROM services')
          .n,
        servicesCreatedInWindow:
          many<{ n: number }>(
            'SELECT COUNT(*) AS n FROM services WHERE substr(created_at,1,10) >= ? AND substr(created_at,1,10) <= ?',
            from,
            to,
          )[0]?.n ?? 0,
        providers: one<{ n: number }>('SELECT COUNT(*) AS n FROM users').n,
        offerDaily: offerDailyRows,
        offerDailyByDay: new Map(offerDailyRows.map((row) => [row.day, row])),
      }
    },
    {
      companyStatus: [],
      companiesTotal: 0,
      companiesWithAccount: 0,
      companiesVerifiedDomain: 0,
      companiesCreatedDays: [],
      publishedOffers: 0,
      publishedOffersByCompanies: 0,
      serviceStatus: [],
      servicesTotal: 0,
      servicesCreatedInWindow: 0,
      providers: 0,
      offerDaily: [],
      offerDailyByDay: emptyDaily,
    },
  )
}

/** El armado puro, separado de la lectura de disco/base para poder probarlo. */
export function buildAdminMetrics(input: {
  jobs: Job[]
  scrapedAt: string
  sources: string[]
  usage: UsageReport
  usageLongDaily: UsageReport['daily']
  aggregates: DbAggregates
  days: number
  today?: Date
  uptimeSeconds?: number
}): AdminMetrics {
  const days = input.days === 0 ? ALL_DAYS : Math.max(Math.floor(input.days), 1)
  const now = input.today ?? new Date()
  const to = dayOf(now.getTime())
  const from = dayOf(now.getTime() - (days - 1) * DAY_MS)
  const daysList = windowDays(from, to)
  const inWindow = (day: string): boolean =>
    DAY.test(day) && day >= from && day <= to

  const jobs = input.jobs
  const newPerDayCounts = tally(jobs.map(jobDay).filter((day) => DAY.test(day)))
  const newInWindowJobs = jobs.filter((job) => inWindow(jobDay(job)))
  const categoryLabel = new Map(
    jobs.map((job) => [job.category, job.category_label]),
  )

  const salaryValues = new Map<string, number[]>()
  let withSalary = 0
  for (const job of jobs) {
    const salary = job.salary
    if (!salary || (salary.min === null && salary.max === null)) continue
    withSalary += 1
    const value =
      salary.min !== null && salary.max !== null
        ? (salary.min + salary.max) / 2
        : (salary.min ?? salary.max ?? 0)
    if (value > 0) {
      const currency = salary.currency || 'UYU'
      const list = salaryValues.get(currency) ?? []
      list.push(value)
      salaryValues.set(currency, list)
    }
  }
  const noExperience = jobs.filter((job) => job.no_experience).length
  const share = (n: number): number =>
    jobs.length === 0 ? 0 : Math.round((n / jobs.length) * 1000) / 10

  const agg = input.aggregates
  const companyCreated = tally(
    agg.companiesCreatedDays.filter((d) => DAY.test(d)),
  )
  const viewsPerDay = new Map<string, number>()
  const searchesPerDay = new Map<string, number>()
  for (const day of input.usageLongDaily) {
    searchesPerDay.set(
      day.day,
      (searchesPerDay.get(day.day) ?? 0) + day.searches,
    )
  }
  for (const [day, row] of agg.offerDailyByDay) viewsPerDay.set(day, row.views)
  // Sin `offer_daily` de los días previos a la ventana (la consulta corta
  // ahí), el crecimiento de vistas sale solo de la ventana: mejor eso que
  // inventar un anterior en cero cuando la ventana es la más larga.
  const viewsGrowth = growthOf(viewsPerDay, to)

  const demandGrowth = growthOf(searchesPerDay, to)
  const usage = input.usage

  return {
    days,
    from,
    to,
    generated_at: now.toISOString(),
    offers: {
      active: jobs.length,
      activeBeforeWindow: jobs.filter((job) => jobDay(job) < from).length,
      newInWindow: newInWindowJobs.length,
      newPerDay: series(daysList, newPerDayCounts),
      bySource: ranked(tally(jobs.map((job) => job.source)), (v) => v),
      byCategory: ranked(
        tally(jobs.map((job) => job.category)),
        (v) => categoryLabel.get(v) ?? v,
      ),
      byDepartment: ranked(
        tally(jobs.map((job) => job.department ?? '').filter(Boolean)),
        (v) => v,
      ),
      noExperience,
      noExperienceShare: share(noExperience),
      withSalary,
      withSalaryShare: share(withSalary),
      salaryMedians: [...salaryValues.entries()]
        .map(([currency, values]) => ({
          currency,
          count: values.length,
          median: median(values),
        }))
        .sort((a, b) => b.count - a.count),
      growth: growthOf(newPerDayCounts, to),
    },
    companies: {
      total: agg.companiesTotal,
      scrapedOrDirectory: Math.max(
        agg.companiesTotal - agg.companiesWithAccount,
        0,
      ),
      withAccount: agg.companiesWithAccount,
      withoutAccount: Math.max(
        agg.companiesTotal - agg.companiesWithAccount,
        0,
      ),
      verifiedDomain: agg.companiesVerifiedDomain,
      byStatus: agg.companyStatus.map((row) => ({
        value: row.status,
        label: row.status,
        count: row.n,
      })),
      publishedOffers: agg.publishedOffers,
      publishedOffersByCompanies: agg.publishedOffersByCompanies,
      newInWindow: daysList.reduce(
        (sum, day) => sum + (companyCreated.get(day) ?? 0),
        0,
      ),
      newPerDay: series(daysList, companyCreated),
      growth: growthOf(companyCreated, to),
    },
    demand: {
      label: 'eventos_por_dia_sin_usuarios_unicos',
      summaries: usage.summaries,
      searches: usage.searches,
      emptySearches: usage.empty,
      applies: usage.applies,
      saved: usage.saved,
      applications: usage.applications,
      interviews: usage.interviews,
      closed: usage.closed,
      offerViews: agg.offerDaily.reduce((s, r) => s + r.views, 0),
      offerClicks: agg.offerDaily.reduce((s, r) => s + r.clicks, 0),
      confirmedApplies: agg.offerDaily.reduce((s, r) => s + r.applies, 0),
      daily: usage.daily,
      offerDaily: daysList.map((day) => {
        const row = agg.offerDailyByDay.get(day)
        return {
          day,
          views: row?.views ?? 0,
          clicks: row?.clicks ?? 0,
          applies: row?.applies ?? 0,
        }
      }),
      topRoles: usage.roles.map((row) => ({
        value: row.value,
        label: row.label,
        count: row.count,
      })),
      topCategories: usage.categories.map((row) => ({
        value: row.value,
        label: row.label,
        count: row.count,
      })),
      growth: { ...demandGrowth, views: viewsGrowth },
    },
    services: {
      total: agg.servicesTotal,
      byStatus: agg.serviceStatus.map((row) => ({
        value: row.status,
        label: row.status,
        count: row.n,
      })),
      published:
        agg.serviceStatus.find((r) => r.status === 'published')?.n ?? 0,
      pending: agg.serviceStatus.find((r) => r.status === 'pending')?.n ?? 0,
      providers: agg.providers,
      // La consulta de creados en ventana sale de `usage` por servicio no;
      // el total por estado sí está en la base. Hasta tener la serie por
      // día de servicios, `newInWindow` se calcula desde esa misma tabla
      // abajo en el loader cuando está disponible.
      newInWindow: agg.servicesCreatedInWindow,
      viewed: usage.services.viewed,
      contacted: usage.services.contacted,
      views: usage.services.views,
      contacts: usage.services.contacts,
      searches: usage.services.searches,
    },
    health: {
      scrapedAt: input.scrapedAt,
      sources: ranked(tally(jobs.map((job) => job.source)), (v) => v, 50),
      feedCount: jobs.length,
      apiUptimeSeconds: Math.round(input.uptimeSeconds ?? process.uptime()),
    },
  }
}

const cache = new Map<number, { at: number; report: AdminMetrics }>()

export function clearAdminMetricsCache(): void {
  cache.clear()
}

/** Lee las fuentes que ya existen y arma el corte. Cachea 60 s por ventana. */
export async function loadAdminMetrics(
  days: number,
  today?: Date,
): Promise<AdminMetrics> {
  const wanted = days === 0 ? ALL_DAYS : Math.max(Math.floor(days), 1)
  const hit = cache.get(wanted)
  if (!today && hit && Date.now() - hit.at < CACHE_MS) return hit.report

  const now = today ?? new Date()
  const to = dayOf(now.getTime())
  const from = dayOf(now.getTime() - (wanted - 1) * DAY_MS)
  // Para el crecimiento hace falta el período anterior: se pide el doble
  // de ventana (tope 365) y de ahí salen los dos cortes.
  const longDays = Math.min(Math.max(wanted * 2, 60), ALL_DAYS)
  const [feed, usage, usageLong] = await Promise.all([
    loadFeed(),
    loadUsage(wanted, now),
    loadUsage(longDays, now),
  ])
  const aggregates = dbAggregates(from, to)
  // Vistas de los 60 días previos para el crecimiento: la consulta de
  // `dbAggregates` corta en la ventana, así que se suman aparte.
  const wideFrom = dayOf(now.getTime() - (longDays - 1) * DAY_MS)
  const wideViews = safe(
    () =>
      db()
        .query<{ day: string; views: number }, [string, string]>(
          `SELECT day, SUM(views) AS views FROM offer_daily
           WHERE day >= ? AND day <= ? GROUP BY day`,
        )
        .all(wideFrom, to)
        .map((row) => ({ day: row.day, views: row.views ?? 0 })),
    [] as { day: string; views: number }[],
  )
  for (const row of wideViews)
    aggregates.offerDailyByDay.set(row.day, {
      views: row.views,
      clicks: aggregates.offerDailyByDay.get(row.day)?.clicks ?? 0,
      applies: aggregates.offerDailyByDay.get(row.day)?.applies ?? 0,
    })

  const report = buildAdminMetrics({
    jobs: feed.ok ? feed.value.jobs : [],
    scrapedAt: feed.ok ? feed.value.scraped_at : '',
    sources: feed.ok ? feed.value.sources : [],
    usage,
    usageLongDaily: usageLong.daily,
    aggregates,
    days,
    today: now,
  })
  if (!today) cache.set(wanted, { at: Date.now(), report })
  return report
}

/** El snapshot descargable: una fila por dato, con su sección. Solo agregados. */
export function metricsToCsv(report: AdminMetrics): string {
  const rows: Cell[][] = [
    ['seccion', 'clave', 'valor', 'extra', 'desde', 'hasta'],
  ]
  const push = (
    section: string,
    key: string,
    value: Cell,
    extra: Cell = null,
  ) => rows.push([section, key, value, extra, report.from, report.to])

  push('resumen', 'ofertas_activas', report.offers.active)
  push('resumen', 'ofertas_nuevas', report.offers.newInWindow)
  push('resumen', 'empresas_total', report.companies.total)
  push('resumen', 'empresas_con_cuenta', report.companies.withAccount)
  push('resumen', 'servicios_publicados', report.services.published)
  push('resumen', 'busquedas', report.demand.searches)
  push('resumen', 'vistas_ofertas', report.demand.offerViews)
  push('resumen', 'nota', 'eventos_por_dia_sin_usuarios_unicos')
  for (const day of report.offers.newPerDay)
    push('ofertas_por_dia', day.day, day.count)
  for (const row of report.offers.bySource)
    push('ofertas_por_fuente', row.value, row.count, row.label)
  for (const row of report.offers.byCategory)
    push('ofertas_por_rubro', row.value, row.count, row.label)
  for (const row of report.offers.byDepartment)
    push('ofertas_por_departamento', row.value, row.count, row.label)
  for (const row of report.offers.salaryMedians)
    push('sueldo_mediano', row.currency, row.median, `n=${row.count}`)
  for (const row of report.companies.byStatus)
    push('empresas_por_estado', row.value, row.count)
  for (const day of report.companies.newPerDay)
    push('empresas_por_dia', day.day, day.count)
  for (const day of report.demand.daily)
    push(
      'demanda_por_dia',
      day.day,
      day.searches,
      `resumenes=${day.summaries};postulaciones=${day.applies}`,
    )
  for (const day of report.demand.offerDaily)
    push(
      'embudo_por_dia',
      day.day,
      day.views,
      `clics=${day.clicks};confirmadas=${day.applies}`,
    )
  for (const row of report.demand.topRoles)
    push('busquedas_por_puesto', row.value, row.count, row.label)
  for (const row of report.services.byStatus)
    push('servicios_por_estado', row.value, row.count)
  push('salud', 'ultimo_scrapeo', report.health.scrapedAt || null)
  push('salud', 'ofertas_en_tablero', report.health.feedCount)
  return toCsv(rows)
}
