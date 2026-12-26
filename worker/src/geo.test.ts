import { afterEach, beforeEach, describe, expect, test } from 'bun:test'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import {
  attachGeo,
  buildQuery,
  cacheKey,
  carriedGeo,
  extractAddress,
  GeoCache,
  chooseProvider,
  Geocoder,
  googlePlaces,
  serper,
  isAnonymousCompany,
  nameMatches,
  type Fetcher,
} from './geo.ts'
import { insideDepartment } from './department-bounds.ts'
import type { Job } from './types.ts'

const job = (over: Partial<Job> = {}): Job => ({
  id: 'a',
  source: 'buscojobs',
  source_id: '1',
  title: 'Cajero',
  company: 'Tienda Inglesa',
  department: 'Montevideo',
  city: 'Pocitos',
  category: '',
  category_label: '',
  category_raw: '',
  date_posted: '2026-01-01',
  level: null,
  remote: null,
  job_type: null,
  salary: null,
  experience_years_min: null,
  no_experience: false,
  education_level: null,
  schedule: null,
  vacancies: null,
  closes_at: null,
  opens_at: null,
  description: '',
  requirements: null,
  apply_url: 'https://example.com/1',
  duplicates: [],
  ...over,
})

const places = (
  name: string,
  lat: number,
  lng: number,
  id = 'ChIJabc',
): Fetcher => {
  const fn = async () =>
    Response.json({
      places: [
        {
          id,
          displayName: { text: name },
          location: { latitude: lat, longitude: lng },
        },
      ],
    })
  return fn
}

let dir: string
beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), 'geo-'))
})
afterEach(() => rmSync(dir, { recursive: true, force: true }))

const geocoder = (
  fetcher: Fetcher,
  apiKey: string | undefined = 'k',
  now = () => Date.now(),
) => {
  const cache = new GeoCache(join(dir, 'geo.json'))
  const provider = apiKey ? googlePlaces(apiKey, fetcher) : null
  return { cache, g: new Geocoder({ provider, cache, now }) }
}

describe('empresas anónimas', () => {
  test.each([
    'Confidencial',
    'EMPRESA CONFIDENCIAL',
    'Empresa confidencial',
    'Reservado',
    'Importante empresa del medio',
    'Importante empresa de plaza',
    'Reconocida empresa multinacional',
    'Prestigiosa firma',
    'Anónimo',
    'No informada',
    '',
    null,
  ])('%p', (name) => expect(isAnonymousCompany(name)).toBe(true))

  test.each([
    'Tienda Inglesa',
    'Conaprole',
    'Importaciones del Sur S.A.',
    'Reservas del Este',
  ])('%p es una empresa', (name) =>
    expect(isAnonymousCompany(name)).toBe(false),
  )

  test('no consulta a Google', async () => {
    let calls = 0
    const { g } = geocoder(async () => (calls++, Response.json({})))
    expect(await g.resolve(job({ company: 'Confidencial' }))).toBeNull()
    expect(calls).toBe(0)
  })
})

describe('consulta', () => {
  test('empresa + lugar + Uruguay', () => {
    expect(buildQuery(job())?.query).toBe(
      'Tienda Inglesa, Pocitos, Montevideo, Uruguay',
    )
    expect(buildQuery(job())?.source).toBe('places')
  })

  test('la dirección del aviso manda', () => {
    const q = buildQuery(
      job({
        description:
          'Buen ambiente.\nLugar: Av. Italia 3456, Montevideo\nHorario: 9 a 18',
      }),
    )
    expect(q?.source).toBe('address')
    expect(q?.query).toBe(
      'Av. Italia 3456, Montevideo, Pocitos, Montevideo, Uruguay',
    )
    expect(q?.label).toBe('Av. Italia 3456, Montevideo')
  })

  test('extractAddress', () => {
    expect(extractAddress('Dirección: Rambla 25 de Agosto 100')).toBe(
      'Rambla 25 de Agosto 100',
    )
    expect(extractAddress('**Sede:** Bulevar Artigas 1234')).toBe(
      'Bulevar Artigas 1234',
    )
    expect(extractAddress('Lugar de trabajo: Montevideo')).toBeNull()
    expect(extractAddress('sin nada')).toBeNull()
  })

  test('nameMatches', () => {
    expect(nameMatches('Tienda Inglesa S.A.', 'Tienda Inglesa')).toBe(true)
    expect(nameMatches('Tienda Inglesa', 'Farmashop')).toBe(false)
  })
})

describe('Places', () => {
  test('sin clave: null, un solo aviso y ninguna consulta', async () => {
    const warns: string[] = []
    const original = console.warn
    console.warn = (m: string) => void warns.push(m)
    let calls = 0
    const { g } = geocoder(async () => (calls++, Response.json({})), '')
    expect(await g.resolve(job())).toBeNull()
    expect(await g.resolve(job({ company: 'Otra' }))).toBeNull()
    console.warn = original
    expect(calls).toBe(0)
    expect(warns).toEqual([
      'geo: sin GOOGLE_MAPS_API_KEY ni SERPER_API_KEY, solo se conservan las ubicaciones de la corrida anterior',
    ])
  })

  test('resultado válido y pedido correcto', async () => {
    let seen: {
      headers: Record<string, string>
      body: Record<string, unknown>
    } | null = null
    const { g } = geocoder(async (_url, init) => {
      seen = {
        headers: init.headers as Record<string, string>,
        body: JSON.parse(String(init.body)),
      }
      return places('Tienda Inglesa Pocitos', -34.91, -56.15)(_url, init)
    })
    expect(await g.resolve(job())).toEqual({
      lat: -34.91,
      lng: -56.15,
      label: 'Tienda Inglesa, Pocitos, Montevideo',
      source: 'places',
      place_id: 'ChIJabc',
      checked_at: expect.any(String),
    })
    expect(seen!.body.regionCode).toBe('UY')
    expect(seen!.body.locationRestriction).toBeDefined()
    expect(seen!.headers['X-Goog-FieldMask']).toContain('places.location')
  })

  test('caché: la segunda vez no consulta', async () => {
    let calls = 0
    const f = places('Tienda Inglesa', -34.9, -56.1)
    const { g } = geocoder(async (u, i) => (calls++, f(u, i)))
    await g.resolve(job())
    expect((await g.resolve(job()))?.place_id).toBe('ChIJabc')
    expect(calls).toBe(1)
  })

  test('caché: lat/lng vencidos (30 días) se vuelven a pedir', async () => {
    let calls = 0
    const f = places('Tienda Inglesa', -34.9, -56.1)
    let t = Date.parse('2026-01-01')
    const { g } = geocoder(
      async (u, i) => (calls++, f(u, i)),
      'k',
      () => t,
    )
    await g.resolve(job())
    t += 29 * 24 * 60 * 60 * 1000
    await g.resolve(job())
    expect(calls).toBe(2)
  })

  test('los null también se cachean', async () => {
    let calls = 0
    const { g } = geocoder(async () => (calls++, Response.json({})))
    expect(await g.resolve(job())).toBeNull()
    expect(await g.resolve(job())).toBeNull()
    expect(calls).toBe(1)
  })

  test('fuera de Uruguay: null', async () => {
    const { g } = geocoder(places('Tienda Inglesa', 40.4, -3.7))
    expect(await g.resolve(job())).toBeNull()
  })

  test('nombre que no coincide: null', async () => {
    const { g } = geocoder(places('Farmashop', -34.9, -56.1))
    expect(await g.resolve(job())).toBeNull()
  })

  test('dirección explícita: source address, sin exigir el nombre', async () => {
    const { g } = geocoder(places('Edificio Torre', -34.9, -56.16))
    const geo = await g.resolve(
      job({ description: 'Dirección: Av. Italia 3456' }),
    )
    expect(geo?.source).toBe('address')
    expect(geo?.label).toBe('Av. Italia 3456')
  })

  test('error de red: null y no se cachea', async () => {
    let calls = 0
    const { g } = geocoder(async () => {
      calls++
      throw new Error('boom')
    })
    const original = console.warn
    console.warn = () => {}
    expect(await g.resolve(job())).toBeNull()
    expect(await g.resolve(job())).toBeNull()
    console.warn = original
    expect(calls).toBe(2)
  })

  test('el presupuesto reparte la carga entre corridas', async () => {
    let calls = 0
    const f = places('Acme', -34.9, -56.1)
    const cache = new GeoCache(join(dir, 'geo.json'))
    const g = new Geocoder({
      provider: googlePlaces('k', async (u, i) => (calls++, f(u, i))),
      cache,
      budget: 1,
    })
    await g.resolve(job({ company: 'Acme' }))
    expect(await g.resolve(job({ company: 'Acme Dos' }))).toBeNull()
    expect(calls).toBe(1)
    expect(g.deferred).toBe(1)
  })
})

const serperHit = (
  title: string,
  latitude: number,
  longitude: number,
  extra: Record<string, unknown> = { placeId: 'ChIJser' },
): Fetcher => {
  const fn = async () =>
    Response.json({ places: [{ title, latitude, longitude, ...extra }] })
  return fn
}

const withSerper = (fetcher: Fetcher) => {
  const cache = new GeoCache(join(dir, 'geo.json'))
  return new Geocoder({ provider: serper('s', fetcher), cache })
}

describe('Serper', () => {
  test('resultado válido y pedido correcto', async () => {
    let seen: {
      url: string
      headers: Record<string, string>
      body: Record<string, unknown>
    } | null = null
    const g = withSerper(async (url, init) => {
      seen = {
        url,
        headers: init.headers as Record<string, string>,
        body: JSON.parse(String(init.body)),
      }
      return serperHit('Tienda Inglesa Pocitos', -34.91, -56.15)(url, init)
    })
    expect(await g.resolve(job())).toEqual({
      lat: -34.91,
      lng: -56.15,
      label: 'Tienda Inglesa, Pocitos, Montevideo',
      source: 'places',
      place_id: 'ChIJser',
      checked_at: expect.any(String),
    })
    expect(seen!.url).toBe('https://google.serper.dev/places')
    expect(seen!.headers['X-API-KEY']).toBe('s')
    expect(seen!.body.gl).toBe('uy')
  })

  test('sin placeId usa el cid', async () => {
    const g = withSerper(
      serperHit('Tienda Inglesa', -34.9, -56.1, { cid: '123' }),
    )
    expect((await g.resolve(job()))?.place_id).toBe('cid:123')
  })

  test('mismos filtros: fuera de Uruguay y nombre que no coincide', async () => {
    expect(
      await withSerper(serperHit('Tienda Inglesa', 40.4, -3.7)).resolve(job()),
    ).toBeNull()
    expect(
      await withSerper(serperHit('Farmashop', -34.9, -56.1)).resolve(job()),
    ).toBeNull()
  })

  test('coordenadas corruptas o ausentes: null', async () => {
    const bad = serperHit('Tienda Inglesa', 4260.07, -56.16)
    expect(await withSerper(bad).resolve(job())).toBeNull()
    const none = async () =>
      Response.json({ places: [{ title: 'Tienda Inglesa', cid: '1' }] })
    expect(await withSerper(none).resolve(job())).toBeNull()
  })

  test('sin resultados: null y se cachea', async () => {
    let calls = 0
    const g = withSerper(async () => (calls++, Response.json({ places: [] })))
    expect(await g.resolve(job())).toBeNull()
    expect(await g.resolve(job())).toBeNull()
    expect(calls).toBe(1)
  })

  test('402 (sin crédito) corta la corrida', async () => {
    let calls = 0
    const g = withSerper(
      async () => (calls++, new Response('', { status: 402 })),
    )
    const original = console.warn
    console.warn = () => {}
    await g.resolve(job())
    await g.resolve(job({ company: 'Otra' }))
    console.warn = original
    expect(calls).toBe(1)
  })
})

describe('elección del proveedor', () => {
  test('sin claves: ninguno', () => {
    expect(chooseProvider({})).toBeNull()
  })
  test('por defecto, el que tenga clave (Google primero)', () => {
    expect(chooseProvider({ SERPER_API_KEY: 's' })?.name).toBe('serper')
    expect(chooseProvider({ GOOGLE_MAPS_API_KEY: 'g' })?.name).toBe(
      'google-places',
    )
    expect(
      chooseProvider({ GOOGLE_MAPS_API_KEY: 'g', SERPER_API_KEY: 's' })?.name,
    ).toBe('google-places')
  })
  test('GEO_PROVIDER manda, pero necesita su clave', () => {
    const both = { GOOGLE_MAPS_API_KEY: 'g', SERPER_API_KEY: 's' }
    expect(chooseProvider({ ...both, GEO_PROVIDER: 'serper' })?.name).toBe(
      'serper',
    )
    expect(
      chooseProvider({ GEO_PROVIDER: 'serper', GOOGLE_MAPS_API_KEY: 'g' }),
    ).toBeNull()
  })
})

describe('conservar la ubicación de la corrida anterior', () => {
  const DAY = 24 * 60 * 60 * 1000
  const now = Date.parse('2026-12-23T12:00:00Z')
  const previousGeo = (checkedAt: string) => ({
    lat: -34.91,
    lng: -56.15,
    label: 'Tienda Inglesa, Pocitos, Montevideo',
    source: 'places' as const,
    place_id: 'ChIJabc',
    checked_at: checkedAt,
  })
  const before = (checkedAt: string, over: Partial<Job> = {}) =>
    new Map([['a', job({ ...over, geo: previousGeo(checkedAt) })]])
  const quiet = <T>(fn: () => Promise<T>): Promise<T> => {
    const original = console.warn
    console.warn = () => {}
    return fn().finally(() => {
      console.warn = original
    })
  }

  test('sin clave conserva la anterior en vez de borrarla', async () => {
    const jobs = [job()]
    const result = await quiet(() =>
      attachGeo(jobs, {
        provider: null,
        cache: GeoCache.memory(),
        now: () => now,
        previous: [...before('2026-12-22T04:30:00Z').values()],
      }),
    )
    expect(jobs[0]?.geo?.place_id).toBe('ChIJabc')
    expect(result).toEqual({
      resolved: 1,
      requests: 0,
      deferred: 0,
      kept: 1,
      outside: 0,
    })
  })

  test('sin presupuesto también conserva', async () => {
    const jobs = [job()]
    const result = await attachGeo(jobs, {
      provider: googlePlaces('k', places('Tienda Inglesa', -34.9, -56.1)),
      cache: GeoCache.memory(),
      budget: 0,
      now: () => now,
      previous: [...before('2026-12-22T04:30:00Z').values()],
    })
    expect(jobs[0]?.geo?.place_id).toBe('ChIJabc')
    expect(result.kept).toBe(1)
    expect(result.deferred).toBe(1)
  })

  test('si se consultó y no hay lugar, no revive la anterior', async () => {
    const jobs = [job()]
    await attachGeo(jobs, {
      provider: googlePlaces('k', async () => Response.json({})),
      cache: GeoCache.memory(),
      now: () => now,
      previous: [...before('2026-12-22T04:30:00Z').values()],
    })
    expect(jobs[0]?.geo).toBeNull()
  })

  test('vencida a los 28 días', () => {
    const old = new Date(now - 28 * DAY).toISOString()
    expect(carriedGeo(job(), before(old), now)).toBeNull()
    const recent = new Date(now - 27 * DAY).toISOString()
    expect(carriedGeo(job(), before(recent), now)?.place_id).toBe('ChIJabc')
  })

  test('sin fecha de consulta no se conserva', () => {
    const map = new Map([
      ['a', job({ geo: { ...previousGeo(''), checked_at: undefined } })],
    ])
    expect(carriedGeo(job(), map, now)).toBeNull()
  })

  test('si cambió la empresa o el lugar buscado, no se conserva', () => {
    const map = before('2026-12-22T04:30:00Z')
    expect(carriedGeo(job({ company: 'Farmashop' }), map, now)).toBeNull()
    expect(carriedGeo(job({ city: 'Carrasco' }), map, now)).toBeNull()
  })
})

describe('lugar fuera del departamento de la oferta', () => {
  // La oficina de Randstad en Montevideo, la que Google devuelve para
  // "Randstad, Maldonado".
  const OFFICE = places('Randstad', -34.8890861, -56.1658774)

  test('una agencia del interior ubicada en Montevideo queda sin pin', async () => {
    const jobs = [job({ company: 'Randstad', department: 'Maldonado' })]
    const result = await attachGeo(jobs, {
      provider: googlePlaces('k', OFFICE),
      cache: GeoCache.memory(),
    })
    expect(jobs[0]?.geo).toBeNull()
    expect(result.outside).toBe(1)
    expect(result.resolved).toBe(0)
  })

  test('la misma oficina sirve para una oferta de Montevideo', async () => {
    const jobs = [job({ company: 'Randstad', department: 'Montevideo' })]
    await attachGeo(jobs, {
      provider: googlePlaces('k', OFFICE),
      cache: GeoCache.memory(),
    })
    expect(jobs[0]?.geo?.lat).toBeCloseTo(-34.889)
  })

  test('sin departamento no se compara', async () => {
    const jobs = [job({ company: 'Randstad', department: null })]
    await attachGeo(jobs, {
      provider: googlePlaces('k', OFFICE),
      cache: GeoCache.memory(),
    })
    expect(jobs[0]?.geo).not.toBeNull()
  })

  test('una caché vieja con el pin equivocado tampoco se usa', async () => {
    const cache = GeoCache.memory()
    const target = job({ company: 'Randstad', department: 'Artigas' })
    const plan = buildQuery(target)!
    cache.set(cacheKey(plan.query), {
      checked_at: new Date().toISOString(),
      place_id: 'ChIJoficina',
      lat: -34.8890861,
      lng: -56.1658774,
    })
    const result = await attachGeo([target], {
      provider: googlePlaces('k', OFFICE),
      cache,
    })
    expect(target.geo).toBeNull()
    expect(result.requests).toBe(0)
  })

  test('un pin en su departamento se acepta', () => {
    expect(insideDepartment('Salto', -31.3934754, -57.946722799999996)).toBe(
      true,
    )
    expect(insideDepartment('Flores', -32.3182046, -58.0838828)).toBe(false)
    expect(insideDepartment('Maldonado', -34.96, -54.95)).toBe(true)
    expect(insideDepartment('Montevideo', -34.96, -54.95)).toBe(false)
  })
})
