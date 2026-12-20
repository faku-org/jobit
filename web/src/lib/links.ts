import type { MessageKey } from './i18n.ts'

/**
 * Links del CV: redes conocidas, cada una con su dominio y, cuando tiene un
 * perfil por usuario, la plantilla para armar el link desde un nombre de usuario
 * (`https://github.com/<usuario>`). Todo puro: sin red, sin DOM. `resume.ts`
 * re-exporta lo que ya usaban los demás módulos.
 */

export type LinkKind =
  | 'linkedin'
  | 'github'
  | 'gitlab'
  | 'behance'
  | 'dribbble'
  | 'instagram'
  | 'x'
  | 'youtube'
  | 'tiktok'
  | 'medium'
  | 'stackoverflow'
  | 'portfolio'
  | 'other'

/** Todas las válidas al leer. Las de antes (linkedin, github, portfolio, other)
 * siguen estando, así que lo guardado no cambia. */
export const LINK_KINDS: LinkKind[] = [
  'linkedin',
  'github',
  'gitlab',
  'behance',
  'dribbble',
  'instagram',
  'x',
  'youtube',
  'tiktok',
  'medium',
  'stackoverflow',
  'portfolio',
  'other',
]

/**
 * Las etiquetas que son palabras y no marcas: van por el diccionario. Las marcas
 * (LinkedIn, GitHub, …) no se traducen y siguen en `LINK_KIND_LABEL`.
 */
export const LINK_KIND_KEY: Partial<Record<LinkKind, MessageKey>> = {
  portfolio: 'links.kind.portfolio',
  other: 'links.kind.other',
}

export const LINK_KIND_LABEL: Record<LinkKind, string> = {
  linkedin: 'LinkedIn',
  github: 'GitHub',
  gitlab: 'GitLab',
  behance: 'Behance',
  dribbble: 'Dribbble',
  instagram: 'Instagram',
  x: 'X',
  youtube: 'YouTube',
  tiktok: 'TikTok',
  medium: 'Medium',
  stackoverflow: 'Stack Overflow',
  portfolio: 'Portfolio o web',
  other: 'Otro',
}

interface Network {
  /** Dominios que la reconocen; sus subdominios también. */
  domains: readonly string[]
  /** Host para armar el link desde el usuario. Sin host: sólo URL completa. */
  host?: string
  /** Segmento antes del usuario: `in/` en LinkedIn. */
  path?: string
  /** El perfil va como `/@usuario`. */
  at?: boolean
}

const NETWORKS: Record<LinkKind, Network> = {
  linkedin: {
    domains: ['linkedin.com'],
    host: 'linkedin.com',
    path: 'in/',
  },
  github: { domains: ['github.com'], host: 'github.com' },
  gitlab: { domains: ['gitlab.com'], host: 'gitlab.com' },
  behance: { domains: ['behance.net'], host: 'behance.net' },
  dribbble: { domains: ['dribbble.com'], host: 'dribbble.com' },
  instagram: { domains: ['instagram.com'], host: 'instagram.com' },
  x: { domains: ['x.com', 'twitter.com'], host: 'x.com' },
  youtube: { domains: ['youtube.com'], host: 'youtube.com', at: true },
  tiktok: { domains: ['tiktok.com'], host: 'tiktok.com', at: true },
  medium: { domains: ['medium.com'], host: 'medium.com', at: true },
  /* Las URLs de Stack Overflow llevan un id numérico: no hay plantilla. */
  stackoverflow: { domains: ['stackoverflow.com'] },
  portfolio: { domains: [] },
  other: { domains: [] },
}

/** Parámetros de seguimiento que no aportan al perfil y se sacan. Incluye los
 * de LinkedIn (`trk`, `trkCampaign`, `_tse`) y los habituales de publicidad y
 * redes; el fragmento (`#…`) también se va en `normalizeLinkUrl`. */
const TRACKING_PARAM =
  /^(?:utm_.*|trk|trkCampaign|_tse|fbclid|gclid|dclid|msclkid|twclid|li_fat_id|igshid|igsh|mc_cid|mc_eid|mkt_tok|ref_src|_ga|_gl|s_kwcid|hsa_.*|_hsenc|_hsmi|oly_.*|vero_id|wickedid|fb_source|_bta_tid)$/i

/** Letras, números, punto, guion y guion bajo; sin punto al principio ni al
 * final; hasta 100 caracteres. */
const USERNAME = /^[\p{L}\p{N}_-](?:[\p{L}\p{N}._-]{0,98}[\p{L}\p{N}_-])?$/u

export const MAX_USERNAME_CHARS = 100

/** Parsea algo que puede ser una URL, con o sin esquema. Sólo http(s) y con
 * dominio con punto; sin usuario ni contraseña embebidos. */
function webUrl(input: string): URL | null {
  const text = input.trim()
  if (text === '' || /\s/.test(text)) return null
  const candidate = /^[a-z][a-z0-9+.-]*:/i.test(text) ? text : `https://${text}`
  try {
    const url = new URL(candidate)
    if (url.protocol !== 'https:' && url.protocol !== 'http:') return null
    if (!url.hostname.includes('.')) return null
    if (url.username !== '' || url.password !== '') return null
    return url
  } catch {
    return null
  }
}

const matchesDomain = (hostname: string, domains: readonly string[]): boolean =>
  domains.some(
    (domain) => hostname === domain || hostname.endsWith(`.${domain}`),
  )

/**
 * Dominios para adultos que no se aceptan en los links del CV. Es una lista
 * fija de los sitios más conocidos; sus subdominios caen solos con
 * `matchesDomain`. No pretende ser exhaustiva, sólo frenar lo más común.
 */
const ADULT_DOMAINS: readonly string[] = [
  'beeg.com',
  'bongacams.com',
  'brazzers.com',
  'cam4.com',
  'camsoda.com',
  'chaturbate.com',
  'clips4sale.com',
  'drtuber.com',
  'empflix.com',
  'eporner.com',
  'extremetube.com',
  'fansly.com',
  'hqporner.com',
  'keezmovies.com',
  'livejasmin.com',
  'manyvids.com',
  'motherless.com',
  'myfreecams.com',
  'onlyfans.com',
  'porn.com',
  'porn300.com',
  'pornhd.com',
  'pornhub.com',
  'porntrex.com',
  'redtube.com',
  'rule34.xxx',
  'sex.com',
  'spankbang.com',
  'stripchat.com',
  'thumbzilla.com',
  'tnaflix.com',
  'tube8.com',
  'xhamster.com',
  'xhamster.desi',
  'xnxx.com',
  'xvideos.com',
  'xvideos.es',
  'youjizz.com',
  'youporn.com',
]

/**
 * TLDs de adultos. Quedan afuera `.tube` y `.cam` porque también los usan
 * sitios que no son para adultos; sólo los que son exclusivamente adultos.
 */
const ADULT_TLDS = new Set(['adult', 'porn', 'sex', 'xxx'])

/** Hosts que no son públicos (red local, Tor) o que no se quieren en el CV. */
const BLOCKED_HOST_SUFFIXES = [
  '.home.arpa',
  '.internal',
  '.local',
  '.onion',
  '.localdomain',
]

const IPV4 = /^(?:\d{1,3}\.){3}\d{1,3}$/

function isBlockedHost(hostname: string): boolean {
  const host = hostname.toLowerCase().replace(/\.$/, '')
  if (host === '') return false
  if (host === 'localhost') return true
  /* IPv6 (con corchetes o sin) e IPv4 literales. */
  if (host.startsWith('[') || host.includes(':') || IPV4.test(host)) return true
  if (
    BLOCKED_HOST_SUFFIXES.some(
      (suffix) => host === suffix.slice(1) || host.endsWith(suffix),
    )
  ) {
    return true
  }
  if (matchesDomain(host, ADULT_DOMAINS)) return true
  const tld = host.slice(host.lastIndexOf('.') + 1)
  return ADULT_TLDS.has(tld)
}

/**
 * Si un link apunta a un sitio bloqueado: para adultos conocidos, TLDs de
 * adultos, hosts locales/no públicos o una IP literal. Una URL inválida no se
 * considera bloqueada (de eso se encarga la validación normal).
 */
export function isBlockedLink(input: string): boolean {
  const text = input.trim()
  if (text === '') return false
  const url = webUrl(text)
  if (url !== null) return isBlockedHost(url.hostname)
  /* `webUrl` exige un punto en el host, así que localhost y los IPv6 con
   * corchetes no llegan a URL; igual se bloquean cuando están escritos como
   * dirección http(s) o solos. */
  if (/^(?:https?:\/\/)?(?:www\.)?localhost(?::\d+)?(?:[/?#]|$)/i.test(text))
    return true
  if (/^(?:https?:\/\/)?\[[0-9a-f:.]+\](?::\d+)?(?:[/?#]|$)/i.test(text))
    return true
  return false
}

const safeDecode = (segment: string): string => {
  try {
    return decodeURIComponent(segment)
  } catch {
    return segment
  }
}

/**
 * Deja una URL lista para usar o vacío. Agrega https:// si falta, sólo acepta
 * http(s) (un `javascript:` nunca llega a un href), saca parámetros de
 * seguimiento y la barra final.
 */
export function normalizeLinkUrl(input: string): string {
  const url = webUrl(input)
  if (url === null) return ''
  if (url.hostname.startsWith('www.')) {
    url.hostname = url.hostname.slice('www.'.length)
  }
  for (const key of [...url.searchParams.keys()]) {
    if (TRACKING_PARAM.test(key)) url.searchParams.delete(key)
  }
  url.hash = ''
  url.pathname = url.pathname.replace(/\/+$/, '')
  return url.toString().replace(/\/(?=$|[?#])/, '')
}

/** La red que reconoce el dominio de la URL, o null si no es una red conocida. */
export function detectNetwork(input: string): LinkKind | null {
  const url = webUrl(input)
  if (url === null) return null
  for (const kind of LINK_KINDS) {
    if (matchesDomain(url.hostname, NETWORKS[kind].domains)) return kind
  }
  return null
}

/** El tipo que sugiere la URL. Lo que no es una red conocida es "otro". */
export function linkKindOf(url: string): LinkKind {
  return detectNetwork(url) ?? 'other'
}

/** Si la red arma el link desde un nombre de usuario. */
export function hasUsername(kind: LinkKind): boolean {
  return NETWORKS[kind].host !== undefined
}

/** Lo que se muestra fijo antes del campo de usuario: `linkedin.com/in/`. */
export function usernamePrefix(kind: LinkKind): string {
  const network = NETWORKS[kind]
  if (network.host === undefined) return ''
  const shown = network.host.replace(/^www\./, '')
  return `${shown}/${network.path ?? ''}${network.at ? '@' : ''}`
}

/** Un nombre de usuario válido, sin el @ de adelante. Null si no lo es. */
export function cleanUsername(input: string): string | null {
  const user = input.trim().replace(/^@+/, '')
  return USERNAME.test(user) ? user : null
}

/**
 * El link completo a partir del usuario. Quita el @ de adelante. Null si la red
 * no tiene perfil por usuario o si el usuario tiene caracteres que no van.
 */
export function urlFromUsername(kind: LinkKind, input: string): string | null {
  const network = NETWORKS[kind]
  if (network.host === undefined) return null
  const user = cleanUsername(input)
  if (user === null) return null
  const raw = `https://${network.host}/${network.path ?? ''}${network.at ? '@' : ''}${encodeURIComponent(user)}`
  const url = normalizeLinkUrl(raw)
  return url === '' ? null : url
}

/**
 * El usuario que aparece en una URL de esa red. Null si la URL no es de esa red
 * o no tiene la forma de un perfil (por ejemplo, una página de empresa).
 */
export function usernameFromUrl(kind: LinkKind, input: string): string | null {
  const network = NETWORKS[kind]
  if (network.host === undefined) return null
  const url = webUrl(input)
  if (url === null || !matchesDomain(url.hostname, network.domains)) return null

  const prefix = (network.path ?? '').split('/').filter(Boolean)
  const segments = url.pathname.split('/').filter(Boolean).map(safeDecode)
  if (prefix.some((part, index) => segments[index] !== part)) return null

  let user = segments[prefix.length]
  if (user === undefined) return null
  if (network.at) {
    if (!user.startsWith('@')) return null
    user = user.slice(1)
  }
  return USERNAME.test(user) ? user : null
}

/**
 * Si el texto parece un link y no un nombre de usuario: trae esquema, `www.`,
 * una barra o un dominio de red conocido. Sirve para decidir si el campo se
 * trata como URL o como usuario.
 */
export function looksLikeLink(text: string): boolean {
  const value = text.trim()
  return (
    /^(?:https?:\/\/|www\.)/i.test(value) ||
    value.includes('/') ||
    detectNetwork(value) !== null
  )
}
