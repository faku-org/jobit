import type { Interview } from './followup.ts'
import { ICS_TIMEZONE, INTERVIEW_MINUTES } from './ics.ts'

/**
 * Conectar Google Calendar u Outlook desde el navegador (paso 2 del #73).
 *
 * OAuth 2.0 Authorization Code + PKCE con cliente público: no hay secreto que
 * guardar, el intercambio del código lo hace este navegador contra el token
 * endpoint del proveedor, y el access token vive solo en `sessionStorage`
 * (nunca `localStorage`, nunca la API de JobIt: Zero Data Policy). Cerrar la
 * pestaña borra la conexión. Sin variable `VITE_*_CLIENT_ID` configurada la
 * función no aparece en la interfaz y el .ics sigue siendo el camino.
 */

export type CalendarProvider = 'google' | 'microsoft'

export const CALENDAR_PENDING_KEY = 'jobit.calendar.oauth'
export const CALENDAR_TOKEN_KEY = 'jobit.calendar.token'

export const CALENDAR_PROVIDERS: readonly CalendarProvider[] = [
  'google',
  'microsoft',
]

interface ProviderConfig {
  authUrl: string
  tokenUrl: string
  scope: string
  revokeUrl?: string
  logoutUrl?: string
}

const PROVIDERS: Record<CalendarProvider, ProviderConfig> = {
  google: {
    authUrl: 'https://accounts.google.com/o/oauth2/v2/auth',
    tokenUrl: 'https://oauth2.googleapis.com/token',
    scope: 'https://www.googleapis.com/auth/calendar.events',
    revokeUrl: 'https://oauth2.googleapis.com/revoke',
  },
  microsoft: {
    authUrl: 'https://login.microsoftonline.com/common/oauth2/v2.0/authorize',
    tokenUrl: 'https://login.microsoftonline.com/common/oauth2/v2.0/token',
    scope: 'Calendars.ReadWrite',
    logoutUrl: 'https://login.microsoftonline.com/common/oauth2/v2.0/logout',
  },
}

/** El id del cliente público del build; vacío o ausente apaga el proveedor. */
export function calendarClientId(provider: CalendarProvider): string | null {
  const env = import.meta.env
  const raw =
    provider === 'google'
      ? env?.VITE_GOOGLE_CLIENT_ID
      : env?.VITE_MICROSOFT_CLIENT_ID
  const value = typeof raw === 'string' ? raw.trim() : ''
  return value === '' ? null : value
}

export const configuredCalendarProviders = (): CalendarProvider[] =>
  CALENDAR_PROVIDERS.filter((provider) => calendarClientId(provider) !== null)

/** La redirect URI registrada es el origen con la ruta del tablero. */
export function calendarRedirectUri(): string {
  if (typeof location === 'undefined') return ''
  return `${location.origin}${location.pathname}`
}

/* ───────────── PKCE (partes puras, para testear sin navegador) ───────────── */

export function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = ''
  for (const byte of bytes) binary += String.fromCharCode(byte)
  return btoa(binary)
    .replaceAll('+', '-')
    .replaceAll('/', '_')
    .replace(/=+$/, '')
}

const randomBytes = (length: number): Uint8Array => {
  const bytes = new Uint8Array(length)
  const cryptoObject = globalThis.crypto
  if (cryptoObject?.getRandomValues) {
    cryptoObject.getRandomValues(bytes)
    return bytes
  }
  for (let index = 0; index < length; index += 1) {
    bytes[index] = Math.floor(Math.random() * 256)
  }
  return bytes
}

export const createCodeVerifier = (): string =>
  bytesToBase64Url(randomBytes(32))

export const createState = (): string => bytesToBase64Url(randomBytes(32))

export async function pkceChallenge(verifier: string): Promise<string> {
  const subtle = globalThis.crypto?.subtle
  if (!subtle) throw new Error('WebCrypto no disponible')
  const digest = await subtle.digest(
    'SHA-256',
    new TextEncoder().encode(verifier),
  )
  return bytesToBase64Url(new Uint8Array(digest))
}

export async function createPkcePair(
  verifier: string = createCodeVerifier(),
): Promise<{ codeVerifier: string; codeChallenge: string }> {
  return {
    codeVerifier: verifier,
    codeChallenge: await pkceChallenge(verifier),
  }
}

export function matchesState(expected: string, actual: string | null): boolean {
  return expected !== '' && actual !== null && actual === expected
}

/* ───────────── URLs y cuerpos (puros) ───────────── */

export function buildAuthUrl(
  provider: CalendarProvider,
  input: {
    clientId: string
    redirectUri: string
    state: string
    codeChallenge: string
  },
): string {
  const config = PROVIDERS[provider]
  const params = new URLSearchParams({
    client_id: input.clientId,
    redirect_uri: input.redirectUri,
    response_type: 'code',
    scope: config.scope,
    state: input.state,
    code_challenge: input.codeChallenge,
    code_challenge_method: 'S256',
  })
  if (provider === 'microsoft') params.set('response_mode', 'query')
  return `${config.authUrl}?${params.toString()}`
}

export function buildTokenBody(
  provider: CalendarProvider,
  input: {
    clientId: string
    code: string
    codeVerifier: string
    redirectUri: string
  },
): URLSearchParams {
  const params = new URLSearchParams({
    client_id: input.clientId,
    code: input.code,
    code_verifier: input.codeVerifier,
    redirect_uri: input.redirectUri,
    grant_type: 'authorization_code',
  })
  if (provider === 'microsoft') params.set('scope', PROVIDERS.microsoft.scope)
  return params
}

/* ───────────── Estado en sesión (solo sessionStorage) ───────────── */

export interface CalendarPending {
  provider: CalendarProvider
  codeVerifier: string
  state: string
  /** Ruta con query y ancla de donde se salió, para volver ahí al volver. */
  returnTo: string
}

export interface CalendarToken {
  provider: CalendarProvider
  accessToken: string
  /** Epoch en ms en que vence. */
  expiresAt: number
}

const isProvider = (value: unknown): value is CalendarProvider =>
  value === 'google' || value === 'microsoft'

export function parsePending(raw: string | null): CalendarPending | null {
  if (!raw) return null
  try {
    const value = JSON.parse(raw) as Record<string, unknown>
    if (
      !isProvider(value.provider) ||
      typeof value.codeVerifier !== 'string' ||
      value.codeVerifier === '' ||
      typeof value.state !== 'string' ||
      value.state === ''
    ) {
      return null
    }
    return {
      provider: value.provider,
      codeVerifier: value.codeVerifier,
      state: value.state,
      returnTo: typeof value.returnTo === 'string' ? value.returnTo : '',
    }
  } catch {
    return null
  }
}

export function parseCalendarToken(raw: string | null): CalendarToken | null {
  if (!raw) return null
  try {
    const value = JSON.parse(raw) as Record<string, unknown>
    if (
      !isProvider(value.provider) ||
      typeof value.accessToken !== 'string' ||
      value.accessToken === '' ||
      typeof value.expiresAt !== 'number' ||
      !Number.isFinite(value.expiresAt)
    ) {
      return null
    }
    return {
      provider: value.provider,
      accessToken: value.accessToken,
      expiresAt: value.expiresAt,
    }
  } catch {
    return null
  }
}

export const isCalendarTokenValid = (
  token: CalendarToken | null,
  now: number = Date.now(),
): boolean => token !== null && token.expiresAt > now

function sessionStorageOrNull(): Storage | null {
  try {
    return globalThis.sessionStorage ?? null
  } catch {
    return null
  }
}

const storePending = (pending: CalendarPending): void => {
  try {
    sessionStorageOrNull()?.setItem(
      CALENDAR_PENDING_KEY,
      JSON.stringify(pending),
    )
  } catch {
    /** Sin sesión disponible no hay conexión: la UI lo trata como error. */
  }
}

export const loadPending = (): CalendarPending | null =>
  parsePending(sessionStorageOrNull()?.getItem(CALENDAR_PENDING_KEY) ?? null)

const storeToken = (token: CalendarToken): void => {
  try {
    sessionStorageOrNull()?.setItem(CALENDAR_TOKEN_KEY, JSON.stringify(token))
  } catch {
    /** Idem: sin storage no queda token y la próxima acción reconecta. */
  }
}

export const loadCalendarToken = (): CalendarToken | null =>
  parseCalendarToken(
    sessionStorageOrNull()?.getItem(CALENDAR_TOKEN_KEY) ?? null,
  )

export const clearCalendarSession = (): void => {
  try {
    const storage = sessionStorageOrNull()
    storage?.removeItem(CALENDAR_PENDING_KEY)
    storage?.removeItem(CALENDAR_TOKEN_KEY)
  } catch {
    /** Nada que limpiar si no hay storage. */
  }
}

/* ───────────── Eventos (builders puros) ───────────── */

export interface CalendarEventSource {
  interview: Interview
  title: string
  company: string | null
}

const pad = (value: number, length = 2): string =>
  String(value).padStart(length, '0')

/** `YYYY-MM-DDTHH:MM:00` sumando minutos a la hora de pared (como el .ics). */
function localDateTime(date: string, time: string, plusMinutes = 0): string {
  const [year = 0, month = 1, day = 1] = date.split('-').map(Number)
  const [hour = 0, minute = 0] = time.split(':').map(Number)
  const moment = new Date(
    Date.UTC(year, month - 1, day, hour, minute + plusMinutes),
  )
  return (
    `${pad(moment.getUTCFullYear(), 4)}-${pad(moment.getUTCMonth() + 1)}` +
    `-${pad(moment.getUTCDate())}T${pad(moment.getUTCHours())}` +
    `:${pad(moment.getUTCMinutes())}:00`
  )
}

function eventTexts(source: CalendarEventSource): {
  summary: string
  description: string
} {
  const { interview, title, company } = source
  const where = company ? `${title} en ${company}` : title
  const description = [
    `Postulación: ${where}`,
    interview.contact ? `Con: ${interview.contact}` : '',
    interview.place ? `Lugar: ${interview.place}` : '',
    interview.link ? `Enlace: ${interview.link}` : '',
    'Agendada desde JobIt.',
  ]
    .filter(Boolean)
    .join('\n')
  return { summary: `Entrevista: ${where}`, description }
}

export interface GoogleEventBody {
  summary: string
  description: string
  location?: string
  start: { dateTime: string; timeZone: string }
  end: { dateTime: string; timeZone: string }
  reminders: {
    useDefault: false
    overrides: { method: 'popup'; minutes: number }[]
  }
}

export function buildGoogleEventBody(
  source: CalendarEventSource,
): GoogleEventBody {
  const { interview } = source
  const { summary, description } = eventTexts(source)
  return {
    summary,
    description,
    ...(interview.place ? { location: interview.place } : {}),
    start: {
      dateTime: localDateTime(interview.date, interview.time),
      timeZone: ICS_TIMEZONE,
    },
    end: {
      dateTime: localDateTime(
        interview.date,
        interview.time,
        INTERVIEW_MINUTES,
      ),
      timeZone: ICS_TIMEZONE,
    },
    reminders: {
      useDefault: false,
      overrides: [{ method: 'popup', minutes: 1440 }],
    },
  }
}

export interface MicrosoftEventBody {
  subject: string
  body: { contentType: 'text'; content: string }
  start: { dateTime: string; timeZone: string }
  end: { dateTime: string; timeZone: string }
  location?: { displayName: string }
  isReminderOn: true
  reminderMinutesBeforeStart: number
}

export function buildMicrosoftEventBody(
  source: CalendarEventSource,
): MicrosoftEventBody {
  const { interview } = source
  const { summary, description } = eventTexts(source)
  return {
    subject: summary,
    body: { contentType: 'text', content: description },
    start: {
      dateTime: localDateTime(interview.date, interview.time),
      timeZone: ICS_TIMEZONE,
    },
    end: {
      dateTime: localDateTime(
        interview.date,
        interview.time,
        INTERVIEW_MINUTES,
      ),
      timeZone: ICS_TIMEZONE,
    },
    ...(interview.place ? { location: { displayName: interview.place } } : {}),
    isReminderOn: true,
    reminderMinutesBeforeStart: 1440,
  }
}

/* ───────────── Red: solo contra el proveedor, nunca contra JobIt ───────────── */

export type CalendarErrorKind = 'expired' | 'forbidden' | 'network' | 'error'

export type CalendarResult =
  | { ok: true }
  | { ok: false; error: CalendarErrorKind }

const errorOf = (status: number): CalendarErrorKind =>
  status === 401 ? 'expired' : status === 403 ? 'forbidden' : 'error'

/** Arranca el flujo: guarda el verifier en sesión y sale hacia el proveedor. */
export async function startCalendarConnect(
  provider: CalendarProvider,
): Promise<void> {
  const clientId = calendarClientId(provider)
  if (!clientId) throw new Error('no-client')
  const { codeVerifier, codeChallenge } = await createPkcePair()
  const state = createState()
  const returnTo =
    typeof location === 'undefined'
      ? ''
      : `${location.pathname}${location.search}${location.hash}`
  storePending({ provider, codeVerifier, state, returnTo })
  const url = buildAuthUrl(provider, {
    clientId,
    redirectUri: calendarRedirectUri(),
    state,
    codeChallenge,
  })
  if (typeof location !== 'undefined') location.assign(url)
}

interface TokenResponse {
  access_token?: unknown
  expires_in?: unknown
}

/**
 * La vuelta del proveedor: si `code` y `state` cierran con lo guardado,
 * cambia el código por un token en este navegador y limpia la URL.
 * Devuelve a dónde volver; sin código válido no toca nada.
 */
export async function finishCalendarConnect(): Promise<string | null> {
  if (typeof location === 'undefined') return null
  const params = new URLSearchParams(location.search)
  const code = params.get('code')
  const state = params.get('state')
  const pending = loadPending()
  if (!code || !pending || !matchesState(pending.state, state)) return null

  const clientId = calendarClientId(pending.provider)
  const returnTo = pending.returnTo
  clearCalendarSession()

  const cleanUrl = (): void => {
    const url = new URL(location.href)
    url.searchParams.delete('code')
    url.searchParams.delete('state')
    url.searchParams.delete('session_state')
    window.history.replaceState(
      null,
      '',
      returnTo || `${url.pathname}${url.search}`,
    )
  }

  if (!clientId) {
    cleanUrl()
    return returnTo || null
  }

  try {
    const response = await fetch(PROVIDERS[pending.provider].tokenUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: buildTokenBody(pending.provider, {
        clientId,
        code,
        codeVerifier: pending.codeVerifier,
        redirectUri: calendarRedirectUri(),
      }).toString(),
    })
    if (!response.ok) throw new Error('token')
    const data = (await response.json()) as TokenResponse
    if (typeof data.access_token !== 'string' || data.access_token === '') {
      throw new Error('token')
    }
    const expiresIn =
      typeof data.expires_in === 'number' && data.expires_in > 0
        ? data.expires_in
        : 3600
    storeToken({
      provider: pending.provider,
      accessToken: data.access_token,
      expiresAt: Date.now() + expiresIn * 1000,
    })
  } catch {
    /** Sin token: la interfaz sigue ofreciendo conectar; el .ics no cambia. */
  }
  cleanUrl()
  return returnTo || null
}

async function postEvent(
  url: string,
  token: CalendarToken,
  body: unknown,
): Promise<CalendarResult> {
  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token.accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    })
    if (response.ok) return { ok: true }
    if (response.status === 401) clearCalendarSession()
    return { ok: false, error: errorOf(response.status) }
  } catch {
    return { ok: false, error: 'network' }
  }
}

export const createGoogleEvent = (
  token: CalendarToken,
  source: CalendarEventSource,
): Promise<CalendarResult> =>
  postEvent(
    'https://www.googleapis.com/calendar/v3/calendars/primary/events',
    token,
    buildGoogleEventBody(source),
  )

export const createMicrosoftEvent = (
  token: CalendarToken,
  source: CalendarEventSource,
): Promise<CalendarResult> =>
  postEvent(
    'https://graph.microsoft.com/v1.0/me/events',
    token,
    buildMicrosoftEventBody(source),
  )

export const createCalendarEvent = (
  token: CalendarToken,
  source: CalendarEventSource,
): Promise<CalendarResult> =>
  token.provider === 'google'
    ? createGoogleEvent(token, source)
    : createMicrosoftEvent(token, source)

/**
 * Desconecta: borra la sesión local siempre. Google revoca el token con un
 * POST (sin navegar); Microsoft no tiene revoke público para PKCE, así que
 * devuelve la URL de logout para que la interfaz la abra.
 */
export async function disconnectCalendar(): Promise<string | null> {
  const token = loadCalendarToken()
  clearCalendarSession()
  if (!token) return null
  if (token.provider === 'google') {
    try {
      await fetch(PROVIDERS.google.revokeUrl ?? '', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({ token: token.accessToken }).toString(),
      })
    } catch {
      /** La sesión local ya se borró, que es lo que importa acá. */
    }
    return null
  }
  const logout = PROVIDERS.microsoft.logoutUrl
  return logout
    ? `${logout}?post_logout_redirect_uri=${encodeURIComponent(calendarRedirectUri())}`
    : null
}
