import { SearchX, TriangleAlert } from '../../lib/icons.tsx'
import { type Translate, useT } from '../../hooks/useLocale.ts'
import { stagger } from '../../lib/motion.ts'
import type { View } from '../../lib/types.ts'
import { FadeUp } from '../ui/FadeUp.tsx'

export function JobListSkeleton({ className = '' }: { className?: string }) {
  const t = useT()

  return (
    <div
      aria-label={t('states.loading')}
      className={`space-y-3 ${className}`}
      role="status"
    >
      {Array.from({ length: 5 }, (_, index) => (
        <FadeUp key={index} delay={stagger(index)}>
          <div className="skeleton-pulse rounded-2xl border border-sky/50 bg-surface p-6">
            <div className="h-4 w-2/5 rounded-full bg-sky/60" />
            <div className="mt-3 h-3 w-3/5 rounded-full bg-mist" />
            <div className="mt-4 flex gap-2">
              <div className="h-6 w-20 rounded-full bg-mist" />
              <div className="h-6 w-16 rounded-full bg-mist" />
            </div>
          </div>
        </FadeUp>
      ))}
    </div>
  )
}

interface EmptyStateProps {
  /** The list that came back empty; each one is empty for its own reason. */
  view: View
  /** Ofertas con el filtro Estado prendido: vuelve vacía por su propio motivo. */
  stateOnly?: boolean
  similar: boolean
  /** Rubros and zonas the person hid, the one setting that removes offers. */
  hidden: number
  /** Whether there is any filter to clear; an empty shortlist has none. */
  canReset: boolean
  onReset: () => void
}

function emptyCopy(
  { view, stateOnly, similar, hidden }: EmptyStateProps,
  t: Translate,
): {
  title: string
  hint: string
} {
  if (view === 'saved') {
    return {
      title: t('states.empty.saved.title'),
      hint: t('states.empty.saved.hint'),
    }
  }
  if (view === 'all' && stateOnly) {
    return {
      title: t('states.empty.state.title'),
      hint:
        hidden > 0
          ? t('states.empty.state.hidden')
          : t('states.empty.state.hint'),
    }
  }
  if (similar) {
    return {
      title: t('states.empty.similar.title'),
      hint: t('states.empty.similar.hint'),
    }
  }
  return {
    title: t('states.empty.title'),
    hint:
      hidden > 0
        ? hidden === 1
          ? t('states.empty.hidden.one')
          : t('states.empty.hidden.other', { n: hidden })
        : t('states.empty.hint'),
  }
}

export function EmptyState(props: EmptyStateProps) {
  const t = useT()
  const { title, hint } = emptyCopy(props, t)

  return (
    <div className="rounded-2xl border border-dashed border-sky bg-surface/60 px-6 py-16 text-center">
      <SearchX aria-hidden className="mx-auto size-7 text-brand" />
      <p className="mt-4 text-lead font-medium text-ink">{title}</p>
      <p className="mt-1 text-sm text-muted">{hint}</p>
      {props.canReset ? (
        <button
          className="mt-5 rounded-xl border border-sky/70 bg-surface px-4 py-2 text-sm font-medium text-ink transition-colors hover:border-brand hover:bg-mist"
          type="button"
          onClick={props.onReset}
        >
          {t('filters.clear')}
        </button>
      ) : null}
    </div>
  )
}

interface ErrorStateProps {
  /** El título: qué no se pudo cargar. Por defecto, las ofertas. */
  title?: string
  /** El detalle, si lo hay: lo que contestó el servidor. */
  message?: string | null
  /** Vuelve a pedir lo que falló. Un error siempre ofrece el paso siguiente. */
  onRetry: () => void
}

/** Falló una carga. Va en el color de peligro, no en el de la marca, para que
 * no se lea como un aviso más, y siempre trae Reintentar. */
export function ErrorState({ title, message, onRetry }: ErrorStateProps) {
  const t = useT()

  return (
    <div
      className="rounded-2xl border border-danger/45 bg-surface px-6 py-12 text-center"
      role="alert"
    >
      <TriangleAlert aria-hidden className="mx-auto size-7 text-danger" />
      <p className="mt-4 text-lead font-medium text-ink">
        {title ?? t('states.error.title')}
      </p>
      {message ? <p className="mt-1 text-sm text-soft">{message}</p> : null}
      <button
        className="mt-5 min-h-11 rounded-xl bg-panel px-5 text-sm font-semibold text-onpanel transition-colors hover:bg-panel/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
        type="button"
        onClick={onRetry}
      >
        {t('states.error.retry')}
      </button>
    </div>
  )
}
