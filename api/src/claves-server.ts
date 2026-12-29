/**
 * jobit-claves: el único proceso que tiene la clave de cifrado (docs/claves.md).
 * La API le pide un dato por pedido, con tope por tipo y registro.
 *
 * Sin imports del repo a propósito: `cambiar.sh --claves` copia este archivo solo
 * a `/usr/local/lib/jobit-claves/`, de root, y el deploy no lo actualiza.
 */
import { readFileSync, rmSync } from 'node:fs'

/** Datos descifrados por tipo: por hora y por día. */
export const LIMITS = {
  postulacion: [2000, 8000],
  sync: [1000, 5000],
  email: [100, 500],
  totp: [200, 1000],
  ia: [600, 2000],
} as const satisfies Record<string, readonly [number, number]>

export type Kind = keyof typeof LIMITS
type Limits = Record<Kind, readonly [number, number]>

const IV_BYTES = 12
const HOUR = 3_600_000
const DAY = 24 * HOUR

/** El mismo formato que `decodeSecretKey` de `crypto.ts`. */
function decodeKey(text: string): Uint8Array<ArrayBuffer> | null {
  const trimmed = text.trim()
  if (/^[0-9a-fA-F]{64}$/.test(trimmed))
    return new Uint8Array(Buffer.from(trimmed, 'hex'))
  const bytes = Buffer.from(
    trimmed.replace(/-/g, '+').replace(/_/g, '/'),
    'base64',
  )
  return bytes.length === 32 ? new Uint8Array(bytes) : null
}

export async function createHandler(
  keyText: string,
  limits: Limits = LIMITS,
  log: (line: string) => void = (line) => console.log(line),
  now: () => number = Date.now,
) {
  const raw = decodeKey(keyText)
  if (!raw) throw new Error('la clave de cifrado no es válida')
  const key = await crypto.subtle.importKey('raw', raw, 'AES-GCM', false, [
    'encrypt',
    'decrypt',
  ])

  /** Ventanas fijas: cuántos se pidieron en la hora y el día en curso. */
  const used = new Map<string, number>()
  const take = (kind: Kind): boolean => {
    const at = now()
    const hour = `${kind}:h${Math.floor(at / HOUR)}`
    const day = `${kind}:d${Math.floor(at / DAY)}`
    const inHour = used.get(hour) ?? 0
    const inDay = used.get(day) ?? 0
    if (inHour >= limits[kind][0] || inDay >= limits[kind][1]) return false
    if (used.size > 100) used.clear()
    used.set(hour, inHour + 1)
    used.set(day, inDay + 1)
    return true
  }

  /** Para el resumen por hora: solo cantidades, nunca de quién. */
  const counts: Partial<Record<Kind, number>> = {}
  const summary = (): void => {
    const line = Object.entries(counts)
      .map(([kind, total]) => `${kind}=${total}`)
      .join(' ')
    if (line) log(`[claves] descifrados desde el último resumen: ${line}`)
    for (const kind of Object.keys(counts)) delete counts[kind as Kind]
  }

  const open = async (value: string): Promise<string | null> => {
    const bytes = Buffer.from(value, 'base64url')
    if (bytes.length <= IV_BYTES) return null
    try {
      const plain = await crypto.subtle.decrypt(
        { name: 'AES-GCM', iv: bytes.subarray(0, IV_BYTES) },
        key,
        bytes.subarray(IV_BYTES),
      )
      return new TextDecoder().decode(plain)
    } catch {
      return null
    }
  }

  const reply = (body: object, status = 200): Response =>
    Response.json(body, { status })

  const fetch = async (request: Request): Promise<Response> => {
    const path = new URL(request.url).pathname
    if (request.method === 'GET' && path === '/salud') return reply({})
    if (request.method !== 'POST') return reply({ error: 'no existe' }, 404)

    const body = (await request.json().catch(() => null)) as {
      tipo?: unknown
      dato?: unknown
    } | null
    const data = body?.dato
    if (typeof data !== 'string') return reply({ error: 'falta el dato' }, 400)

    if (path === '/cifrar') {
      const iv = crypto.getRandomValues(new Uint8Array(IV_BYTES))
      const cipher = await crypto.subtle.encrypt(
        { name: 'AES-GCM', iv },
        key,
        new TextEncoder().encode(data),
      )
      return reply({
        valor: Buffer.concat([iv, new Uint8Array(cipher)]).toString(
          'base64url',
        ),
      })
    }
    // Dice si un dato se puede descifrar, sin devolverlo: no gasta tope.
    if (path === '/comprobar') return reply({ ok: (await open(data)) !== null })
    if (path !== '/descifrar') return reply({ error: 'no existe' }, 404)

    const kind = body?.tipo
    if (typeof kind !== 'string' || !Object.hasOwn(limits, kind)) {
      return reply({ error: 'tipo desconocido' }, 400)
    }
    if (!take(kind as Kind)) {
      log(`[claves] rechazado: tope de ${kind}`)
      return reply({ error: 'tope' }, 429)
    }
    const plain = await open(data)
    if (plain === null) {
      log(`[claves] rechazado: un dato de ${kind} no se pudo descifrar`)
      return reply({ error: 'no se pudo descifrar el dato' }, 422)
    }
    counts[kind as Kind] = (counts[kind as Kind] ?? 0) + 1
    return reply({ valor: plain })
  }

  return { fetch, summary }
}

/** `CLAVES_TOPE_SYNC=10,100` (por hora, por día). Lo pone solo la unidad. */
export function limitsFrom(env: Record<string, string | undefined>): Limits {
  const out: Limits = { ...LIMITS }
  for (const kind of Object.keys(LIMITS) as Kind[]) {
    const found = /^(\d+),(\d+)$/.exec(
      env[`CLAVES_TOPE_${kind.toUpperCase()}`] ?? '',
    )
    if (found) out[kind] = [Number(found[1]), Number(found[2])]
  }
  return out
}

if (import.meta.main) {
  const socket = process.env.CLAVES_SOCKET ?? '/run/jobit-claves/claves.sock'
  const handler = await createHandler(
    readFileSync(
      process.env.CLAVES_KEY_FILE ?? '/var/lib/jobit-claves/secret.key',
      'utf8',
    ),
    limitsFrom(process.env),
  )
  rmSync(socket, { force: true })
  Bun.serve({
    unix: socket,
    fetch: handler.fetch,
    maxRequestBodySize: 8 * 1024 * 1024,
  })
  setInterval(handler.summary, HOUR)
  console.log(`[claves] escuchando en ${socket}`)
}
