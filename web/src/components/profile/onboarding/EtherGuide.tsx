import { animate, m, useMotionValue } from 'motion/react'
import { useLayoutEffect, useRef } from 'react'
import { useAboveXl } from '../../../hooks/useAboveXl.ts'
import { useT } from '../../../hooks/useLocale.ts'
import type { EtherCue } from '../../../lib/etherOnboarding.ts'
import { useQuietMotion } from '../../../hooks/useQuietMotion.ts'
import {
  arcOffset,
  orbPathTransition,
  sectionTransition,
} from '../../../lib/motion.ts'
import {
  EtherCompanion,
  type EtherFacing,
} from '../../ether/EtherCompanion.tsx'

interface EtherGuideProps {
  cue: EtherCue
  /** De qué lado de la tarjeta está en escritorio ancho. Debajo de `xl` va
   * arriba de la tarjeta, en una fila compacta. */
  side: 'left' | 'right'
  className?: string
}

/**
 * Ether en el recorrido: el orbe y lo que dice. Lo que dice se escribe dos
 * veces a propósito: la burbuja es para mirar (`aria-hidden`, con su entrada) y
 * la región `role="status"` es para el lector de pantalla, que lee el mensaje
 * una sola vez por cambio y sin mover el foco.
 *
 * No tapa nada: ocupa su propia columna en escritorio y su propia fila sobre
 * la tarjeta en pantallas chicas. Al cambiar de columna no se traslada en
 * recta: el layout ya cambió, así que se mide desde dónde venía y se lo trae
 * con un arco (`arcOffset`) usando solo `transform`, sin mover nada más. Con
 * "Reducir movimiento" cambia de columna sin viaje.
 */
export function EtherGuide({ cue, side, className = '' }: EtherGuideProps) {
  const t = useT()
  const wide = useAboveXl()
  const quiet = useQuietMotion()
  const node = useRef<HTMLElement>(null)
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  /** Dónde estaba en el layout (sin el `transform`) y de qué lado, la última vez. */
  const previous = useRef<{ left: number; top: number; side: string } | null>(
    null,
  )

  /** El viaje en curso: un render a mitad de camino no lo corta. */
  const travel = useRef<{ stop: () => void } | null>(null)
  useLayoutEffect(() => () => travel.current?.stop(), [])

  useLayoutEffect(() => {
    const el = node.current
    if (!el) return
    /* `offsetLeft`/`offsetTop` ignoran el transform y el scroll del contenedor. */
    const here = { left: el.offsetLeft, top: el.offsetTop, side }
    const before = previous.current
    previous.current = here
    if (before?.side === side && !quiet) return
    travel.current?.stop()
    if (!before || quiet) {
      x.set(0)
      y.set(0)
      return
    }
    /* Está dibujado donde estaba más el desfase que aún le quedaba. */
    const fromX = before.left + x.get() - here.left
    const fromY = before.top + y.get() - here.top
    x.set(fromX)
    y.set(fromY)
    travel.current = animate(0, 1, {
      ...orbPathTransition,
      onUpdate: (progress) => {
        const at = arcOffset(fromX, fromY, progress)
        x.set(at.x)
        y.set(at.y)
      },
      onComplete: () => {
        x.set(0)
        y.set(0)
      },
    })
  })

  const facing: EtherFacing = wide
    ? side === 'left'
      ? 'right'
      : 'left'
    : 'down'
  /* El orbe mira hacia la tarjeta; en la columna de la izquierda queda pegado
     a ella, y en la de la derecha también. */
  const align = side === 'left' ? 'xl:items-end' : 'xl:items-start'

  return (
    <m.aside
      aria-label={t('onboarding.ether.label')}
      className={`flex min-w-0 items-start gap-3 xl:flex-col xl:gap-3 ${align} ${className}`.trim()}
      data-side={side}
      ref={node}
      style={{ x, y }}
    >
      <EtherCompanion
        className="mt-0.5 xl:mt-0"
        facing={facing}
        interactive
        mood={cue.mood}
        size={wide ? 72 : 44}
      />

      <div className="flex min-h-[5.5rem] min-w-0 flex-1 flex-col justify-end xl:min-h-0 xl:w-full xl:flex-none">
        <div className="relative">
          <m.p
            key={cue.id}
            animate={{ opacity: 1, y: 0 }}
            aria-hidden
            className="relative rounded-2xl border border-sky/60 bg-surface px-3.5 py-2.5 text-xs leading-snug text-soft shadow-[var(--shadow-card)] xl:text-small"
            initial={{ opacity: 0, y: 4 }}
            transition={sectionTransition}
          >
            {cue.text}
          </m.p>
          <span
            aria-hidden
            className={`absolute top-4 -left-[5px] size-2.5 rotate-45 border-b border-l border-sky/60 bg-surface xl:top-[-5px] xl:border-b-0 xl:border-t ${
              side === 'left'
                ? 'xl:right-[31px] xl:left-auto'
                : 'xl:left-[31px]'
            }`}
          />
        </div>
      </div>

      <div
        aria-atomic="true"
        aria-live="polite"
        className="sr-only"
        role="status"
      >
        {cue.text}
      </div>
    </m.aside>
  )
}
