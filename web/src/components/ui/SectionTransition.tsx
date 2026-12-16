import { m } from 'motion/react'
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
 * Sin esto la sección se reemplazaba en el mismo cuadro y se leía como un
 * parpadeo. Es solo opacidad, así que sirve también con menos movimiento.
 */
export function SectionTransition({
  id,
  className,
  children,
}: SectionTransitionProps) {
  return (
    <m.div
      key={id}
      animate={{ opacity: 1 }}
      className={className}
      initial={{ opacity: 0 }}
      transition={sectionTransition}
    >
      {children}
    </m.div>
  )
}
