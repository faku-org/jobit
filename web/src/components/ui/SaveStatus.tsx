import { Check, Loader2, WifiOff } from '../../lib/icons.tsx'
import { useT } from '../../hooks/useLocale.ts'
import type { SaveState } from '../../lib/useAutosave.ts'

/** El estado de un guardado automático: Guardando… / Guardado / sin conexión
 * o error con reintento. Uno solo para todo el panel. */
export function SaveStatus({
  state,
  onRetry,
  className = '',
}: {
  state: SaveState
  onRetry: () => void
  className?: string
}) {
  const t = useT()
  if (state === 'idle') return null

  return (
    <span
      aria-live="polite"
      className={`inline-flex flex-wrap items-center gap-1.5 text-xs ${
        state === 'error'
          ? 'text-danger'
          : state === 'saved'
            ? 'text-ink'
            : 'text-muted'
      } ${className}`}
      role="status"
    >
      {state === 'saving' ? (
        <>
          <Loader2 aria-hidden className="size-3.5 animate-spin" />
          {t('panel.save.saving')}
        </>
      ) : null}
      {state === 'pending' ? (
        <>
          <WifiOff aria-hidden className="size-3.5" />
          {t('panel.save.pending')}
        </>
      ) : null}
      {state === 'saved' ? (
        <>
          <Check aria-hidden className="size-3.5 text-brand" />
          {t('panel.saved')}
        </>
      ) : null}
      {state === 'error' ? (
        <>
          {t('panel.save.error')}
          <button
            className="font-medium text-link underline underline-offset-2 hover:text-ink"
            type="button"
            onClick={onRetry}
          >
            {t('panel.save.retry')}
          </button>
        </>
      ) : null}
    </span>
  )
}
