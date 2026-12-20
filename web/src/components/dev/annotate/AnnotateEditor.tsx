import { type KeyboardEvent, useEffect, useRef, useState } from 'react'
import { fieldClass } from '../../../lib/styles.ts'
import { KINDS, type AnnotationKind, isKind } from './model.ts'
import type { EditorState } from './useAnnotate.ts'

interface AnnotateEditorProps {
  editor: EditorState
  onCancel: () => void
  onSave: (kind: AnnotationKind, note: string) => void
}

/**
 * Editor de una anotación (nueva o existente): tipo, nota y guardado con
 * Ctrl/Cmd+Enter. Se cierra con Esc o tocando el velo.
 */
export function AnnotateEditor({
  editor,
  onCancel,
  onSave,
}: AnnotateEditorProps) {
  const [kind, setKind] = useState<AnnotationKind>(editor.kind)
  const [note, setNote] = useState(editor.note)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    const timer = window.setTimeout(() => textareaRef.current?.focus(), 30)
    return () => window.clearTimeout(timer)
  }, [])

  const onTextKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
      event.preventDefault()
      onSave(kind, note)
    }
  }

  return (
    <div className="pointer-events-auto fixed inset-0 z-30 flex items-center justify-center p-4">
      <button
        type="button"
        aria-label="Cerrar"
        className="absolute inset-0 cursor-default bg-[var(--scrim)]"
        onClick={onCancel}
      />
      <section
        aria-labelledby="annotate-editor-title"
        aria-modal="true"
        className="relative w-full max-w-sm rounded-2xl border border-sky/50 bg-surface p-4 text-ink shadow-[var(--shadow-panel)]"
        role="dialog"
      >
        <h2
          className="text-sm font-semibold tracking-tight text-ink"
          id="annotate-editor-title"
        >
          {editor.title}
        </h2>
        <p className="mt-1 font-mono text-caption break-all text-muted">
          {editor.target}
        </p>

        <label className="mt-3 block">
          <span className="text-xs font-medium text-soft">Tipo</span>
          <select
            className={`${fieldClass} mt-1 min-h-10 pointer-coarse:min-h-11 px-3 py-2`}
            value={kind}
            onChange={(event) => {
              if (isKind(event.target.value)) setKind(event.target.value)
            }}
          >
            {KINDS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>

        <label className="mt-3 block">
          <span className="text-xs font-medium text-soft">Nota</span>
          <textarea
            ref={textareaRef}
            className={`${fieldClass} mt-1 min-h-24 resize-y px-3 py-2 leading-relaxed placeholder:text-muted`}
            placeholder="Qué está mal o qué habría que cambiar…"
            value={note}
            onChange={(event) => setNote(event.target.value)}
            onKeyDown={onTextKeyDown}
          />
        </label>

        <p className="mt-2 text-caption text-muted">Guardá con Ctrl+Enter</p>

        <div className="mt-3 flex justify-end gap-2">
          <button
            className="inline-flex min-h-10 pointer-coarse:min-h-11 items-center rounded-xl px-3 py-2 text-xs font-medium text-muted transition-colors hover:bg-mist hover:text-ink"
            type="button"
            onClick={onCancel}
          >
            Cancelar
          </button>
          <button
            className="inline-flex min-h-10 pointer-coarse:min-h-11 items-center rounded-xl bg-panel px-3.5 py-2 text-xs font-medium text-onpanel transition-colors hover:bg-brand"
            type="button"
            onClick={() => onSave(kind, note)}
          >
            Guardar
          </button>
        </div>
      </section>
    </div>
  )
}
