import { lookup as dnsLookup } from 'node:dns/promises'
import http from 'node:http'
import https from 'node:https'
import { Elysia, t } from 'elysia'
import {
  type Address,
  BlockedError,
  type Lookup,
  checkUrl,
  publicAddresses,
} from './ssrf.ts'

/**
 * Lector de sitios enlazados (#125): la persona marca un link de su perfil con
 * "que JobIt lo lea" y el navegador le pide a este endpoint que lo lea por ella.
 * Es un proxy y por eso es lo más delicado de la API: sin las defensas de
 * `ssrf.ts` y de acá abajo sería una forma de pedir cualquier cosa desde adentro
 * de la red del servidor.
 *
 * - Cada salto (el pedido y cada redirección) pasa por la misma revisión: URL,
 *   resolución del nombre y descarte de IPs que no son públicas.
 * - La conexión va **a la IP ya revisada**, no al nombre: así un DNS que contesta
 *   distinto la segunda vez (rebinding) no sirve.
 * - A lo sumo `MAX_REDIRECTS` redirecciones, un tope de bytes y un tope de tiempo
 *   para todo el recorrido.
 * - Nada se guarda: ni la URL, ni la página, ni lo extraído. No toca la base ni
 *   el disco, y la respuesta lleva `cache-control: no-store`.
 */
export const MAX_REDIRECTS = 3
export const MAX_BYTES = 256 * 1024
export const TOTAL_TIMEOUT_MS = 8000
const DNS_TIMEOUT_MS = 3000
const MAX_ADDRESSES = 3

export type Failure =
  | 'url'
  | 'scheme'
  | 'credentials'
  | 'port'
  | 'host'
  | 'private'
  | 'redirects'
  | 'status'
  | 'type'
  | 'timeout'
  | 'network'

export interface RawResponse {
  status: number
  headers: Record<string, string>
  body: Uint8Array
}

export interface Hop {
  url: URL
  address: Address
  /** Qué bytes de la respuesta se leen: se decide con los encabezados. */
  wantBody: (status: number, headers: Record<string, string>) => boolean
  signal: AbortSignal
}

/** Lo que se inyecta en las pruebas: el DNS y la conexión. */
export interface Deps {
  lookup: Lookup
  request: (hop: Hop) => Promise<RawResponse>
}

class Failed extends Error {
  constructor(readonly reason: Failure) {
    super(reason)
  }
}

const systemLookup: Lookup = async (hostname) => {
  const found = await dnsLookup(hostname, { all: true, verbatim: true })
  return found.map((entry) => ({
    address: entry.address,
    family: entry.family === 6 ? 6 : 4,
  }))
}

/**
 * Un GET con la conexión fijada a `hop.address`. El nombre se usa para el
 * encabezado `Host` y para el certificado (SNI), la conexión va a la IP.
 * Sin cookies, sin credenciales, sin identificar a quien pidió.
 */
export function pinnedRequest(hop: Hop): Promise<RawResponse> {
  return new Promise((resolve, reject) => {
    const { url, address } = hop
    const client = url.protocol === 'https:' ? https : http
    const chunks: Uint8Array[] = []
    let size = 0

    const request = client.request(
      url,
      {
        method: 'GET',
        agent: false,
        signal: hop.signal,
        headers: {
          accept: 'text/html,application/xhtml+xml',
          'accept-encoding': 'identity',
          'user-agent': 'JobItLinkReader/1 (+https://jobs.wefaber.net)',
        },
        lookup: (_host: string, options: { all?: boolean }, callback: any) =>
          options?.all
            ? callback(null, [address])
            : callback(null, address.address, address.family),
      },
      (response) => {
        const headers: Record<string, string> = {}
        for (const [name, value] of Object.entries(response.headers)) {
          headers[name] = Array.isArray(value)
            ? value.join(', ')
            : (value ?? '')
        }
        const status = response.statusCode ?? 0

        if (!hop.wantBody(status, headers)) {
          response.destroy()
          resolve({ status, headers, body: new Uint8Array(0) })
          return
        }

        const finish = () =>
          resolve({ status, headers, body: join(chunks, size) })
        response.on('data', (chunk: Uint8Array) => {
          const room = MAX_BYTES - size
          if (chunk.length >= room) {
            chunks.push(chunk.subarray(0, room))
            size += room
            response.destroy()
            finish()
            return
          }
          chunks.push(chunk)
          size += chunk.length
        })
        response.on('end', finish)
        response.on('error', () =>
          resolve({ status, headers, body: join(chunks, size) }),
        )
      },
    )
    request.on('error', reject)
    request.end()
  })
}

function join(chunks: Uint8Array[], size: number): Uint8Array {
  const body = new Uint8Array(size)
  let offset = 0
  for (const chunk of chunks) {
    body.set(chunk, offset)
    offset += chunk.length
  }
  return body
}

const isRedirect = (status: number): boolean =>
  status === 301 ||
  status === 302 ||
  status === 303 ||
  status === 307 ||
  status === 308

const isHtml = (headers: Record<string, string>): boolean =>
  /^(?:text\/html|application\/xhtml\+xml)\b/i.test(
    headers['content-type'] ?? '',
  )

async function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Failed('timeout')), ms)
  })
  try {
    return await Promise.race([promise, timeout])
  } finally {
    if (timer) clearTimeout(timer)
  }
}

export interface Page {
  html: string
  /** La URL final, después de las redirecciones. */
  url: string
}

/**
 * Lee una página pública. Lanza `Failed` o `BlockedError` con la razón; `readPage`
 * las junta en un resultado. Cada salto repite la revisión completa.
 */
async function fetchPage(
  raw: string,
  deps: Deps,
  signal: AbortSignal,
  budget: number,
): Promise<Page> {
  let current = raw

  for (let hops = 0; hops <= MAX_REDIRECTS; hops++) {
    const url = checkUrl(current)
    const addresses = (
      await withTimeout(
        publicAddresses(url.hostname, deps.lookup),
        Math.min(DNS_TIMEOUT_MS, budget),
      )
    ).slice(0, MAX_ADDRESSES)

    let response: RawResponse | null = null
    let lastError: unknown
    for (const address of addresses) {
      try {
        response = await deps.request({
          url,
          address,
          signal,
          wantBody: (status, headers) => status === 200 && isHtml(headers),
        })
        break
      } catch (error) {
        if (signal.aborted) throw new Failed('timeout')
        lastError = error
      }
    }
    if (response === null) throw new Failed(lastError ? 'network' : 'host')

    if (isRedirect(response.status)) {
      const location = response.headers.location
      if (!location) throw new Failed('status')
      try {
        current = new URL(location, url).toString()
      } catch {
        throw new BlockedError('url')
      }
      continue
    }

    if (response.status !== 200) throw new Failed('status')
    if (!isHtml(response.headers)) throw new Failed('type')

    return {
      html: new TextDecoder('utf-8', { fatal: false }).decode(response.body),
      url: url.toString(),
    }
  }

  throw new Failed('redirects')
}

export type ReadResult =
  | { ok: true; page: Page }
  | { ok: false; reason: Failure }

export async function readPage(
  raw: string,
  deps: Deps = { lookup: systemLookup, request: pinnedRequest },
  budget: number = TOTAL_TIMEOUT_MS,
): Promise<ReadResult> {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), budget)

  try {
    const page = await Promise.race([
      fetchPage(raw, deps, controller.signal, budget),
      new Promise<never>((_, reject) =>
        controller.signal.addEventListener('abort', () =>
          reject(new Failed('timeout')),
        ),
      ),
    ])
    return { ok: true, page }
  } catch (error) {
    if (error instanceof BlockedError)
      return { ok: false, reason: error.reason }
    if (error instanceof Failed) return { ok: false, reason: error.reason }
    return { ok: false, reason: 'network' }
  } finally {
    clearTimeout(timer)
    controller.abort()
  }
}

/* ── Extracción: de la página a unos pocos campos, nada más ───────────────── */

export interface SiteInfo {
  /** Título de la página. Solo para mostrarle a la persona qué se leyó. */
  title: string
  name: string
  role: string
  summary: string
  city: string
  /** Links http(s) que aparecen en la página, sin repetir. */
  links: string[]
}

const ENTITIES: Record<string, string> = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: ' ',
}

function decode(text: string): string {
  return text.replace(
    /&(#x[0-9a-f]+|#\d+|[a-z]+);/gi,
    (whole, code: string) => {
      if (code.startsWith('#')) {
        const point =
          code[1] === 'x' || code[1] === 'X'
            ? Number.parseInt(code.slice(2), 16)
            : Number.parseInt(code.slice(1), 10)
        return Number.isInteger(point) && point > 0 && point <= 0x10ffff
          ? String.fromCodePoint(point)
          : ' '
      }
      return ENTITIES[code.toLowerCase()] ?? whole
    },
  )
}

const clean = (value: unknown, max: number): string =>
  typeof value === 'string'
    ? decode(value.replace(/<[^>]*>/g, ' '))
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, max)
    : ''

function metas(html: string): Map<string, string> {
  const found = new Map<string, string>()
  for (const tag of html.match(/<meta\b[^>]*>/gi) ?? []) {
    const attribute = (name: string): string | undefined =>
      new RegExp(`\\b${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)')`, 'i')
        .exec(tag)
        ?.slice(1)
        .find((v) => v !== undefined)
    const key = (attribute('property') ?? attribute('name'))?.toLowerCase()
    const content = attribute('content')
    if (key && content !== undefined && !found.has(key)) found.set(key, content)
  }
  return found
}

interface Person {
  name?: unknown
  jobTitle?: unknown
  description?: unknown
  address?: unknown
  sameAs?: unknown
}

function isPerson(node: unknown): node is Person & { '@type': unknown } {
  if (typeof node !== 'object' || node === null) return false
  const type = (node as { '@type'?: unknown })['@type']
  return type === 'Person' || (Array.isArray(type) && type.includes('Person'))
}

function findPerson(node: unknown, depth = 0): Person | null {
  if (depth > 4 || typeof node !== 'object' || node === null) return null
  if (isPerson(node)) return node
  const children = Array.isArray(node)
    ? node
    : Object.values(node as Record<string, unknown>)
  for (const child of children) {
    const found = findPerson(child, depth + 1)
    if (found) return found
  }
  return null
}

function personOf(html: string): Person | null {
  const scripts = html.matchAll(
    /<script\b[^>]*type\s*=\s*["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi,
  )
  for (const script of scripts) {
    try {
      const person = findPerson(JSON.parse(script[1]!))
      if (person) return person
    } catch {
      /* JSON-LD roto: se ignora, no frena la lectura. */
    }
  }
  return null
}

function cityOf(address: unknown): string {
  if (typeof address === 'string') return clean(address, 60)
  if (typeof address !== 'object' || address === null) return ''
  const place = address as Record<string, unknown>
  return clean(place.addressLocality, 60) || clean(place.addressRegion, 60)
}

const webLink = (value: string, base: string): string | null => {
  try {
    const url = new URL(decode(value), base)
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return null
    if (url.username !== '' || url.password !== '') return null
    const text = url.toString()
    return text.length <= 200 ? text : null
  } catch {
    return null
  }
}

const MAX_LINKS = 20

/** De la página a los pocos campos que el perfil sabe usar. Lo demás se descarta. */
export function extractSite(html: string, base: string): SiteInfo {
  const meta = metas(html)
  const person = personOf(html)
  const links: string[] = []
  const add = (value: unknown) => {
    if (typeof value !== 'string' || links.length >= MAX_LINKS) return
    const link = webLink(value, base)
    if (link !== null && !links.includes(link)) links.push(link)
  }

  if (person) {
    for (const value of Array.isArray(person.sameAs)
      ? person.sameAs
      : [person.sameAs]) {
      add(value)
    }
  }
  for (const match of html.matchAll(
    /<a\b[^>]*\bhref\s*=\s*(?:"([^"]*)"|'([^']*)')/gi,
  )) {
    add(match[1] ?? match[2])
  }

  const title = html.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i)?.[1]

  return {
    title: clean(meta.get('og:title') ?? title, 120),
    name: clean(person?.name, 80) || clean(meta.get('author'), 80),
    role: clean(person?.jobTitle, 80),
    summary: clean(
      person?.description ??
        meta.get('og:description') ??
        meta.get('description'),
      300,
    ),
    city: person ? cityOf(person.address) : '',
    links,
  }
}

/** Qué se le cuenta a quien preguntó. Lo que fue pasando adentro no sale. */
const PUBLIC_ERROR: Record<Failure, { status: number; error: string }> = {
  url: { status: 422, error: 'invalid_url' },
  scheme: { status: 422, error: 'invalid_url' },
  credentials: { status: 422, error: 'invalid_url' },
  port: { status: 422, error: 'invalid_url' },
  host: { status: 422, error: 'invalid_url' },
  private: { status: 422, error: 'blocked' },
  redirects: { status: 502, error: 'unreachable' },
  status: { status: 502, error: 'unreachable' },
  type: { status: 502, error: 'not_html' },
  timeout: { status: 504, error: 'timeout' },
  network: { status: 502, error: 'unreachable' },
}

/**
 * `POST` y no `GET`: la URL que la persona quiere leer no tiene por qué quedar
 * en una línea de log ni en un historial. Lleva su propio tope de pedidos en
 * `index.ts`.
 */
export const linkReader = new Elysia().post(
  '/api/link-read',
  async ({ body, set, status }) => {
    set.headers['cache-control'] = 'no-store'
    const result = await readPage(body.url)
    if (!result.ok) {
      const { status: code, error } = PUBLIC_ERROR[result.reason]
      return status(code as 422, { error })
    }
    return { site: extractSite(result.page.html, result.page.url) }
  },
  { body: t.Object({ url: t.String({ minLength: 1, maxLength: 2048 }) }) },
)
