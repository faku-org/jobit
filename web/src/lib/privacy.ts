import type { Profile } from './profile.ts'

/**
 * Qué de lo opcional puede salir del navegador, en un solo lugar.
 *
 * Cada categoría es un envío real que ya existía y que hoy se prendía con una
 * casilla propia (o no se apagaba en absoluto). Todo lo que manda algo consulta
 * `allows` antes de hacerlo: no hay comprobaciones sueltas por componente.
 *
 * - `stats`: el resumen anónimo diario y los eventos de uso (`profile.shareStats`).
 * - `sync`: el estado de la cuenta entre navegadores (`/api/me/sync`).
 * - `feeds`: las fuentes propias, que piden ofertas a un servidor de terceros.
 * - `ranking`: qué tanto pesa el perfil en el orden de la lista (`sort=match`).
 * - `links`: leer los sitios que la persona enlazó en su perfil (GitHub y su
 *   web). Aun con el interruptor prendido solo se lee el link que ella marcó.
 * - `calendar`: conectar Google Calendar u Outlook desde el navegador para
 *   crear una entrevista ahí. Con JobIt no pasa nada: el intercambio OAuth y
 *   el token viven solo en la sesión de este navegador, y conectar es una
 *   acción explícita de la persona, entrevista por entrevista.
 */
export type PrivacyCategory =
  | 'stats'
  | 'sync'
  | 'feeds'
  | 'ranking'
  | 'links'
  | 'calendar'

/** En el orden en que se muestran. */
export const PRIVACY_CATEGORIES: readonly PrivacyCategory[] = [
  'stats',
  'sync',
  'feeds',
  'ranking',
  'links',
  'calendar',
]

/**
 * Lo que se guarda de la privacidad en este navegador. `stats` no está acá
 * porque su interruptor es `profile.shareStats`, que ya viaja con la cuenta y
 * cuyo merge está probado en `sync.ts`.
 *
 * El modo ZDR no toca estos valores: los deja como estaban y gana sobre todos
 * mientras esté prendido, así apagarlo devuelve lo que la persona había elegido.
 */
export interface PrivacySettings {
  /** Todo lo opcional, apagado y bloqueado. */
  zdr: boolean
  sync: boolean
  feeds: boolean
  ranking: boolean
  links: boolean
  calendar: boolean
}

/** Una elección nueva no apaga nada: la privacidad es opt-in. */
export const DEFAULT_PRIVACY: PrivacySettings = {
  zdr: false,
  sync: true,
  feeds: true,
  ranking: true,
  links: true,
  calendar: true,
}

/** La decisión completa para un navegador, con el interruptor del perfil. */
export interface Privacy extends PrivacySettings {
  shareStats: boolean
}

export const privacyOf = (
  settings: PrivacySettings,
  profile: Pick<Profile, 'shareStats'>,
): Privacy => ({ ...settings, shareStats: profile.shareStats })

/**
 * La única pregunta que hay que hacer antes de mandar algo. El modo ZDR gana
 * sobre cada interruptor; después manda el de su categoría.
 */
export function allows(privacy: Privacy, category: PrivacyCategory): boolean {
  if (privacy.zdr) return false

  switch (category) {
    case 'stats':
      return privacy.shareStats
    case 'sync':
      return privacy.sync
    case 'feeds':
      return privacy.feeds
    case 'ranking':
      return privacy.ranking
    case 'links':
      return privacy.links
    case 'calendar':
      return privacy.calendar
  }
}

/** Con el modo ZDR prendido, los interruptores se ven apagados y no se tocan. */
export const locked = (privacy: Privacy): boolean => privacy.zdr

/**
 * Prende o apaga una categoría. Con ZDR activo no cambia nada: la elección
 * queda dormida hasta que el modo se apague.
 */
export function withCategory(
  privacy: Privacy,
  category: PrivacyCategory,
  on: boolean,
): Privacy {
  if (privacy.zdr) return privacy

  switch (category) {
    case 'stats':
      return { ...privacy, shareStats: on }
    case 'sync':
      return { ...privacy, sync: on }
    case 'feeds':
      return { ...privacy, feeds: on }
    case 'ranking':
      return { ...privacy, ranking: on }
    case 'links':
      return { ...privacy, links: on }
    case 'calendar':
      return { ...privacy, calendar: on }
  }
}

/** Prende o apaga el modo sin tocar lo que la persona había elegido. */
export const withZdr = (privacy: Privacy, zdr: boolean): Privacy => ({
  ...privacy,
  zdr,
})

/** Lo que va al almacenamiento: lo elegido, sin la parte que vive en el perfil. */
export const settingsOf = (privacy: Privacy): PrivacySettings => ({
  zdr: privacy.zdr,
  sync: privacy.sync,
  feeds: privacy.feeds,
  ranking: privacy.ranking,
  links: privacy.links,
  calendar: privacy.calendar,
})

const read = (value: unknown, fallback: boolean): boolean =>
  typeof value === 'boolean' ? value : fallback

/** Lo guardado se trata como desconocido; un campo que falta toma su default. */
export function readPrivacy(value: unknown): PrivacySettings {
  if (typeof value !== 'object' || value === null) return DEFAULT_PRIVACY
  const raw = value as Record<string, unknown>

  return {
    zdr: read(raw.zdr, DEFAULT_PRIVACY.zdr),
    sync: read(raw.sync, DEFAULT_PRIVACY.sync),
    feeds: read(raw.feeds, DEFAULT_PRIVACY.feeds),
    ranking: read(raw.ranking, DEFAULT_PRIVACY.ranking),
    links: read(raw.links, DEFAULT_PRIVACY.links),
    calendar: read(raw.calendar, DEFAULT_PRIVACY.calendar),
  }
}
