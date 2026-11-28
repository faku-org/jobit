import { useEffect, useState } from 'react'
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
        setError(cause instanceof Error ? cause.message : 'no se pudo leer')
      })
    return () => {
      live = false
    }
  }, [days, onFail])

  return (
    <section className="mt-4 rounded-xl border border-sky/70 bg-surface p-4">
      <h2 className="text-xs font-semibold tracking-tight text-ink">
        Búsquedas en Google
      </h2>
      <p className="mt-0.5 text-[0.6875rem] text-muted">
        Consultas que llevaron a JobIt desde Google Search Console. Opcional.
      </p>

      <div className="mt-3">
        {error ? (
          <p className="text-[0.6875rem] text-red-600">{error}</p>
        ) : report === null ? (
          <p className="text-[0.6875rem] text-muted">Cargando…</p>
        ) : !report.enabled ? (
          <p className="text-[0.6875rem] leading-relaxed text-muted">
            Apagado. Se prende con <code>GSC_SITE_URL</code> y{' '}
            <code>GSC_SERVICE_ACCOUNT_FILE</code> en <code>api/.env</code>; la
            guía está en <code>docs/search-console.md</code>.
          </p>
        ) : report.rows.length === 0 ? (
          <p className="text-[0.6875rem] text-muted">
            Google todavía no devolvió consultas para {report.from} a{' '}
            {report.to}.
          </p>
        ) : (
          <>
            <p className="mb-2 text-[0.6875rem] text-muted">
              {report.from} a {report.to} ·{' '}
              {counter.format(report.totals.clicks)} clics y{' '}
              {counter.format(report.totals.impressions)} impresiones en las{' '}
              {report.rows.length} consultas de arriba.
            </p>
            <table className="w-full text-left text-xs">
              <thead className="text-[0.6875rem] text-muted">
                <tr>
                  <th className="pb-1 font-medium">Consulta</th>
                  <th className="pb-1 text-right font-medium">Clics</th>
                  <th className="pb-1 text-right font-medium">Impr.</th>
                  <th className="pb-1 text-right font-medium">CTR</th>
                  <th className="pb-1 text-right font-medium">Pos.</th>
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
