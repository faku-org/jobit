import { useEffect, useState } from 'react'
import { useT } from '../hooks/useLocale.ts'
import { type SearchConsoleReport, getSearchConsole } from './api.ts'

const counter = new Intl.NumberFormat('es-UY')
const percent = new Intl.NumberFormat('es-UY', {
  style: 'percent',
  maximumFractionDigits: 1,
})

interface TableRow {
  key: string
  clicks: number
  impressions: number
  ctr: number
  position: number
}

function SearchTable({ label, rows }: { label: string; rows: TableRow[] }) {
  const t = useT()
  return (
    <table className="w-full text-left text-xs">
      <thead className="text-caption text-muted">
        <tr>
          <th className="pb-1 font-medium">{label}</th>
          <th className="pb-1 text-right font-medium">
            {t('admin.gsc.clicks')}
          </th>
          <th className="pb-1 text-right font-medium">
            {t('admin.gsc.impressions')}
          </th>
          <th className="pb-1 text-right font-medium">{t('admin.gsc.ctr')}</th>
          <th className="pb-1 text-right font-medium">
            {t('admin.gsc.position')}
          </th>
        </tr>
      </thead>
      <tbody className="tabular-nums">
        {rows.map((row) => (
          <tr key={row.key} className="border-t border-sky/40">
            <td className="max-w-0 truncate py-1 pr-2 text-ink">{row.key}</td>
            <td className="py-1 text-right">{counter.format(row.clicks)}</td>
            <td className="py-1 text-right">
              {counter.format(row.impressions)}
            </td>
            <td className="py-1 text-right">{percent.format(row.ctr)}</td>
            <td className="py-1 text-right">{row.position.toFixed(1)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

const pathLabel = (page: string): string => {
  try {
    const url = new URL(page)
    return `${url.pathname}${url.search}`
  } catch {
    return page
  }
}

/**
 * Lo que la gente buscó en Google y la llevó a JobIt: lo único que la analítica
 * propia no puede ver. Es opcional: sin credenciales la API contesta
 * `enabled: false` y acá solo queda la nota de cómo prenderlo.
 */
export function SearchConsole({
  days,
  onFail,
}: {
  days: number
  onFail: (cause: unknown) => void
}) {
  const t = useT()
  const [report, setReport] = useState<SearchConsoleReport | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    let live = true
    setError('')
    getSearchConsole(Math.min(Math.max(days, 7), 90))
      .then((value) => {
        if (live) setReport(value)
      })
      .catch((cause: unknown) => {
        /* Un 502 de Google no es una sesión vencida: se muestra acá y el
           resto de la pantalla sigue andando. */
        if (!live) return
        if (cause instanceof Error && /sesión/i.test(cause.message)) {
          onFail(cause)
          return
        }
        setError(cause instanceof Error ? cause.message : t('admin.gsc.failed'))
      })
    return () => {
      live = false
    }
  }, [days, onFail, t])

  const views = report?.enabled
    ? {
        from: report.from,
        to: report.to,
        queries: report.rows.map((row) => ({ key: row.query, ...row })),
        pages: report.pages.map((row) => ({
          key: pathLabel(row.page),
          ...row,
        })),
      }
    : null

  return (
    <section className="mt-4 rounded-xl border border-sky/70 bg-surface p-4">
      <h2 className="text-xs font-semibold tracking-tight text-ink">
        {t('admin.gsc.title')}
      </h2>
      <p className="mt-0.5 text-caption text-muted">{t('admin.gsc.hint')}</p>

      <div className="mt-3">
        {error ? (
          <p className="text-caption text-danger">{error}</p>
        ) : report === null ? (
          <p className="text-caption text-muted">{t('panel.loading')}</p>
        ) : !report.enabled ? (
          <p className="text-caption leading-relaxed text-muted">
            {t('admin.gsc.off')}
          </p>
        ) : views && views.queries.length === 0 && views.pages.length === 0 ? (
          <p className="text-caption text-muted">
            {t('admin.gsc.empty', { from: report.from, to: report.to })}
          </p>
        ) : views ? (
          <>
            <p className="mb-2 text-caption text-muted">
              {t('admin.gsc.totals', {
                from: report.from,
                to: report.to,
                clicks: counter.format(report.totals.clicks),
                impressions: counter.format(report.totals.impressions),
                rows: report.rows.length,
              })}
            </p>
            {views.queries.length > 0 ? (
              <SearchTable label={t('admin.gsc.query')} rows={views.queries} />
            ) : null}
            {views.pages.length > 0 ? (
              <>
                <h3 className="mb-1 mt-4 text-caption font-semibold text-ink">
                  {t('admin.gsc.pagesTitle')}
                </h3>
                <SearchTable label={t('admin.gsc.page')} rows={views.pages} />
              </>
            ) : null}
          </>
        ) : null}
      </div>
    </section>
  )
}
