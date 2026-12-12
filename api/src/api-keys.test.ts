import { beforeEach, describe, expect, test } from 'bun:test'

process.env.DB_FILE = ':memory:'
process.env.ADMIN_INSECURE_COOKIES = 'true'

const { closeDb, db } = await import('./db.ts')
const { resetLimits } = await import('./limit.ts')
const { sha256 } = await import('./auth.ts')
const {
  createApiKey,
  listApiKeys,
  presentedApiKey,
  resolveApiKey,
  revokeApiKey,
} = await import('./api-keys.ts')
const { app } = await import('./index.ts')

const HASH = await Bun.password.hash('abrite sesamo')

beforeEach(() => {
  closeDb()
  resetLimits()
  process.env.ADMIN_PASSWORD_HASH = HASH
})

const call = (path: string, init: RequestInit = {}): Promise<Response> =>
  app.handle(new Request(`http://localhost${path}`, init))

const json = (body: unknown): RequestInit => ({
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(body),
})

async function login(): Promise<string> {
  const response = await call(
    '/api/admin/login',
    json({ password: 'abrite sesamo' }),
  )
  const raw = response.headers.get('set-cookie') ?? ''
  return raw.split(';')[0] ?? ''
}

const asRequest = (headers: Record<string, string> = {}): Request =>
  new Request('http://localhost/api/jobs', { headers })

describe('presentedApiKey', () => {
  test('lee X-Api-Key', () => {
    expect(presentedApiKey(asRequest({ 'x-api-key': 'jobit_abc' }))).toBe(
      'jobit_abc',
    )
  })

  test('lee Authorization: Bearer', () => {
    expect(
      presentedApiKey(asRequest({ authorization: 'Bearer jobit_abc' })),
    ).toBe('jobit_abc')
    expect(
      presentedApiKey(asRequest({ authorization: 'bearer jobit_abc' })),
    ).toBe('jobit_abc')
  })

  test('X-Api-Key manda sobre Bearer', () => {
    expect(
      presentedApiKey(
        asRequest({
          'x-api-key': 'jobit_una',
          authorization: 'Bearer jobit_dos',
        }),
      ),
    ).toBe('jobit_una')
  })

  test('sin clave presentada no hay nada que resolver', () => {
    expect(presentedApiKey(asRequest())).toBeUndefined()
    expect(presentedApiKey(asRequest({ 'x-api-key': '  ' }))).toBeUndefined()
    expect(
      presentedApiKey(asRequest({ authorization: 'Bearer ' })),
    ).toBeUndefined()
    expect(
      presentedApiKey(asRequest({ authorization: 'Basic abc' })),
    ).toBeUndefined()
  })
})

describe('crear, listar, revocar y resolver', () => {
  test('el alta guarda solo el sha256 y la lista no trae material', () => {
    const created = createApiKey({ label: '  mi script  ' })
    expect(created.ok).toBe(true)
    if (!created.ok) return

    expect(created.value.key).toStartWith('jobit_')
    expect(created.value.key.length).toBeGreaterThan(40)
    expect(created.value.label).toBe('mi script')
    expect(created.value.plan).toBe('free')
    expect(created.value.revoked_at).toBe('')

    const row = db()
      .query<{ key_hash: string }, [string]>(
        'SELECT key_hash FROM api_keys WHERE id = ?',
      )
      .get(created.value.id)
    expect(row?.key_hash).toBe(sha256(created.value.key))
    expect(row?.key_hash).not.toBe(created.value.key)

    const listed = listApiKeys()
    expect(listed).toHaveLength(1)
    expect(listed[0]).toMatchObject({
      id: created.value.id,
      label: 'mi script',
      plan: 'free',
    })
    expect(JSON.stringify(listed)).not.toContain(created.value.key)
    expect(JSON.stringify(listed)).not.toContain('key_hash')
  })

  test('el plan paid se guarda y el inválido no entra', () => {
    const created = createApiKey({ label: 'paga', plan: 'paid' })
    expect(created.ok && created.value.plan).toBe('paid')

    const invalid = createApiKey({
      label: 'rara',
      plan: 'gold' as never,
    })
    expect(invalid).toEqual({
      ok: false,
      error: 'el plan debe ser free o paid',
    })
    expect(createApiKey({ label: '   ' }).ok).toBe(false)
    expect(listApiKeys()).toHaveLength(1)
  })

  test('resolver distingue activa, inexistente y revocada', () => {
    const created = createApiKey({ label: 'una', plan: 'paid' })
    if (!created.ok) throw new Error('no se creó')
    const raw = created.value.key

    expect(resolveApiKey(raw)).toMatchObject({
      id: created.value.id,
      plan: 'paid',
    })
    expect(resolveApiKey('jobit_no-existe')).toBeNull()
    expect(resolveApiKey('cualquier-cosa')).toBeNull()

    expect(revokeApiKey(created.value.id)).toBe(true)
    expect(resolveApiKey(raw)).toBeNull()

    const firstStamp = listApiKeys()[0]?.revoked_at ?? ''
    expect(firstStamp).not.toBe('')
    expect(revokeApiKey(created.value.id)).toBe(true)
    expect(listApiKeys()[0]?.revoked_at).toBe(firstStamp)
    expect(revokeApiKey('no-existe')).toBe(false)
  })
})

describe('endpoints de admin', () => {
  test('sin sesión no se crean, no se listan ni se revocan', async () => {
    expect(
      (await call('/api/admin/api-keys', json({ label: 'x' }))).status,
    ).toBe(401)
    expect((await call('/api/admin/api-keys')).status).toBe(401)
    expect(
      (await call('/api/admin/api-keys/abc', { method: 'DELETE' })).status,
    ).toBe(401)
  })

  test('crear devuelve la clave una vez; listar no la trae; revocar corta', async () => {
    const cookie = await login()

    const created = await call('/api/admin/api-keys', {
      ...json({ label: 'script de pepa', plan: 'paid' }),
      headers: { 'Content-Type': 'application/json', cookie },
    })
    expect(created.status).toBe(201)
    const body = (await created.json()) as {
      id: string
      key: string
      plan: string
      key_hash?: string
    }
    expect(body.key).toStartWith('jobit_')
    expect(body.plan).toBe('paid')
    expect(body.key_hash).toBeUndefined()

    const listed = await call('/api/admin/api-keys', { headers: { cookie } })
    expect(listed.status).toBe(200)
    const text = await listed.text()
    expect(text).not.toContain(body.key)
    expect(text).not.toContain('key_hash')
    const list = JSON.parse(text) as {
      api_keys: { id: string; label: string; revoked_at: string }[]
    }
    expect(list.api_keys).toHaveLength(1)
    expect(list.api_keys[0]).toMatchObject({
      id: body.id,
      label: 'script de pepa',
      revoked_at: '',
    })

    const revoked = await call(`/api/admin/api-keys/${body.id}`, {
      method: 'DELETE',
      headers: { cookie },
    })
    expect(revoked.status).toBe(200)

    const again = await call(`/api/admin/api-keys/${body.id}`, {
      method: 'DELETE',
      headers: { cookie },
    })
    expect(again.status).toBe(200)

    const unknown = await call('/api/admin/api-keys/no-existe', {
      method: 'DELETE',
      headers: { cookie },
    })
    expect(unknown.status).toBe(404)
  })

  test('plan inválido y etiqueta vacía dan 422', async () => {
    const cookie = await login()
    const headers = { 'Content-Type': 'application/json', cookie }

    const badPlan = await call('/api/admin/api-keys', {
      ...json({ label: 'x', plan: 'gold' }),
      headers,
    })
    expect(badPlan.status).toBe(422)

    const blank = await call('/api/admin/api-keys', {
      ...json({ label: '   ' }),
      headers,
    })
    expect(blank.status).toBe(422)

    expect(listApiKeys()).toHaveLength(0)
  })
})

describe('uso por HTTP', () => {
  const keyed = (raw: string, ip: string) =>
    call('/health', {
      headers: { 'x-api-key': raw, 'x-forwarded-for': ip },
    })

  test('una clave válida pasa por X-Api-Key y por Bearer', async () => {
    const created = createApiKey({ label: 'http' })
    if (!created.ok) throw new Error('no se creó')

    expect((await keyed(created.value.key, '203.0.113.1')).status).toBe(200)
    const bearer = await call('/health', {
      headers: { authorization: `Bearer ${created.value.key}` },
    })
    expect(bearer.status).toBe(200)
  })

  test('clave presentada e inválida da 401, no cae al presupuesto IP', async () => {
    const response = await keyed('jobit_basura', '203.0.113.2')
    expect(response.status).toBe(401)
    expect(((await response.json()) as { error: string }).error).toBe(
      'clave de API inválida',
    )

    const bearer = await call('/health', {
      headers: { authorization: 'Bearer jobit_basura' },
    })
    expect(bearer.status).toBe(401)
  })

  test('una clave revocada da 401', async () => {
    const created = createApiKey({ label: 'http' })
    if (!created.ok) throw new Error('no se creó')
    revokeApiKey(created.value.id)

    expect((await keyed(created.value.key, '203.0.113.3')).status).toBe(401)
  })

  test('sin clave el comportamiento no cambia', async () => {
    const response = await call('/health')
    expect(response.status).toBe(200)
    expect(await response.json()).toEqual({ status: 'ok' })
  })

  test('el balde de la clave es otro que el de la dirección', async () => {
    const created = createApiKey({ label: 'http' })
    if (!created.ok) throw new Error('no se creó')
    const ip = '203.0.113.99'

    // Lo que consume la clave no gasta el presupuesto de la dirección:
    // tras 5 lecturas con clave, la dirección todavía tiene sus 120 enteras.
    for (let i = 0; i < 5; i++) {
      expect((await keyed(created.value.key, ip)).status).toBe(200)
    }
    for (let i = 0; i < 120; i++) {
      const response = await call('/health', {
        headers: { 'x-forwarded-for': ip },
      })
      expect(response.status).toBe(200)
    }

    // Agotada la dirección, la 121ª sin clave se corta...
    const refused = await call('/health', {
      headers: { 'x-forwarded-for': ip },
    })
    expect(refused.status).toBe(429)
    expect(refused.headers.get('retry-after')).not.toBeNull()

    // ...pero la misma dirección con clave válida sigue pasando.
    expect((await keyed(created.value.key, ip)).status).toBe(200)
  })
})
