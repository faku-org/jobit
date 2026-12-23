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
 * Las únicas rutas públicas de un solo tramo bajo `/api/empresas/`, tal como
 * están registradas en la app: la ficha de una empresa. Solo lo que está en
 * esta lista recibe ETag ahí abajo; del resto se parte de la base de que es
 * privado. El test de `http-cache.test.ts` recorre las rutas GET de la app y
 * falla si aparece una que no esté ni acá ni en el conjunto privado, así una
 * ruta nueva nunca queda en caché sin que nadie lo decida.
 */
export const PUBLIC_EMPRESAS_ROUTES: readonly string[] = [
  'GET /api/empresas/:slug',
]

/** De una ruta registrada (`GET /api/empresas/:slug`) a su patrón de path. */
const routePattern = (route: string): RegExp => {
  const path = route.slice(route.indexOf(' ') + 1)
  const escaped = path.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  return new RegExp(`^${escaped.replace(/:[^/]+/g, '[^/]+')}$`)
}

const PUBLIC_EMPRESAS = PUBLIC_EMPRESAS_ROUTES.filter((route) =>
  route.startsWith('GET '),
).map(routePattern)

/**
 * Los primeros tramos privados conocidos bajo `/api/empresas/`: el panel, la
 * cuenta y todo lo que escribe. Una ficha pública (`:slug`) solo se cachea si
 * su tramo no está acá, porque las rutas estáticas del panel le ganan al
 * parámetro `:slug` en el router.
 */
export const PRIVATE_EMPRESAS_SEGMENTS = new Set([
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

/** Nombre histórico del conjunto privado; se conserva para quien ya lo importa. */
export const PANEL = PRIVATE_EMPRESAS_SEGMENTS

const PUBLIC = [
  /^\/api\/jobs$/,
  /^\/api\/jobs\/[^/]+$/,
  /^\/api\/search$/,
  /^\/api\/offers\/[^/]+\/similar$/,
  /^\/api\/meta$/,
  /^\/api\/content$/,
  /^\/api\/market$/,
  /^\/api\/market\/history$/,
  /^\/api\/indicators\/rates$/,
  /^\/api\/empresas$/,
]

export function isCacheable(path: string): boolean {
  if (PUBLIC.some((pattern) => pattern.test(path))) return true
  const segment = /^\/api\/empresas\/([^/]+)$/.exec(path)?.[1]
  if (segment === undefined || PRIVATE_EMPRESAS_SEGMENTS.has(segment))
    return false
  return PUBLIC_EMPRESAS.some((pattern) => pattern.test(path))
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
