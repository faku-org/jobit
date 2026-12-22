import { useT } from '../../hooks/useLocale.ts'

const FIGURE_WIDTHS = ['w-16', 'w-20', 'w-12', 'w-14'] as const

/** Ancho de cada barra del gráfico fantasma, en el orden en que baja. */
const BAR_WIDTHS = ['92%', '74%', '61%', '48%', '35%', '24%'] as const

function FigureSkeleton({ width }: { width: string }) {
  return (
    <div className="skeleton-pulse rounded-2xl border border-sky/50 bg-surface px-4 py-3.5">
      <div className={`h-5 ${width} rounded-full bg-sky/60`} />
      <div className="mt-2 h-3 w-24 rounded-full bg-mist" />
    </div>
  )
}

/**
 * Las cifras y el gráfico que Mercado va a pintar, vacíos: mientras carga se
 * ve la forma de los datos, no tarjetas de ofertas. Sin el selector de rubro:
 * ese ya está en pantalla cuando esto va adentro de Mercado.
 */
export function MarketPanelSkeleton() {
  const t = useT()

  return (
    <div
      aria-label={t('market.rubro.loading')}
      className="space-y-4"
      role="status"
    >
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {FIGURE_WIDTHS.map((width) => (
          <FigureSkeleton key={width} width={width} />
        ))}
      </div>

      <section className="skeleton-pulse rounded-2xl border border-sky/50 bg-surface p-6">
        <div className="h-4 w-44 rounded-full bg-sky/60" />
        <div className="mt-2 h-3 w-64 max-w-full rounded-full bg-mist" />
        <div className="mt-5 space-y-4">
          {BAR_WIDTHS.map((width) => (
            <div key={width}>
              <div className="flex items-baseline justify-between gap-3">
                <div className="h-3.5 w-32 rounded-full bg-mist" />
                <div className="h-3 w-20 shrink-0 rounded-full bg-mist" />
              </div>
              <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-mist">
                <div
                  className="h-full rounded-full bg-sky/70"
                  style={{ width }}
                />
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}

/**
 * Mercado entero mientras llega el informe del país: el selector de rubro,
 * las cuatro cifras y el primer gráfico, con la misma silueta que ocupan
 * después. Vive fuera del módulo lazy de Mercado para poder ser el fallback
 * de Suspense sin cargar ese chunk.
 */
export function MarketSkeleton() {
  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <div className="h-11 w-full max-w-xs skeleton-pulse rounded-xl bg-mist" />
        <div className="h-3 w-72 max-w-full skeleton-pulse rounded-full bg-mist" />
      </div>
      <MarketPanelSkeleton />
    </div>
  )
}
