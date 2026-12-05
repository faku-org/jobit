import { isIP } from 'node:net'

/**
 * La defensa SSRF del lector de links (`link-reader.ts`).
 *
 * El servidor va a pedir una URL que escribió una persona cualquiera, así que
 * lo primero es no poder usarlo para llegar adonde esa persona no llega:
 * la red interna, el loopback, los metadatos de la nube. Todo acá es puro (sin
 * red, sin disco): decide si una URL, un host o una IP se pueden pedir.
 *
 * Es una lista de lo permitido, no de lo prohibido: solo `http` y `https`, solo
 * los puertos 80 y 443, y solo IPs de unicast global. Todo lo demás se rechaza.
 */
export type Blocked =
  | 'url'
  | 'scheme'
  | 'credentials'
  | 'port'
  | 'host'
  | 'private'

export class BlockedError extends Error {
  constructor(readonly reason: Blocked) {
    super(reason)
  }
}

const PORTS = new Set(['', '80', '443'])

/** Nombres que nunca son un sitio público, aunque algún DNS los resuelva. */
const RESERVED_SUFFIXES = [
  'localhost',
  'local',
  'internal',
  'localdomain',
  'lan',
  'home',
  'corp',
  'intranet',
  'private',
  'test',
  'invalid',
  'example',
  'onion',
  'arpa',
]

const parseV4 = (text: string): number[] | null => {
  if (isIP(text) !== 4) return null
  return text.split('.').map(Number)
}

/** Las ocho palabras de 16 bits de una IPv6, o null si no es una. */
export function parseV6(text: string): number[] | null {
  let rest = text.toLowerCase()
  if (isIP(rest) !== 6) return null

  const tail = rest.slice(rest.lastIndexOf(':') + 1)
  if (tail.includes('.')) {
    const v4 = parseV4(tail)
    if (v4 === null) return null
    rest =
      rest.slice(0, rest.lastIndexOf(':') + 1) +
      ((v4[0]! << 8) | v4[1]!).toString(16) +
      ':' +
      ((v4[2]! << 8) | v4[3]!).toString(16)
  }

  const halves = rest.split('::')
  const words = (part: string): string[] => (part === '' ? [] : part.split(':'))
  let groups: string[]
  if (halves.length === 2) {
    const left = words(halves[0]!)
    const right = words(halves[1]!)
    groups = [
      ...left,
      ...Array<string>(8 - left.length - right.length).fill('0'),
      ...right,
    ]
  } else {
    groups = words(rest)
  }
  if (groups.length !== 8) return null

  const numbers = groups.map((group) => Number.parseInt(group, 16))
  return numbers.every((n) => Number.isInteger(n) && n >= 0 && n <= 0xffff)
    ? numbers
    : null
}

/** IPv4 de unicast global: afuera lo que es privado, reservado o de documentación. */
export function isPublicV4(octets: number[]): boolean {
  const [a, b, c] = octets as [number, number, number, number]
  if (a === 0 || a === 10 || a === 127) return false
  if (a >= 224) return false
  if (a === 100 && b >= 64 && b <= 127) return false
  if (a === 169 && b === 254) return false
  if (a === 172 && b >= 16 && b <= 31) return false
  if (a === 192 && b === 168) return false
  if (a === 192 && b === 0 && (c === 0 || c === 2)) return false
  if (a === 192 && b === 88 && c === 99) return false
  if (a === 198 && (b === 18 || b === 19)) return false
  if (a === 198 && b === 51 && c === 100) return false
  if (a === 203 && b === 0 && c === 113) return false
  return true
}

const embeddedV4 = (high: number, low: number): number[] => [
  high >> 8,
  high & 0xff,
  low >> 8,
  low & 0xff,
]

/** IPv6 de unicast global (2000::/3), sin las formas que envuelven otra dirección. */
export function isPublicV6(groups: number[]): boolean {
  const g = groups as [
    number,
    number,
    number,
    number,
    number,
    number,
    number,
    number,
  ]
  const allZeroTo = (end: number) => g.slice(0, end).every((n) => n === 0)

  /* ::, ::1, ::a.b.c.d (compatible, en desuso). */
  if (allZeroTo(6)) return false
  /* ::ffff:a.b.c.d: la IPv4 que lleva adentro manda. */
  if (allZeroTo(5) && g[5] === 0xffff) return isPublicV4(embeddedV4(g[6], g[7]))
  /* NAT64 (64:ff9b::/96) lleva una IPv4; 64:ff9b:1::/48 es local. */
  if (g[0] === 0x64 && g[1] === 0xff9b) {
    return g[2] === 0 && g.slice(2, 6).every((n) => n === 0)
      ? isPublicV4(embeddedV4(g[6], g[7]))
      : false
  }

  if ((g[0] & 0xe000) !== 0x2000) return false
  /* 2001::/23: protocolo (Teredo, ORCHID, benchmarking…). */
  if (g[0] === 0x2001 && g[1] < 0x200) return false
  /* Documentación. */
  if (g[0] === 0x2001 && g[1] === 0xdb8) return false
  if (g[0] === 0x3fff && (g[1] & 0xf000) === 0) return false
  /* 6to4 lleva una IPv4. */
  if (g[0] === 0x2002) return isPublicV4(embeddedV4(g[1], g[2]))
  return true
}

/** ¿Es una IP que cualquiera en internet podría tener? Lo que no se entiende, no. */
export function isPublicIp(ip: string): boolean {
  const v4 = parseV4(ip)
  if (v4 !== null) return isPublicV4(v4)
  const v6 = parseV6(ip)
  return v6 !== null && isPublicV6(v6)
}

/**
 * La URL ya parseada, o la razón por la que no se pide. Revisa lo que se puede
 * saber sin resolver el nombre: esquema, credenciales, puerto y forma del host.
 * El parser WHATWG ya vuelve `2130706433`, `0x7f.1` o `127.1` a `127.0.0.1`.
 */
export function checkUrl(raw: string): URL {
  let url: URL
  try {
    url = new URL(raw.trim())
  } catch {
    throw new BlockedError('url')
  }

  if (url.protocol !== 'http:' && url.protocol !== 'https:') {
    throw new BlockedError('scheme')
  }
  if (url.username !== '' || url.password !== '') {
    throw new BlockedError('credentials')
  }
  if (!PORTS.has(url.port)) throw new BlockedError('port')

  const host = url.hostname.replace(/^\[|\]$/g, '').replace(/\.$/, '')
  if (host === '') throw new BlockedError('host')

  if (isIP(host) !== 0) {
    if (!isPublicIp(host)) throw new BlockedError('private')
    return url
  }

  if (!host.includes('.')) throw new BlockedError('host')
  const labels = host.toLowerCase().split('.')
  if (RESERVED_SUFFIXES.includes(labels[labels.length - 1]!)) {
    throw new BlockedError('host')
  }
  return url
}

export interface Address {
  address: string
  family: 4 | 6
}

export type Lookup = (hostname: string) => Promise<Address[]>

/**
 * Las IPs a las que se puede conectar para ese host. Si **alguna** de las
 * respuestas del DNS es privada se rechaza todo: una respuesta mezclada es
 * justamente la forma de colar una interna. Un IP literal no consulta el DNS.
 */
export async function publicAddresses(
  hostname: string,
  lookup: Lookup,
): Promise<Address[]> {
  const host = hostname.replace(/^\[|\]$/g, '').replace(/\.$/, '')
  const family = isIP(host)
  if (family !== 0) {
    if (!isPublicIp(host)) throw new BlockedError('private')
    return [{ address: host, family: family as 4 | 6 }]
  }

  const found = await lookup(host)
  if (found.length === 0) throw new BlockedError('host')
  if (!found.every((entry) => isPublicIp(entry.address))) {
    throw new BlockedError('private')
  }
  return found
}
