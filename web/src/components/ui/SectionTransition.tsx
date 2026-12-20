import { AnimatePresence, m } from 'motion/react'
import type { ReactNode } from 'react'
import { sectionTransition } from '../../lib/motion.ts'

interface SectionTransitionProps {
  /** La sección que se muestra: cuando cambia, la nueva entra con el fundido. */
  id: string
  className?: string
  children: ReactNode
}

/**
 * El cambio de sección (Ofertas, Guardadas, Mercado, un grupo de
 * Configuración): un fundido de 200 ms, solo opacidad, sin deslizar nada.
 * La sección anterior sale con el mismo fundido (`AnimatePresence` en modo
 * `wait`) en vez de cortarse en seco. Sin esto la sección se reemplazaba en
 * el mismo cuadro y se leía como un parpadeo. Es solo opacidad, así que sirve
 * también con menos movimiento.
 */
export function SectionTransition({
  id,
  className,
  children,
}: SectionTransitionProps) {
  return (
    <AnimatePresence mode="wait" initial={false}>
      <m.div
        key={id}
        animate={{ opacity: 1 }}
        className={className}
        exit={{ opacity: 0 }}
        initial={{ opacity: 0 }}
        transition={sectionTransition}
      >
        {children}
      </m.div>
    </AnimatePresence>
  )
}
