import { Pencil, Target, Trash2 } from '../../../lib/icons.tsx'
import type { Annotation } from './model.ts'

interface AnnotationCardProps {
  annotation: Annotation
  index: number
  onGo: (annotation: Annotation) => void
  onEdit: (annotation: Annotation) => void
  onRemove: (id: string) => void
}

const FOCUS =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand'

const TONES: Record<string, string> = {
  bug: 'bg-danger/10 text-danger',
  mejora: 'bg-brand/10 text-link',
  diseño: 'bg-wash text-ink',
  otro: 'bg-mist text-soft',
}

const ACTION =
  'inline-flex min-h-8 pointer-coarse:min-h-11 items-center gap-1 rounded-lg border border-sky/60 px-2 py-1 text-caption font-medium text-soft transition-colors hover:border-brand hover:text-ink'

function KindBadge({ kind }: { kind: string }) {
  const label = kind || 'bug'
  const tone = TONES[label] ?? TONES.otro ?? ''
  return (
    <span
      className={`shrink-0 rounded-full px-2 py-0.5 text-caption font-semibold ${tone}`}
    >
      {label}
    </span>
  )
}

/** Una anotación guardada: objetivo, página, nota y acciones. */
export function AnnotationCard({
  annotation,
  index,
  onGo,
  onEdit,
  onRemove,
}: AnnotationCardProps) {
  const element = annotation.element
  const target = element ? `<${element.tag}>` : 'elemento'
  const meta = `${annotation.page}${element?.selector ? ` · ${element.selector}` : ''}`
  return (
    <article className="rounded-xl border border-line bg-surface p-2.5 shadow-[var(--shadow-card)]">
      <div className="flex min-w-0 items-center gap-2">
        <KindBadge kind={annotation.kind} />
        <span className="min-w-0 flex-1 truncate text-xs font-medium text-ink">
          #{index + 1} {target}
        </span>
      </div>
      <p className="mt-1 font-mono text-caption break-all text-muted">{meta}</p>
      {annotation.note ? (
        <p className="mt-1.5 text-xs leading-relaxed break-words whitespace-pre-wrap text-ink">
          {annotation.note}
        </p>
      ) : null}
      <div className="mt-2 flex flex-wrap items-center gap-1.5">
        <button
          className={`${ACTION} ${FOCUS}`}
          type="button"
          onClick={() => onGo(annotation)}
        >
          <Target aria-hidden className="size-3" />
          Ir
        </button>
        <button
          aria-label="Editar anotación"
          className={`grid size-8 pointer-coarse:size-11 place-items-center rounded-lg border border-sky/60 text-muted transition-colors hover:border-brand hover:text-ink ${FOCUS}`}
          title="Editar anotación"
          type="button"
          onClick={() => onEdit(annotation)}
        >
          <Pencil aria-hidden className="size-3" />
        </button>
        <button
          className={`${ACTION} ${FOCUS} text-danger hover:border-danger hover:text-danger`}
          type="button"
          onClick={() => onRemove(annotation.id)}
        >
          <Trash2 aria-hidden className="size-3" />
          Eliminar
        </button>
      </div>
    </article>
  )
}
