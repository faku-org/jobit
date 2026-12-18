import { createRoot } from 'react-dom/client'
import './job.css'
import { CommuteBlock } from '../components/job/CommuteBlock.tsx'
import { applyStoredLocale } from '../lib/locale.ts'
import type { Job } from '../lib/types.ts'

/**
 * "Tiempo y costo" para la ficha `/empleo/:id`: monta el bloque de traslado en
 * el hueco que dejó el servidor cuando la persona toca el botón. La ubicación
 * se pide y se usa solo en este navegador; no se guarda ni se manda.
 */
export function mountCommute(slot: HTMLElement, json: string): void {
  let job: Job
  try {
    job = JSON.parse(json) as Job
  } catch {
    return
  }
  applyStoredLocale()
  createRoot(slot).render(<CommuteBlock autoLocate job={job} />)
}
