import { m } from 'motion/react'
import { useT } from '../../../hooks/useLocale.ts'
import { Check, type IconComponent } from '../../../lib/icons.tsx'
import { sectionTransition } from '../../../lib/motion.ts'

export interface MapStep {
  id: string
  icon: IconComponent
  title: string
}

/** Cuántos pasos de adelante muestra el mapa a partir del actual. */
export const MAP_AHEAD = 3

/**
 * La ventana del mapa: el paso anterior (para volver con un toque), el de
 * ahora y los `MAP_AHEAD` que siguen. Del resto solo se cuenta cuántos faltan.
 */
export function mapWindow(
  total: number,
  index: number,
): { from: number; to: number; left: number } {
  const from = Math.max(0, index - 1)
  const to = Math.min(total, index + MAP_AHEAD + 1)
  return { from, to, left: Math.max(0, total - 1 - index) }
}

interface StepMapProps {
  steps: MapStep[]
  /** Posición del paso activo entre los que quedan. */
  index: number
  onSelect: (position: number) => void
  className?: string
}

/**
 * El mapa del recorrido: no lista todo, muestra el paso anterior (con su
 * tilde), el de ahora marcado y los tres que siguen, y debajo cuenta cuántos
 * faltan para estar listo. Así la columna nunca es más alta que la tarjeta.
 * Son botones, así que con el teclado se salta a cualquiera de los que se ven;
 * ninguna pregunta es obligatoria y lo contestado queda como está. Va en la
 * columna de la izquierda en escritorio ancho; en pantallas chicas lo
 * reemplazan el contador y la barra de avance de la tarjeta.
 */
export function StepMap({
  steps,
  index,
  onSelect,
  className = '',
}: StepMapProps) {
  const t = useT()
  const { from, to, left } = mapWindow(steps.length, index)

  return (
    <nav aria-label={t('onboarding.map.label')} className={className}>
      <ol className="space-y-1">
        {steps.slice(from, to).map((entry, offset) => {
          const position = from + offset
          const state =
            position < index ? 'done' : position === index ? 'current' : 'todo'
          return (
            <m.li
              key={entry.id}
              animate={{ opacity: 1 }}
              initial={{ opacity: 0 }}
              layout="position"
              transition={sectionTransition}
            >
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
            </m.li>
          )
        })}
      </ol>
      <p
        className="mt-2 px-2.5 text-caption leading-snug text-muted tabular-nums"
        data-left={left}
      >
        {left === 0
          ? t('onboarding.map.last')
          : left === 1
            ? t('onboarding.map.left.one')
            : t('onboarding.map.left.many', { n: left })}
      </p>
    </nav>
  )
}
