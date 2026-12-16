import { GitCompareArrows } from '../../lib/icons.tsx'
import { useT } from '../../hooks/useLocale.ts'
import {
  canCompare,
  isCompareLimitReached,
} from '../../lib/compareSelection.ts'

interface CompareBarProps {
  selected: readonly string[]
  limit: number
  onCompare: () => void
  onCancel: () => void
}

/**
 * La barra del modo comparar en Guardadas. Queda pegada abajo mientras se
 * recorre la lista; en el teléfono va por encima de la barra de pestañas.
 * Confirmar no abre un modal: lleva a la calculadora, en su área de comparar.
 */
export function CompareBar({
  selected,
  limit,
  onCompare,
  onCancel,
}: CompareBarProps) {
  const t = useT()
  const ready = canCompare(selected)
  const full = isCompareLimitReached(selected, limit)

  return (
    <div
      aria-label={t('board.compare.region')}
      className="sticky bottom-20 z-30 mt-4 flex flex-wrap items-center gap-x-3 gap-y-2 rounded-2xl border border-sky/50 bg-surface px-4 py-3 shadow-[var(--shadow-panel)] md:bottom-4"
      role="region"
    >
      <p
        aria-live="polite"
        className="min-w-0 flex-1 text-xs leading-relaxed text-muted"
      >
        {full
          ? t('board.compare.limit', { n: limit })
          : t('board.compare.hint', { n: limit })}
      </p>
      <div className="ml-auto flex shrink-0 items-center gap-2">
        <button
          className="rounded-xl px-3 py-2 text-xs font-medium text-muted transition-colors hover:bg-wash hover:text-ink"
          type="button"
          onClick={onCancel}
        >
          {t('board.compare.cancel')}
        </button>
        <button
          className="inline-flex items-center gap-2 rounded-xl bg-panel px-4 py-2 text-sm font-medium text-onpanel transition-opacity disabled:cursor-not-allowed disabled:opacity-50"
          disabled={!ready}
          type="button"
          onClick={onCompare}
        >
          <GitCompareArrows aria-hidden className="size-4" />
          {t('board.compare.action', { n: selected.length })}
        </button>
      </div>
    </div>
  )
}
