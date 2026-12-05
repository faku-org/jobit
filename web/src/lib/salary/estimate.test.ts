import { describe, expect, test } from 'bun:test'
import type { Job, Salary } from '../types.ts'
import { compareOffers } from './compare.ts'
import {
  type CommuteInput,
  type SalaryInput,
  commuteCost,
  estimateSalary,
  monthlyNominal,
  progressiveTax,
} from './estimate.ts'
import { PARAMS_2026 } from './params-2026.ts'

const NO_TRAVEL: CommuteInput = {
  mode: 'none',
  tripsPerDay: 2,
  daysPerMonth: 22,
  kmPerDay: 20,
  litresPer100Km: 8,
}

const BUS: CommuteInput = { ...NO_TRAVEL, mode: 'bus' }
const CAR: CommuteInput = { ...NO_TRAVEL, mode: 'car' }

const input = (
  nominal: number,
  extra: Partial<SalaryInput> = {},
): SalaryInput => ({
  nominal,
  spouse: false,
  children: 0,
  commute: NO_TRAVEL,
  ...extra,
})

const job = (id: string, salary: Salary | null): Job =>
  ({ id, title: `Puesto ${id}`, company: 'Empresa', salary }) as Job

describe('progressiveTax', () => {
  test('no se paga nada hasta el mínimo no imponible de 7 BPC', () => {
    expect(progressiveTax(48_048, PARAMS_2026.irpf.brackets, 6_864)).toBe(0)
    expect(progressiveTax(0, PARAMS_2026.irpf.brackets, 6_864)).toBe(0)
  })

  test('cada tramo paga solo por la parte que cae adentro', () => {
    /* 7 a 10 BPC: $ 20.592 al 10 %. */
    expect(
      progressiveTax(68_640, PARAMS_2026.irpf.brackets, 6_864),
    ).toBeCloseTo(2_059.2, 4)
    /* Hasta 15 BPC: lo anterior más $ 34.320 al 15 %. */
    expect(
      progressiveTax(102_960, PARAMS_2026.irpf.brackets, 6_864),
    ).toBeCloseTo(7_207.2, 4)
    /* Hasta 30 BPC: más $ 102.960 al 24 %. */
    expect(
      progressiveTax(205_920, PARAMS_2026.irpf.brackets, 6_864),
    ).toBeCloseTo(31_917.6, 4)
  })
})

describe('commuteCost', () => {
  test('el boleto se paga por viaje y por día', () => {
    /* 2 viajes × 22 días × $ 52. */
    expect(commuteCost(BUS)).toBe(2_288)
    expect(commuteCost({ ...BUS, tripsPerDay: 1 })).toBe(1_144)
  })

  test('el auto es nafta: kilómetros, consumo y litro', () => {
    /* 20 km/día → 1,6 L/día → 35,2 L/mes × $ 87,01. */
    expect(commuteCost(CAR)).toBe(3_063)
  })

  test('sin traslado no hay costo', () => {
    expect(commuteCost(NO_TRAVEL)).toBe(0)
  })
})

describe('estimateSalary', () => {
  test('hasta 7 BPC no hay IRPF: solo aportes', () => {
    const estimate = estimateSalary(input(30_000))

    expect(estimate.bps).toBe(4_500) // 15 %
    expect(estimate.frl).toBe(30) // 0,10 %
    expect(estimate.fonasaRate).toBe(0.045) // sin cónyuge, sin hijos, > 2,5 BPC
    expect(estimate.fonasa).toBe(1_350)
    expect(estimate.irpf).toBe(0)
    expect(estimate.net).toBe(24_120)
    expect(estimate.commute).toBe(0)
    expect(estimate.left).toBe(24_120)
  })

  test('con cónyuge y dos hijos cambia FONASA y el IRPF', () => {
    const estimate = estimateSalary(
      input(60_000, { spouse: true, children: 2, commute: BUS }),
    )

    expect(estimate.bps).toBe(9_000)
    expect(estimate.frl).toBe(60)
    expect(estimate.fonasaRate).toBe(0.08) // con cónyuge y con hijos
    expect(estimate.fonasa).toBe(4_800)
    /* El impuesto de la escala no llega a cubrirlo el 14 % de las
       deducciones: 9.000 + 60 + 4.800 + 2 × 11.440. */
    expect(estimate.deductions).toBe(36_740)
    expect(estimate.irpf).toBe(0)
    expect(estimate.net).toBe(46_140)
    expect(estimate.commute).toBe(2_288)
    expect(estimate.left).toBe(43_852)
  })

  test('por encima de 15 BPC la tasa de deducciones baja al 8 %', () => {
    const estimate = estimateSalary(input(120_000, { spouse: true }))

    expect(estimate.fonasaRate).toBe(0.065) // con cónyuge, sin hijos
    expect(estimate.fonasa).toBe(7_800)
    /* Escala: 20.592 al 10 %, 34.320 al 15 % y 17.040 al 24 %. */
    expect(estimate.taxOnIncome).toBeCloseTo(11_296.8, 4)
    expect(estimate.deductions).toBe(25_920)
    /* 11.296,8 − 8 % de 25.920. */
    expect(estimate.irpf).toBe(9_223)
    expect(estimate.net).toBe(84_857)
  })

  test('cada hijo a cargo baja el IRPF, no los aportes', () => {
    const without = estimateSalary(input(100_000))
    const withChildren = estimateSalary(input(100_000, { children: 2 }))

    expect(without.bps).toBe(withChildren.bps)
    expect(without.fonasaRate).toBe(0.045)
    expect(withChildren.fonasaRate).toBe(0.06) // sin cónyuge, con hijos
    expect(without.irpf).toBe(4_019)
    expect(withChildren.irpf).toBe(606)
    /* 1.500 más de FONASA, 3.413 menos de IRPF. */
    expect(withChildren.net - without.net).toBe(1_913)
  })

  test('el aporte jubilatorio se corta en el tope y la escala sigue', () => {
    const estimate = estimateSalary(input(400_000))

    /* 15 % de $ 288.836, el tope de la Ley 16.713. */
    expect(estimate.bps).toBe(43_325)
    expect(estimate.fonasa).toBe(18_000)
    expect(estimate.irpf).toBe(76_636)
    expect(estimate.net).toBe(261_639)
  })

  test('la franja de FONASA se decide en 2,5 BPC exactos', () => {
    const limit = 2.5 * PARAMS_2026.bpc // $ 17.160
    expect(estimateSalary(input(limit, { spouse: true })).fonasaRate).toBe(0.05)
    expect(estimateSalary(input(limit + 1, { spouse: true })).fonasaRate).toBe(
      0.065,
    )
  })

  test('un nominal negativo o vacío no rompe la cuenta', () => {
    const estimate = estimateSalary(input(-5_000))
    expect(estimate.nominal).toBe(0)
    expect(estimate.net).toBe(0)
  })
})

describe('monthlyNominal', () => {
  test('toma el piso del rango, en pesos', () => {
    expect(monthlyNominal({ min: 40_000, max: 60_000, currency: 'UYU' })).toBe(
      40_000,
    )
    expect(monthlyNominal({ min: null, max: 60_000, currency: 'UYU' })).toBe(
      60_000,
    )
  })

  test('lo que no está en pesos o no publica monto no se compara', () => {
    expect(monthlyNominal({ min: 1_200, max: null, currency: 'USD' })).toBe(
      null,
    )
    expect(monthlyNominal({ min: null, max: null, currency: 'UYU' })).toBe(null)
    expect(monthlyNominal(null)).toBe(null)
  })
})

describe('compareOffers', () => {
  const saved = [
    job('a', { min: 60_000, max: 80_000, currency: 'UYU' }),
    job('b', { min: 90_000, max: null, currency: 'USD' }),
    job('c', { min: 60_000, max: null, currency: 'UYU' }),
    job('d', null),
    job('e', { min: 120_000, max: null, currency: 'UYU' }),
  ]

  test('deja afuera lo que no se puede comparar y respeta el orden', () => {
    const comparison = compareOffers(saved, {
      spouse: false,
      children: 0,
      commute: NO_TRAVEL,
    })

    expect(comparison.offers.map((entry) => entry.job.id)).toEqual([
      'a',
      'c',
      'e',
    ])
    expect(comparison.skipped.map((entry) => entry.id)).toEqual(['b', 'd'])
  })

  test('la misma situación para todas: el nominal es lo único que cambia', () => {
    const comparison = compareOffers(saved, {
      spouse: true,
      children: 1,
      commute: BUS,
    })

    const [first, second] = comparison.offers
    expect(first?.estimate.commute).toBe(2_288)
    expect(first?.estimate.commute).toBe(second?.estimate.commute)
    /* a y c publican el mismo piso: la cuenta tiene que dar idéntica. */
    expect(first?.estimate.net).toBe(second?.estimate.net)
  })

  test('no apila más columnas de las que se pueden leer', () => {
    const many = Array.from({ length: 6 }, (_, index) =>
      job(String(index), {
        min: 50_000 + index * 1_000,
        max: null,
        currency: 'UYU',
      }),
    )
    const comparison = compareOffers(many, {
      spouse: false,
      children: 0,
      commute: NO_TRAVEL,
    })

    expect(comparison.offers).toHaveLength(4)
    expect(comparison.skipped).toHaveLength(2)
  })
})
