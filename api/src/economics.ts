import { db } from './db.ts'

/**
 * Tamaño de mercado y economía unitaria del lado que paga (ver
 * `docs/metricas-admin.md`). Quien busca no paga nunca, así que el mercado se
 * mide en empresas. No mira a ninguna persona: un dato público del INE,
 * supuestos que carga el dueño y el conteo de cuentas de empresa.
 */

/** Dato público. Al salir un boletín nuevo se actualiza acá, con su fecha. */
export const MARKET_SOURCE = {
  companies: 210_668,
  label: 'INE, Demografía de Empresas, 3T 2026',
  asOf: '2026-12-22',
  url: 'https://www5.ine.gub.uy/documents/Estad%C3%ADsticasecon%C3%B3micas/PDF/Demograf%C3%ADa%20de%20Empresas/Boletin%20de%20Prensa_3T%20_2026.pdf',
} as const

export const ASSUMPTION_LIMITS = {
  /** Precio mensual del plan pago, en US$ (propuesta de `docs/pricing.md`). */
  monthlyPriceUsd: { min: 0, max: 10_000, fallback: 19 },
  /** Empresas que contratan: ronda el 13 % con 5 o más personas. */
  hiringSharePct: { min: 0, max: 100, fallback: 13 },
  /** Parte de las que contratan que se puede llegar a cobrar en 3 años. */
  reachSharePct: { min: 0, max: 100, fallback: 2 },
  grossMarginPct: { min: 0, max: 100, fallback: 80 },
  monthlyChurnPct: { min: 0, max: 100, fallback: 8 },
  /** Gasto y altas del último mes; en cero no hay CAC que calcular. */
  acquisitionSpendUsd: { min: 0, max: 10_000_000, fallback: 0 },
  newPayingCompanies: { min: 0, max: 1_000_000, fallback: 0 },
} as const

export type AssumptionKey = keyof typeof ASSUMPTION_LIMITS
export type Assumptions = Record<AssumptionKey, number>

export interface MarketTier {
  companies: number
  /** Ingreso anual si todas pagaran el plan. */
  annualUsd: number
}

export interface Economics {
  tam: MarketTier
  sam: MarketTier
  som: MarketTier
  /** `null` cuando falta el dato que lo define: nunca un infinito inventado. */
  ltvUsd: number | null
  cacUsd: number | null
  ltvToCac: number | null
  paybackMonths: number | null
}

const KEYS = Object.keys(ASSUMPTION_LIMITS) as AssumptionKey[]

export function cleanAssumptions(input: unknown): Assumptions {
  const raw = (input ?? {}) as Record<string, unknown>
  const out = {} as Assumptions
  for (const key of KEYS) {
    const { min, max, fallback } = ASSUMPTION_LIMITS[key]
    const value = raw[key]
    out[key] =
      typeof value === 'number' && Number.isFinite(value)
        ? Math.min(Math.max(value, min), max)
        : fallback
  }
  return out
}

export function computeEconomics(
  assumptions: Assumptions,
  companies: number = MARKET_SOURCE.companies,
): Economics {
  const a = assumptions
  const tier = (count: number): MarketTier => ({
    companies: Math.round(count),
    annualUsd: Math.round(count) * a.monthlyPriceUsd * 12,
  })
  const hiring = companies * (a.hiringSharePct / 100)
  const monthlyMargin = a.monthlyPriceUsd * (a.grossMarginPct / 100)
  const ltvUsd =
    a.monthlyChurnPct > 0 ? monthlyMargin / (a.monthlyChurnPct / 100) : null
  const cacUsd =
    a.newPayingCompanies > 0
      ? a.acquisitionSpendUsd / a.newPayingCompanies
      : null
  return {
    tam: tier(companies),
    sam: tier(hiring),
    som: tier(hiring * (a.reachSharePct / 100)),
    ltvUsd,
    cacUsd,
    ltvToCac: ltvUsd !== null && cacUsd ? ltvUsd / cacUsd : null,
    paybackMonths:
      cacUsd !== null && monthlyMargin > 0 ? cacUsd / monthlyMargin : null,
  }
}

export function loadAssumptions(): Assumptions {
  const row = db()
    .query<{ data: string }, []>(
      'SELECT data FROM economics_assumptions WHERE id = 1',
    )
    .get()
  try {
    return cleanAssumptions(row ? JSON.parse(row.data) : {})
  } catch {
    return cleanAssumptions({})
  }
}

export function saveAssumptions(input: unknown): Assumptions {
  const clean = cleanAssumptions(input)
  db()
    .query(
      `INSERT INTO economics_assumptions (id, data) VALUES (1, ?)
       ON CONFLICT (id) DO UPDATE SET data = excluded.data`,
    )
    .run(JSON.stringify(clean))
  return clean
}

/** Lo que sale de la base, contado en el momento. Nada por persona. */
export interface Measured {
  registeredCompanies: number
  proCompanies: number
  premiumUsers: number
  /** Si alguna vez entró un pago: recién ahí las altas son un dato. */
  hasPayments: boolean
  payingCustomers: number
  newPayingCustomers: number
  revenueUyu: number
  revenueUsd: number
  /** Quien pagó hace 30 a 59 días y no volvió a pagar. `null` sin ese grupo. */
  churnPct: number | null
}

const daysAgo = (now: Date, days: number): string =>
  new Date(now.getTime() - days * 86_400_000).toISOString().slice(0, 10)

/** Las ventas de los dos destacados. El cliente es el servicio o la empresa,
 * con el tipo adelante para que un mismo id no se cuente como uno solo. */
const SALES = `(SELECT 'service:' || service_id AS customer, day, amount_value,
    currency, status
    FROM payment_orders
  UNION ALL
  SELECT 'company:' || company_id, day, amount_value, currency, status
    FROM offer_orders)`

export function measureBusiness(now: Date = new Date()): Measured {
  const today = daysAgo(now, 0)
  /* Ventana de 30 días con hoy adentro, y la de 30 anterior. */
  const since = daysAgo(now, 29)
  const before = daysAgo(now, 59)
  const count = (sql: string, ...params: string[]): number =>
    db()
      .query<{ n: number }, string[]>(sql)
      .get(...params)?.n ?? 0

  const revenue = (currency: string): number =>
    count(
      `SELECT COALESCE(SUM(amount_value), 0) AS n FROM ${SALES}
        WHERE status = 'paid' AND currency = ? AND day >= ?`,
      currency,
      since,
    )
  const previous = count(
    `SELECT COUNT(DISTINCT customer) AS n FROM ${SALES}
      WHERE status = 'paid' AND day >= ? AND day < ?`,
    before,
    since,
  )
  const lost = count(
    `SELECT COUNT(DISTINCT customer) AS n FROM ${SALES}
      WHERE status = 'paid' AND day >= ? AND day < ?
        AND customer NOT IN (SELECT customer FROM ${SALES}
                                WHERE status = 'paid' AND day >= ?)`,
    before,
    since,
    since,
  )

  return {
    registeredCompanies: count(
      'SELECT COUNT(DISTINCT company_id) AS n FROM company_accounts',
    ),
    proCompanies: count(
      'SELECT COUNT(*) AS n FROM company_ai WHERE plan_until >= ?',
      today,
    ),
    premiumUsers: count(
      'SELECT COUNT(*) AS n FROM user_plans WHERE plan_until >= ?',
      today,
    ),
    hasPayments:
      count(`SELECT COUNT(*) AS n FROM ${SALES} WHERE status = 'paid'`) > 0,
    payingCustomers: count(
      `SELECT COUNT(DISTINCT customer) AS n FROM ${SALES}
        WHERE status = 'paid' AND day >= ?`,
      since,
    ),
    newPayingCustomers: count(
      `SELECT COUNT(*) AS n FROM (SELECT MIN(day) AS first FROM ${SALES}
        WHERE status = 'paid' GROUP BY customer) WHERE first >= ?`,
      since,
    ),
    revenueUyu: revenue('UYU'),
    revenueUsd: revenue('USD'),
    churnPct: previous > 0 ? (lost / previous) * 100 : null,
  }
}

export function economicsReport(
  assumptions = loadAssumptions(),
  now: Date = new Date(),
) {
  const measured = measureBusiness(now)
  /* El dato medido le gana al supuesto; lo guardado no se pisa. */
  const fromData: Partial<Assumptions> = {}
  if (measured.hasPayments)
    fromData.newPayingCompanies = measured.newPayingCustomers
  if (measured.churnPct) fromData.monthlyChurnPct = measured.churnPct
  return {
    source: MARKET_SOURCE,
    assumptions,
    fromData,
    measured,
    ...computeEconomics({ ...assumptions, ...fromData }),
  }
}
