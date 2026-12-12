import { afterEach, beforeEach, describe, expect, test } from 'bun:test'
import { jobsQueryKey, sendEvents, sendStats } from './api.ts'
import type { UsageEvent } from './events.ts'
import { type CustomFeed, fetchFeed } from './feed.ts'
import {
  DEFAULT_PRIVACY,
  type Privacy,
  type PrivacyCategory,
  PRIVACY_CATEGORIES,
  allows,
  locked,
  privacyOf,
  readPrivacy,
  settingsOf,
  withCategory,
  withZdr,
} from './privacy.ts'
import { EMPTY_PROFILE, type Profile } from './profile.ts'
import { type BoardContext, jobsQuery } from './query.ts'
import { toRanking } from './ranking.ts'
import { anonymousStats } from './stats.ts'
import { pullSync, pushSync } from './sync.ts'
import { flushEvents, setTracking, track } from './track.ts'
import { EMPTY_FILTERS, EMPTY_PREFERENCES } from './types.ts'

const profile: Profile = { ...EMPTY_PROFILE, education: 'secondary' }

/** Todo prendido: ningún default apaga nada. */
const open = privacyOf(DEFAULT_PRIVACY, profile)

/** Solo la categoría pedida prendida. */
const only = (category: PrivacyCategory): Privacy =>
  privacyOf(
    {
      zdr: false,
      sync: category === 'sync',
      feeds: category === 'feeds',
      ranking: category === 'ranking',
      links: category === 'links',
      calendar: category === 'calendar',
    },
    { shareStats: category === 'stats' },
  )

const usage = {
  saved: 1,
  applications: 0,
  interviews: 0,
  closed: 0,
  sources: [],
}

const event: UsageEvent = { kind: 'offer_view', id: 'job-1' }

const feed: CustomFeed = {
  id: 'f1',
  url: 'https://example.com/jobs.json',
  label: 'Propia',
  enabled: true,
}

describe('privacy: la decisión', () => {
  test('por defecto no se apaga nada y nada está bloqueado', () => {
    for (const category of PRIVACY_CATEGORIES) {
      expect(allows(open, category)).toBe(true)
    }
    expect(locked(open)).toBe(false)
  })

  test('cada categoría depende de su propio interruptor', () => {
    for (const category of PRIVACY_CATEGORIES) {
      const one = only(category)
      expect(allows(one, category)).toBe(true)
      for (const other of PRIVACY_CATEGORIES) {
        if (other !== category) expect(allows(one, other)).toBe(false)
      }
    }
  })

  test('el modo ZDR gana sobre cada interruptor', () => {
    const zdr = withZdr(open, true)
    for (const category of PRIVACY_CATEGORIES) {
      expect(allows(zdr, category)).toBe(false)
    }
    expect(locked(zdr)).toBe(true)
  })

  test('con ZDR prendido, los interruptores no cambian', () => {
    const zdr = withZdr(open, true)
    for (const category of PRIVACY_CATEGORIES) {
      expect(withCategory(zdr, category, false)).toBe(zdr)
      expect(withCategory(zdr, category, true)).toBe(zdr)
    }
  })

  test('apagar ZDR devuelve lo que se había elegido', () => {
    const chosen = withCategory(
      withCategory(open, 'feeds', false),
      'stats',
      false,
    )
    const back = withZdr(withZdr(chosen, true), false)

    expect(allows(back, 'feeds')).toBe(false)
    expect(allows(back, 'stats')).toBe(false)
    expect(allows(back, 'ranking')).toBe(true)
    expect(allows(back, 'sync')).toBe(true)
  })

  test('sin ZDR, cada interruptor se prende y se apaga solo', () => {
    const off = withCategory(open, 'ranking', false)
    expect(allows(off, 'ranking')).toBe(false)
    expect(allows(off, 'stats')).toBe(true)
    expect(allows(withCategory(off, 'ranking', true), 'ranking')).toBe(true)
  })
})

describe('privacy: lo guardado', () => {
  test('settingsOf deja afuera lo que vive en el perfil', () => {
    expect(settingsOf(withCategory(open, 'stats', false))).toEqual(
      DEFAULT_PRIVACY,
    )
  })

  test('un guardado roto vuelve a los defaults, sin apagar nada', () => {
    expect(readPrivacy(null)).toEqual(DEFAULT_PRIVACY)
    expect(readPrivacy('nada')).toEqual(DEFAULT_PRIVACY)
    expect(readPrivacy({ zdr: 'sí', sync: 3 })).toEqual(DEFAULT_PRIVACY)
  })

  test('lo que falta toma su default y lo que está se respeta', () => {
    expect(readPrivacy({ zdr: true })).toEqual({
      ...DEFAULT_PRIVACY,
      zdr: true,
    })
    expect(readPrivacy({ feeds: false, ranking: false })).toEqual({
      ...DEFAULT_PRIVACY,
      feeds: false,
      ranking: false,
    })
  })
})

describe('privacy: nada sale si está apagado', () => {
  let calls: string[]
  const realFetch = globalThis.fetch
  const realNavigator = globalThis.navigator

  /** Todo pedido queda anotado y contesta vacío: lo que importa es si hubo. */
  const watch = () => {
    globalThis.fetch = ((input: string | URL | Request) => {
      calls.push(String(input))
      return Promise.resolve(
        new Response(JSON.stringify({ ok: true, user: null }), {
          headers: { 'Content-Type': 'application/json' },
        }),
      )
    }) as typeof fetch
  }

  beforeEach(() => {
    calls = []
    watch()
  })

  afterEach(() => {
    globalThis.fetch = realFetch
    Object.defineProperty(globalThis, 'navigator', {
      configurable: true,
      value: realNavigator,
    })
  })

  test('el resumen anónimo no llama a fetch con las estadísticas apagadas', async () => {
    await sendStats(
      anonymousStats(profile, usage),
      withCategory(open, 'stats', false),
    )
    expect(calls).toEqual([])

    await sendStats(anonymousStats(profile, usage), open)
    expect(calls).toEqual(['/api/stats'])
  })

  test('con ZDR no se manda el resumen aunque el interruptor esté prendido', async () => {
    await sendStats(anonymousStats(profile, usage), withZdr(open, true))
    expect(calls).toEqual([])
  })

  test('los eventos no se mandan con las estadísticas apagadas', () => {
    const beacons: string[] = []
    Object.defineProperty(globalThis, 'navigator', {
      configurable: true,
      value: { sendBeacon: (url: string) => (beacons.push(url), true) },
    })

    sendEvents([event], withCategory(open, 'stats', false))
    expect(beacons).toEqual([])
    expect(calls).toEqual([])

    sendEvents([event], open)
    expect(beacons).toEqual(['/api/events'])
  })

  test('la cola de eventos consulta el módulo al juntar y al mandar', () => {
    const beacons: string[] = []
    Object.defineProperty(globalThis, 'navigator', {
      configurable: true,
      value: { sendBeacon: (url: string) => (beacons.push(url), true) },
    })

    setTracking(open)
    track(event)
    setTracking(withCategory(open, 'stats', false))
    flushEvents()
    expect(beacons).toEqual([])

    setTracking(open)
    track(event)
    flushEvents()
    expect(beacons).toEqual(['/api/events'])
  })

  test('el sync no hace ni un pedido sin permiso', async () => {
    const blocked = withCategory(open, 'sync', false)

    const pulled = await pullSync(blocked)
    const pushed = await pushSync(
      {
        saved: [],
        dismissed: [],
        preferences: EMPTY_PREFERENCES,
        applications: [],
        sources: [],
        feeds: [],
        companies: [],
        profile,
      },
      blocked,
    )

    expect(calls).toEqual([])
    expect(pulled).toEqual({
      ok: true,
      value: { enabled: false, payload: null, updated_at: '' },
    })
    expect(pushed.ok).toBe(true)

    await pullSync(open)
    expect(calls).toEqual(['/api/me/sync'])
  })

  test('una fuente propia no se pide con las fuentes apagadas', async () => {
    const blocked = await fetchFeed(feed, withCategory(open, 'feeds', false))
    expect(calls).toEqual([])
    expect(blocked).toEqual({ feedId: 'f1', jobs: [], error: null })

    await fetchFeed(feed, open).catch(() => {})
    expect(calls).toEqual([feed.url])
  })

  test('sin permiso, la consulta no lleva el perfil', () => {
    const board = (privacy: Privacy): BoardContext => ({
      filters: EMPTY_FILTERS,
      preferences: EMPTY_PREFERENCES,
      ranking: toRanking(EMPTY_PREFERENCES, profile),
      savedIds: [],
      discardedIds: [],
      sources: [],
      myCompanies: [],
      similarOnly: false,
      reviewing: false,
      privacy,
    })

    const withProfile = jobsQueryKey(jobsQuery('all', board(open)))
    expect(withProfile).toContain('sort=match')
    expect(withProfile).toContain('rank_education')

    const without = jobsQueryKey(
      jobsQuery('all', board(withCategory(open, 'ranking', false))),
    )
    expect(without).not.toContain('sort=match')
    expect(without).not.toContain('rank_education')

    const zdr = jobsQueryKey(jobsQuery('all', board(withZdr(open, true))))
    expect(zdr).not.toContain('rank_education')
    expect(zdr).not.toContain('sort=match')
  })
})
