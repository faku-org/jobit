import { afterEach, describe, expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import {
  INDEXNOW_ENDPOINT,
  INDEXNOW_KEY,
  changedJobUrls,
  indexNowPayload,
  submitIndexNow,
} from './indexnow.ts'
import type { Job } from './types.ts'

process.env.PUBLIC_ORIGIN = 'https://jobs.test'

afterEach(() => {
  delete process.env.INDEXNOW_ENABLED
})

const job = (id: string, title = 'Cajero'): Job =>
  ({
    id,
    source: 'buscojobs',
    title,
    company: 'Super Uno',
    department: 'Montevideo',
    category: 'ventas',
    date_posted: '2026-12-01T00:00:00.000Z',
  }) as Job

describe('IndexNow', () => {
  test('la clave pública está servida en web/public con el mismo valor', () => {
    const file = readFileSync(
      join(import.meta.dir, '../../web/public', `${INDEXNOW_KEY}.txt`),
      'utf8',
    )
    expect(file).toBe(INDEXNOW_KEY)
    expect(INDEXNOW_KEY).toMatch(/^[a-f0-9]{32}$/)
  })

  test('el payload lleva host, clave, keyLocation y las URLs únicas', () => {
    const payload = indexNowPayload(
      ['https://jobs.test/empleo/a', 'https://jobs.test/empleo/a'],
      'https://jobs.test/',
    )
    expect(payload).toEqual({
      host: 'jobs.test',
      key: INDEXNOW_KEY,
      keyLocation: `https://jobs.test/${INDEXNOW_KEY}.txt`,
      urlList: ['https://jobs.test/empleo/a'],
    })
  })

  test('detecta ofertas nuevas, cambiadas y retiradas', () => {
    const urls = changedJobUrls(
      [job('a'), job('b'), job('c')],
      [job('a'), job('b', 'Cajero nocturno'), job('d')],
      'https://jobs.test',
    )
    expect(urls.sort()).toEqual([
      'https://jobs.test/empleo/b',
      'https://jobs.test/empleo/c',
      'https://jobs.test/empleo/d',
    ])
  })

  test('sin ofertas cambiadas no llama a IndexNow', async () => {
    let called = false
    process.env.INDEXNOW_ENABLED = '1'
    const sent = await submitIndexNow([], (async () => {
      called = true
      return new Response(null, { status: 200 })
    }) as unknown as typeof fetch)
    expect(sent).toBe(false)
    expect(called).toBe(false)
  })

  test('manda el POST a IndexNow cuando está habilitado', async () => {
    process.env.INDEXNOW_ENABLED = '1'
    const seen: { url?: string; body?: unknown } = {}
    const fetcher = (async (
      url: string | URL | Request,
      init?: RequestInit,
    ) => {
      seen.url = String(url)
      seen.body = JSON.parse(String(init?.body ?? '{}'))
      return new Response(null, { status: 200 })
    }) as unknown as typeof fetch

    const sent = await submitIndexNow(['https://jobs.test/empleo/a'], fetcher)
    expect(sent).toBe(true)
    expect(seen.url).toBe(INDEXNOW_ENDPOINT)
    expect(seen.body).toEqual({
      host: 'jobs.test',
      key: INDEXNOW_KEY,
      keyLocation: `https://jobs.test/${INDEXNOW_KEY}.txt`,
      urlList: ['https://jobs.test/empleo/a'],
    })
  })

  test('un error de IndexNow no lanza', async () => {
    process.env.INDEXNOW_ENABLED = '1'
    const sent = await submitIndexNow(
      ['https://jobs.test/empleo/a'],
      (async () => {
        throw new Error('sin red')
      }) as unknown as typeof fetch,
    )
    expect(sent).toBe(false)
  })

  test('en desarrollo o en tests no manda nada por defecto', async () => {
    let called = false
    const sent = await submitIndexNow(
      ['https://jobs.test/empleo/a'],
      (async () => {
        called = true
        return new Response(null, { status: 200 })
      }) as unknown as typeof fetch,
    )
    expect(sent).toBe(false)
    expect(called).toBe(false)
  })
})
