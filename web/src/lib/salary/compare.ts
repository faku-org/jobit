import type { Job } from '../types.ts'
import {
  type SalaryInput,
  type SalaryEstimate,
  estimateSalary,
  monthlyNominal,
} from './estimate.ts'
import { PARAMS_2026, type SalaryParams } from './params-2026.ts'

/** Cuántas ofertas entran lado a lado sin que la tabla deje de leerse. */
export const MAX_COLUMNS = 4

export interface ComparedOffer {
  job: Job
  nominal: number
  estimate: SalaryEstimate
}

export interface Comparison {
  offers: ComparedOffer[]
  /** Las guardadas que quedaron afuera por no publicar sueldo en pesos. */
  skipped: Job[]
}

/**
 * Las guardadas que se pueden comparar, en el orden en que se guardaron. Se
 * estima cada una con la misma situación familiar y el mismo traslado: la
 * columna solo cambia por el sueldo publicado.
 */
export function compareOffers(
  jobs: readonly Job[],
  input: Omit<SalaryInput, 'nominal'>,
  params: SalaryParams = PARAMS_2026,
): Comparison {
  const offers: ComparedOffer[] = []
  const skipped: Job[] = []

  for (const job of jobs) {
    const nominal = monthlyNominal(job.salary)
    if (nominal === null) {
      skipped.push(job)
      continue
    }
    if (offers.length >= MAX_COLUMNS) {
      skipped.push(job)
      continue
    }
    offers.push({
      job,
      nominal,
      estimate: estimateSalary({ ...input, nominal }, params),
    })
  }

  return { offers, skipped }
}
