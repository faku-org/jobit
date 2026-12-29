import { type Privacy, allows } from './privacy.ts'
import { type Outcome, send, type SyncedState } from './sync.ts'

/**
 * Sincronizar dispositivos con un QR o un código, sin cuenta. El protocolo
 * completo, el porqué de cada decisión y qué ve el servidor están en
 * `docs/sync-dispositivos.md`; acá solo está su ejecución.
 *
 * Dos reglas del módulo:
 * - Todo lo que sale pregunta `allows(privacy, 'sync')` antes de armar el
 *   pedido. Sin permiso no hay `fetch`.
 * - Las claves se derivan con `crypto.subtle` y no salen del navegador: el
 *   servidor recibe un `lookup`, un token y blobs ya cifrados.
 */

/** Sin 0, O, 1 ni I: no se confunden al leerlos ni al tipearlos. 32 símbolos,
 * así que un byte al azar se reparte parejo (256 es múltiplo de 32). */
export const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
export const CODE_LENGTH = 8
/** Lo que recomienda OWASP para PBKDF2-HMAC-SHA256. */
export const PBKDF2_ITERATIONS = 600_000

const PAIRING_SALT = 'jobit-sync/pairing/v1'
const BLOB_AAD = 'jobit-sync/blob/v1'
const FORMAT = '1'
const IV_BYTES = 12
const KEY_BYTES = 32

/** Lo que `send` contesta cuando privacidad no deja mandar nada. */
export const BLOCKED = 'sync-blocked'

const blocked = <T>(): Promise<Outcome<T>> =>
  Promise.resolve({ ok: false, error: BLOCKED })

const encoder = new TextEncoder()
const decoder = new TextDecoder()

type Bytes = Uint8Array<ArrayBuffer>

const bytesOf = (value: string): Bytes => encoder.encode(value)

export function toBase64Url(bytes: Uint8Array): string {
  let binary = ''
  for (const byte of bytes) binary += String.fromCharCode(byte)
  return btoa(binary)
    .replaceAll('+', '-')
    .replaceAll('/', '_')
    .replace(/=+$/, '')
}

export function fromBase64Url(text: string): Bytes | null {
  if (!/^[A-Za-z0-9_-]*$/.test(text)) return null
  try {
    const padded = text.replaceAll('-', '+').replaceAll('_', '/')
    const binary = atob(padded + '='.repeat((4 - (padded.length % 4)) % 4))
    return Uint8Array.from(binary, (char) => char.charCodeAt(0))
  } catch {
    return null
  }
}

const random = (length: number): Bytes =>
  crypto.getRandomValues(new Uint8Array(length))

/* ----------------------------- el código ----------------------------- */

export function newCode(): string {
  let code = ''
  for (const byte of random(CODE_LENGTH)) {
    // El alfabeto tiene 32 símbolos: los 5 bits bajos de un byte son parejos.
    code += CODE_ALPHABET.charAt(byte & 31)
  }
  return code
}

/** Lo que se tipea llega con guiones, espacios y minúsculas; lo que no es un
 * código válido da `null`. */
export function normalizeCode(raw: string): string | null {
  const code = raw.toUpperCase().replace(/[\s-]/g, '')
  if (code.length !== CODE_LENGTH) return null
  for (const char of code) if (!CODE_ALPHABET.includes(char)) return null
  return code
}

export const formatCode = (code: string): string =>
  `${code.slice(0, CODE_LENGTH / 2)}-${code.slice(CODE_LENGTH / 2)}`

const HASH_PREFIX = 'vincular='

/** El código viaja en el fragmento, que el navegador no manda al servidor. */
export const pairingUrl = (origin: string, code: string): string =>
  `${origin}/?view=settings#${HASH_PREFIX}${code}`

/** El código que trae un `#vincular=…`, o `null` si el fragmento es otra cosa. */
export function codeFromHash(hash: string): string | null {
  const fragment = hash.replace(/^#/, '')
  if (!fragment.startsWith(HASH_PREFIX)) return null
  return normalizeCode(fragment.slice(HASH_PREFIX.length))
}

/* ------------------------------ derivación ------------------------------ */

async function hkdf(
  secret: Bytes,
  info: string,
): Promise<{ bits: () => Promise<Bytes>; aes: () => Promise<CryptoKey> }> {
  const base = await crypto.subtle.importKey('raw', secret, 'HKDF', false, [
    'deriveBits',
    'deriveKey',
  ])
  const params = {
    name: 'HKDF',
    hash: 'SHA-256',
    salt: new Uint8Array(0),
    info: bytesOf(info),
  }
  return {
    bits: async () =>
      new Uint8Array(await crypto.subtle.deriveBits(params, base, 256)),
    aes: () =>
      crypto.subtle.deriveKey(
        params,
        base,
        { name: 'AES-GCM', length: 256 },
        false,
        ['encrypt', 'decrypt'],
      ),
  }
}

export interface Pairing {
  /** Lo único del código que ve el servidor, y solo derivado. */
  lookup: string
  /** Cifra y descifra la clave de enlace en tránsito. */
  wrapKey: CryptoKey
}

/** Del código a lo que se manda y lo que cifra. Es caro a propósito. */
export async function derivePairing(code: string): Promise<Pairing> {
  const base = await crypto.subtle.importKey(
    'raw',
    bytesOf(code),
    'PBKDF2',
    false,
    ['deriveBits'],
  )
  const seed = new Uint8Array(
    await crypto.subtle.deriveBits(
      {
        name: 'PBKDF2',
        hash: 'SHA-256',
        salt: bytesOf(PAIRING_SALT),
        iterations: PBKDF2_ITERATIONS,
      },
      base,
      256,
    ),
  )
  const lookup = await (await hkdf(seed, 'lookup')).bits()
  return {
    lookup: toBase64Url(lookup),
    wrapKey: await (await hkdf(seed, 'wrap')).aes(),
  }
}

/** La clave de enlace: 256 bits al azar, la única clave local. */
export const newLinkKey = (): string => toBase64Url(random(KEY_BYTES))

const linkKeyBytes = (linkKey: string): Bytes | null => {
  const bytes = fromBase64Url(linkKey)
  return bytes?.length === KEY_BYTES ? bytes : null
}

/** Lo que autoriza ante el servidor. Sale de la clave por HKDF: no permite
 * volver a ella. */
export async function linkToken(linkKey: string): Promise<string> {
  const bytes = linkKeyBytes(linkKey)
  if (!bytes) throw new Error('clave de enlace inválida')
  return toBase64Url(await (await hkdf(bytes, 'jobit-sync/token')).bits())
}

const encryptionKey = async (linkKey: string): Promise<CryptoKey> => {
  const bytes = linkKeyBytes(linkKey)
  if (!bytes) throw new Error('clave de enlace inválida')
  return (await hkdf(bytes, 'jobit-sync/enc')).aes()
}

/* ------------------------------ cifrado ------------------------------ */

async function seal(
  key: CryptoKey,
  plain: Bytes,
  aad: string,
): Promise<{ iv: Bytes; data: Bytes }> {
  const iv = random(IV_BYTES)
  const data = new Uint8Array(
    await crypto.subtle.encrypt(
      { name: 'AES-GCM', iv, additionalData: bytesOf(aad) },
      key,
      plain,
    ),
  )
  return { iv, data }
}

async function open(
  key: CryptoKey,
  iv: Bytes,
  data: Bytes,
  aad: string,
): Promise<Bytes | null> {
  try {
    return new Uint8Array(
      await crypto.subtle.decrypt(
        { name: 'AES-GCM', iv, additionalData: bytesOf(aad) },
        key,
        data,
      ),
    )
  } catch {
    return null
  }
}

/** La clave de enlace, cifrada con la del código: lo único que el celular
 * recibe del servidor para entrar. */
export async function wrapLinkKey(
  pairing: Pairing,
  linkKey: string,
): Promise<string> {
  const bytes = linkKeyBytes(linkKey)
  if (!bytes) throw new Error('clave de enlace inválida')
  const { iv, data } = await seal(pairing.wrapKey, bytes, PAIRING_SALT)
  return toBase64Url(new Uint8Array([...iv, ...data]))
}

/** `null` si el código no corresponde o si alguien tocó lo recibido. */
export async function unwrapLinkKey(
  pairing: Pairing,
  wrapped: string,
): Promise<string | null> {
  const bytes = fromBase64Url(wrapped)
  if (!bytes || bytes.length <= IV_BYTES) return null
  const plain = await open(
    pairing.wrapKey,
    bytes.slice(0, IV_BYTES),
    bytes.slice(IV_BYTES),
    PAIRING_SALT,
  )
  return plain?.length === KEY_BYTES ? toBase64Url(plain) : null
}

/** `1.<iv>.<cifrado>`: el formato, un IV nuevo por envío y el estado entero. */
export async function encryptState(
  linkKey: string,
  state: SyncedState,
): Promise<string> {
  const { iv, data } = await seal(
    await encryptionKey(linkKey),
    bytesOf(JSON.stringify(state)),
    BLOB_AAD,
  )
  return `${FORMAT}.${toBase64Url(iv)}.${toBase64Url(data)}`
}

/** El estado que viajó, o `null` si no descifra: nunca se aplica algo que no
 * validó. */
export async function decryptState(
  linkKey: string,
  blob: string,
): Promise<unknown> {
  const [format, ivText, dataText, ...rest] = blob.split('.')
  if (format !== FORMAT || !ivText || !dataText || rest.length > 0) return null
  const iv = fromBase64Url(ivText)
  const data = fromBase64Url(dataText)
  if (iv?.length !== IV_BYTES || !data) return null

  const plain = await open(await encryptionKey(linkKey), iv, data, BLOB_AAD)
  if (!plain) return null
  try {
    return JSON.parse(decoder.decode(plain)) as unknown
  } catch {
    return null
  }
}

/* ----------------------------- guardado local ----------------------------- */

/** De este navegador y de nadie más: no entra en `jobit.prefs.v1` ni viaja. */
export const LINK_STORAGE_KEY = 'jobit.link.v1'

export function loadLink(
  storage: Pick<Storage, 'getItem'> = localStorage,
): string | null {
  try {
    const raw = storage.getItem(LINK_STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as { key?: unknown }
    return typeof parsed.key === 'string' && linkKeyBytes(parsed.key)
      ? parsed.key
      : null
  } catch {
    return null
  }
}

export function saveLink(
  linkKey: string,
  storage: Pick<Storage, 'setItem'> = localStorage,
): void {
  storage.setItem(LINK_STORAGE_KEY, JSON.stringify({ key: linkKey }))
}

/** Borrar la clave es lo que desenlaza de verdad: sin ella el blob es ruido. */
export function clearLink(
  storage: Pick<Storage, 'removeItem'> = localStorage,
): void {
  storage.removeItem(LINK_STORAGE_KEY)
}

/* ------------------------------- transporte ------------------------------- */

const json = (body: unknown): RequestInit => ({
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(body),
})

const authorized = async (
  linkKey: string,
  init: RequestInit = {},
): Promise<RequestInit> => ({
  ...init,
  headers: {
    'Content-Type': 'application/json',
    'x-link-token': await linkToken(linkKey),
  },
})

/** La PC sube el código de emparejamiento: lo único que vence en minutos. */
export async function createPairing(
  privacy: Privacy,
  linkKey: string,
  code: string,
): Promise<Outcome<{ ttl_seconds: number }>> {
  if (!allows(privacy, 'sync')) return blocked()
  const pairing = await derivePairing(code)
  return send<{ ttl_seconds: number }>(
    '/api/link/pair',
    json({
      lookup: pairing.lookup,
      wrapped: await wrapLinkKey(pairing, linkKey),
    }),
  )
}

/** El celular canjea el código: devuelve la clave de enlace o dice por qué no. */
export async function claimPairing(
  privacy: Privacy,
  code: string,
  messages: { invalid: string },
): Promise<Outcome<string>> {
  if (!allows(privacy, 'sync')) return blocked()
  const pairing = await derivePairing(code)
  const claimed = await send<{ wrapped: string }>(
    '/api/link/claim',
    json({ lookup: pairing.lookup }),
  )
  if (!claimed.ok) return claimed

  const linkKey = await unwrapLinkKey(pairing, claimed.value.wrapped)
  return linkKey
    ? { ok: true, value: linkKey }
    : { ok: false, error: messages.invalid }
}

/** Retira un código que todavía no se usó. */
export async function cancelPairing(
  privacy: Privacy,
  code: string,
): Promise<Outcome<unknown>> {
  if (!allows(privacy, 'sync')) return blocked()
  const pairing = await derivePairing(code)
  return send('/api/link/cancel', json({ lookup: pairing.lookup }))
}

export interface Linked {
  version: number
  /** `null` si no hay nada guardado todavía. */
  state: unknown
}

export async function pullLinked(
  privacy: Privacy,
  linkKey: string,
  messages: { unreadable: string },
): Promise<Outcome<Linked>> {
  if (!allows(privacy, 'sync')) return blocked()
  const found = await send<{ version: number; blob: string | null }>(
    '/api/link/blob',
    await authorized(linkKey, { method: 'GET' }),
  )
  if (!found.ok) return found
  if (found.value.blob === null) {
    return { ok: true, value: { version: found.value.version, state: null } }
  }

  const state = await decryptState(linkKey, found.value.blob)
  return state === null
    ? { ok: false, error: messages.unreadable }
    : { ok: true, value: { version: found.value.version, state } }
}
export async function pushLinked(
  privacy: Privacy,
  linkKey: string,
  state: SyncedState,
): Promise<Outcome<{ version: number }>> {
  if (!allows(privacy, 'sync')) return blocked()
  return send<{ version: number }>(
    '/api/link/blob',
    await authorized(linkKey, {
      method: 'PUT',
      body: JSON.stringify({ blob: await encryptState(linkKey, state) }),
    }),
  )
}

/** Borra el blob del servidor. También es un pedido: sin permiso no sale. */
export async function unlinkRemote(
  privacy: Privacy,
  linkKey: string,
): Promise<Outcome<unknown>> {
  if (!allows(privacy, 'sync')) return blocked()
  return send('/api/link/blob', await authorized(linkKey, { method: 'DELETE' }))
}

/* ------------------------------ el QR escaneado ------------------------------ */

let pending: string | null | undefined

/**
 * El código con el que se abrió la página (`#vincular=…`), una sola vez: se
 * lee, se saca de la barra de direcciones y se recuerda en memoria para que
 * dos lecturas seguidas (un render doble, por ejemplo) vean lo mismo.
 */
export function takePendingCode(): string | null {
  if (pending !== undefined) return pending
  pending = codeFromHash(window.location.hash)
  if (pending) {
    window.history.replaceState(
      null,
      '',
      `${window.location.pathname}${window.location.search}`,
    )
  }
  return pending
}

export function clearPendingCode(): void {
  pending = null
}
