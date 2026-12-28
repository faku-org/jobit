import { describe, expect, test } from 'bun:test'

process.env.DB_FILE = ':memory:'

const { closeDb, db } = await import('./db.ts')
const { cleanAssumptions, computeEconomics, economicsReport } =
  await import('./economics.ts')

describe('computeEconomics', () => {
  const base = cleanAssumptions({
    monthlyPriceUsd: 10,
    hiringSharePct: 10,
    reachSharePct: 5,
    grossMarginPct: 50,
    monthlyChurnPct: 10,
  })

  test('TAM, SAM y SOM salen de las empresas y el precio anual', () => {
    const result = computeEconomics(base, 1000)
    expect(result.tam).toEqual({ companies: 1000, annualUsd: 120_000 })
    expect(result.sam).toEqual({ companies: 100, annualUsd: 12_000 })
    expect(result.som).toEqual({ companies: 5, annualUsd: 600 })
    expect(result.ltvUsd).toBe(50)
  })

  test('sin altas pagas no hay CAC ni recupero', () => {
    const result = computeEconomics(base, 1000)
    expect(result.cacUsd).toBeNull()
    expect(result.ltvToCac).toBeNull()
    expect(result.paybackMonths).toBeNull()
  })

  test('con gasto y altas calcula CAC, LTV/CAC y recupero', () => {
    const result = computeEconomics(
      { ...base, acquisitionSpendUsd: 100, newPayingCompanies: 4 },
      1000,
    )
    expect(result.cacUsd).toBe(25)
    expect(result.ltvToCac).toBe(2)
    expect(result.paybackMonths).toBe(5)
  })

  test('recorta lo que viene fuera de rango o sin tipo', () => {
    const clean = cleanAssumptions({ reachSharePct: 500, monthlyPriceUsd: 'x' })
    expect(clean.reachSharePct).toBe(100)
    expect(clean.monthlyPriceUsd).toBe(19)
  })
})

describe('economicsReport', () => {
  const now = new Date('2026-12-22T12:00:00Z')
  const pay = (service: string, day: string) =>
    db().run(
      `INSERT INTO payment_orders (id, provider, service_id, item_kind, days,
        amount_value, currency, provider_country, customer_country, regime,
        tax_rate, status, day)
       VALUES (?, 'dlocalgo', ?, 'boost', 7, 700, 'UYU', 'UY', 'UY', 'x', 0,
        'paid', ?)`,
      [`${service}-${day}`, service, day],
    )

  test('sin pagos quedan los supuestos y con pagos gana el dato', () => {
    closeDb()
    db().run('PRAGMA foreign_keys = OFF')
    expect(economicsReport(cleanAssumptions({}), now).fromData).toEqual({})

    pay('a', '2026-11-01')
    pay('b', '2026-11-01')
    pay('b', '2026-12-10')
    pay('c', '2026-12-20')
    const report = economicsReport(cleanAssumptions({}), now)
    expect(report.measured.payingCustomers).toBe(2)
    expect(report.measured.revenueUyu).toBe(1400)
    expect(report.fromData).toEqual({
      newPayingCompanies: 1,
      monthlyChurnPct: 50,
    })
  })

  test('un servicio y una empresa con el mismo id son dos clientes', () => {
    closeDb()
    db().run('PRAGMA foreign_keys = OFF')
    pay('same', '2026-12-20')
    db().run(
      `INSERT INTO offer_orders (id, provider, offer_id, company_id, item_kind,
        days, amount_value, currency, provider_country, customer_country,
        regime, tax_rate, status, day)
       VALUES ('offer-same', 'dlocalgo', 'offer-1', 'same', 'offer', 7, 700,
        'UYU', 'UY', 'UY', 'x', 0, 'paid', '2026-12-20')`,
    )
    const report = economicsReport(cleanAssumptions({}), now)
    expect(report.measured.payingCustomers).toBe(2)
    expect(report.measured.revenueUyu).toBe(1400)
  })
})
