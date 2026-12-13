import { ElysiaCustomStatusResponse } from 'elysia'

/**
 * Caché HTTP de las lecturas públicas.
 *
 * El servidor ya guarda el feed armado en memoria (`feed.ts`, `store.ts`); lo
 * que faltaba era no mandar de nuevo los mismos bytes. Cada respuesta pública
 * lleva un ETag y `private, no-cache`: el navegador la guarda, pregunta con
 * `If-None-Match` y, si nada cambió, recibe un 304 vacío. Ofertas, mercado y
 * fichas se ven siempre al día, y el tablero no se baja entero en cada vuelta.
 *
 * `private` y no `public` porque las consultas pueden llevar en la URL las
 * señales del perfil (`rank_*`): ningún caché compartido las tiene que guardar.
 */

/**
 * Los primeros tramos de las rutas del panel que cuelgan de `/api/empresas/`
 * y no son fichas públicas. Un test recorre las rutas de la app y falla si
 * aparece uno nuevo que no esté acá, así ninguna ruta privada queda en caché
 * sin que nadie lo decida.
 */
export const PANEL = new Set([
  'session',
  'verify',
  'emails',
  'members',
  'metrics',
  'metrics.csv',
  'metrics.xlsx',
  'alerts',
  'offers',
  'me',
  'media',
  'ai',
  'auth',
  'applications',
])

const PUBLIC = [
  /^\/api\/jobs$/,
  /^\/api\/jobs\/[^/]+$/,
  /^\/api\/search$/,
  /^\/api\/offers\/[^/]+\/similar$/,
  /^\/api\/meta$/,
  /^\/api\/content$/,
  /^\/api\/market$/,
  /^\/api\/market\/history$/,
  /^\/api\/empresas$/,
]

export function isCacheable(path: string): boolean {
  if (PUBLIC.some((pattern) => pattern.test(path))) return true
  const slug = /^\/api\/empresas\/([^/]+)$/.exec(path)?.[1]
  return slug !== undefined && !PANEL.has(slug)
}

export const etagOf = (body: string): string =>
  `W/"${Bun.hash(body).toString(36)}"`

/** `If-None-Match` puede traer varias etiquetas, o `*`. */
export function matches(header: string | null, etag: string): boolean {
  if (!header) return false
  if (header.trim() === '*') return true
  const bare = etag.replace(/^W\//, '')
  return header
    .split(',')
    .map((tag) => tag.trim().replace(/^W\//, ''))
    .includes(bare)
}

interface Context {
  request: Request
  path: string
  response: unknown
  set: { status?: number | string; headers: Record<string, unknown> }
}

/**
 * Para `mapResponse`: devuelve la respuesta final con ETag, o nada para dejar
 * que Elysia siga como siempre (otras rutas, errores, texto, archivos).
 */
export function withEtag({ request, path, response, set }: Context) {
  if (request.method !== 'GET' || !isCacheable(path)) return
  if (set.status !== undefined && set.status !== 200) return
  if (
    response === null ||
    typeof response !== 'object' ||
    response instanceof Response ||
    response instanceof ElysiaCustomStatusResponse ||
    response instanceof Blob
  )
    return

  const body = JSON.stringify(response)
  const etag = etagOf(body)
  const headers = new Headers()
  for (const [name, value] of Object.entries(set.headers)) {
    if (value !== undefined && value !== null) headers.set(name, String(value))
  }
  headers.set('etag', etag)
  headers.set('cache-control', 'private, no-cache')
  headers.set('vary', 'accept')

  if (matches(request.headers.get('if-none-match'), etag)) {
    return new Response(null, { status: 304, headers })
  }
  headers.set('content-type', 'application/json; charset=utf-8')
  return new Response(body, { status: 200, headers })
}
