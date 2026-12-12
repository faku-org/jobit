import { useEffect, useRef } from 'react'
import { finishCalendarConnect } from '../lib/calendarConnect.ts'

/**
 * La vuelta del proveedor de calendario: si la URL trae `code` y `state` que
 * cierran con lo guardado en sesión, cambia el código por un token en este
 * navegador, limpia la URL y avisa a qué vista volver. Sin código no hace
 * nada. Corre una vez, al montar la app.
 */
export function useCalendarConnect(
  onRestored: (returnTo: string) => void,
): void {
  const callbackRef = useRef(onRestored)
  useEffect(() => {
    callbackRef.current = onRestored
  })

  useEffect(() => {
    let cancelled = false
    void finishCalendarConnect().then((returnTo) => {
      if (!cancelled && returnTo) callbackRef.current(returnTo)
    })
    return () => {
      cancelled = true
    }
  }, [])
}
