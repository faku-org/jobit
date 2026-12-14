import { useState } from 'react'
import {
  type SalarySettings,
  readSalarySettings,
} from '../lib/salary/settings.ts'

/**
 * La última configuración de la calculadora de sueldo guardada en este
 * navegador. Se lee al montar: la ficha se cierra al abrir la calculadora y
 * vuelve a montarse al regresar, así que alcanza para reflejar lo recién
 * elegido.
 */
export function useSalarySettings(): SalarySettings {
  const [settings] = useState(() => readSalarySettings())
  return settings
}
