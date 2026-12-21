import type { Transition } from 'motion/react'

/** The one entrance curve used across the app. */
export const fadeUpTransition: Transition = {
  duration: 0.45,
  ease: [0.16, 1, 0.3, 1],
}

export const islandTransition: Transition = {
  type: 'spring',
  stiffness: 420,
  damping: 34,
  mass: 0.9,
}

/**
 * Enter/exit that opens a slot without tweening height.
 *
 * Animating height forces layout every frame. A 0fr→1fr grid clips the same
 * way, siblings still reflow, and text is not scaled. Put it on a `grid
 * overflow-hidden` node whose child is `min-h-0 overflow-hidden`. MotionConfig
 * already drops the movement when the OS asks for reduced motion.
 */
export const revealPresence = {
  initial: { gridTemplateRows: '0fr', opacity: 0 },
  animate: { gridTemplateRows: '1fr', opacity: 1 },
  exit: { gridTemplateRows: '0fr', opacity: 0 },
} as const

/** El cambio de sección: 200 ms, solo opacidad (`ui/SectionTransition.tsx`). */
export const sectionTransition: Transition = { duration: 0.2, ease: 'easeOut' }

/**
 * El alto del cuerpo de un paso del onboarding cuando cambia de un paso al
 * otro (o al contestar): 320 ms con la curva de entrada de la casa. Es el único
 * lugar donde se anima `height` (un área, no una lista): se mide y se lleva de
 * un alto a otro, nunca de golpe. Quien lo usa lo apaga con `useQuietMotion`.
 */
export const stepHeightTransition: Transition = {
  duration: 0.32,
  ease: [0.16, 1, 0.3, 1],
}

/**
 * El viaje de Ether de una columna a la otra del onboarding: 700 ms, curva
 * suave en los dos extremos. Corre el progreso 0 → 1 de un arco (no una
 * traslación recta): ver `arcOffset`.
 */
export const orbPathTransition: Transition = {
  duration: 0.7,
  ease: [0.45, 0, 0.2, 1],
}

/**
 * Dónde está un elemento que vuelve a su lugar siguiendo un arco: parte del
 * desfase `(fromX, fromY)` y llega a 0. `progress` va de 0 a 1; el arco se
 * abomba hacia arriba (el lado de la perpendicular con menos `y`) tanto como
 * una fracción de la distancia, con tope, y vale 0 en las dos puntas.
 */
export function arcOffset(
  fromX: number,
  fromY: number,
  progress: number,
): { x: number; y: number } {
  const distance = Math.hypot(fromX, fromY)
  if (distance === 0) return { x: 0, y: 0 }
  const left = 1 - progress
  /* Perpendicular unitaria al trayecto, la que apunta más hacia arriba. */
  let px = -fromY / distance
  let py = fromX / distance
  if (py > 0) {
    px = -px
    py = -py
  }
  const bulge = Math.min(96, distance * 0.28) * Math.sin(Math.PI * progress)
  return { x: fromX * left + px * bulge, y: fromY * left + py * bulge }
}

/** La paleta Ctrl+K: 180 ms, opacidad, desplazamiento y escala de entrada. */
export const paletteTransition: Transition = { duration: 0.18, ease: 'easeOut' }

/** El toque de un botón: la misma presión en toda la app (la de la casa). */
export const press = { scale: 0.98 } as const

/** Delay for the nth item of a staggered list, capped so long lists stay snappy. */
export const stagger = (index: number, step = 0.045, max = 0.36): number =>
  Math.min(index * step, max)
