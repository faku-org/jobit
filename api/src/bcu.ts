import {
  BCU_CURRENCIES,
  type CurrencyId,
  type ExchangeRate,
} from '@jobit/worker/business-indicators'
import type { Result } from './types.ts'

/**
 * El tipo de cambio de la sección Emprendedores, del servicio web público del
 * Banco Central. Se pide a lo sumo una vez por hora para todo el mundo y vive
 * en memoria: al BCU le llega un pedido del servidor, nunca nada de quien mira.
 */
const ENDPOINT =
  'https://cotizaciones.bcu.gub.uy/wscotizaciones/servlet/awsbcucotizaciones'

const HOUR_MS = 3_600_000
/** Después de una falla no se insiste en cada visita. */
const RETRY_MS = 300_000
const TIMEOUT_MS = 8_000
/** Fines de semana y feriados solo cotiza la UI: se pide un rango y se toma la
 * última de cada moneda. Diez días cubren Semana de Turismo. */
const RANGE_DAYS = 10

export interface RatesResponse {
  rates: ExchangeRate[]
}

/** El día en Uruguay, AAAA-MM-DD. */
const dayInUruguay = (time: number): string =>
  new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Montevideo',
  }).format(time)

export function ratesEnvelope(now: number): string {
  const items = BCU_CURRENCIES.map(
    ({ code }) => `<cot:item>${code}</cot:item>`,
  ).join('')
  const from = dayInUruguay(now - RANGE_DAYS * 24 * HOUR_MS)
  return `<soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/" xmlns:cot="Cotiza"><soapenv:Body><cot:wsbcucotizaciones.Execute><cot:Entrada><cot:Moneda>${items}</cot:Moneda><cot:FechaDesde>${from}</cot:FechaDesde><cot:FechaHasta>${dayInUruguay(now)}</cot:FechaHasta><cot:Grupo>0</cot:Grupo></cot:Entrada></cot:wsbcucotizaciones.Execute></soapenv:Body></soapenv:Envelope>`
}

const tag = (block: string, name: string): string =>
  new RegExp(`<${name}>\\s*([^<]*?)\\s*</${name}>`).exec(block)?.[1] ?? ''

/** La última cotización de cada moneda, en el orden de `BCU_CURRENCIES`. */
export function parseRates(xml: string): ExchangeRate[] {
  const latest = new Map<CurrencyId, ExchangeRate>()
  const blocks = xml.matchAll(
    /<datoscotizaciones\.dato[^>]*>([\s\S]*?)<\/datoscotizaciones\.dato>/g,
  )
  for (const [, block = ''] of blocks) {
    const code = Number(tag(block, 'Moneda'))
    const currency = BCU_CURRENCIES.find((entry) => entry.code === code)
    const date = tag(block, 'Fecha').slice(0, 10)
    const value = Number(tag(block, 'TCV'))
    if (!currency || !/^\d{4}-\d{2}-\d{2}$/.test(date)) continue
    if (!Number.isFinite(value) || value <= 0) continue
    const known = latest.get(currency.id)
    if (!known || known.date < date)
      latest.set(currency.id, { id: currency.id, value, date })
  }
  return BCU_CURRENCIES.flatMap(({ id }) => latest.get(id) ?? [])
}

export interface RatesReader {
  (): Promise<Result<RatesResponse>>
  /** Lo último que contestó el BCU, sin esperarlo: si hace falta uno nuevo lo
   * pide para la próxima. Vacío hasta la primera respuesta. */
  known: () => ExchangeRate[]
}

type Fetcher = (url: string, init: RequestInit) => Promise<Response>

const UNAVAILABLE = 'el BCU no respondió con las cotizaciones'

/**
 * Un lector con su propia memoria. Si el BCU falla se sigue mostrando lo último
 * que contestó: cada cotización lleva su fecha, así que nunca pasa por actual.
 */
export function createRatesReader(
  fetcher: Fetcher = fetch,
  clock: () => number = Date.now,
): RatesReader {
  let last: ExchangeRate[] | null = null
  let nextAt = 0
  let inFlight: Promise<void> | null = null

  const refresh = async (): Promise<void> => {
    try {
      const response = await fetcher(ENDPOINT, {
        method: 'POST',
        headers: { 'content-type': 'text/xml; charset=utf-8' },
        body: ratesEnvelope(clock()),
        signal: AbortSignal.timeout(TIMEOUT_MS),
      })
      if (!response.ok) throw new Error(`HTTP ${response.status}`)
      const rates = parseRates(await response.text())
      if (rates.length === 0) throw new Error('respuesta sin cotizaciones')
      last = rates
      nextAt = clock() + HOUR_MS
    } catch (cause) {
      console.error(`[jobit] cotizaciones del BCU: ${String(cause)}`)
      nextAt = clock() + RETRY_MS
    }
  }

  const read = async (): Promise<Result<RatesResponse>> => {
    if (clock() >= nextAt) {
      inFlight ??= refresh().finally(() => {
        inFlight = null
      })
      await inFlight
    }
    return last
      ? { ok: true, value: { rates: last } }
      : { ok: false, error: UNAVAILABLE }
  }

  return Object.assign(read, {
    known: () => {
      void read()
      return last ?? []
    },
  })
}

export const exchangeRates = createRatesReader()
