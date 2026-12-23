import { Download, Printer, RefreshCw } from '../lib/icons.tsx'
import {
  type ReactNode,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react'
import { Chart } from '../components/market/Chart.tsx'
import { type Translate, useLocale, useT } from '../hooks/useLocale.ts'
import { htmlLang } from '../lib/i18n.ts'
import {
  type AdminGrowth,
  type AdminMetricCount,
  type AdminMetricsReport,
  adminMetricsCsvUrl,
  getAdminMetrics,
} from './api.ts'
import { Economics } from './Economics.tsx'
import { islandTab } from '../components/page/island-chrome.ts'
import type { MessageKey } from '../lib/i18n.ts'

/**
 * La tracción para inversores, con lo que ya existe (ver
 * `docs/metricas-admin.md`). Nada de acá identifica personas: el uso son
 * eventos por día y las empresas salen agregadas. El recuadro de arriba es
 * el resumen imprimible (`.jobit-print-area`, ver `web/src/index.css`).
 */

const RANGES = [7, 30, 90, 0] as const

const SECTIONS = [
  { id: 'summary', label: 'admin.econ.summary' },
  { id: 'offers', label: 'admin.metrics.offers' },
  { id: 'companies', label: 'admin.metrics.companies' },
  { id: 'demand', label: 'admin.metrics.demand' },
  { id: 'health', label: 'admin.econ.health' },
  { id: 'market', label: 'admin.econ.market' },
  { id: 'unit', label: 'admin.econ.unit' },
  { id: 'improve', label: 'admin.econ.improve' },
  { id: 'glossary', label: 'admin.econ.glossary' },
] as const satisfies readonly { id: string; label: MessageKey }[]

type Section = (typeof SECTIONS)[number]['id']

/** Formato de números del idioma activo: miles, decimales y % localizados
 * (miles y decimales con el separador del idioma). El CSV baja crudo, a propósito. */
type Num = (value: number) => string
type Pct = (points: number | null) => string

/** En español el % va separado («33,3 %»); es-UY solo no lo trae. */
const spacedPercent = (lang: string, text: string): string =>
  lang.startsWith('es') ? text.replace(/\s?%$/, ' %') : text
const dayLabel = (day: string): string => day.slice(8) + '/' + day.slice(5, 7)

function Card({
  title,
  note,
  children,
}: {
  title: string
  note?: string
  children: ReactNode
}) {
  return (
    <section className="rounded-xl border border-sky/70 bg-surface p-4">
      <h2 className="text-xs font-semibold tracking-tight text-ink">{title}</h2>
      {note ? <p className="mt-0.5 text-caption text-muted">{note}</p> : null}
      <div className="mt-3">{children}</div>
    </section>
  )
}

function Stat({
  label,
  value,
  note,
}: {
  label: string
  value: string
  note?: string
}) {
  return (
    <div className="rounded-xl border border-sky/70 bg-surface px-3.5 py-3">
      <p className="text-caption text-muted">{label}</p>
      <p className="mt-0.5 text-xl font-semibold tabular-nums tracking-tight text-ink">
        {value}
      </p>
      {note ? <p className="text-caption text-muted">{note}</p> : null}
    </div>
  )
}

function GrowthLine({
  t,
  growth,
  num,
  pctOf,
}: {
  t: Translate
  growth: AdminGrowth
  num: Num
  pctOf: Pct
}) {
  const part = (g: AdminGrowth['week'], label: string): string =>
    `${label}: ${g.pct === null ? t('admin.metrics.noPrevious') : `${pctOf(g.pct)} (${num(g.previous)} → ${num(g.previous + g.delta)})`}`
  return (
    <p className="text-caption text-muted tabular-nums">
      {part(growth.week, t('admin.metrics.growthWeek'))} ·{' '}
      {part(growth.month, t('admin.metrics.growthMonth'))}
    </p>
  )
}

const toDonut = (rows: AdminMetricCount[]) =>
  rows.map((row) => ({
    key: row.value,
    label: row.label || row.value,
    value: row.count,
  }))

function Bars({ rows, num }: { rows: AdminMetricCount[]; num: Num }) {
  if (rows.length === 0)
    return <p className="py-2 text-caption text-muted">—</p>
  const max = Math.max(...rows.map((row) => row.count), 1)
  return (
    <ol className="space-y-2">
      {rows.map((row) => (
        <li key={row.value}>
          <div className="flex items-baseline justify-between gap-3">
            <span className="min-w-0 truncate text-xs text-ink">
              {row.label || row.value}
            </span>
            <span className="shrink-0 text-caption text-muted tabular-nums">
              {num(row.count)}
            </span>
          </div>
          <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-mist">
            <div
              className="h-full rounded-full bg-brand"
              style={{ width: `${Math.max((row.count / max) * 100, 2)}%` }}
            />
          </div>
        </li>
      ))}
    </ol>
  )
}

/** Una barra por día; el hueco en cero también se dibuja. */
function DayBars({
  days,
  className = 'h-24',
}: {
  days: { day: string; count: number; title: string }[]
  className?: string
}) {
  const max = Math.max(...days.map((d) => d.count), 1)
  return (
    <ol className={`flex items-end gap-px ${className}`}>
      {days.map((d) => (
        <li
          key={d.day}
          className="flex h-full flex-1 flex-col justify-end"
          title={d.title}
        >
          <div
            className="w-full rounded-sm bg-brand"
            style={{
              height: `${Math.max((d.count / max) * 100, d.count > 0 ? 2 : 0)}%`,
            }}
          />
        </li>
      ))}
    </ol>
  )
}

export function Metrics({ onFail }: { onFail: (cause: unknown) => void }) {
  const t = useT()
  const locale = useLocale()
  const lang = htmlLang(locale)
  const num = useMemo<Num>(() => {
    const format = new Intl.NumberFormat(lang)
    return (value: number) => format.format(value)
  }, [lang])
  const pctOf = useMemo<Pct>(() => {
    const format = new Intl.NumberFormat(lang, {
      style: 'percent',
      maximumFractionDigits: 1,
    })
    return (points: number | null) =>
      points === null
        ? ''
        : `${points > 0 ? '+' : ''}${spacedPercent(lang, format.format(points / 100))}`
  }, [lang])
  /** Porcentajes de parte sobre total: sin signo, «33,3 %» a secas. */
  const shareOf = useMemo<Num>(() => {
    const format = new Intl.NumberFormat(lang, {
      style: 'percent',
      maximumFractionDigits: 1,
    })
    return (share: number) => spacedPercent(lang, format.format(share / 100))
  }, [lang])
  const [section, setSection] = useState<Section>('summary')
  const [days, setDays] = useState<number>(30)
  const [report, setReport] = useState<AdminMetricsReport | null>(null)
  const [loading, setLoading] = useState(true)

  const refresh = useCallback(() => {
    setLoading(true)
    getAdminMetrics(days)
      .then(setReport)
      .catch(onFail)
      .finally(() => setLoading(false))
  }, [days, onFail])

  useEffect(refresh, [refresh])

  if (!report) {
    return (
      <p className="text-xs text-muted">
        {loading ? t('applications.loading') : ''}
      </p>
    )
  }

  const salaryNote = report.offers.salaryMedians
    .map((m) => `${m.currency} ${m.median === null ? '—' : num(m.median)}`)
    .join(' · ')

  const growthText = (g: AdminGrowth): string =>
    `${t('admin.metrics.growthWeek')}: ${g.week.pct === null ? t('admin.metrics.noPrevious') : pctOf(g.week.pct)} · ${t('admin.metrics.growthMonth')}: ${g.month.pct === null ? t('admin.metrics.noPrevious') : pctOf(g.month.pct)}`

  interface SummaryItem {
    label: string
    value: string
    growth?: string
  }
  const summaryGroups: { title: string; items: SummaryItem[] }[] = [
    {
      title: t('admin.metrics.offers'),
      items: [
        {
          label: t('admin.metrics.offersActive'),
          value: num(report.offers.active),
        },
        {
          label: t('admin.metrics.offersNew'),
          value: num(report.offers.newInWindow),
          growth: growthText(report.offers.growth),
        },
        {
          label: t('admin.metrics.noExperience'),
          value: `${num(report.offers.noExperience)} (${shareOf(report.offers.noExperienceShare)})`,
        },
        {
          label: t('admin.metrics.withSalary'),
          value: `${num(report.offers.withSalary)} (${shareOf(report.offers.withSalaryShare)})`,
        },
        { label: t('admin.metrics.salaryMedian'), value: salaryNote || '—' },
      ],
    },
    {
      title: t('admin.metrics.companies'),
      items: [
        {
          label: t('admin.metrics.companiesTotal'),
          value: num(report.companies.total),
        },
        {
          label: t('admin.metrics.newCompanies'),
          value: num(report.companies.newInWindow),
          growth: growthText(report.companies.growth),
        },
        {
          label: t('admin.metrics.withAccount'),
          value: num(report.companies.withAccount),
        },
        {
          label: t('admin.metrics.verifiedDomain'),
          value: num(report.companies.verifiedDomain),
        },
        {
          label: t('admin.metrics.publishedByCompanies'),
          value: `${num(report.companies.publishedOffers)} · ${t('admin.count', { n: num(report.companies.publishedOffersByCompanies) })}`,
        },
      ],
    },
    {
      title: t('admin.metrics.demand'),
      items: [
        {
          label: t('admin.usage.searches'),
          value: num(report.demand.searches),
          growth: growthText(report.demand.growth),
        },
        {
          label: t('admin.metrics.offerViews'),
          value: num(report.demand.offerViews),
          growth: growthText(report.demand.growth.views),
        },
        {
          label: t('admin.metrics.offerClicks'),
          value: num(report.demand.offerClicks),
        },
        {
          label: t('admin.metrics.confirmedApplies'),
          value: num(report.demand.confirmedApplies),
        },
      ],
    },
    {
      title: t('admin.metrics.services'),
      items: [
        {
          label: t('admin.metrics.servicesPublished'),
          value: num(report.services.published),
        },
        {
          label: t('admin.metrics.servicesPendingReview'),
          value: num(report.services.pending),
        },
        {
          label: t('admin.metrics.providers'),
          value: num(report.services.providers),
        },
        {
          label: t('admin.metrics.serviceViews'),
          value: num(report.services.views),
        },
      ],
    },
  ]

  const isEconomics =
    section === 'market' ||
    section === 'unit' ||
    section === 'improve' ||
    section === 'glossary'

  return (
    <div className="flex flex-col gap-4 md:flex-row md:items-start md:gap-6">
      <nav
        aria-label={t('admin.econ.nav')}
        className="flex shrink-0 gap-1.5 overflow-x-auto pb-1 md:sticky md:top-20 md:w-40 md:flex-col md:items-stretch md:overflow-visible"
      >
        {SECTIONS.map((item) => (
          <button
            key={item.id}
            aria-current={section === item.id ? 'page' : undefined}
            className={islandTab(section === item.id)}
            type="button"
            onClick={() => setSection(item.id)}
          >
            {t(item.label)}
          </button>
        ))}
      </nav>
      <div className="min-w-0 flex-1">
        {isEconomics ? (
          <Economics onFail={onFail} part={section} />
        ) : (
          <>
            <div className="flex flex-wrap items-center gap-2">
              {RANGES.map((value) => (
                <button
                  key={value}
                  className={`rounded-lg px-2.5 py-1.5 text-xs font-medium ${days === value ? 'bg-panel text-onpanel' : 'border border-sky/70 text-ink hover:bg-mist'}`}
                  type="button"
                  onClick={() => setDays(value)}
                >
                  {value === 0
                    ? t('admin.metrics.rangeAll')
                    : t('panel.metrics.days', { n: value })}
                </button>
              ))}
              <a
                className="ml-auto inline-flex items-center gap-1.5 rounded-lg border border-sky/70 px-2.5 py-1.5 text-xs font-medium text-ink hover:bg-mist"
                download
                href={adminMetricsCsvUrl(days)}
              >
                <Download aria-hidden className="size-3.5" />
                {t('admin.metrics.downloadCsv')}
              </a>
              {section === 'summary' ? (
                <button
                  className="inline-flex items-center gap-1.5 rounded-lg border border-sky/70 px-2.5 py-1.5 text-xs font-medium text-ink hover:bg-mist"
                  type="button"
                  onClick={() => window.print()}
                >
                  <Printer aria-hidden className="size-3.5" />
                  {t('admin.metrics.printSummary')}
                </button>
              ) : null}
              <button
                className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-muted hover:bg-mist hover:text-ink"
                type="button"
                onClick={refresh}
              >
                <RefreshCw
                  aria-hidden
                  className={`size-3.5 ${loading ? 'animate-spin' : ''}`}
                />
                {t('admin.usage.refresh')}
              </button>
            </div>

            <p className="mt-3 text-caption text-muted">
              {t('admin.metrics.method')}
            </p>

            {/* El resumen de una página: es lo único que sale al imprimir. */}
            {section === 'summary' ? (
              <section className="jobit-print-area jobit-print-sheet mt-4 rounded-xl border border-sky/70 bg-surface p-4 print:mt-0 print:rounded-none print:p-0">
                <h2 className="text-base font-semibold tracking-tight text-ink">
                  {t('admin.metrics.summaryTitle')}
                </h2>
                <p className="mt-1 text-xs text-ink">
                  {t('admin.metrics.whatIs')}
                </p>
                <p className="mt-1 text-caption text-muted">
                  {t('admin.metrics.period')}: {report.from} — {report.to} ·{' '}
                  {t('admin.metrics.generatedOn')}:{' '}
                  {report.generated_at.slice(0, 10)}
                </p>
                {summaryGroups.map((group) => (
                  <div className="mt-4" key={group.title}>
                    <h3 className="text-xs font-semibold text-muted">
                      {group.title}
                    </h3>
                    <dl className="mt-2 grid grid-cols-2 gap-x-4 gap-y-3 sm:grid-cols-3">
                      {group.items.map((item) => (
                        <div key={item.label}>
                          <dt className="text-caption text-muted">
                            {item.label}
                          </dt>
                          <dd className="text-sm font-semibold tabular-nums text-ink">
                            {item.value}
                          </dd>
                          {item.growth ? (
                            <dd className="text-caption text-muted tabular-nums">
                              {item.growth}
                            </dd>
                          ) : null}
                        </div>
                      ))}
                    </dl>
                  </div>
                ))}
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <div>
                    <h3 className="mb-1 text-xs font-semibold text-muted">
                      {t('admin.metrics.newPerDay')}
                    </h3>
                    <DayBars
                      className="h-16"
                      days={report.offers.newPerDay.map((d) => ({
                        day: d.day,
                        count: d.count,
                        title: `${dayLabel(d.day)}: ${num(d.count)}`,
                      }))}
                    />
                  </div>
                  <div>
                    <h3 className="mb-1 text-xs font-semibold text-muted">
                      {t('admin.metrics.demandEventsPerDay')}
                    </h3>
                    <DayBars
                      className="h-16"
                      days={report.demand.daily.map((d) => {
                        const total = d.summaries + d.searches + d.applies
                        return {
                          day: d.day,
                          count: total,
                          title: `${dayLabel(d.day)}: ${num(total)}`,
                        }
                      })}
                    />
                  </div>
                </div>
                <p className="mt-4 text-caption text-muted">
                  {t('admin.metrics.printNote')}
                </p>
              </section>
            ) : null}

            <div className="mt-4 space-y-3">
              {section === 'offers' ? (
                <Card title={t('admin.metrics.offers')}>
                  <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
                    <Stat
                      label={t('admin.metrics.offersActive')}
                      value={num(report.offers.active)}
                    />
                    <Stat
                      label={t('admin.metrics.offersNew')}
                      value={num(report.offers.newInWindow)}
                    />
                    <Stat
                      label={t('admin.metrics.noExperience')}
                      value={`${num(report.offers.noExperience)} (${shareOf(report.offers.noExperienceShare)})`}
                    />
                    <Stat
                      label={t('admin.metrics.withSalary')}
                      value={`${num(report.offers.withSalary)} (${shareOf(report.offers.withSalaryShare)})`}
                    />
                  </div>
                  <div className="mt-3">
                    <GrowthLine
                      growth={report.offers.growth}
                      num={num}
                      pctOf={pctOf}
                      t={t}
                    />
                  </div>
                  <div className="mt-3">
                    <p className="mb-1 text-caption text-muted">
                      {t('admin.metrics.salaryMedian')}
                      {salaryNote ? `: ${salaryNote}` : ''}
                    </p>
                    <DayBars
                      days={report.offers.newPerDay.map((d) => ({
                        day: d.day,
                        count: d.count,
                        title: `${dayLabel(d.day)}: ${num(d.count)}`,
                      }))}
                    />
                    <p className="mt-1 text-caption text-muted">
                      {t('admin.metrics.newPerDay')} · {dayLabel(report.from)} —{' '}
                      {dayLabel(report.to)}
                    </p>
                  </div>
                  <div className="mt-4 grid gap-4 md:grid-cols-3">
                    <div>
                      <h3 className="mb-2 text-caption font-medium text-soft">
                        {t('admin.metrics.bySource')}
                      </h3>
                      <Chart
                        kind="donut"
                        rows={toDonut(report.offers.bySource)}
                      />
                    </div>
                    <div>
                      <h3 className="mb-2 text-caption font-medium text-soft">
                        {t('admin.metrics.byCategory')}
                      </h3>
                      <Bars num={num} rows={report.offers.byCategory} />
                    </div>
                    <div>
                      <h3 className="mb-2 text-caption font-medium text-soft">
                        {t('admin.metrics.byDepartment')}
                      </h3>
                      <Bars num={num} rows={report.offers.byDepartment} />
                    </div>
                  </div>
                </Card>
              ) : null}

              {section === 'companies' ? (
                <Card title={t('admin.metrics.companies')}>
                  <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
                    <Stat
                      label={t('admin.metrics.companiesTotal')}
                      value={num(report.companies.total)}
                    />
                    <Stat
                      label={t('admin.metrics.withAccount')}
                      value={num(report.companies.withAccount)}
                    />
                    <Stat
                      label={t('admin.metrics.directoryOnly')}
                      value={num(report.companies.withoutAccount)}
                    />
                    <Stat
                      label={t('admin.metrics.verifiedDomain')}
                      value={num(report.companies.verifiedDomain)}
                    />
                    <Stat
                      label={t('admin.metrics.publishedByCompanies')}
                      value={num(report.companies.publishedOffers)}
                      note={t('admin.count', {
                        n: num(report.companies.publishedOffersByCompanies),
                      })}
                    />
                    <Stat
                      label={t('admin.metrics.newCompanies')}
                      value={num(report.companies.newInWindow)}
                    />
                  </div>
                  <div className="mt-3">
                    <GrowthLine
                      growth={report.companies.growth}
                      num={num}
                      pctOf={pctOf}
                      t={t}
                    />
                  </div>
                </Card>
              ) : null}

              {section === 'demand' ? (
                <Card
                  note={t('admin.metrics.method')}
                  title={t('admin.metrics.demand')}
                >
                  <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
                    <Stat
                      label={t('admin.usage.searches')}
                      value={num(report.demand.searches)}
                    />
                    <Stat
                      label={t('admin.metrics.offerViews')}
                      value={num(report.demand.offerViews)}
                    />
                    <Stat
                      label={t('admin.metrics.offerClicks')}
                      value={num(report.demand.offerClicks)}
                    />
                    <Stat
                      label={t('admin.metrics.confirmedApplies')}
                      value={num(report.demand.confirmedApplies)}
                    />
                    <Stat
                      label={t('admin.usage.summaries')}
                      value={num(report.demand.summaries)}
                    />
                    <Stat
                      label={t('admin.usage.saved')}
                      value={num(report.demand.saved)}
                    />
                    <Stat
                      label={t('admin.usage.applications')}
                      value={num(report.demand.applications)}
                    />
                    <Stat
                      label={t('admin.usage.empty')}
                      value={num(report.demand.emptySearches)}
                    />
                  </div>
                  <div className="mt-3">
                    <GrowthLine
                      growth={report.demand.growth}
                      num={num}
                      pctOf={pctOf}
                      t={t}
                    />
                    <p className="mt-1 text-caption text-muted tabular-nums">
                      {t('admin.metrics.growthWeek')}:{' '}
                      {pctOf(report.demand.growth.views.week.pct) ||
                        t('admin.metrics.noPrevious')}{' '}
                      · {t('admin.metrics.offerViews')}
                    </p>
                  </div>
                  <div className="mt-4 grid gap-4 md:grid-cols-2">
                    <div>
                      <h3 className="mb-2 text-caption font-medium text-soft">
                        {t('admin.metrics.topRoles')}
                      </h3>
                      <Bars num={num} rows={report.demand.topRoles} />
                    </div>
                    <div>
                      <h3 className="mb-2 text-caption font-medium text-soft">
                        {t('admin.metrics.topCategories')}
                      </h3>
                      <Bars num={num} rows={report.demand.topCategories} />
                    </div>
                  </div>
                </Card>
              ) : null}

              {section === 'health' ? (
                <div className="grid gap-3 md:grid-cols-2">
                  <Card title={t('admin.metrics.services')}>
                    <div className="grid grid-cols-2 gap-3">
                      <Stat
                        label={t('admin.metrics.servicesPublished')}
                        value={num(report.services.published)}
                      />
                      <Stat
                        label={t('admin.metrics.servicesPendingReview')}
                        value={num(report.services.pending)}
                      />
                      <Stat
                        label={t('admin.metrics.providers')}
                        value={num(report.services.providers)}
                      />
                      <Stat
                        label={t('admin.metrics.newServices')}
                        value={num(report.services.newInWindow)}
                      />
                      <Stat
                        label={t('admin.metrics.serviceViews')}
                        value={num(report.services.views)}
                      />
                    </div>
                  </Card>

                  <Card title={t('admin.metrics.health')}>
                    <dl className="space-y-2 text-xs text-ink">
                      <div className="flex justify-between gap-3">
                        <dt className="text-muted">
                          {t('admin.metrics.lastScrape')}
                        </dt>
                        <dd className="tabular-nums">
                          {report.health.scrapedAt || '—'}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-3">
                        <dt className="text-muted">
                          {t('admin.metrics.uptime')}
                        </dt>
                        <dd className="tabular-nums">
                          {num(report.health.apiUptimeSeconds)}{' '}
                          {t('admin.metrics.uptimeUnit')}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-3">
                        <dt className="text-muted">
                          {t('admin.metrics.offersActive')}
                        </dt>
                        <dd className="tabular-nums">
                          {num(report.health.feedCount)}
                        </dd>
                      </div>
                    </dl>
                    <div className="mt-3">
                      <Chart
                        kind="donut"
                        rows={toDonut(report.health.sources)}
                      />
                    </div>
                  </Card>
                </div>
              ) : null}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
