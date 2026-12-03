import { describe, expect, test } from 'bun:test'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import {
  checkableUrl,
  dropClosed,
  ExternalCache,
  verdictFrom,
  type Verdict,
} from './closed.ts'
import { externalApplyUrl } from './sources/buscojobs.ts'
import type { Job } from './types.ts'

const MEETPIA =
  'https://workflow.meetpia.ai/careers/jobs/6ac7ad59b51bc61e64d6eac1'
/** Así viene en la página real: el JSON escapado dentro de un string de Next. */
const meetpiaBody = (status: string): string =>
  `self.__next_f.push([1,"{\\"language\\":\\"es\\",\\"status\\":\\"${status}\\",\\"positions\\":1}"])`

describe('verdictFrom', () => {
  test('a deleted posting is closed', () => {
    expect(verdictFrom('https://x.teamtailor.com/jobs/1', 410, '')).toBe(
      'closed',
    )
    expect(verdictFrom('https://x.seeker.com.uy/es/jobs/a', 404, '')).toBe(
      'closed',
    )
  })

  test('meetpia says it in the payload', () => {
    expect(verdictFrom(MEETPIA, 200, meetpiaBody('closed'))).toBe('closed')
    expect(verdictFrom(MEETPIA, 200, meetpiaBody('open'))).toBe('open')
  })

  test('a status field on another host does not decide', () => {
    expect(
      verdictFrom('https://empresa.com.uy/empleo', 200, meetpiaBody('closed')),
    ).toBe('unknown')
  })

  test('blocked, failing or plain pages keep the offer', () => {
    expect(verdictFrom(MEETPIA, 403, meetpiaBody('closed'))).toBe('unknown')
    expect(verdictFrom('https://docs.google.com/x', 401, '')).toBe('unknown')
    expect(verdictFrom('https://x.com/a', 500, '')).toBe('unknown')
    expect(verdictFrom('https://x.com/a', 200, '<html></html>')).toBe('unknown')
  })
})

describe('checkableUrl', () => {
  test('only http(s) urls', () => {
    expect(checkableUrl(' https://a.com/x ')).toBe('https://a.com/x')
    expect(checkableUrl('mailto:rrhh@a.com')).toBeNull()
    expect(checkableUrl('enviar CV a rrhh')).toBeNull()
    expect(checkableUrl(null)).toBeNull()
  })
})

describe('externalApplyUrl (BuscoJobs)', () => {
  test('reads ReferenciaExterna only for the external-url mode', () => {
    expect(
      externalApplyUrl({ IdModoPostulacion: 3, ReferenciaExterna: MEETPIA }),
    ).toBe(MEETPIA)
    expect(
      externalApplyUrl({ IdModoPostulacion: 1, ReferenciaExterna: MEETPIA }),
    ).toBeNull()
    expect(externalApplyUrl({ IdModoPostulacion: 3 })).toBeNull()
    expect(externalApplyUrl(null)).toBeNull()
  })
})

const job = (source_id: string): Job =>
  ({ source: 'buscojobs', source_id, title: source_id }) as Job

describe('dropClosed', () => {
  const urls: Record<string, string | null> = {
    a: 'https://ats.com/a',
    b: 'https://ats.com/b',
    c: null,
    d: 'https://ats.com/a',
  }
  const urlOf = (entry: Job): string | null => urls[entry.source_id] ?? null

  test('drops closed offers, keeps the rest and checks each url once', async () => {
    const asked: string[] = []
    const check = async (url: string): Promise<Verdict> => {
      asked.push(url)
      return url.endsWith('/a') ? 'closed' : 'unknown'
    }
    const jobs = ['a', 'b', 'c', 'd'].map(job)
    const result = await dropClosed(jobs, urlOf, new ExternalCache(), check)

    expect(result.kept.map((entry) => entry.source_id)).toEqual(['b', 'c'])
    expect(result.closed.map((entry) => entry.source_id)).toEqual(['a', 'd'])
    expect(asked.sort()).toEqual(['https://ats.com/a', 'https://ats.com/b'])
  })

  test('a cached verdict is not asked again', async () => {
    const cache = new ExternalCache()
    cache.set('https://ats.com/a', 'closed')
    cache.set('https://ats.com/b', 'open')
    const check = async (): Promise<Verdict> => {
      throw new Error('should not be called')
    }
    const result = await dropClosed(['a', 'b'].map(job), urlOf, cache, check)
    expect(result.checked).toBe(0)
    expect(result.kept.map((entry) => entry.source_id)).toEqual(['b'])
  })
})

describe('ExternalCache', () => {
  test('open expires, closed sticks, and it round-trips to disk', async () => {
    const now = Date.parse('2026-12-03T12:00:00Z')
    const cache = new ExternalCache()
    cache.set('https://a/open', 'open', now)
    cache.set('https://a/closed', 'closed', now)

    const later = now + 13 * 60 * 60 * 1000
    expect(cache.fresh('https://a/open', now)).toBe('open')
    expect(cache.fresh('https://a/open', later)).toBeUndefined()
    expect(cache.fresh('https://a/closed', later)).toBe('closed')

    const path = join(tmpdir(), `jobit-external-${process.pid}.json`)
    await cache.save(path)
    const loaded = await ExternalCache.load(path)
    expect(loaded.fresh('https://a/closed', later)).toBe('closed')

    loaded.prune(new Set(['https://a/open']))
    expect(loaded.fresh('https://a/closed', later)).toBeUndefined()
  })
})
