import { useEffect, type RefObject } from 'react'

/** Cerca del principio la barra siempre se ve. */
const NEAR_TOP = 64

/** Sin eventos de scroll por tanto tiempo, el scroll "frenó". */
const SETTLE_MS = 90

/** Margen extra bajo la barra oculta, para que la sombra tampoco asome. */
const SHADOW_MARGIN = 16

/** Cuánto hay que bajar la barra para que quede fuera del viewport: su alto
 * más la distancia que la separa del borde inferior (incluye el safe area del
 * iPhone, que el alto solo no cubre). */
export const hiddenDistance = (
  offsetHeight: number,
  bottomPx: number,
): number =>
  offsetHeight +
  (Number.isFinite(bottomPx) ? Math.max(0, bottomPx) : 0) +
  SHADOW_MARGIN

/** La desaceleración normal de iOS: la proyección de la velocidad. */
const DECELERATION = 0.998

/** Cuánto va a recorrer todavía un gesto que lleva `velocity` (px/s). */
export const projectScroll = (velocity: number): number =>
  (velocity / 1000) * (DECELERATION / (1 - DECELERATION))

/** Adónde se asienta la barra: `0` visible, `full` oculta. Según dónde
 * quedaría con lo que todavía recorre el gesto, no solo dónde está. */
export function settleTarget(
  offset: number,
  velocity: number,
  full: number,
): number {
  return offset + projectScroll(velocity) > full / 2 ? full : 0
}

/**
 * La barra sigue al scroll 1:1, como la de Safari: bajar la lista la empuja
 * hacia abajo píxel a píxel y subir la trae. Cuando el scroll frena, se asienta
 * visible u oculta según adónde proyecta su velocidad. Lo escribe directo en el
 * elemento (sin estado de React) para no renderizar en cada evento.
 *
 * Con movimiento reducido no viaja: se desvanece al ocultarse y vuelve al
 * subir. Con `paused` (una hoja abierta) se queda visible.
 */
export function useScrollFollow(
  ref: RefObject<HTMLElement | null>,
  {
    reduced,
    paused,
    fadeRef,
  }: {
    reduced: boolean
    paused: boolean
    /** Un velo que acompaña a la barra: se desvanece cuando ella se oculta. */
    fadeRef?: RefObject<HTMLElement | null>
  },
) {
  useEffect(() => {
    const el = ref.current
    if (!el) return

    let lastY = window.scrollY
    let lastTime = performance.now()
    let velocity = 0
    let offset = 0
    let timer = 0

    const full = () =>
      hiddenDistance(el.offsetHeight, parseFloat(getComputedStyle(el).bottom))

    const apply = (animate: boolean) => {
      const hiddenNow = offset >= full() - 0.5
      el.inert = hiddenNow
      const fade = fadeRef?.current
      if (fade) {
        fade.style.transition = 'opacity 280ms ease'
        fade.style.opacity = hiddenNow ? '0' : '1'
      }
      if (reduced) {
        el.style.transform = ''
        el.style.opacity = hiddenNow ? '0' : '1'
        el.style.transition = 'opacity 150ms ease'
        return
      }
      el.style.opacity = ''
      el.style.transition = animate
        ? 'transform 280ms cubic-bezier(0.16, 1, 0.3, 1)'
        : 'none'
      /* En reposo no dejamos `translateY(0px)`: Safari deja de aplicar
         `backdrop-filter` en elementos con transform propio y la barra
         perdería el vidrio aunque esté quieta. */
      el.style.transform = offset === 0 ? '' : `translateY(${offset}px)`
    }

    const settle = () => {
      const y = Math.max(0, window.scrollY)
      offset = y < NEAR_TOP ? 0 : settleTarget(offset, velocity, full())
      velocity = 0
      apply(true)
    }

    const onScroll = () => {
      const now = performance.now()
      const y = Math.max(0, window.scrollY)
      const delta = y - lastY
      const dt = Math.max(now - lastTime, 1)
      velocity = (delta / dt) * 1000
      lastY = y
      lastTime = now

      if (paused || y < NEAR_TOP) offset = 0
      else offset = Math.min(full(), Math.max(0, offset + delta))

      if (reduced) {
        // Sin viaje: se oculta al bajar, vuelve al subir.
        if (delta > 4) offset = full()
        else if (delta < -4 || paused || y < NEAR_TOP) offset = 0
      }

      apply(false)
      window.clearTimeout(timer)
      timer = window.setTimeout(settle, SETTLE_MS)
    }

    offset = 0
    apply(false)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.clearTimeout(timer)
    }
  }, [ref, fadeRef, reduced, paused])
}
