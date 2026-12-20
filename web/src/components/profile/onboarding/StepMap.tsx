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
 * El mapa del recorrido: todas las preguntas que quedan, la de ahora marcada y
 * las que ya se vieron con su tilde. Son botones, así que con el teclado se
 * salta a cualquiera; ninguna es obligatoria, y lo contestado queda como está.
 * Va en la columna de la izquierda en escritorio ancho; en pantallas chicas lo
 * reemplazan el contador y la barra de avance de la tarjeta.
 */
export function StepMap({
  steps,
  index,
  onSelect,
  className = '',
}: StepMapProps) {
  const t = useT()

  return (
    <nav aria-label={t('onboarding.map.label')} className={className}>
      <ol className="space-y-1">
        {steps.map((entry, position) => {
          const state =
            position < index ? 'done' : position === index ? 'current' : 'todo'
          return (
            <li key={entry.id}>
              <button
                aria-current={state === 'current' ? 'step' : undefined}
                className={`flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-small leading-snug transition-colors ${
                  state === 'current'
                    ? 'bg-panel font-medium text-onpanel shadow-[var(--shadow-panel)]'
                    : state === 'done'
                      ? 'text-soft hover:bg-surface'
                      : 'text-muted hover:bg-surface'
                }`}
                type="button"
                onClick={() => onSelect(position)}
              >
                <span
                  className={`grid size-7 shrink-0 place-items-center rounded-full ${
                    state === 'current'
                      ? 'bg-onpanel-wash text-onpanel'
                      : state === 'done'
                        ? 'bg-sky/40 text-ink'
                        : 'bg-surface text-muted ring-1 ring-sky/60'
                  }`}
                >
                  {state === 'done' ? (
                    <Check aria-hidden className="size-3.5" />
                  ) : (
                    <entry.icon aria-hidden className="size-3.5" />
                  )}
                </span>
                <span className="min-w-0">{entry.title}</span>
              </button>
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
