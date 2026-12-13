import { Download, Printer, RefreshCw } from 'lucide-react'
import { type ReactNode, useCallback, useEffect, useState } from 'react'
import { type Translate, useT } from '../hooks/useLocale.ts'
import {
  type AdminGrowth,
  type AdminMetricCount,
  type AdminMetricsReport,
  adminMetricsCsvUrl,
  getAdminMetrics,
} from './api.ts'

/**
 * La tracción para inversores, con lo que ya existe (ver
 * `docs/metricas-admin.md`). Nada de acá identifica personas: el uso son
 * eventos por día y las empresas salen agregadas. El recuadro de arriba es
 * el resumen imprimible (`.jobit-print-area`, ver `web/src/index.css`).
 */

const RANGES = [7, 30, 90, 0] as const
const counter = new Intl.NumberFormat('es-UY')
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
      {note ? (
        <p className="mt-0.5 text-[0.6875rem] text-muted">{note}</p>
      ) : null}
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
      <p className="text-[0.6875rem] text-muted">{label}</p>
      <p className="mt-0.5 text-xl font-semibold tabular-nums tracking-tight text-ink">
        {value}
      </p>
      {note ? <p className="text-[0.6875rem] text-muted">{note}</p> : null}
    </div>
  )
}

function num(value: number): string {
  return counter.format(value)
}

function pctText(pct: number | null): string {
  if (pct === null) return ''
  return `${pct > 0 ? '+' : ''}${pct}%`
}

function GrowthLine({ t, growth }: { t: Translate; growth: AdminGrowth }) {
  const part = (g: AdminGrowth['week'], label: string): string =>
    `${label}: ${g.pct === null ? t('admin.metrics.noPrevious') : `${pctText(g.pct)} (${num(g.previous)} → ${num(g.previous + g.delta)})`}`
  return (
    <p className="text-[0.6875rem] text-muted tabular-nums">
      {part(growth.week, t('admin.metrics.growthWeek'))} ·{' '}
      {part(growth.month, t('admin.metrics.growthMonth'))}
    </p>
  )
}

function Bars({ rows }: { rows: AdminMetricCount[] }) {
  if (rows.length === 0)
    return <p className="py-2 text-[0.6875rem] text-muted">—</p>
  const max = Math.max(...rows.map((row) => row.count), 1)
  return (
    <ol className="space-y-2">
      {rows.map((row) => (
        <li key={row.value}>
          <div className="flex items-baseline justify-between gap-3">
            <span className="min-w-0 truncate text-xs text-ink">
              {row.label || row.value}
            </span>
            <span className="shrink-0 text-[0.6875rem] text-muted tabular-nums">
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
}: {
  days: { day: string; count: number; title: string }[]
}) {
  const max = Math.max(...days.map((d) => d.count), 1)
  return (
    <ol className="flex h-24 items-end gap-px">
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

  const summaryRows: [string, string][] = [
    [t('admin.metrics.offersActive'), num(report.offers.active)],
    [t('admin.metrics.offersNew'), num(report.offers.newInWindow)],
    [
      t('admin.metrics.noExperience'),
      `${num(report.offers.noExperience)} (${report.offers.noExperienceShare}%)`,
    ],
    [
      t('admin.metrics.withSalary'),
      `${num(report.offers.withSalary)} (${report.offers.withSalaryShare}%)`,
    ],
    [t('admin.metrics.salaryMedian'), salaryNote || '—'],
    [t('admin.metrics.companiesTotal'), num(report.companies.total)],
    [t('admin.metrics.withAccount'), num(report.companies.withAccount)],
    [t('admin.metrics.verifiedDomain'), num(report.companies.verifiedDomain)],
    [
      t('admin.metrics.publishedByCompanies'),
      num(report.companies.publishedOffers),
    ],
    [t('admin.metrics.offerViews'), num(report.demand.offerViews)],
    [t('admin.metrics.offerClicks'), num(report.demand.offerClicks)],
    [t('admin.metrics.confirmedApplies'), num(report.demand.confirmedApplies)],
    [t('panel.service.published'), num(report.services.published)],
    [
      `${t('admin.metrics.services')}: ${t('panel.company.pendingShort')}`,
      num(report.services.pending),
    ],
  ]

  return (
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
        <button
          className="inline-flex items-center gap-1.5 rounded-lg border border-sky/70 px-2.5 py-1.5 text-xs font-medium text-ink hover:bg-mist"
          type="button"
          onClick={() => window.print()}
        >
          <Printer aria-hidden className="size-3.5" />
          {t('admin.metrics.printSummary')}
        </button>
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

      <p className="mt-3 text-[0.6875rem] text-muted">
        {t('admin.metrics.method')}
      </p>

      {/* El resumen de una página: es lo único que sale al imprimir. */}
      <section className="jobit-print-area mt-4 rounded-xl border border-sky/70 bg-surface p-4">
        <h2 className="text-sm font-semibold tracking-tight text-ink">
          JobIt · {t('admin.metrics.offers')}
        </h2>
        <p className="mt-0.5 text-[0.6875rem] text-muted">
          {t('admin.metrics.generatedAt')} {report.from} — {report.to}
        </p>
        <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 sm:grid-cols-3">
          {summaryRows.map(([label, value]) => (
            <div key={label}>
              <dt className="text-[0.6875rem] text-muted">{label}</dt>
              <dd className="text-sm font-semibold tabular-nums text-ink">
                {value}
              </dd>
            </div>
          ))}
        </dl>
        <p className="mt-3 text-[0.6875rem] text-muted">
          {t('admin.metrics.printNote')}
        </p>
      </section>

      <div className="mt-4 space-y-3">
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
              value={`${num(report.offers.noExperience)} (${report.offers.noExperienceShare}%)`}
            />
            <Stat
              label={t('admin.metrics.withSalary')}
              value={`${num(report.offers.withSalary)} (${report.offers.withSalaryShare}%)`}
            />
          </div>
          <div className="mt-3">
            <GrowthLine t={t} growth={report.offers.growth} />
          </div>
          <div className="mt-3">
            <p className="mb-1 text-[0.6875rem] text-muted">
              {t('admin.metrics.salaryMedian')}
              {salaryNote ? `: ${salaryNote}` : ''}
            </p>
            <DayBars
              days={report.offers.newPerDay.map((d) => ({
                day: d.day,
                count: d.count,
                title: `${dayLabel(d.day)}: ${d.count}`,
              }))}
            />
            <p className="mt-1 text-[0.6875rem] text-muted">
              {t('admin.metrics.newPerDay')} · {dayLabel(report.from)} —{' '}
              {dayLabel(report.to)}
            </p>
          </div>
          <div className="mt-4 grid gap-4 md:grid-cols-3">
            <div>
              <h3 className="mb-2 text-[0.6875rem] font-medium text-soft">
                {t('admin.metrics.bySource')}
              </h3>
              <Bars rows={report.offers.bySource} />
            </div>
            <div>
              <h3 className="mb-2 text-[0.6875rem] font-medium text-soft">
                {t('admin.metrics.byCategory')}
              </h3>
              <Bars rows={report.offers.byCategory} />
            </div>
            <div>
              <h3 className="mb-2 text-[0.6875rem] font-medium text-soft">
                {t('admin.metrics.byDepartment')}
              </h3>
              <Bars rows={report.offers.byDepartment} />
            </div>
          </div>
        </Card>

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
                n: report.companies.publishedOffersByCompanies,
              })}
            />
            <Stat
              label={t('admin.metrics.newCompanies')}
              value={num(report.companies.newInWindow)}
            />
          </div>
          <div className="mt-3">
            <GrowthLine t={t} growth={report.companies.growth} />
          </div>
        </Card>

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
            <GrowthLine t={t} growth={report.demand.growth} />
            <p className="mt-1 text-[0.6875rem] text-muted tabular-nums">
              {t('admin.metrics.growthWeek')}:{' '}
              {pctText(report.demand.growth.views.week.pct) ||
                t('admin.metrics.noPrevious')}{' '}
              · {t('admin.metrics.offerViews')}
            </p>
          </div>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <div>
              <h3 className="mb-2 text-[0.6875rem] font-medium text-soft">
                {t('admin.metrics.topRoles')}
              </h3>
              <Bars rows={report.demand.topRoles} />
            </div>
            <div>
              <h3 className="mb-2 text-[0.6875rem] font-medium text-soft">
                {t('admin.metrics.topCategories')}
              </h3>
              <Bars rows={report.demand.topCategories} />
            </div>
          </div>
        </Card>

        <div className="grid gap-3 md:grid-cols-2">
          <Card title={t('admin.metrics.services')}>
            <div className="grid grid-cols-2 gap-3">
              <Stat
                label={t('panel.service.published')}
                value={num(report.services.published)}
                note={`${t('panel.company.pendingShort')}: ${num(report.services.pending)}`}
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
                <dt className="text-muted">{t('admin.metrics.lastScrape')}</dt>
                <dd className="tabular-nums">
                  {report.health.scrapedAt || '—'}
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-muted">{t('admin.metrics.uptime')}</dt>
                <dd className="tabular-nums">
                  {num(report.health.apiUptimeSeconds)}{' '}
                  {t('admin.metrics.uptimeUnit')}
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-muted">
                  {t('admin.metrics.offersActive')}
                </dt>
                <dd className="tabular-nums">{num(report.health.feedCount)}</dd>
              </div>
            </dl>
            <div className="mt-3">
              <Bars rows={report.health.sources} />
            </div>
          </Card>
        </div>
      </div>
    </>
  )
}
