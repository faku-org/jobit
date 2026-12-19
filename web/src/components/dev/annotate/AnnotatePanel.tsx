import {
  Copy,
  Download,
  FileText,
  PenTool,
  Trash2,
  X,
} from '../../../lib/icons.tsx'
import type { Annotation } from './model.ts'
import { AnnotationCard } from './AnnotationCard.tsx'

interface AnnotatePanelProps {
  annotations: Annotation[]
  onClose: () => void
  onGo: (annotation: Annotation) => void
  onEdit: (annotation: Annotation) => void
  onRemove: (id: string) => void
  onExportMarkdown: () => void
  onExportJson: () => void
  onCopyMarkdown: () => void
  onClear: () => void
}

const FOCUS =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand'

const FOOTER_BUTTON =
  'inline-flex min-h-8 pointer-coarse:min-h-11 items-center gap-1.5 rounded-xl border border-sky/60 bg-surface px-2.5 py-1.5 text-caption font-medium text-soft transition-colors hover:border-brand hover:text-ink'

/** Panel flotante con la lista de anotaciones y las exportaciones. */
export function AnnotatePanel({
  annotations,
  onClose,
  onGo,
  onEdit,
  onRemove,
  onExportMarkdown,
  onExportJson,
  onCopyMarkdown,
  onClear,
}: AnnotatePanelProps) {
  return (
    <section
      aria-label="Anotaciones de UI"
      className="pointer-events-auto fixed right-[max(1rem,env(safe-area-inset-right))] bottom-[calc(4.75rem+env(safe-area-inset-bottom))] z-10 flex max-h-[min(70vh,560px)] w-[min(360px,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl border border-sky/50 bg-surface text-ink shadow-[var(--shadow-panel)]"
    >
      <header className="flex items-center justify-between gap-2 border-b border-line px-3.5 py-2.5">
        <h2 className="text-sm font-semibold tracking-tight text-ink">
          Anotaciones de UI
        </h2>
        <button
          aria-label="Cerrar anotaciones"
          className={`grid size-9 pointer-coarse:size-11 shrink-0 place-items-center rounded-xl text-muted transition-colors hover:bg-mist hover:text-ink ${FOCUS}`}
          type="button"
          onClick={onClose}
        >
          <X aria-hidden className="size-4" />
        </button>
      </header>

      <div className="no-scrollbar flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto p-2.5">
        {annotations.length === 0 ? (
          <div className="flex flex-col items-center gap-2 px-4 py-8 text-center">
            <span
              aria-hidden
              className="grid size-9 place-items-center rounded-full bg-wash text-muted"
            >
              <PenTool className="size-4" />
            </span>
            <p className="text-xs leading-relaxed text-muted">
              Todavía no hay anotaciones. Tocá "Anotar" y marcá un elemento.
            </p>
          </div>
        ) : (
          annotations.map((annotation, index) => (
            <AnnotationCard
              key={annotation.id}
              annotation={annotation}
              index={index}
              onEdit={onEdit}
              onGo={onGo}
              onRemove={onRemove}
            />
          ))
        )}
      </div>

      <footer className="flex flex-wrap gap-1.5 border-t border-line bg-wash/50 px-3 py-2.5">
        <button
          className={`${FOOTER_BUTTON} ${FOCUS}`}
          type="button"
          onClick={onExportMarkdown}
        >
          <FileText aria-hidden className="size-3.5" />
          Exportar MD
        </button>
        <button
          className={`${FOOTER_BUTTON} ${FOCUS}`}
          type="button"
          onClick={onExportJson}
        >
          <Download aria-hidden className="size-3.5" />
          Exportar JSON
        </button>
        <button
          className={`${FOOTER_BUTTON} ${FOCUS}`}
          type="button"
          onClick={onCopyMarkdown}
        >
          <Copy aria-hidden className="size-3.5" />
          Copiar MD
        </button>
        <button
          className={`${FOOTER_BUTTON} ${FOCUS} text-danger hover:border-danger hover:text-danger`}
          type="button"
          onClick={onClear}
        >
          <Trash2 aria-hidden className="size-3.5" />
          Limpiar
        </button>
      </footer>
    </section>
  )
}
