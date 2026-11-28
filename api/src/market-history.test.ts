import { describe, expect, it } from 'bun:test'
import type { MarketDay } from '@jobit/worker/history'
import { trim } from './market-history.ts'

const day = (
  date: string,
  total: number,
  median: number | null,
): MarketDay => ({
  day: date,
  scraped_at: `${date}T06:00:00Z`,
  total,
  withSalary: 5,
  salary:
    median === null
      ? null
      : { count: 5, min: 1, p25: 2, median, p75: 4, max: 5 },
  roles: { 'desarrollador-web': { count: 3, salary: null } },
  categories: {
    tecnologia: { count: 7, salary: null },
    ventas: { count: 2, salary: null },
  },
  departments: { Montevideo: { count: 9, salary: null } },
})

describe('trim', () => {
  it('deja total, mediana y conteo por rubro, y suelta puestos y departamentos', () => {
    const [row] = trim([day('2026-11-01', 100, 40000)])
    expect(row).toEqual({
      day: '2026-11-01',
      total: 100,
      withSalary: 5,
      medianSalary: 40000,
      categories: { tecnologia: 7, ventas: 2 },
    })
  })

  it('sin sueldo creíble la mediana es null', () => {
    expect(trim([day('2026-11-01', 10, null)])[0]?.medianSalary).toBeNull()
  })

  it('se queda con los últimos días', () => {
    const rows = [
      day('2026-11-01', 1, 1),
      day('2026-11-02', 2, 1),
      day('2026-11-03', 3, 1),
    ]
    expect(trim(rows, 2).map((entry) => entry.day)).toEqual([
      '2026-11-02',
      '2026-11-03',
    ])
  })
})
