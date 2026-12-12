import { describe, expect, test } from 'bun:test'
import type { Interview } from './followup.ts'
import {
  buildAuthUrl,
  buildGoogleEventBody,
  buildMicrosoftEventBody,
  buildTokenBody,
  createPkcePair,
  isCalendarTokenValid,
  matchesState,
  parseCalendarToken,
  parsePending,
  pkceChallenge,
} from './calendarConnect.ts'

const interview: Interview = {
  id: 'i1',
  applicationId: 'a1',
  date: '2026-12-01',
  time: '15:30',
  place: 'Sala 3',
  link: 'https://meet.example.com/abc',
  contact: 'Ana (RR.HH.)',
  revision: 0,
}

const source = { interview, title: 'Cocinero', company: 'La Pasiva' }

describe('PKCE helpers', () => {
  test('el verifier tiene 43 caracteres base64url y el challenge deriva de él', async () => {
    const pair = await createPkcePair('a'.repeat(43))
    expect(pair.codeVerifier).toHaveLength(43)
    expect(pair.codeChallenge).toMatch(/^[A-Za-z0-9_-]+$/)
    expect(pair.codeChallenge).not.toBe(pair.codeVerifier)
    expect(pair.codeChallenge).toBe(await pkceChallenge('a'.repeat(43)))
  })

  test('state valida solo cuando coincide y no está vacío', () => {
    expect(matchesState('s1', 's1')).toBe(true)
    expect(matchesState('s1', 'otro')).toBe(false)
    expect(matchesState('s1', null)).toBe(false)
    expect(matchesState('', '')).toBe(false)
  })
})

describe('URLs y cuerpos de OAuth', () => {
  test('Google: endpoint, scope de eventos y PKCE S256', () => {
    const url = new URL(
      buildAuthUrl('google', {
        clientId: 'cid',
        redirectUri: 'https://jobs.example/',
        state: 'st',
        codeChallenge: 'ch',
      }),
    )
    expect(url.origin + url.pathname).toBe(
      'https://accounts.google.com/o/oauth2/v2/auth',
    )
    expect(url.searchParams.get('scope')).toBe(
      'https://www.googleapis.com/auth/calendar.events',
    )
    expect(url.searchParams.get('code_challenge_method')).toBe('S256')
    expect(url.searchParams.get('response_type')).toBe('code')
  })

  test('Microsoft: endpoint común, Calendars.ReadWrite y response_mode query', () => {
    const url = new URL(
      buildAuthUrl('microsoft', {
        clientId: 'cid',
        redirectUri: 'https://jobs.example/',
        state: 'st',
        codeChallenge: 'ch',
      }),
    )
    expect(url.origin + url.pathname).toBe(
      'https://login.microsoftonline.com/common/oauth2/v2.0/authorize',
    )
    expect(url.searchParams.get('scope')).toBe('Calendars.ReadWrite')
    expect(url.searchParams.get('response_mode')).toBe('query')
  })

  test('el cuerpo del token lleva code, verifier y redirect; MS suma scope', () => {
    const google = buildTokenBody('google', {
      clientId: 'cid',
      code: 'code1',
      codeVerifier: 'ver1',
      redirectUri: 'https://jobs.example/',
    })
    expect(google.get('grant_type')).toBe('authorization_code')
    expect(google.get('code_verifier')).toBe('ver1')
    expect(google.get('scope')).toBeNull()

    const microsoft = buildTokenBody('microsoft', {
      clientId: 'cid',
      code: 'code1',
      codeVerifier: 'ver1',
      redirectUri: 'https://jobs.example/',
    })
    expect(microsoft.get('scope')).toBe('Calendars.ReadWrite')
  })
})

describe('sesión guardada (parseo puro)', () => {
  test('un token válido se lee y uno vencido no sirve', () => {
    const now = 1_000_000
    const token = parseCalendarToken(
      JSON.stringify({
        provider: 'google',
        accessToken: 'tok',
        expiresAt: now + 1000,
      }),
    )
    expect(token?.accessToken).toBe('tok')
    expect(isCalendarTokenValid(token, now)).toBe(true)
    expect(isCalendarTokenValid(token, now + 2000)).toBe(false)
    expect(isCalendarTokenValid(null, now)).toBe(false)
  })

  test('basura guardada vuelve null, nunca lanza', () => {
    expect(parseCalendarToken('no-json')).toBeNull()
    expect(parseCalendarToken('{"provider":"otro"}')).toBeNull()
    expect(parseCalendarToken(null)).toBeNull()
    expect(parsePending('[]')).toBeNull()
    expect(parsePending(null)).toBeNull()
  })

  test('el pendiente conserva proveedor, verifier, state y vuelta', () => {
    const pending = parsePending(
      JSON.stringify({
        provider: 'microsoft',
        codeVerifier: 'v',
        state: 's',
        returnTo: '/?view=saved&tab=tracking',
      }),
    )
    expect(pending).toEqual({
      provider: 'microsoft',
      codeVerifier: 'v',
      state: 's',
      returnTo: '/?view=saved&tab=tracking',
    })
  })
})

describe('payloads de eventos', () => {
  test('Google: zona America/Montevideo, 60 minutos y aviso de un día', () => {
    const body = buildGoogleEventBody(source)
    expect(body.summary).toBe('Entrevista: Cocinero en La Pasiva')
    expect(body.start).toEqual({
      dateTime: '2026-12-01T15:30:00',
      timeZone: 'America/Montevideo',
    })
    expect(body.end.dateTime).toBe('2026-12-01T16:30:00')
    expect(body.location).toBe('Sala 3')
    expect(body.reminders).toEqual({
      useDefault: false,
      overrides: [{ method: 'popup', minutes: 1440 }],
    })
    expect(body.description).toContain('Ana (RR.HH.)')
  })

  test('Google: el fin cruza la medianoche sumando una hora', () => {
    const body = buildGoogleEventBody({
      ...source,
      interview: { ...interview, time: '23:30' },
    })
    expect(body.end.dateTime).toBe('2026-12-02T00:30:00')
  })

  test('Microsoft (Graph): subject, reminderMinutesBeforeStart 1440', () => {
    const body = buildMicrosoftEventBody(source)
    expect(body.subject).toBe('Entrevista: Cocinero en La Pasiva')
    expect(body.start).toEqual({
      dateTime: '2026-12-01T15:30:00',
      timeZone: 'America/Montevideo',
    })
    expect(body.end.dateTime).toBe('2026-12-01T16:30:00')
    expect(body.location).toEqual({ displayName: 'Sala 3' })
    expect(body.isReminderOn).toBe(true)
    expect(body.reminderMinutesBeforeStart).toBe(1440)
    expect(body.body.contentType).toBe('text')
  })

  test('sin empresa el asunto es solo el título', () => {
    const body = buildMicrosoftEventBody({ ...source, company: null })
    expect(body.subject).toBe('Entrevista: Cocinero')
  })
})
