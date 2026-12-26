import { useEffect, useState } from 'react'
import { type TregStatus, fetchStatus } from '../lib/sources/treg.ts'

/**
 * El cupo de la clave compartida de Treg (#265), pedido a la API cuando la
 * tarjeta de Fuentes está montada. `refreshKey` cambia cuando termina una
 * búsqueda para volver a leer lo que quedó; `null` pausa el pedido mientras
 * hay una consulta en curso. Sin API o sin red queda null y no rompe nada.
 */
export function useTregStatus(refreshKey: string | null): TregStatus | null {
  const [status, setStatus] = useState<TregStatus | null>(null)

  useEffect(() => {
    if (refreshKey === null) return
    let live = true
    const controller = new AbortController()
    fetchStatus(controller.signal)
      .then((found) => {
        if (live) setStatus(found)
      })
      .catch(() => {
        /* La tarjeta sigue con la clave propia si el estado no está. */
      })
    return () => {
      live = false
      controller.abort()
    }
  }, [refreshKey])

  return status
}
