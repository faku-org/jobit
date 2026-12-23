import { FlowChart, seriesColor } from '@wefaber/ui'
import { RefreshCw } from '../lib/icons.tsx'
import { type ReactNode, useCallback, useEffect, useState } from 'react'
import { Chart } from '../components/market/Chart.tsx'
import { type Translate, useT } from '../hooks/useLocale.ts'
import { EDUCATION_KEY, type EducationLevel } from '../lib/education.ts'
import type { MessageKey } from '../lib/i18n.ts'
import {
  type UsageCount,
  type UsageLabelled,
  type UsageReport,
  getUsage,
} from './api.ts'
import { SearchConsole } from './SearchConsole.tsx'

/**
 * Lo que ya llegó, leído de vuelta. Es la única pantalla del panel que no
 * administra nada: no hay nada que tocar acá, solo mirar.
 */

const RANGES = [7, 30, 90] as const

/** Los nombres de filtro son los de la API; acá se escriben como los ve quien
 * los usa en la app. */
const FILTER_LABEL: Record<string, MessageKey> = {
  q: 'admin.usage.filter.q',
  category: 'admin.usage.filter.category',
  department: 'admin.usage.filter.department',
  level: 'admin.usage.filter.level',
  remote: 'admin.usage.filter.remote',
  job_type: 'admin.usage.filter.jobType',
  salary: 'admin.usage.filter.salary',
  no_experience: 'admin.usage.filter.noExperience',
  days: 'admin.usage.filter.days',
  sort: 'admin.usage.filter.sort',
  source: 'admin.usage.filter.source',
}

const SECTION_LABEL: Record<string, MessageKey> = {
  all: 'tabs.all',
  saved: 'tabs.saved',
  services: 'tabs.services',
  market: 'tabs.market',
  news: 'changelog.type.news',
  analyst: 'changelog.type.analyst',
  test: 'changelog.type.test',
  settings: 'menu.settings',
  help: 'help.title',
  changelog: 'changelog.title',
  salary: 'salary.title',
  postulaciones: 'changelog.type.applications',
  business: 'business.title',
}

const SOURCE_LABEL: Record<string, string> = {
  jobit: 'JobIt',
  buscojobs: 'BuscoJobs',
  gallito: 'Gallito',
  uruguayconcursa: 'Uruguay Concursa',
  empleo: 'Empleo.com.uy',
  computrabajo: 'Computrabajo',
  randstad: 'Randstad',
}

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
  value: number
  note?: string
}) {
  return (
    <div className="rounded-xl border border-sky/70 bg-surface px-3.5 py-3">
      <p className="text-caption text-muted">{label}</p>
      <p className="mt-0.5 text-xl font-semibold tabular-nums tracking-tight text-ink">
        {counter.format(value)}
      </p>
      {note ? <p className="text-caption text-muted">{note}</p> : null}
    </div>
  )
}

interface Row {
  key: string
  label: string
  count: number
  href?: string
  note?: string
}

/** Dona para un total repartido en pocas partes; vacía, el mismo aviso que las
 * listas de al lado. */
function Split({ rows, empty }: { rows: Row[]; empty: string }) {
  if (rows.length === 0) return <Bars empty={empty} rows={rows} />
  return (
    <Chart
      kind="donut"
      rows={rows.map(({ key, label, count }) => ({ key, label, value: count }))}
    />
  )
}

function Bars({ rows, empty }: { rows: Row[]; empty: string }) {
  if (rows.length === 0)
    return <p className="py-2 text-caption text-muted">{empty}</p>
  const max = Math.max(...rows.map((row) => row.count))

  return (
    <ol className="space-y-2">
      {rows.map((row) => (
        <li key={row.key}>
          <div className="flex items-baseline justify-between gap-3">
            {row.href ? (
              <a
                className="min-w-0 truncate text-xs text-ink hover:text-brand hover:underline"
                href={row.href}
                rel="noopener noreferrer"
                target="_blank"
              >
                {row.label}
              </a>
            ) : (
              <span className="min-w-0 truncate text-xs text-ink">
                {row.label}
              </span>
            )}
            <span className="shrink-0 text-caption text-muted tabular-nums">
              {row.note ? `${row.note} · ` : ''}
              {counter.format(row.count)}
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

/** La actividad día por día, como flujo: el ancho de cada franja es su parte del
 * día. Encima, una columna invisible por día guarda los números exactos. */
function Daily({ report }: { report: UsageReport }) {
  const t = useT()
  const series = [
    {
      name: t('admin.usage.searches'),
      values: report.daily.map((day) => day.searches),
    },
    {
      name: t('admin.usage.applies'),
      values: report.daily.map((day) => day.applies),
    },
    {
      name: t('admin.usage.summaries'),
      values: report.daily.map((day) => day.summaries),
    },
  ]

  return (
    <>
      <div className="relative">
        <FlowChart
          height={140}
          label={t('admin.usage.activity')}
          series={series}
          width={640}
        />
        <ol className="absolute inset-0 flex">
          {report.daily.map((day) => (
            <li
              key={day.day}
              className="flex-1 hover:bg-ink/10"
              title={t('admin.usage.dayTitle', {
                day: dayLabel(day.day),
                summaries: day.summaries,
                searches: day.searches,
                applies: day.applies,
              })}
            />
          ))}
        </ol>
      </div>

      <div className="mt-2 flex flex-wrap items-center gap-3 text-caption text-muted">
        {series.map((entry, index) => (
          <span key={entry.name} className="flex items-center gap-1.5">
            <span
              aria-hidden
              className="size-2 rounded-sm"
              style={{ background: seriesColor(index) }}
            />
            {entry.name}
          </span>
        ))}
        <span className="ml-auto tabular-nums">
          {dayLabel(report.from)} — {dayLabel(report.to)}
        </span>
      </div>
    </>
  )
}

const educationLabel = (t: Translate, value: string): string =>
  value === ''
    ? t('admin.usage.notLoaded')
    : value in EDUCATION_KEY
      ? t(EDUCATION_KEY[value as EducationLevel])
      : value

const toRows = (
  counts: UsageCount[],
  label: (value: string) => string,
): Row[] =>
  counts.map((row) => ({
    key: row.value,
    label: label(row.value),
    count: row.count,
  }))

/** Los cortes que tienen catálogo ya vienen con el nombre puesto de la API. */
const namedRows = (counts: UsageLabelled[]): Row[] =>
  counts.map((row) => ({ key: row.value, label: row.label, count: row.count }))

export function Usage({ onFail }: { onFail: (cause: unknown) => void }) {
  const t = useT()
  const [days, setDays] = useState<number>(30)
  const [report, setReport] = useState<UsageReport | null>(null)
  const [loading, setLoading] = useState(true)

  const refresh = useCallback(() => {
    setLoading(true)
    getUsage(days)
      .then(setReport)
      .catch(onFail)
      .finally(() => setLoading(false))
  }, [days, onFail])

  useEffect(refresh, [refresh])

  if (!report)
    return <p className="text-xs text-muted">{loading ? 'Cargando…' : ''}</p>

  const quiet =
    report.summaries +
      report.searches +
      report.applies +
      report.services.published ===
    0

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
            {t('panel.metrics.days', { n: value })}
          </button>
        ))}

        <button
          className="ml-auto inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-muted hover:bg-mist hover:text-ink"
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

      {quiet ? (
        <p className="mt-4 rounded-xl border border-dashed border-sky/70 px-4 py-8 text-center text-xs text-muted">
          {t('admin.usage.quiet')}
        </p>
      ) : null}

      <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat
          label={t('admin.usage.summaries')}
          note={t('admin.usage.summariesNote')}
          value={report.summaries}
        />
        <Stat label={t('admin.usage.searches')} value={report.searches} />
        <Stat label={t('admin.usage.applies')} value={report.applies} />
        <Stat
          label={t('admin.usage.empty')}
          note={
            report.searches === 0
              ? undefined
              : t('admin.usage.ofTotal', {
                  n: counter.format(report.searches),
                })
          }
          value={report.empty}
        />
      </div>

      <div className="mt-3 grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat label={t('admin.usage.saved')} value={report.saved} />
        <Stat
          label={t('admin.usage.applications')}
          value={report.applications}
        />
        <Stat label={t('admin.usage.interviews')} value={report.interviews} />
        <Stat label={t('admin.usage.closed')} value={report.closed} />
      </div>

      <div className="mt-3">
        <Card
          note={t('admin.usage.activityNote')}
          title={t('admin.usage.activity')}
        >
          <Daily report={report} />
        </Card>
      </div>

      <div className="mt-3 grid gap-3 md:grid-cols-2">
        <Card
          note={t('admin.usage.sectionsNote')}
          title={t('admin.usage.sections')}
        >
          <Bars
            empty={t('admin.usage.sectionsEmpty')}
            rows={toRows(report.sections, (value) =>
              value in SECTION_LABEL
                ? t(SECTION_LABEL[value] as MessageKey)
                : value,
            )}
          />
        </Card>

        <Card note={t('admin.usage.rolesNote')} title={t('admin.usage.roles')}>
          <Bars
            empty={t('admin.usage.rolesEmpty')}
            rows={namedRows(report.roles)}
          />
        </Card>

        <Card
          note={t('admin.usage.emptyRolesNote')}
          title={t('admin.usage.emptyRoles')}
        >
          <Bars
            empty={t('admin.usage.emptyRolesEmpty')}
            rows={namedRows(report.emptyRoles)}
          />
        </Card>

        <Card note={t('admin.usage.jobsNote')} title={t('admin.usage.jobs')}>
          <Bars
            empty={t('admin.usage.jobsEmpty')}
            rows={report.jobs.map((job) => ({
              key: job.id,
              label: job.title === '' ? job.id : job.title,
              count: job.count,
              href: job.url === '' ? undefined : job.url,
              note: job.company === '' ? undefined : job.company,
            }))}
          />
        </Card>

        <Card
          note={t('admin.usage.categoriesNote')}
          title={t('admin.usage.categories')}
        >
          <Bars
            empty={t('admin.usage.jobsEmpty')}
            rows={namedRows(report.categories)}
          />
        </Card>

        <Card
          note={t('admin.usage.filtersNote')}
          title={t('admin.usage.filters')}
        >
          <Bars
            empty={t('admin.usage.filtersEmpty')}
            rows={toRows(report.filters, (value) =>
              value in FILTER_LABEL
                ? t(FILTER_LABEL[value] as MessageKey)
                : value,
            )}
          />
        </Card>

        <Card
          note={t('admin.usage.educationNote')}
          title={t('admin.usage.education')}
        >
          <Split
            empty={t('admin.usage.educationEmpty')}
            rows={toRows(report.education, (value) => educationLabel(t, value))}
          />
        </Card>

        <Card
          note={t('admin.usage.sourcesNote')}
          title={t('admin.usage.sources')}
        >
          <Split
            empty={t('admin.usage.sourcesEmpty')}
            rows={toRows(
              report.sources,
              (value) => SOURCE_LABEL[value] ?? value,
            )}
          />
        </Card>
      </div>

      <h2 className="mt-6 text-xs font-semibold tracking-tight text-ink">
        {t('admin.tab.services')}
      </h2>

      <div className="mt-3 grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat
          label={t('admin.usage.servicePublished')}
          value={report.services.published}
        />
        <Stat
          label={t('admin.usage.serviceViewed')}
          note={t('admin.usage.serviceViews', {
            n: counter.format(report.services.views),
          })}
          value={report.services.viewed}
        />
        <Stat
          label={t('admin.usage.serviceContacted')}
          note={t('admin.usage.serviceContacts', {
            n: counter.format(report.services.contacts),
          })}
          value={report.services.contacted}
        />
        <Stat
          label={t('admin.usage.serviceSearches')}
          value={report.services.searches}
        />
      </div>

      <div className="mt-3 grid gap-3 md:grid-cols-2">
        <Card
          note={t('admin.usage.demandNote')}
          title={t('admin.usage.demand')}
        >
          <Bars
            empty={t('admin.usage.nothing')}
            rows={namedRows(report.services.demand)}
          />
        </Card>

        <Card note={t('admin.usage.unmetNote')} title={t('admin.usage.unmet')}>
          <Bars
            empty={t('admin.usage.unmetEmpty')}
            rows={namedRows(report.services.unmet)}
          />
        </Card>

        <Card note={t('admin.usage.topNote')} title={t('admin.usage.top')}>
          <Bars
            empty={t('admin.usage.topEmpty')}
            rows={report.services.top.map((service) => ({
              key: service.id,
              label: service.title,
              count: service.contacts,
              note: t('admin.usage.serviceViews', {
                n: counter.format(service.views),
              }),
            }))}
          />
        </Card>

        <Card
          note={t('admin.usage.channelsNote')}
          title={t('admin.usage.channels')}
        >
          <Split
            empty={t('admin.usage.channelsEmpty')}
            rows={toRows(report.services.channels, (value) => value)}
          />
        </Card>
      </div>

      <SearchConsole days={days} onFail={onFail} />

      <p className="mt-4 text-caption text-muted">{t('admin.usage.privacy')}</p>
    </>
  )
}
