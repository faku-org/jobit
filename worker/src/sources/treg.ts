import {
  type CountryCode,
  countryName,
  readCountryConfig,
} from '../countries.ts'
import { fetchJson } from '../http.ts'
import type { JobStub, Source } from '../types.ts'
import {
  type Board,
  type Mapped,
  type Provider,
  type Row,
  extractRows,
  mapBoardRow,
  isRow,
  mapSearchRow,
  text,
  parseDetail,
} from './treg-map.ts'
const BASE = 'https://treg.to/call'
const DELAY_MS = 800
const DEFAULT_MAX_COST = '0.05'
/** A $0.0015 por fila (Hirebase, el ruteo por defecto) 30 filas entran en el
 * tope por defecto de US$0.05; 50 se pasarían del tope. */
const SEARCH_LIMIT = 30
const SEARCH_MAX_PAGES = 3

/** El mapeo vive en `treg-map.ts`, sin red, para que el navegador use el mismo. */
export * from './treg-map.ts'

export interface TregConfig {
  boards: Board[]
  token: string | null
  search: boolean
  maxCost: string
  /** País configurado (`JOBIT_COUNTRY`, UY por defecto). */
  country: CountryCode
}

const PROVIDERS: readonly string[] = ['greenhouse', 'lever', 'ashby']

type Env = Record<string, string | undefined>

/** 'greenhouse:slug,lever:site' a lista; lo mal formado se descarta. */
export function parseBoards(value: string | undefined): Board[] {
  const boards: Board[] = []
  for (const part of (value ?? '').split(',')) {
    const [provider, id] = part
      .trim()
      .split(':')
      .map((p) => p.trim())
    if (!provider || !id || !PROVIDERS.includes(provider)) continue
    if (!/^[\w.-]+$/.test(id)) continue
    boards.push({ provider: provider as Provider, id })
  }
  return boards
}

export function readConfig(env: Env = process.env): TregConfig {
  const token = (env.JOBIT_TREG_TOKEN ?? '').trim() || null
  const cost = Number((env.JOBIT_TREG_MAX_COST ?? '').trim())
  return {
    boards: parseBoards(env.JOBIT_TREG_BOARDS),
    token,
    // La búsqueda paga sin token no puede andar: se apaga sola.
    search: env.JOBIT_TREG_SEARCH === '1' && token !== null,
    maxCost:
      Number.isFinite(cost) && cost > 0 ? String(cost) : DEFAULT_MAX_COST,
    country: readCountryConfig(env).country,
  }
}

export const tregEnabled = (env: Env = process.env): boolean => {
  const config = readConfig(env)
  return config.boards.length > 0 || config.search
}

// --- recolección -------------------------------------------------------------

/** Lo que collect() ve y fetchDetail() devuelve sin pedir nada de nuevo. */
const rawBySourceId = new Map<string, Row>()

function boardUrl(board: Board): string {
  const id = encodeURIComponent(board.id)
  switch (board.provider) {
    case 'greenhouse':
      return `${BASE}/greenhouse.companies.jobs?board_token=${id}&content=true`
    case 'lever':
      return `${BASE}/lever.postings.list?site=${id}&mode=json`
    case 'ashby':
      return `${BASE}/ashby.companies.jobs?board=${id}`
  }
}

async function collectBoards(
  boards: Board[],
  country: CountryCode,
  onProgress: (message: string) => void,
  into: Map<string, Mapped>,
): Promise<void> {
  for (const board of boards) {
    const payload = await fetchJson<unknown>(boardUrl(board), DELAY_MS)
    const rows = extractRows(payload)
    let kept = 0
    for (const row of rows) {
      const mapped = mapBoardRow(board, row, undefined, country)
      if (mapped) {
        into.set(mapped.stub.source_id, mapped)
        kept++
      }
    }
    onProgress(
      `  ${board.provider}:${board.id}: ${kept}/${rows.length} en ${countryName(country)}`,
    )
  }
}

async function collectSearch(
  config: TregConfig,
  onProgress: (message: string) => void,
  into: Map<string, Mapped>,
): Promise<void> {
  let cursor: string | null = null

  for (let page = 0; page < SEARCH_MAX_PAGES; page++) {
    const body: Record<string, unknown> = {
      // El gateway pide una identidad (title/name/domain); `*` busca cualquier
      // título y el filtro de país del gateway acota al país configurado.
      title: '*',
      country: config.country,
      posted_within_days: 30,
      limit: SEARCH_LIMIT,
      ...(cursor ? { cursor } : {}),
    }
    const payload = await fetchJson<unknown>(
      `${BASE}/treg.companies.jobs.search`,
      DELAY_MS,
      {
        body,
        // Una búsqueda paga que falla no se reintenta: cada intento cuesta.
        retries: 0,
        headers: {
          'X-Treg-Token': config.token ?? '',
          'X-Treg-Route-Max-Cost': config.maxCost,
          'X-Treg-Route-Strict-Filters': '1',
        },
      },
    )
    const output =
      isRow(payload) && isRow(payload.output) ? payload.output : null
    if (!output) break

    const rows = extractRows(output)
    for (const row of rows) {
      const mapped = mapSearchRow(row)
      if (mapped) into.set(mapped.stub.source_id, mapped)
    }
    onProgress(
      `  búsqueda ${config.country} página ${page + 1}: ${rows.length} filas`,
    )

    const next = text(output, 'next_cursor')
    if (!next || rows.length === 0) break
    cursor = next
  }
}

async function collect(
  onProgress: (message: string) => void,
): Promise<JobStub[]> {
  const config = readConfig()
  const found = new Map<string, Mapped>()

  await collectBoards(config.boards, config.country, onProgress, found)
  if (config.search) await collectSearch(config, onProgress, found)

  rawBySourceId.clear()
  for (const [id, mapped] of found) rawBySourceId.set(id, mapped.raw)
  return [...found.values()].map((mapped) => mapped.stub)
}

export const treg: Source = {
  id: 'treg',
  collect,
  // La fila del listado ya trae el detalle: no hay segundo pedido que pagar.
  fetchDetail: async (stub) => rawBySourceId.get(stub.source_id) ?? null,
  parseDetail,
}
