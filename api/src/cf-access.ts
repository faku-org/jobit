import type { Result } from './types.ts'

/**
 * Verificación del JWT de Cloudflare Access, en el origen.
 *
 * Cloudflare pone la aplicación de Access delante de `/admin` y
 * `/api/admin`; si el pedido pasa, el edge agrega la cabecera
 * `Cf-Access-Jwt-Assertion` (un JWT RS256). Acá se vuelve a verificar
 * (defensa en profundidad): ninguna ruta de `/api/admin` contesta sin un
 * JWT válido de la aplicación configurada, haya o no pasado por el edge.
 *
 * Configuración por entorno:
 * - `CF_ACCESS_TEAM_DOMAIN`: el dominio del equipo (`<team>.cloudflareaccess.com`,
 *   con o sin `https://`). No es secreto: sale en el log de arranque.
 * - `CF_ACCESS_AUD`: el tag Audience de la aplicación (secreto a estos efectos:
 *   nunca se imprime). Acepta una lista separada por comas.
 *
 * Las dos juntas encienden la verificación; las dos vacías la apagan
 * (desarrollo local); una sola es un error de configuración y cierra todo:
 * `/api/admin` contesta 403 siempre, sin importar el JWT.
 *
 * Zero Data Policy: el token, el email y cualquier identidad del JWT no se
 * guardan ni se loguean. Los errores son genéricos.
 */

export type CfAccessConfig =
  | { mode: 'off' }
  | { mode: 'on'; teamDomain: string; audiences: readonly string[] }
  | { mode: 'misconfigured' }

const CLOCK_SKEW_SECONDS = 60
const JWKS_CACHE_MS = 60 * 60_000
const REFETCH_MIN_INTERVAL_MS = 60_000

/** El mensaje único de rechazo: no dice qué falló ni qué identidad traía. */
const REJECTED = 'acceso restringido'

const normalizeTeamDomain = (raw: string): string | null => {
  const domain = raw
    .trim()
    .replace(/^https?:\/\//i, '')
    .split('/')[0]
    ?.trim()
    .toLowerCase()
  if (!domain) return null
  // Etiquetas DNS válidas, al menos dos: `<team>.cloudflareaccess.com`.
  return /^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]*[a-z0-9])?)+$/.test(
    domain,
  )
    ? domain
    : null
}

/** La configuración se lee en cada llamada: el entorno manda y cambia sin
 * reiniciar el módulo (tests incluidos). */
export function cfAccessConfig(
  env: Record<string, string | undefined> = process.env,
): CfAccessConfig {
  const teamRaw = (env.CF_ACCESS_TEAM_DOMAIN ?? '').trim()
  const audiences = (env.CF_ACCESS_AUD ?? '')
    .split(',')
    .map((aud) => aud.trim())
    .filter(Boolean)
  if (!teamRaw && audiences.length === 0 && !(env.CF_ACCESS_AUD ?? '').trim()) {
    return { mode: 'off' }
  }
  const teamDomain = normalizeTeamDomain(teamRaw)
  if (!teamDomain || audiences.length === 0) return { mode: 'misconfigured' }
  return { mode: 'on', teamDomain, audiences }
}

/** Apagado solo con las dos vacías; mal configurado también bloquea. */
export const cfAccessEnforced = (
  config: CfAccessConfig = cfAccessConfig(),
): boolean => config.mode !== 'off'

/**
 * La línea de arranque, siempre impresa (no depende de `LOG_LEVEL`): dice
 * cuál de los tres estados quedó, con el dominio del equipo si está
 * verificado. La audiencia nunca sale.
 */
export function cfAccessStartupLine(
  config: CfAccessConfig = cfAccessConfig(),
): string {
  if (config.mode === 'on') {
    return `admin: Cloudflare Access verificado (${config.teamDomain})`
  }
  if (config.mode === 'misconfigured') {
    return 'admin: Cloudflare Access mal configurado, /api/admin cerrado'
  }
  return 'admin: sin Cloudflare Access (CF_ACCESS_* vacías)'
}

const decodeBase64Url = (part: string): Uint8Array | null => {
  if (!/^[A-Za-z0-9_-]+$/.test(part)) return null
  try {
    return new Uint8Array(Buffer.from(part, 'base64url'))
  } catch {
    return null
  }
}

const decodeJsonPart = (part: string): Record<string, unknown> | null => {
  const bytes = decodeBase64Url(part)
  if (!bytes) return null
  try {
    const parsed: unknown = JSON.parse(new TextDecoder().decode(bytes))
    return parsed !== null &&
      typeof parsed === 'object' &&
      !Array.isArray(parsed)
      ? (parsed as Record<string, unknown>)
      : null
  } catch {
    return null
  }
}

/* --- JWKS: caché en memoria, un fetch al vencer o ante un `kid` nuevo ----- */

interface JwksCache {
  keys: Map<string, CryptoKey>
  fetchedAt: number
}

let cache: JwksCache | null = null
/** Último refetch por `kid` desconocido: como máximo uno por minuto. La
 * primera carga (caché vacía o vencida) no es un refetch y no cuenta acá. */
let lastRefetchAt = 0
let inflight: Promise<Map<string, CryptoKey> | null> | null = null

/** Vacia la caché del JWKS. Para tests: cada escenario arranca en frío. */
export function resetCfAccessCache(): void {
  cache = null
  lastRefetchAt = 0
  inflight = null
}

async function fetchKeys(
  teamDomain: string,
): Promise<Map<string, CryptoKey> | null> {
  if (inflight) return inflight
  inflight = (async () => {
    try {
      const response = await fetch(`https://${teamDomain}/cdn-cgi/access/certs`)
      if (!response.ok) return null
      const body: unknown = await response.json()
      const keys =
        body !== null && typeof body === 'object' && !Array.isArray(body)
          ? (body as { keys?: unknown }).keys
          : undefined
      if (!Array.isArray(keys)) return null
      const imported = new Map<string, CryptoKey>()
      for (const entry of keys) {
        if (
          entry === null ||
          typeof entry !== 'object' ||
          Array.isArray(entry)
        ) {
          continue
        }
        const jwk = entry as { kid?: unknown; kty?: unknown }
        if (typeof jwk.kid !== 'string' || jwk.kid === '') continue
        if (jwk.kty !== undefined && jwk.kty !== 'RSA') continue
        try {
          const key = await crypto.subtle.importKey(
            'jwk',
            jwk as Extract<
              Parameters<typeof crypto.subtle.importKey>[1],
              { kty?: string | undefined }
            >,
            { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' },
            false,
            ['verify'],
          )
          imported.set(jwk.kid, key)
        } catch {
          // Una clave que no importa no sirve para verificar: se saltea.
        }
      }
      cache = { keys: imported, fetchedAt: Date.now() }
      return imported
    } catch {
      // Sin JWKS no hay verificación posible: el llamador rechaza.
      return null
    } finally {
      inflight = null
    }
  })()
  return inflight
}

async function keyForKid(
  kid: string,
  teamDomain: string,
): Promise<CryptoKey | null> {
  const now = Date.now()
  if (cache && now - cache.fetchedAt < JWKS_CACHE_MS) {
    const hit = cache.keys.get(kid)
    if (hit) return hit
    // `kid` desconocido con la caché fresca: rotación de claves. Se busca de
    // nuevo una sola vez, y como mucho un refetch por minuto.
    if (now - lastRefetchAt < REFETCH_MIN_INTERVAL_MS) return null
    lastRefetchAt = now
    const refreshed = await fetchKeys(teamDomain)
    return refreshed?.get(kid) ?? null
  }
  const fetched = await fetchKeys(teamDomain)
  return fetched?.get(kid) ?? null
}

/* --- Verificación --------------------------------------------------------- */

const rejected = (): Result<true> => ({ ok: false, error: REJECTED })

const isFiniteNumber = (value: unknown): value is number =>
  typeof value === 'number' && Number.isFinite(value)

/**
 * Verifica un JWT de Access contra el JWKS del equipo. Con la verificación
 * apagada contesta ok sin mirar el token; mal configurado, rechaza todo.
 */
export async function verifyCfAccessToken(
  token: string,
  config: CfAccessConfig = cfAccessConfig(),
): Promise<Result<true>> {
  if (config.mode === 'off') return { ok: true, value: true }
  if (config.mode === 'misconfigured') return rejected()

  const parts = token.split('.')
  if (parts.length !== 3 || parts.some((part) => part === '')) {
    return rejected()
  }
  const [headerPart, payloadPart, signaturePart] = parts as [
    string,
    string,
    string,
  ]
  const header = decodeJsonPart(headerPart)
  const payload = decodeJsonPart(payloadPart)
  const signature = decodeBase64Url(signaturePart)
  if (!header || !payload || !signature) return rejected()

  if (header.alg !== 'RS256') return rejected()
  const kid = header.kid
  if (typeof kid !== 'string' || kid === '') return rejected()

  const key = await keyForKid(kid, config.teamDomain)
  if (!key) return rejected()

  let signatureValid = false
  try {
    signatureValid = await crypto.subtle.verify(
      { name: 'RSASSA-PKCS1-v1_5' },
      key,
      signature,
      new TextEncoder().encode(`${headerPart}.${payloadPart}`),
    )
  } catch {
    return rejected()
  }
  if (!signatureValid) return rejected()

  if (payload.iss !== `https://${config.teamDomain}`) return rejected()

  const aud = payload.aud
  const audiences =
    typeof aud === 'string'
      ? [aud]
      : Array.isArray(aud)
        ? aud.filter((entry): entry is string => typeof entry === 'string')
        : []
  if (!audiences.some((entry) => config.audiences.includes(entry))) {
    return rejected()
  }

  const now = Math.floor(Date.now() / 1000)
  if (!isFiniteNumber(payload.exp) || payload.exp <= now) return rejected()
  // `nbf`/`iat` en el futuro rechazan, con 60 s de tolerancia de reloj.
  if (isFiniteNumber(payload.nbf) && payload.nbf > now + CLOCK_SKEW_SECONDS) {
    return rejected()
  }
  if (isFiniteNumber(payload.iat) && payload.iat > now + CLOCK_SKEW_SECONDS) {
    return rejected()
  }
  if (
    ('nbf' in payload && !isFiniteNumber(payload.nbf)) ||
    ('iat' in payload && !isFiniteNumber(payload.iat))
  ) {
    return rejected()
  }
  return { ok: true, value: true }
}

const tokenFromCookieHeader = (header: string | null): string | undefined => {
  if (!header) return undefined
  for (const pair of header.split(';')) {
    const trimmed = pair.trim()
    if (!trimmed.startsWith('CF_Authorization=')) continue
    const raw = trimmed.slice('CF_Authorization='.length)
    if (raw === '') return undefined
    try {
      return decodeURIComponent(raw)
    } catch {
      return raw
    }
  }
  return undefined
}

/**
 * La puerta de `/api/admin`: con la verificación apagada deja pasar; con
 * cualquier problema (sin token, firma, audiencia, emisor, vencimiento o
 * JWKS inalcanzable) rechaza. El token viene de la cabecera
 * `cf-access-jwt-assertion` o, si falta, de la cookie `CF_Authorization`.
 */
export async function verifyCfAccess(
  request: Request,
  config: CfAccessConfig = cfAccessConfig(),
): Promise<Result<true>> {
  if (config.mode === 'off') return { ok: true, value: true }
  if (config.mode === 'misconfigured') return rejected()
  const token =
    request.headers.get('cf-access-jwt-assertion') ??
    tokenFromCookieHeader(request.headers.get('cookie'))
  if (!token) return rejected()
  return verifyCfAccessToken(token, config)
}
