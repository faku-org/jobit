import { useEffect, useState } from 'react'
import { useT } from '../hooks/useLocale.ts'
import { type SearchConsoleReport, getSearchConsole } from './api.ts'

const counter = new Intl.NumberFormat('es-UY')
const percent = new Intl.NumberFormat('es-UY', {
  style: 'percent',
  maximumFractionDigits: 1,
})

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

  return (
    <section className="mt-4 rounded-xl border border-sky/70 bg-surface p-4">
      <h2 className="text-xs font-semibold tracking-tight text-ink">
        {t('admin.gsc.title')}
      </h2>
      <p className="mt-0.5 text-[0.6875rem] text-muted">
        {t('admin.gsc.hint')}
      </p>

      <div className="mt-3">
        {error ? (
          <p className="text-[0.6875rem] text-red-600">{error}</p>
        ) : report === null ? (
          <p className="text-[0.6875rem] text-muted">{t('panel.loading')}</p>
        ) : !report.enabled ? (
          <p className="text-[0.6875rem] leading-relaxed text-muted">
            {t('admin.gsc.off')}
          </p>
        ) : report.rows.length === 0 ? (
          <p className="text-[0.6875rem] text-muted">
            {t('admin.gsc.empty', { from: report.from, to: report.to })}
          </p>
        ) : (
          <>
            <p className="mb-2 text-[0.6875rem] text-muted">
              {t('admin.gsc.totals', {
                from: report.from,
                to: report.to,
                clicks: counter.format(report.totals.clicks),
                impressions: counter.format(report.totals.impressions),
                rows: report.rows.length,
              })}
            </p>
            <table className="w-full text-left text-xs">
              <thead className="text-[0.6875rem] text-muted">
                <tr>
                  <th className="pb-1 font-medium">{t('admin.gsc.query')}</th>
                  <th className="pb-1 text-right font-medium">
                    {t('admin.gsc.clicks')}
                  </th>
                  <th className="pb-1 text-right font-medium">
                    {t('admin.gsc.impressions')}
                  </th>
                  <th className="pb-1 text-right font-medium">
                    {t('admin.gsc.ctr')}
                  </th>
                  <th className="pb-1 text-right font-medium">
                    {t('admin.gsc.position')}
                  </th>
                </tr>
              </thead>
              <tbody className="tabular-nums">
                {report.rows.map((row) => (
                  <tr key={row.query} className="border-t border-sky/40">
                    <td className="max-w-0 truncate py-1 pr-2 text-ink">
                      {row.query}
                    </td>
                    <td className="py-1 text-right">
                      {counter.format(row.clicks)}
                    </td>
                    <td className="py-1 text-right">
                      {counter.format(row.impressions)}
                    </td>
                    <td className="py-1 text-right">
                      {percent.format(row.ctr)}
                    </td>
                    <td className="py-1 text-right">
                      {row.position.toFixed(1)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        )}
      </div>
    </section>
  )
}
