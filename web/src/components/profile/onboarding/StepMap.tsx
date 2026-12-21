import { useT } from '../../../hooks/useLocale.ts'
import { Check, type IconComponent } from '../../../lib/icons.tsx'

export interface MapStep {
  id: string
  icon: IconComponent
  title: string
}

interface StepMapProps {
  steps: MapStep[]
  /** Posición del paso activo entre los que quedan. */
  index: number
  onSelect: (position: number) => void
  className?: string
}

/**
 * El mapa del recorrido: los próximos tres pasos desde el actual (el de ahora
 * marcado y los dos que siguen), los ya vistos como botones compactos con
 * tilde y un contador de los que faltan. Son botones, así que con el teclado
 * se salta a cualquiera; ninguna es obligatoria, y lo contestado queda como
 * está. Va en la columna de la izquierda en escritorio ancho; en pantallas
 * chicas lo reemplazan el contador y la barra de avance de la tarjeta.
 */
export function StepMap({
  steps,
  index,
  onSelect,
  className = '',
}: StepMapProps) {
  const t = useT()
  const done = steps.slice(0, index)
  const visible = steps.slice(index, index + 3)
  const remaining = Math.max(0, steps.length - index - visible.length)

  return (
    <nav aria-label={t('onboarding.map.label')} className={className}>
      {done.length > 0 ? (
        <div
          aria-label={t('onboarding.map.done')}
          className="mb-2 flex flex-wrap gap-1.5 px-1"
          role="group"
        >
          {done.map((entry, position) => (
            <button
              key={entry.id}
              aria-label={entry.title}
              className="grid size-7 place-items-center rounded-full bg-sky/40 text-ink transition-colors hover:bg-sky/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand pointer-coarse:min-h-11 pointer-coarse:min-w-11"
              title={entry.title}
              type="button"
              onClick={() => onSelect(position)}
            >
              <Check aria-hidden className="size-3.5" />
            </button>
          ))}
        </div>
      ) : null}

      <ol className="space-y-1">
        {visible.map((entry, offset) => {
          const position = index + offset
          const state = position === index ? 'current' : 'todo'
          return (
            <li key={entry.id}>
              <button
                aria-current={state === 'current' ? 'step' : undefined}
                className={`flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-small leading-snug transition-colors ${
                  state === 'current'
                    ? 'bg-panel font-medium text-onpanel shadow-[var(--shadow-panel)]'
                    : 'text-muted hover:bg-surface'
                }`}
                type="button"
                onClick={() => onSelect(position)}
              >
                <span
                  className={`grid size-7 shrink-0 place-items-center rounded-full ${
                    state === 'current'
                      ? 'bg-onpanel-wash text-onpanel'
                      : 'bg-surface text-muted ring-1 ring-sky/60'
                  }`}
                >
                  <entry.icon aria-hidden className="size-3.5" />
                </span>
                <span className="min-w-0">{entry.title}</span>
              </button>
            </li>
          )
        })}
      </ol>

      {remaining > 0 ? (
        <p className="mt-3 px-2.5 text-small leading-snug text-muted tabular-nums">
          {remaining === 1
            ? t('onboarding.map.remainingOne')
            : t('onboarding.map.remainingMany', { n: remaining })}
        </p>
      ) : null}
    </nav>
  )
}
