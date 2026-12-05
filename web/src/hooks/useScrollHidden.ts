import { useEffect, useState } from 'react'

/** Cuánto hay que moverse para cambiar de estado: evita que un temblor del
 * scroll esconda o muestre la barra. */
const THRESHOLD = 8

/** Cerca del tope la barra siempre está visible. */
const NEAR_TOP = 64

/** True cuando el scroll va hacia abajo (y la barra debe esconderse); vuelve a
 * false al subir o al estar cerca del tope. Lee el scroll en un frame por vez. */
export function useScrollHidden(): boolean {
  const [hidden, setHidden] = useState(false)

  useEffect(() => {
    let lastY = window.scrollY
    let frame = 0

    const update = () => {
      frame = 0
      const y = Math.max(0, window.scrollY)
      const delta = y - lastY

      if (y < NEAR_TOP) {
        setHidden(false)
        lastY = y
        return
      }
      if (delta > THRESHOLD) {
        setHidden(true)
        lastY = y
      } else if (delta < -THRESHOLD) {
        setHidden(false)
        lastY = y
      }
    }

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }

    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      if (frame) cancelAnimationFrame(frame)
    }
  }, [])

  return hidden
}
