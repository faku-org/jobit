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

describe('layered: un Redis caído o colgado', () => {
  const hang = (): Promise<never> => new Promise(() => {})

  it('un Redis colgado no frena el pedido: corta por tiempo y suelta la conexión', async () => {
    const log = spyOn(console, 'error').mockImplementation(() => {})
    let resets = 0
    const store = layered(
      {
        get: hang,
        set: hang,
        expire: hang,
        reset: () => void (resets += 1),
      },
      memoryCache(),
      { timeoutMs: 20 },
    )
    const started = Date.now()
    expect(await store.get('a')).toBeNull()
    expect(Date.now() - started).toBeLessThan(500)
    expect(resets).toBe(1)
    log.mockRestore()
  })

  it('después de una falla lo deja en paz hasta que pasa el enfriamiento', async () => {
    const log = spyOn(console, 'error').mockImplementation(() => {})
    let now = 0
    let calls = 0
    let up = false
    const store = layered(
      {
        get: async () => {
          calls += 1
          if (!up) throw new Error('ECONNREFUSED')
          return 'remoto'
        },
        set: async () => {},
        expire: async () => {},
      },
      memoryCache(() => now),
      { cooldownMs: 1_000, now: () => now },
    )

    expect(await store.get('k')).toBeNull()
    expect(calls).toBe(1)
    expect(await store.get('k')).toBeNull()
    expect(calls).toBe(1)

    up = true
    now += 1_001
    expect(await store.get('k')).toBe('remoto')
    expect(calls).toBe(2)
    expect(log).toHaveBeenCalledTimes(1)
    log.mockRestore()
  })

  it('cada caída se avisa una vez, aunque Redis vuelva y se caiga de nuevo', async () => {
    const log = spyOn(console, 'error').mockImplementation(() => {})
    let now = 0
    let up = false
    const store = layered(
      {
        get: async () => {
          if (!up) throw new Error('ECONNREFUSED')
          return null
        },
        set: async () => {},
        expire: async () => {},
      },
      memoryCache(() => now),
      { cooldownMs: 10, now: () => now },
    )

    await store.get('a')
    now += 11
    up = true
    await store.get('b')
    now += 11
    up = false
    await store.get('c')
    expect(log).toHaveBeenCalledTimes(2)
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
