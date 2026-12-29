import { resolveTxt } from 'node:dns/promises'
import { askLector, lectorUrl } from './lector-client.ts'

/**
 * La verificación del dominio de la empresa, por registro DNS TXT.
 *
 * El panel muestra un nombre y un valor para cargar en el DNS del dominio; la
 * API consulta ese TXT y, mientras exista, la URL queda verificada. Se vuelve a
 * consultar cada tanto porque un registro se puede borrar: la verificación es
 * un estado vivo, no una marca que se saca una vez y dura para siempre.
 */
export const RECORD_PREFIX = '_jobit'

/** Un resolver colgado no puede colgar el panel: se corta a los pocos segundos. */
const TIMEOUT_MS = 4000

export type TxtResolver = (name: string) => Promise<string[][]>

export function hostnameOf(url: string): string | null {
  if (!url) return null
  try {
    return new URL(url).hostname.toLowerCase()
  } catch {
    return null
  }
}

/**
 * El dominio pelado de un sitio, para comparar dos empresas: minúsculas, sin
 * esquema, sin `www.` y sin ruta. `https://www.Acme.com/carreras/` y
 * `acme.com` son el mismo dominio y tienen que contar como uno solo.
 */
export function websiteDomain(value: string | undefined | null): string {
  const raw = (value ?? '').trim().toLowerCase()
  if (!raw) return ''
  const host = hostnameOf(withScheme(raw)) ?? ''
  return host.replace(/^www\./, '')
}

function withScheme(raw: string): string {
  if (/^https?:\/\//i.test(raw)) return raw
  return `https://${raw}`
}

/**
 * Normaliza lo que alguien escribió como sitio: acepta `empresa.com.uy`,
 * `www.empresa.com.uy/`, `http://…` o `https://…` y devuelve la URL https
 * completa (con http solo si vino http, que es lo que la persona declaró).
 * Lo que no es un dominio `http(s)` —un esquema raro, espacios— no pasa.
 */
export function normalizeWebsite(
  value: string | undefined | null,
): string | null {
  const raw = (value ?? '').trim()
  if (!raw) return ''
  if (/\s/.test(raw)) return null
  /** Un `:` que no abre puerto es un esquema (javascript:, mailto:) y no pasa. */
  if (/^[a-z][a-z0-9+.-]*:(?!\d)/i.test(raw) && !/^https?:\/\//i.test(raw))
    return null

  let url: URL
  try {
    url = new URL(withScheme(raw))
  } catch {
    return null
  }
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return null
  if (!url.hostname || !url.hostname.includes('.')) return null
  return url.toString()
}

/** El sufijo del TXT, para que dos cosas distintas no se confundan. */
export const challengeValue = (token: string): string => `jobit-verify=${token}`

export function challengeName(hostname: string): string {
  return `${RECORD_PREFIX}.${hostname}`
}

export function mintToken(): string {
  return Buffer.from(crypto.getRandomValues(new Uint8Array(16))).toString('hex')
}

async function withTimeout<T>(
  promise: Promise<T>,
  ms = TIMEOUT_MS,
): Promise<T | null> {
  let timer: ReturnType<typeof setTimeout> | undefined
  const timeout = new Promise<null>((resolve) => {
    timer = setTimeout(() => resolve(null), ms)
  })
  try {
    return await Promise.race([promise, timeout])
  } finally {
    if (timer) clearTimeout(timer)
  }
}

/** En contenedores la API no resuelve nombres de afuera: lo hace el lector. */
const systemTxt: TxtResolver = async (name) => {
  if (!lectorUrl()) return resolveTxt(name)
  const read = await askLector<{ records: string[][] }>(
    'txt',
    { name },
    TIMEOUT_MS,
  )
  return read?.records ?? []
}

/**
 * ¿Existe el TXT con el valor esperado? Un dominio que no resuelve, un resolver
 * caído o un registro que no está dan lo mismo: no verificado.
 */
export async function hasRecord(
  hostname: string,
  token: string,
  resolver: TxtResolver = systemTxt,
): Promise<boolean> {
  if (!hostname || !token) return false
  const expected = challengeValue(token)

  let records: string[][]
  try {
    const resolved = await withTimeout(resolver(challengeName(hostname)))
    if (!resolved) return false
    records = resolved
  } catch {
    return false
  }

  /** Cada registro TXT llega partido en trozos de 255 bytes; se unen. */
  return records.some((chunks) => chunks.join('').trim() === expected)
}
