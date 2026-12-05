import { afterEach, beforeEach, describe, expect, test } from 'bun:test'
import { fakeText, fakeVoice, startFakeAnthropic } from '../test/fake-ai.ts'
import type { FakeServer } from '../test/fake-ai.ts'

process.env.DB_FILE = ':memory:'

const KEY = Buffer.from(crypto.getRandomValues(new Uint8Array(32))).toString(
  'base64url',
)
process.env.JOBIT_SECRET_KEY = KEY

const { closeDb, db } = await import('../db.ts')
const { resetSecretKey } = await import('../crypto.ts')
const { resetLimits } = await import('../limit.ts')
const companies = await import('../companies.ts')
const { grantPlan, planActive, planUntil, revokePlan, listPlans } =
  await import('./plan.ts')
const { resetCache, cacheSize } = await import('./cache.ts')
const { resetProviders, useProviders, textProviderFor, voiceProviderFor } =
  await import('./providers.ts')
const { saveKey, removeKey, hasKeys, loadKey } = await import('./keys.ts')
const { generateText, generateVoice } = await import('./service.ts')

const NOW = new Date('2026-06-10T12:00:00Z')

let companyId = ''
let server: FakeServer | null = null

beforeEach(() => {
  closeDb()
  resetLimits()
  resetCache()
  resetProviders()
  resetSecretKey()
  process.env.JOBIT_SECRET_KEY = KEY
  delete process.env.JOBIT_SECRET_KEY_FILE
  for (const name of [
    'ANTHROPIC_API_KEY',
    'ELEVENLABS_API_KEY',
    'ANTHROPIC_BASE_URL',
    'AI_DAILY_DRAFTS',
    'AI_DAILY_VOICE',
  ]) {
    delete process.env[name]
  }

  const created = companies.create({ name: 'Acme', status: 'approved' })
  if (!created.ok) throw new Error(created.error)
  companyId = created.value.id
})

afterEach(() => {
  server?.stop()
  server = null
})

const draft = (prompt = 'Redactá una descripción') => ({
  companyId,
  kind: 'draft' as const,
  request: { system: 'Sos un redactor.', prompt },
  cacheParts: [prompt],
})

describe('plan', () => {
  test('sin plan no está activo; otorgarlo lo activa hasta la fecha, inclusive', () => {
    expect(planActive(companyId, NOW)).toBe(false)

    const granted = grantPlan(companyId, 30, NOW)
    expect(granted).toEqual({
      ok: true,
      value: { company_id: companyId, until: '2026-07-09' },
    })
    expect(planActive(companyId, NOW)).toBe(true)
    expect(planActive(companyId, new Date('2026-07-09T23:59:00Z'))).toBe(true)
    expect(planActive(companyId, new Date('2026-07-10T00:00:00Z'))).toBe(false)
  })

  test('extender suma al final del plan vigente', () => {
    grantPlan(companyId, 30, NOW)
    const again = grantPlan(companyId, 10, NOW)
    expect(again.ok && again.value.until).toBe('2026-07-19')
  })

  test('uno vencido se extiende desde hoy', () => {
    grantPlan(companyId, 5, new Date('2026-01-01T00:00:00Z'))
    const again = grantPlan(companyId, 10, NOW)
    expect(again.ok && again.value.until).toBe('2026-06-19')
  })

  test('rechaza días fuera de rango, empresas que no existen y pasarse del año', () => {
    expect(grantPlan(companyId, 0, NOW).ok).toBe(false)
    expect(grantPlan(companyId, 91, NOW).ok).toBe(false)
    expect(grantPlan(companyId, 1.5, NOW).ok).toBe(false)
    expect(grantPlan('no-existe', 10, NOW).ok).toBe(false)

    for (let i = 0; i < 4; i++) grantPlan(companyId, 90, NOW)
    expect(grantPlan(companyId, 90, NOW).ok).toBe(false)
  })

  test('revocar vacía el vencimiento y lista los planes', () => {
    grantPlan(companyId, 30, NOW)
    expect(listPlans(NOW)).toEqual([
      {
        company_id: companyId,
        name: 'Acme',
        until: '2026-07-09',
        active: true,
      },
    ])

    expect(revokePlan(companyId)).toBe(true)
    expect(planUntil(companyId)).toBe('')
    expect(listPlans(NOW)).toEqual([])
  })
})

describe('sin proveedor: 503', () => {
  test('sin clave de JobIt ni propia, texto y voz contestan 503', async () => {
    grantPlan(companyId, 30)

    const text = await generateText(draft())
    expect(text).toMatchObject({ ok: false, status: 503 })
    expect(text.ok === false && text.error).toContain('no están configuradas')

    const voice = await generateVoice(companyId, 'hola')
    expect(voice).toMatchObject({ ok: false, status: 503 })

    expect(await textProviderFor(companyId)).toBeNull()
    expect(await voiceProviderFor(companyId)).toBeNull()
  })

  test('con la clave de JobIt en el entorno hay proveedor', async () => {
    process.env.ANTHROPIC_API_KEY = 'sk-plataforma-123456'
    process.env.ELEVENLABS_API_KEY = 'xi-plataforma-123456'

    const text = await textProviderFor(companyId)
    expect(text?.provider.name).toBe('Anthropic')
    expect(text?.byok).toBe(false)
    expect((await voiceProviderFor(companyId))?.provider.name).toBe(
      'ElevenLabs',
    )
  })
})

describe('plan vencido: 403', () => {
  test('sin plan, o con el plan vencido, contesta 403 sin llamar al proveedor', async () => {
    const provider = fakeText()
    const voice = fakeVoice()
    useProviders({ text: provider, voice })

    expect(await generateText(draft())).toMatchObject({
      ok: false,
      status: 403,
    })

    grantPlan(companyId, 1, new Date('2026-01-01T00:00:00Z'))
    expect(await generateText(draft())).toMatchObject({
      ok: false,
      status: 403,
    })
    expect(await generateVoice(companyId, 'hola')).toMatchObject({
      ok: false,
      status: 403,
    })

    expect(provider.calls).toHaveLength(0)
    expect(voice.calls).toHaveLength(0)
  })

  test('con plan vigente responde', async () => {
    const provider = fakeText(() => 'Descripción lista.')
    useProviders({ text: provider })
    grantPlan(companyId, 30)

    const out = await generateText(draft())
    expect(out.ok && out.value.text).toBe('Descripción lista.')
    expect(out.ok && out.value.cached).toBe(false)
  })
})

describe('tope diario', () => {
  test('corta con 429 al pasarse y avisa cuándo reintentar', async () => {
    process.env.AI_DAILY_DRAFTS = '2'
    const provider = fakeText()
    useProviders({ text: provider })
    grantPlan(companyId, 30)

    expect((await generateText(draft('uno'))).ok).toBe(true)
    expect((await generateText(draft('dos'))).ok).toBe(true)

    const over = await generateText(draft('tres'))
    expect(over).toMatchObject({ ok: false, status: 429 })
    expect(over.ok === false && over.retryAfter).toBeGreaterThan(0)
    expect(provider.calls).toHaveLength(2)
  })

  test('el tope es por empresa', async () => {
    process.env.AI_DAILY_DRAFTS = '1'
    useProviders({ text: fakeText() })
    grantPlan(companyId, 30)

    const other = companies.create({ name: 'Otra', status: 'approved' })
    if (!other.ok) throw new Error(other.error)
    grantPlan(other.value.id, 30)

    expect((await generateText(draft('a'))).ok).toBe(true)
    expect((await generateText(draft('b'))).ok).toBe(false)
    expect(
      (
        await generateText({
          ...draft('a'),
          companyId: other.value.id,
        })
      ).ok,
    ).toBe(true)
  })

  test('la voz tiene su propio tope', async () => {
    process.env.AI_DAILY_VOICE = '1'
    useProviders({ text: fakeText(), voice: fakeVoice() })
    grantPlan(companyId, 30)

    expect((await generateVoice(companyId, 'uno')).ok).toBe(true)
    expect(await generateVoice(companyId, 'dos')).toMatchObject({
      ok: false,
      status: 429,
    })
    expect((await generateText(draft())).ok).toBe(true)
  })
})

describe('caché', () => {
  test('el mismo pedido no vuelve al proveedor ni gasta del tope', async () => {
    process.env.AI_DAILY_DRAFTS = '1'
    const provider = fakeText(() => 'Borrador.')
    useProviders({ text: provider })
    grantPlan(companyId, 30)

    const first = await generateText(draft('igual'))
    const second = await generateText(draft('igual'))
    const third = await generateText(draft('igual'))

    expect(first.ok && first.value.cached).toBe(false)
    expect(second.ok && second.value.cached).toBe(true)
    expect(third.ok && third.value.text).toBe('Borrador.')
    expect(provider.calls).toHaveLength(1)
    expect(cacheSize()).toBe(1)
  })

  test('otro pedido, otra empresa u otro modelo no comparten respuesta', async () => {
    const provider = fakeText((request) => `re: ${request.prompt}`)
    useProviders({ text: provider })
    grantPlan(companyId, 30)

    const a = await generateText(draft('a'))
    const b = await generateText(draft('b'))
    expect(a.ok && a.value.text).toBe('re: a')
    expect(b.ok && b.value.text).toBe('re: b')

    useProviders({ text: fakeText(() => 'del otro modelo', 'otro-modelo') })
    const c = await generateText(draft('a'))
    expect(c.ok && c.value.text).toBe('del otro modelo')
  })

  test('sin cacheParts no se cachea', async () => {
    const provider = fakeText()
    useProviders({ text: provider })
    grantPlan(companyId, 30)

    const { cacheParts: _omit, ...uncached } = draft('x')
    await generateText(uncached)
    await generateText(uncached)
    expect(provider.calls).toHaveLength(2)
    expect(cacheSize()).toBe(0)
  })

  test('un fallo del proveedor no queda cacheado', async () => {
    grantPlan(companyId, 30)
    server = startFakeAnthropic({ status: 500 })
    process.env.ANTHROPIC_BASE_URL = server.url
    process.env.ANTHROPIC_API_KEY = 'sk-plataforma-123456'

    expect(await generateText(draft('falla'))).toMatchObject({
      ok: false,
      status: 502,
    })
    expect(cacheSize()).toBe(0)
  })
})

describe('BYOK', () => {
  test('la clave se guarda cifrada y no en claro', async () => {
    const saved = await saveKey(companyId, 'text', 'sk-propia-abcdef123456')
    expect(saved).toEqual({ ok: true, value: true })

    const row = db()
      .query<{ byok_text_enc: string }, [string]>(
        'SELECT byok_text_enc FROM company_ai WHERE company_id = ?',
      )
      .get(companyId)
    expect(row?.byok_text_enc).toBeTruthy()
    expect(row?.byok_text_enc).not.toContain('sk-propia')
    expect(await loadKey(companyId, 'text')).toBe('sk-propia-abcdef123456')
    expect(hasKeys(companyId)).toEqual({ text: true, voice: false })
  })

  test('sin clave de cifrado no guarda nada', async () => {
    delete process.env.JOBIT_SECRET_KEY
    resetSecretKey()

    const saved = await saveKey(companyId, 'text', 'sk-propia-abcdef123456')
    expect(saved.ok).toBe(false)
    expect(hasKeys(companyId).text).toBe(false)
  })

  test('rechaza claves con formato inválido', async () => {
    expect((await saveKey(companyId, 'text', 'corta')).ok).toBe(false)
    expect((await saveKey(companyId, 'text', 'con espacio adentro')).ok).toBe(
      false,
    )
    expect((await saveKey(companyId, 'text', 'x'.repeat(301))).ok).toBe(false)
  })

  test('la clave propia reemplaza a la de JobIt en el pedido', async () => {
    server = startFakeAnthropic({ text: 'Con clave propia.' })
    process.env.ANTHROPIC_BASE_URL = server.url
    process.env.ANTHROPIC_API_KEY = 'sk-plataforma-123456'
    grantPlan(companyId, 30)
    await saveKey(companyId, 'text', 'sk-propia-abcdef123456')

    const resolved = await textProviderFor(companyId)
    expect(resolved?.byok).toBe(true)

    const out = await generateText(draft())
    expect(out.ok && out.value.text).toBe('Con clave propia.')
    expect(server.requests[0]?.headers['x-api-key']).toBe(
      'sk-propia-abcdef123456',
    )
  })

  test('con la clave propia no hace falta la de JobIt', async () => {
    await saveKey(companyId, 'text', 'sk-propia-abcdef123456')
    expect((await textProviderFor(companyId))?.byok).toBe(true)
  })

  test('si no se puede descifrar no cae a la clave de JobIt', async () => {
    process.env.ANTHROPIC_API_KEY = 'sk-plataforma-123456'
    await saveKey(companyId, 'text', 'sk-propia-abcdef123456')

    resetSecretKey()
    process.env.JOBIT_SECRET_KEY = Buffer.from(
      crypto.getRandomValues(new Uint8Array(32)),
    ).toString('base64url')

    expect(await loadKey(companyId, 'text')).toBeNull()
    expect(await textProviderFor(companyId)).toBeNull()
  })

  test('un rechazo de la clave propia lo dice sin repetirla', async () => {
    server = startFakeAnthropic({ status: 401 })
    process.env.ANTHROPIC_BASE_URL = server.url
    grantPlan(companyId, 30)
    await saveKey(companyId, 'text', 'sk-propia-abcdef123456')

    const out = await generateText(draft())
    expect(out).toMatchObject({ ok: false, status: 502 })
    expect(out.ok === false && out.error).toContain('clave propia')
    expect(JSON.stringify(out)).not.toContain('sk-propia-abcdef123456')
  })

  test('quitarla vuelve a la clave de JobIt', async () => {
    process.env.ANTHROPIC_API_KEY = 'sk-plataforma-123456'
    await saveKey(companyId, 'text', 'sk-propia-abcdef123456')

    expect(removeKey(companyId, 'text')).toBe(true)
    expect(removeKey(companyId, 'text')).toBe(false)
    expect((await textProviderFor(companyId))?.byok).toBe(false)
  })

  test('revocar el plan no borra las claves propias', async () => {
    grantPlan(companyId, 30)
    await saveKey(companyId, 'voice', 'xi-propia-abcdef123456')
    revokePlan(companyId)
    expect(hasKeys(companyId).voice).toBe(true)
  })
})
