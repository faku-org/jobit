import { afterEach, describe, expect, it, spyOn } from 'bun:test'
import {
  cache,
  layered,
  memoryCache,
  redisEnabled,
  resetCache,
} from './cache.ts'

afterEach(() => {
  delete process.env.REDIS_URL
  resetCache()
})

describe('memoryCache', () => {
  it('devuelve lo guardado y vence con el tiempo', async () => {
    let now = 1_000
    const store = memoryCache(() => now)
    await store.set('a', 'uno', 10)
    expect(await store.get('a')).toBe('uno')
    now += 10_001
    expect(await store.get('a')).toBeNull()
  })

  it('suelta lo más viejo al pasar el tope', async () => {
    const store = memoryCache()
    for (let i = 0; i < 501; i++) await store.set(`k${i}`, 'v', 60)
    expect(await store.get('k0')).toBeNull()
    expect(await store.get('k500')).toBe('v')
  })
})

describe('layered', () => {
  it('sin Redis es solo memoria', async () => {
    const store = layered(null, memoryCache())
    await store.set('a', 'uno', 60)
    expect(await store.get('a')).toBe('uno')
  })

  it('lee de Redis cuando la memoria no lo tiene y escribe en los dos', async () => {
    const remote = new Map<string, string>([['r', 'remoto']])
    const ttls: [string, number][] = []
    const store = layered(
      {
        get: async (key) => remote.get(key) ?? null,
        set: async (key, value) => void remote.set(key, value),
        expire: async (key, seconds) => void ttls.push([key, seconds]),
      },
      memoryCache(),
    )
    expect(await store.get('r')).toBe('remoto')
    await store.set('n', 'nuevo', 30)
    expect(remote.get('n')).toBe('nuevo')
    expect(ttls).toEqual([['n', 30]])
  })

  it('si Redis se cae sigue con la memoria y avisa una sola vez', async () => {
    const boom = async (): Promise<never> => {
      throw new Error('ECONNREFUSED')
    }
    const log = spyOn(console, 'error').mockImplementation(() => {})
    const store = layered({ get: boom, set: boom, expire: boom }, memoryCache())
    await store.set('a', 'uno', 60)
    expect(await store.get('a')).toBe('uno')
    expect(await store.get('otra')).toBeNull()
    expect(log).toHaveBeenCalledTimes(1)
    log.mockRestore()
  })
})

describe('cache()', () => {
  it('sin REDIS_URL queda apagado Redis y anda en memoria', async () => {
    delete process.env.REDIS_URL
    expect(redisEnabled()).toBe(false)
    await cache().set('x', 'y', 60)
    expect(await cache().get('x')).toBe('y')
  })
})
