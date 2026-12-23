import { createSign } from 'node:crypto'
import { cache } from './cache.ts'
import type { Result } from './types.ts'

/**
 * Lectura de Google Search Console para el panel de administración: qué
 * consultas llevaron a la gente a JobIt desde Google. Es el único circuito de
 * feedback que tiene el trabajo de contenido, y lo único que la analítica
 * propia no puede ver (las búsquedas que no terminaron en una visita).
 *
 * Es opcional y está apagado por defecto: sin las dos variables no hay llamada
 * a Google ni se pinta nada en el panel. No toca a quien visita el sitio (no
 * suma ningún script ni cookie): lee, con una cuenta de servicio de solo
 * lectura, las consultas agregadas que Google ya tiene, y las muestra solo al
 * admin. No se guarda nada de lo que devuelve, salvo seis horas de caché.
 *
 *   GSC_SITE_URL                 `sc-domain:wefaber.net` o `https://jobs.wefaber.net/`
 *   GSC_SERVICE_ACCOUNT_FILE     ruta al JSON de la cuenta de servicio
 *   GSC_SERVICE_ACCOUNT_JSON     el mismo JSON inline (solo para desarrollo)
 */
const SCOPE = 'https://www.googleapis.com/auth/webmasters.readonly'
const TOKEN_URL = 'https://oauth2.googleapis.com/token'
const API = 'https://searchconsole.googleapis.com/webmasters/v3/sites'
const CACHE_SECONDS = 6 * 60 * 60
const ROW_LIMIT = 25

export interface ServiceAccount {
  client_email: string
  private_key: string
}

export interface QueryRow {
  query: string
  clicks: number
  impressions: number
  ctr: number
  position: number
}

export interface PageRow {
  page: string
  clicks: number
  impressions: number
  ctr: number
  position: number
}

export interface SearchReport {
  enabled: true
  site: string
  from: string
  to: string
  /** Totales de las consultas de arriba (no de todas las de la propiedad). */
  totals: { clicks: number; impressions: number }
  rows: QueryRow[]
  /** Las páginas con más impresiones, en la misma ventana. */
  pages: PageRow[]
}

const siteUrl = (): string => (process.env.GSC_SITE_URL ?? '').trim()

async function readAccount(): Promise<ServiceAccount | null> {
  let raw = (process.env.GSC_SERVICE_ACCOUNT_JSON ?? '').trim()
  const file = (process.env.GSC_SERVICE_ACCOUNT_FILE ?? '').trim()
  if (!raw && file) {
    try {
      raw = await Bun.file(file).text()
    } catch {
      return null
    }
  }
  if (!raw) return null

  try {
    const parsed = JSON.parse(raw) as Partial<ServiceAccount>
    return typeof parsed.client_email === 'string' &&
      typeof parsed.private_key === 'string'
      ? { client_email: parsed.client_email, private_key: parsed.private_key }
      : null
  } catch {
    return null
  }
}

/** Prendido solo con el sitio y alguna forma de la clave. */
export function searchConsoleConfigured(): boolean {
  return (
    siteUrl() !== '' &&
    ((process.env.GSC_SERVICE_ACCOUNT_JSON ?? '').trim() !== '' ||
      (process.env.GSC_SERVICE_ACCOUNT_FILE ?? '').trim() !== '')
  )
}

const b64url = (value: string | Buffer): string =>
  Buffer.from(value).toString('base64url')

/** El JWT que Google cambia por un token de acceso (RS256, una hora). */
export function signAssertion(
  account: ServiceAccount,
  now: Date = new Date(),
): string {
  const issued = Math.floor(now.getTime() / 1000)
  const head = b64url(JSON.stringify({ alg: 'RS256', typ: 'JWT' }))
  const claims = b64url(
    JSON.stringify({
      iss: account.client_email,
      scope: SCOPE,
      aud: TOKEN_URL,
      iat: issued,
      exp: issued + 3600,
    }),
  )
  const signature = createSign('RSA-SHA256')
    .update(`${head}.${claims}`)
    .sign(account.private_key)
  return `${head}.${claims}.${b64url(signature)}`
}

async function accessToken(
  account: ServiceAccount,
  fetcher: typeof fetch,
): Promise<Result<string>> {
  const response = await fetcher(TOKEN_URL, {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion: signAssertion(account),
    }),
    signal: AbortSignal.timeout(10_000),
  })
  if (!response.ok) {
    return { ok: false, error: `Google rechazó la cuenta (${response.status})` }
  }
  const payload = (await response.json()) as { access_token?: unknown }
  return typeof payload.access_token === 'string'
    ? { ok: true, value: payload.access_token }
    : { ok: false, error: 'Google no devolvió un token' }
}

const isoDay = (date: Date): string => date.toISOString().slice(0, 10)

/** Search Console publica con dos o tres días de atraso: el rango termina ahí. */
export function rangeOf(
  days: number,
  now: Date = new Date(),
): { from: string; to: string } {
  const end = new Date(now.getTime() - 3 * 86_400_000)
  const start = new Date(end.getTime() - (days - 1) * 86_400_000)
  return { from: isoDay(start), to: isoDay(end) }
}

interface DimensionRow {
  key: string
  clicks: number
  impressions: number
  ctr: number
  position: number
}

function parseDimensionRows(raw: unknown): DimensionRow[] {
  const rows = (raw as { rows?: unknown })?.rows
  if (!Array.isArray(rows)) return []

  return rows.flatMap((row): DimensionRow[] => {
    const entry = row as {
      keys?: unknown
      clicks?: unknown
      impressions?: unknown
      ctr?: unknown
      position?: unknown
    }
    const key = Array.isArray(entry.keys) ? entry.keys[0] : undefined
    if (typeof key !== 'string') return []
    return [
      {
        key,
        clicks: Number(entry.clicks) || 0,
        impressions: Number(entry.impressions) || 0,
        ctr: Number(entry.ctr) || 0,
        position: Number(entry.position) || 0,
      },
    ]
  })
}

export function parseRows(raw: unknown): QueryRow[] {
  return parseDimensionRows(raw).map(({ key, ...rest }) => ({
    query: key,
    ...rest,
  }))
}

export function parsePageRows(raw: unknown): PageRow[] {
  return parseDimensionRows(raw).map(({ key, ...rest }) => ({
    page: key,
    ...rest,
  }))
}

/**
 * Las consultas con más impresiones de los últimos `days` días. `null` si no
 * está configurado: quien llama lo traduce a "apagado", no a un error.
 */
export async function searchReport(
  days: number,
  fetcher: typeof fetch = fetch,
): Promise<Result<SearchReport> | null> {
  if (!searchConsoleConfigured()) return null

  const site = siteUrl()
  const { from, to } = rangeOf(days)
  const key = `gsc:${site}:${from}:${to}:v2`

  const hit = await cache().get(key)
  if (hit) return { ok: true, value: JSON.parse(hit) as SearchReport }

  const account = await readAccount()
  if (!account) {
    return { ok: false, error: 'no se pudo leer la cuenta de servicio' }
  }

  try {
    const token = await accessToken(account, fetcher)
    if (!token.ok) return token

    const ask = (dimension: 'query' | 'page'): Promise<Response> =>
      fetcher(`${API}/${encodeURIComponent(site)}/searchAnalytics/query`, {
        method: 'POST',
        headers: {
          authorization: `Bearer ${token.value}`,
          'content-type': 'application/json',
        },
        body: JSON.stringify({
          startDate: from,
          endDate: to,
          dimensions: [dimension],
          rowLimit: ROW_LIMIT,
        }),
        signal: AbortSignal.timeout(15_000),
      })

    const [queryResponse, pageResponse] = await Promise.all([
      ask('query'),
      ask('page'),
    ])
    if (!queryResponse.ok || !pageResponse.ok) {
      const status = !queryResponse.ok
        ? queryResponse.status
        : pageResponse.status
      return {
        ok: false,
        error:
          status === 403
            ? 'la cuenta de servicio no tiene acceso a esa propiedad'
            : `Search Console respondió ${status}`,
      }
    }

    const rows = parseRows(await queryResponse.json())
    const pages = parsePageRows(await pageResponse.json())
    const value: SearchReport = {
      enabled: true,
      site,
      from,
      to,
      totals: {
        clicks: rows.reduce((sum, row) => sum + row.clicks, 0),
        impressions: rows.reduce((sum, row) => sum + row.impressions, 0),
      },
      rows,
      pages,
    }
    await cache().set(key, JSON.stringify(value), CACHE_SECONDS)
    return { ok: true, value }
  } catch (cause) {
    return { ok: false, error: `no se pudo consultar Google: ${String(cause)}` }
  }
}
