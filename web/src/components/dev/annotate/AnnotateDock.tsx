import { MessageSquareText, MousePointerClick } from '../../../lib/icons.tsx'

interface AnnotateDockProps {
  count: number
  picking: boolean
  panelOpen: boolean
  onTogglePicking: () => void
  onTogglePanel: () => void
}

const FOCUS =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand'

/**
 * Isla flotante de la herramienta, abajo a la derecha, con el mismo vidrio y
 * la misma píldora que el resto de los controles flotantes de JobIt.
 */
export function AnnotateDock({
  count,
  picking,
  panelOpen,
  onTogglePicking,
  onTogglePanel,
}: AnnotateDockProps) {
  return (
    <div className="surface-glass pointer-events-auto fixed right-[max(1rem,env(safe-area-inset-right))] bottom-[calc(1rem+env(safe-area-inset-bottom))] z-20 flex items-center gap-1 rounded-full border border-sky/50 p-1 shadow-[var(--shadow-panel)]">
      <button
        aria-pressed={picking}
        className={`inline-flex min-h-10 pointer-coarse:min-h-11 items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-medium transition-colors ${FOCUS} ${
          picking
            ? 'bg-wash text-ink ring-1 ring-brand'
            : 'bg-panel text-onpanel hover:bg-brand'
        }`}
        title="Marcar un elemento de la UI (Alt+Shift+A)"
        type="button"
        onClick={onTogglePicking}
      >
        <MousePointerClick aria-hidden className="size-3.5" />
        {picking ? 'Seleccioná un elemento…' : 'Anotar'}
      </button>
      <button
        aria-expanded={panelOpen}
        className={`inline-flex min-h-10 pointer-coarse:min-h-11 items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-medium text-soft transition-colors hover:bg-mist hover:text-ink ${FOCUS} ${
          panelOpen ? 'bg-mist text-ink' : ''
        }`}
        type="button"
        onClick={onTogglePanel}
      >
        <MessageSquareText aria-hidden className="size-3.5" />
        {count > 0 ? `Anotaciones (${count})` : 'Anotaciones'}
      </button>
    </div>
  )
}
