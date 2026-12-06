import { X } from 'lucide-react'
import { AnimatePresence, m } from 'motion/react'
import { type ReactNode, useEffect, useId, useRef } from 'react'
import { createPortal } from 'react-dom'
import { islandTransition } from '../../lib/motion.ts'

interface FilterSheetProps {
  open: boolean
  title: string
  closeLabel: string
  clearLabel: string
  /** El botón primario: cierra la hoja y deja el listado con los filtros puestos. */
  doneLabel: string
  onClear: () => void
  onClose: () => void
  children: ReactNode
}

const FOCUSABLE = 'button:not([disabled]), [href], input, select, textarea'

/**
 * La hoja de filtros del teléfono: sube desde abajo sobre el listado, con el
 * foco atrapado, Esc y clic afuera que la cierran, y el foco vuelve a lo que lo
 * tenía al abrir. Sigue la misma forma que la ficha de la oferta.
 */
export function FilterSheet(props: FilterSheetProps) {
  return createPortal(
    <AnimatePresence>
      {props.open ? <Sheet key="filters-sheet" {...props} /> : null}
    </AnimatePresence>,
    document.body,
  )
}

function Sheet({
  title,
  closeLabel,
  clearLabel,
  doneLabel,
  onClear,
  onClose,
  children,
}: FilterSheetProps) {
  const titleId = useId()
  const panel = useRef<HTMLDivElement>(null)
  /* Quien llama puede cambiar `onClose` en cada render; el listener no. */
  const onCloseRef = useRef(onClose)

  useEffect(() => {
    onCloseRef.current = onClose
  }, [onClose])

  useEffect(() => {
    const opener =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    panel.current?.focus()

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        onCloseRef.current()
        return
      }
      if (event.key !== 'Tab') return

      const items = Array.from(
        panel.current?.querySelectorAll<HTMLElement>(FOCUSABLE) ?? [],
      )
      const first = items[0]
      const last = items[items.length - 1]
      if (!first || !last) return
      const active = document.activeElement
      if (!panel.current?.contains(active)) {
        event.preventDefault()
        first.focus()
      } else if (event.shiftKey && active === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && active === last) {
        event.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = overflow
      opener?.focus()
    }
  }, [])

  return (
    <div className="fixed inset-0 z-60 flex items-end justify-center md:hidden sm:items-center sm:p-6">
      <m.div
        animate={{ opacity: 1 }}
        aria-hidden
        className="absolute inset-0 bg-[var(--scrim)] backdrop-blur-[2px]"
        exit={{ opacity: 0 }}
        initial={{ opacity: 0 }}
        onClick={onClose}
      />
      <m.div
        ref={panel}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        aria-labelledby={titleId}
        aria-modal
        className="relative flex max-h-[85svh] w-full flex-col overflow-hidden rounded-t-3xl border border-sky/50 bg-surface shadow-[var(--shadow-panel)] outline-none supports-[height:1dvh]:max-h-[85dvh] sm:max-w-md sm:rounded-3xl"
        exit={{ opacity: 0, y: 24, scale: 0.98 }}
        initial={{ opacity: 0, y: 24, scale: 0.98 }}
        role="dialog"
        tabIndex={-1}
        transition={islandTransition}
      >
        <header className="flex shrink-0 items-center justify-between gap-3 border-b border-sky/40 px-5 py-3">
          <h2
            className="text-[1.0625rem] font-semibold tracking-tight text-ink"
            id={titleId}
          >
            {title}
          </h2>
          <button
            aria-label={closeLabel}
            className="grid size-11 place-items-center rounded-xl text-muted transition-colors hover:text-ink"
            type="button"
            onClick={onClose}
          >
            <X aria-hidden className="size-5" />
          </button>
        </header>

        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4">
          {children}
        </div>

        <footer className="flex shrink-0 items-center gap-2 border-t border-sky/40 px-5 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
          <button
            className="inline-flex min-h-11 items-center rounded-xl border border-sky/60 px-4 text-sm font-medium text-ink transition-colors hover:border-brand hover:bg-mist"
            type="button"
            onClick={onClear}
          >
            {clearLabel}
          </button>
          <button
            className="inline-flex min-h-11 flex-1 items-center justify-center rounded-xl bg-panel px-4 text-sm font-semibold text-onpanel transition-colors hover:bg-panel/90"
            type="button"
            onClick={onClose}
          >
            {doneLabel}
          </button>
        </footer>
      </m.div>
    </div>
  )
}
