import { useReducedMotion } from 'motion/react'
import { useMotionReduced } from './useDisplay.ts'

/** ¿Hay que dejar todo quieto? Suma "Reducir movimiento" de Preferencias
 * (`data-motion`) y el pedido del sistema (`prefers-reduced-motion`): lo que
 * `MotionConfig` no cubre (alto, canvas, seguimiento del mouse) mira esto. */
export function useQuietMotion(): boolean {
  const preferred = useMotionReduced()
  const system = useReducedMotion()
  return preferred || system === true
}
