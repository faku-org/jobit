import type { Salary } from '../types.ts'
import {
  type FamilySituation,
  type IrpfBracket,
  PARAMS_2026,
  type SalaryParams,
} from './params-2026.ts'

/** Cómo se va al trabajo. Cambia el costo mensual, no los aportes. */
export type CommuteMode = 'none' | 'bus' | 'car'

export interface CommuteInput {
  mode: CommuteMode
  /** Viajes por día con el boleto; ida y vuelta son dos. */
  tripsPerDay: number
  /** Días por mes que se hace el viaje. */
  daysPerMonth: number
  /** Kilómetros por día, de ida y vuelta juntos. */
  kmPerDay: number
  /** Consumo del auto, en litros cada 100 kilómetros. */
  litresPer100Km: number
}

export interface SalaryInput {
  /** Sueldo nominal mensual, antes de descuentos, en pesos. */
  nominal: number
  spouse: boolean
  /** Hijos menores a cargo: suman un ficto al IRPF. */
  children: number
  commute: CommuteInput
}

/** El desglose completo: lo que se descuenta, lo que queda y lo que cuesta
 * llegar al trabajo. Todo en pesos por mes. */
export interface SalaryEstimate {
  nominal: number
  /** Aporte jubilatorio personal. */
  bps: number
  frl: number
  fonasa: number
  fonasaRate: number
  /** Suma de los aportes y del ficto por hijos: la base del crédito del IRPF. */
  deductions: number
  /** El impuesto que sale de la escala, antes del crédito por deducciones. */
  taxOnIncome: number
  irpf: number
  /** Lo que queda después de los aportes y el IRPF. */
  net: number
  /** Boleto o nafta del mes. */
  commute: number
  /** Lo que queda después de llegar al trabajo. */
  left: number
}

export const situationOf = (
  spouse: boolean,
  children: number,
): FamilySituation => {
  const withChildren = children > 0
  if (spouse) return withChildren ? 'couple-children' : 'couple'
  return withChildren ? 'alone-children' : 'alone'
}

/**
 * La escala del IRPF es marginal: cada tramo paga su tasa solo por la parte del
 * ingreso que cae dentro de él. Los cortes vienen en BPC y el último no tiene
 * techo.
 */
export function progressiveTax(
  base: number,
  brackets: readonly IrpfBracket[],
  bpc: number,
): number {
  let tax = 0
  let floor = 0

  for (const bracket of brackets) {
    const ceiling =
      bracket.upToBpc === null
        ? Number.POSITIVE_INFINITY
        : bracket.upToBpc * bpc
    if (base > floor) {
      tax += (Math.min(base, ceiling) - floor) * bracket.rate
    }
    if (base <= ceiling) break
    floor = ceiling
  }

  return tax
}

/** El costo mensual de ir a trabajar, con el boleto o con el auto. */
export function commuteCost(
  commute: CommuteInput,
  params: SalaryParams = PARAMS_2026,
): number {
  const days = Math.max(commute.daysPerMonth, 0)
  if (commute.mode === 'bus') {
    const trips = Math.max(commute.tripsPerDay, 0) * days
    return Math.round(trips * params.commute.busFare)
  }
  if (commute.mode === 'car') {
    const litres =
      (Math.max(commute.kmPerDay, 0) / 100) *
      Math.max(commute.litresPer100Km, 0) *
      days
    return Math.round(litres * params.commute.fuelPerLitre)
  }
  return 0
}

/**
 * Del nominal al líquido: aportes, FONASA, IRPF y traslado. Es una estimación
 * con los valores de `params` (ver `params-2026.ts`), no una liquidación
 * oficial: no mira aguinaldo, horas extra ni otras partidas, ni el formulario
 * 3100 que cada persona presenta a su empleador.
 *
 * El IRPF se resuelve como lo hace la retención mensual: la escala se aplica al
 * ingreso nominal y de ahí se resta el 14 % (u 8 %) de las deducciones.
 */
export function estimateSalary(
  input: SalaryInput,
  params: SalaryParams = PARAMS_2026,
): SalaryEstimate {
  const nominal = Math.max(Math.round(input.nominal), 0)

  const taxable = Math.min(nominal, params.jubilatorio.ceiling)
  const bps = Math.round(taxable * params.jubilatorio.rate)
  const frl = Math.round(nominal * params.frlRate)

  const situation = situationOf(input.spouse, input.children)
  const fonasaRate =
    nominal > params.fonasa.thresholdBpc * params.bpc
      ? params.fonasa.above[situation]
      : params.fonasa.upTo[situation]
  const fonasa = Math.round(nominal * fonasaRate)

  const taxOnIncome = progressiveTax(nominal, params.irpf.brackets, params.bpc)
  const deductions =
    bps + frl + fonasa + input.children * params.irpf.childDeduction
  const deductionRate =
    nominal > params.irpf.deductionThresholdBpc * params.bpc
      ? params.irpf.deductionRateHigh
      : params.irpf.deductionRateLow
  const irpf = Math.max(Math.round(taxOnIncome - deductions * deductionRate), 0)

  const net = nominal - bps - frl - fonasa - irpf
  const commute = commuteCost(input.commute, params)

  return {
    nominal,
    bps,
    frl,
    fonasa,
    fonasaRate,
    deductions,
    taxOnIncome,
    irpf,
    net,
    commute,
    left: net - commute,
  }
}

/**
 * El nominal mensual de una oferta, cuando se puede comparar: solo en pesos y
 * solo cuando publica un monto. Con rango se toma el mínimo, que es lo que está
 * asegurado.
 */
export function monthlyNominal(salary: Salary | null): number | null {
  if (!salary || salary.currency !== 'UYU') return null
  const value = salary.min ?? salary.max
  return value !== null && value > 0 ? value : null
}
