import { useEffect, useState } from 'react'
import { fetchTestDuration } from '../lib/api.ts'
import type { TestDuration } from '../lib/selfTestTime.ts'

/** Una sola consulta por sesión para todas las pantallas que muestran el tiempo.
 * Si falla, se borra y la próxima vez se vuelve a intentar. */
let pending: Promise<TestDuration | null> | null = null

const load = (): Promise<TestDuration | null> => {
  pending ??= fetchTestDuration().catch(() => {
    pending = null
    return null
  })
  return pending
}

/** El promedio del servidor, o null mientras llega o si no hay muestra. Quien
 * usa el hook muestra la estimación hasta que haya un dato real. */
export function useTestDuration(): TestDuration | null {
  const [duration, setDuration] = useState<TestDuration | null>(null)

  useEffect(() => {
    let alive = true
    void load().then((value) => {
      if (alive && value && value.medianMinutes !== null) setDuration(value)
    })
    return () => {
      alive = false
    }
  }, [])

  return duration
}
