import { beforeEach, describe, expect, test } from 'bun:test'

process.env.DB_FILE = ':memory:'

const { closeDb, db } = await import('./db.ts')
const { resetLimits } = await import('./limit.ts')
const { app } = await import('./index.ts')
const sync = await import('./sync.ts')

beforeEach(() => {
  closeDb()
  resetLimits()
})

const b64 = (bytes: Uint8Array): string =>
  Buffer.from(bytes).toString('base64url')
const random = (length = 32): string =>
  b64(crypto.getRandomValues(new Uint8Array(length)))

const call = (
  path: string,
  init: RequestInit = {},
  address = '203.0.113.7',
): Promise<Response> =>
  app.handle(
    new Request(`http://localhost${path}`, {
      ...init,
      headers: {
        'x-forwarded-for': address,
        ...(init.headers as Record<string, string>),
      },
    }),
  )

const post = (path: string, body: unknown, address?: string) =>
  call(
    path,
    {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(body),
    },
    address,
  )

const blobCall = (method: string, token: string, blob?: string) =>
  call('/api/link/blob', {
    method,
    headers: {
      'x-link-token': token,
      ...(blob === undefined ? {} : { 'content-type': 'application/json' }),
    },
    ...(blob === undefined ? {} : { body: JSON.stringify({ blob }) }),
  })

const WRAPPED = random(60)
const T0 = new Date('2026-12-05T10:00:00.000Z')
const after = (ms: number): Date => new Date(T0.getTime() + ms)

describe('emparejar: un solo uso', () => {
  test('el código se entrega una vez y la fila desaparece', () => {
    const lookup = random()
    expect(sync.createPairing(lookup, WRAPPED, T0).ok).toBe(true)

    const first = sync.claimPairing(lookup, after(1000))
    expect(first).toEqual({ ok: true, value: WRAPPED })

    const second = sync.claimPairing(lookup, after(2000))
    expect(second).toEqual({ ok: false, error: 'missing' })

    const left = db()
      .query<{ n: number }, []>('SELECT COUNT(*) AS n FROM device_pairings')
      .get()
    expect(left?.n).toBe(0)
  })

  test('dos reclamos seguidos por HTTP: gana uno solo', async () => {
    const lookup = random()
    await post('/api/link/pair', { lookup, wrapped: WRAPPED })

    const [one, two] = await Promise.all([
      post('/api/link/claim', { lookup }),
      post('/api/link/claim', { lookup }),
    ])
    expect([one.status, two.status].sort()).toEqual([200, 404])
  })

  test('un código que no existe contesta lo mismo que uno usado', async () => {
    const lookup = random()
    await post('/api/link/pair', { lookup, wrapped: WRAPPED })
    await post('/api/link/claim', { lookup })

    const used = await post('/api/link/claim', { lookup })
    const never = await post('/api/link/claim', { lookup: random() })
    expect(used.status).toBe(404)
    expect(never.status).toBe(404)
    expect(await used.json()).toEqual(await never.json())
  })

  test('el mismo lookup no se puede registrar dos veces mientras vive', () => {
    const lookup = random()
    sync.createPairing(lookup, WRAPPED, T0)
    expect(sync.createPairing(lookup, random(60), after(1000))).toEqual({
      ok: false,
      error: 'taken',
    })
  })
})

describe('emparejar: vence', () => {
  test('vive cinco minutos y ni un instante más', () => {
    const lookup = random()
    sync.createPairing(lookup, WRAPPED, T0)

    const edge = sync.claimPairing(lookup, after(sync.PAIRING_TTL_MS))
    expect(edge).toEqual({ ok: false, error: 'missing' })

    const other = random()
    sync.createPairing(other, WRAPPED, T0)
    expect(sync.claimPairing(other, after(sync.PAIRING_TTL_MS - 1)).ok).toBe(
      true,
    )
  })

  test('lo vencido se borra al tocar la tabla, sin dejar historial', () => {
    sync.createPairing(random(), WRAPPED, T0)
    sync.createPairing(random(), WRAPPED, T0)

    sync.createPairing(random(), WRAPPED, after(sync.PAIRING_TTL_MS + 1))

    const rows = db()
      .query<{ n: number }, []>('SELECT COUNT(*) AS n FROM device_pairings')
      .get()
    expect(rows?.n).toBe(1)
  })

  test('el servidor avisa cuánto dura', async () => {
    const response = await post('/api/link/pair', {
      lookup: random(),
      wrapped: WRAPPED,
    })
    expect(response.status).toBe(201)
    expect(await response.json()).toEqual({ ttl_seconds: 300 })
  })

  test('hay un tope de códigos pendientes', () => {
    for (let i = 0; i < sync.MAX_PENDING_PAIRINGS; i++) {
      db().run(
        'INSERT INTO device_pairings (lookup_hash, wrapped, expires_at) VALUES (?, ?, ?)',
        [`h${i}`, WRAPPED, after(60_000).getTime()],
      )
    }
    expect(sync.createPairing(random(), WRAPPED, T0)).toEqual({
      ok: false,
      error: 'full',
    })
  })
})

describe('límites por dirección', () => {
  test('reclamar: el intento once en 15 minutos es 429 con Retry-After', async () => {
    for (let i = 0; i < 10; i++) {
      const response = await post('/api/link/claim', { lookup: random() })
      expect(response.status).toBe(404)
    }
    const blocked = await post('/api/link/claim', { lookup: random() })
    expect(blocked.status).toBe(429)
    expect(Number(blocked.headers.get('retry-after'))).toBeGreaterThan(0)
  })

  test('otra dirección tiene su propio presupuesto', async () => {
    for (let i = 0; i < 11; i++) {
      await post('/api/link/claim', { lookup: random() })
    }
    const other = await post(
      '/api/link/claim',
      { lookup: random() },
      '198.51.100.9',
    )
    expect(other.status).toBe(404)
  })

  test('crear y reclamar no se pisan en el mismo wifi', async () => {
    for (let i = 0; i < 10; i++) {
      await post('/api/link/claim', { lookup: random() })
    }
    const created = await post('/api/link/pair', {
      lookup: random(),
      wrapped: WRAPPED,
    })
    expect(created.status).toBe(201)
  })

  test('crear códigos: el once de la hora es 429', async () => {
    for (let i = 0; i < 10; i++) {
      const response = await post('/api/link/pair', {
        lookup: random(),
        wrapped: WRAPPED,
      })
      expect(response.status).toBe(201)
    }
    const blocked = await post('/api/link/pair', {
      lookup: random(),
      wrapped: WRAPPED,
    })
    expect(blocked.status).toBe(429)
  })

  test('escribir el blob tiene su techo', async () => {
    const token = random()
    for (let i = 0; i < 120; i++) await blobCall('PUT', token, 'a')
    expect((await blobCall('PUT', token, 'a')).status).toBe(429)
  })
})

describe('el blob', () => {
  test('sin nada guardado, versión cero', async () => {
    const response = await blobCall('GET', random())
    expect(response.status).toBe(200)
    expect(await response.json()).toEqual({ version: 0, blob: null })
  })

  test('cada envío pisa el anterior y suma una versión', async () => {
    const token = random()
    const first = await blobCall('PUT', token, '1.aaaa.bbbb')
    expect(await first.json()).toEqual({ version: 1 })
    const second = await blobCall('PUT', token, '1.cccc.dddd')
    expect(await second.json()).toEqual({ version: 2 })

    const got = await blobCall('GET', token)
    expect(await got.json()).toEqual({ version: 2, blob: '1.cccc.dddd' })
  })

  test('otro token no ve ni borra el blob ajeno', async () => {
    const token = random()
    await blobCall('PUT', token, '1.aaaa.bbbb')

    const other = await blobCall('GET', random())
    expect(await other.json()).toEqual({ version: 0, blob: null })

    await blobCall('DELETE', random())
    const still = await blobCall('GET', token)
    expect(((await still.json()) as { blob: string }).blob).toBe('1.aaaa.bbbb')
  })

  test('desenlazar borra el blob', async () => {
    const token = random()
    await blobCall('PUT', token, '1.aaaa.bbbb')
    expect((await blobCall('DELETE', token)).status).toBe(200)

    const gone = await blobCall('GET', token)
    expect(await gone.json()).toEqual({ version: 0, blob: null })
    const rows = db()
      .query<{ n: number }, []>('SELECT COUNT(*) AS n FROM device_sync')
      .get()
    expect(rows?.n).toBe(0)
  })

  test('sin token o con un token mal formado, 422', async () => {
    expect((await call('/api/link/blob')).status).toBe(422)
    expect((await blobCall('GET', 'corto')).status).toBe(422)
    expect((await blobCall('PUT', 'corto', 'x')).status).toBe(422)
  })

  test('no acepta lo que no es un blob ni lo gigante', async () => {
    const token = random()
    expect((await blobCall('PUT', token, '{"saved":[]}')).status).toBe(422)
    expect((await blobCall('PUT', token, 'a'.repeat(800_001))).status).toBe(422)
    expect((await blobCall('PUT', token, 'a'.repeat(790_000))).status).toBe(422)
  })

  test('las respuestas no se cachean', async () => {
    const response = await blobCall('GET', random())
    expect(response.headers.get('cache-control')).toBe('no-store')
  })

  test('los enlaces sin uso hace 90 días se limpian al crear otro', () => {
    const old = random()
    sync.pushLinked(old, '1.a.b', T0)
    const later = new Date(
      T0.getTime() + (sync.STALE_LINK_DAYS + 1) * 86_400_000,
    )
    sync.pushLinked(random(), '1.a.b', later)

    expect(sync.pullLinked(old)).toEqual({
      ok: true,
      value: { blob: null, version: 0 },
    })
  })

  test('hay un tope de enlaces vivos y solo frena los nuevos', () => {
    const known = random()
    sync.pushLinked(known, '1.a.b', T0)
    db().run(
      `INSERT INTO device_sync (token_hash, blob, version, day)
       WITH RECURSIVE n(i) AS (SELECT 1 UNION ALL SELECT i + 1 FROM n WHERE i < ?)
       SELECT 'x' || i, 'b', 1, ? FROM n`,
      [sync.MAX_DEVICE_LINKS, '2026-12-05'],
    )

    expect(sync.pushLinked(random(), '1.a.b', T0)).toEqual({
      ok: false,
      error: 'full',
    })
    expect(sync.pushLinked(known, '1.c.d', T0).ok).toBe(true)
  })
})

describe('el servidor no guarda nada en claro', () => {
  test('ni el token, ni el lookup, ni el estado', async () => {
    const token = random()
    const lookup = random()

    await post('/api/link/pair', { lookup, wrapped: WRAPPED })
    await blobCall('PUT', token, '1.aaaa.bbbb')

    const everything = JSON.stringify([
      db().query('SELECT * FROM device_pairings').all(),
      db().query('SELECT * FROM device_sync').all(),
    ])
    expect(everything).not.toContain(token)
    expect(everything).not.toContain(lookup)

    const hash = new Bun.CryptoHasher('sha256').update(token).digest('hex')
    const stored = db()
      .query<{ token_hash: string; day: string }, []>(
        'SELECT token_hash, day FROM device_sync',
      )
      .get()
    expect(stored?.token_hash).toBe(hash)
    expect(stored?.day).toMatch(/^\d{4}-\d{2}-\d{2}$/)
  })

  test('no hay columnas de IP, user agent ni cuenta', () => {
    for (const table of ['device_pairings', 'device_sync']) {
      const names = db()
        .query<{ name: string }, []>(`PRAGMA table_info(${table})`)
        .all()
        .map((column) => column.name)
      for (const name of names) {
        expect(name).not.toMatch(/ip|agent|user|account|session/)
      }
    }
  })

  test('no se mezcla con el sync de cuenta', async () => {
    await blobCall('PUT', random(), '1.aaaa.bbbb')
    const rows = db()
      .query<{ n: number }, []>('SELECT COUNT(*) AS n FROM user_sync')
      .get()
    expect(rows?.n).toBe(0)
  })
})

describe('cancelar el código', () => {
  test('el servidor borra la fila y el código deja de servir', async () => {
    const lookup = random()
    await post('/api/link/pair', { lookup, wrapped: WRAPPED })

    const cancelled = await post('/api/link/cancel', { lookup })
    expect(cancelled.status).toBe(200)
    expect((await post('/api/link/claim', { lookup })).status).toBe(404)
  })

  test('cancelar uno que no existe no dice nada de más', async () => {
    const response = await post('/api/link/cancel', { lookup: random() })
    expect(response.status).toBe(200)
  })
})
