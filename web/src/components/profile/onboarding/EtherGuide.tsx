import { m, useReducedMotion } from 'motion/react'
import { useEffect, useLayoutEffect, useRef } from 'react'
import { useAboveXl } from '../../../hooks/useAboveXl.ts'
import { useMotionReduced } from '../../../hooks/useDisplay.ts'
import { useT } from '../../../hooks/useLocale.ts'
import type { EtherCue } from '../../../lib/etherOnboarding.ts'
import { sectionTransition, travelTransition } from '../../../lib/motion.ts'
import {
  EtherCompanion,
  type EtherFacing,
  type EtherSignal,
} from '../../ether/EtherCompanion.tsx'

interface EtherGuideProps {
  cue: EtherCue
  /** De qué lado de la tarjeta está en escritorio ancho. Debajo de `xl` va
   * arriba de la tarjeta, en una fila compacta. */
  side: 'left' | 'right'
  /** Palabras escritas que disparan un gesto de Ether. */
  signal?: EtherSignal | null
  className?: string
}

/** Puntos de una curva de Bézier quadratica desde `dx, dy` hasta el origen,
 * con un arco vertical de `bow` píxeles. El tramo horizontal es el recorrido
 * que pide el layout; el arco evita la traslación en seco. */
function arcFrames(dx: number, dy: number, bow: number): Keyframe[] {
  const samples = [0, 0.16, 0.34, 0.54, 0.74, 0.9, 1]
  return samples.map((t) => {
    const u = 1 - t
    const y = u * u * dy + 2 * u * t * (dy / 2 - bow)
    return {
      offset: t,
      transform: `translate3d(${(dx * u).toFixed(2)}px, ${y.toFixed(2)}px, 0)`,
    }
  })
}

/**
 * Ether en el recorrido: el orbe y lo que dice. Lo que dice se escribe dos
 * veces a propósito: la burbuja es para mirar (`aria-hidden`, con su entrada) y
 * la región `role="status"` es para el lector de pantalla, que lee el mensaje
 * una sola vez por cambio y sin mover el foco.
 *
 * No tapa nada ni roba eventos: ocupa su propia columna en escritorio y su
 * propia fila sobre la tarjeta en pantallas chicas, y es `pointer-events-none`
 * (el seguimiento del mouse y los clics se escuchan aparte, pasivos, sobre
 * `window`). Al cambiar de columna, el orbe viaja por un arco de Bézier con
 * `travelTransition` en vez de saltar en línea recta; con «Reducir movimiento»
 * cambia de lugar sin animación.
 */
export function EtherGuide({
  cue,
  side,
  signal = null,
  className = '',
}: EtherGuideProps) {
  const t = useT()
  const wide = useAboveXl()
  const preferred = useMotionReduced()
  const system = useReducedMotion()
  const quiet = preferred || system === true
  const facing: EtherFacing = wide
    ? side === 'left'
      ? 'right'
      : 'left'
    : 'down'
  /* El orbe mira hacia la tarjeta; en la columna de la izquierda queda pegado
     a ella, y en la de la derecha también. */
  const align = side === 'left' ? 'xl:items-end' : 'xl:items-start'

  const aside = useRef<HTMLElement>(null)
  const last = useRef<{
    side: 'left' | 'right'
    wide: boolean
    left: number
    top: number
  } | null>(null)
  const flight = useRef<Animation | null>(null)

  useLayoutEffect(() => {
    const el = aside.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const before = last.current
    last.current = { side, wide, left: rect.left, top: rect.top }
    if (!before || !wide || !before.wide || before.side === side) return
    if (quiet) {
      flight.current?.cancel()
      flight.current = null
      return
    }
    if (typeof el.animate !== 'function') return
    const dx = before.left - rect.left
    const dy = before.top - rect.top
    if (Math.hypot(dx, dy) < 2) return
    flight.current?.cancel()
    const bow = Math.min(68, Math.max(24, Math.abs(dx) * 0.09))
    const animation = el.animate(arcFrames(dx, dy, bow), {
      duration: travelTransition.duration,
      easing: travelTransition.easing,
      fill: 'none',
    })
    flight.current = animation
    animation.addEventListener('finish', () => {
      if (flight.current === animation) flight.current = null
    })
  })

  useEffect(
    () => () => {
      flight.current?.cancel()
      flight.current = null
    },
    [],
  )

  return (
    <m.aside
      ref={aside}
      aria-label={t('onboarding.ether.label')}
      className={`pointer-events-none flex min-w-0 items-start gap-3 xl:flex-col xl:gap-3 ${align} ${className}`.trim()}
      data-side={side}
    >
      <EtherCompanion
        className="mt-0.5 xl:mt-0"
        facing={facing}
        interactive
        mood={cue.mood}
        signal={signal}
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
