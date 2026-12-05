import { ListFilter } from 'lucide-react'
import { useMotionReduced } from '../../hooks/useDisplay.ts'
import { useT } from '../../hooks/useLocale.ts'

/** Id del bloque de filtros (`FilterBar`) al que lleva el botón. */
export const FILTERS_ANCHOR_ID = 'board-filters'

interface MobileFilterButtonProps {
  /** Hay filtros puestos: se marca con un punto. */
  active: boolean
}

/** Acceso a los filtros desde cualquier punto del tablero en el teléfono. No
 * abre otra UI: lleva a la barra de filtros que ya está en la página y la
 * enfoca sin abrir el teclado. Fijo arriba a la derecha, debajo de `md` solo. */
export function MobileFilterButton({ active }: MobileFilterButtonProps) {
  const t = useT()
  const still = useMotionReduced()

  const reveal = () => {
    const target = document.getElementById(FILTERS_ANCHOR_ID)
    if (!target) return
    target.scrollIntoView({
      behavior: still ? 'auto' : 'smooth',
      block: 'start',
    })
    target.focus({ preventScroll: true })
  }

  return (
    <button
      aria-label={active ? t('filters.openActive') : t('filters.open')}
      className="fixed top-[calc(0.75rem+env(safe-area-inset-top))] right-[max(1rem,env(safe-area-inset-right))] z-50 grid size-11 place-items-center rounded-full border border-sky/50 bg-surface text-ink shadow-[var(--shadow-hairline)] md:hidden"
      type="button"
      onClick={reveal}
    >
      <ListFilter aria-hidden className="size-5" />
      {active ? (
        <span
          aria-hidden
          className="absolute top-2 right-2 size-2.5 rounded-full border-2 border-surface bg-brand"
        />
      ) : null}
    </button>
  )
}
