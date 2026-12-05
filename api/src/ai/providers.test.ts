import { afterEach, beforeEach, describe, expect, test } from 'bun:test'
import {
  startFakeAnthropic,
  startFakeElevenLabs,
  type FakeServer,
} from '../test/fake-ai.ts'

process.env.DB_FILE = ':memory:'

const { AnthropicText } = await import('./anthropic.ts')
const { ElevenLabsVoice } = await import('./elevenlabs.ts')
const { AiError } = await import('./types.ts')
const { citedIds, renderSources } = await import('./sources.ts')

const ENV = [
  'ANTHROPIC_BASE_URL',
  'ELEVENLABS_BASE_URL',
  'AI_MODEL',
  'AI_TIMEOUT_MS',
] as const

let server: FakeServer | null = null

beforeEach(() => {
  for (const name of ENV) delete process.env[name]
})

afterEach(() => {
  server?.stop()
  server = null
})

const failure = async (run: () => Promise<unknown>) => {
  try {
    await run()
  } catch (cause) {
    return cause
  }
  throw new Error('tenía que fallar')
}

describe('AnthropicText', () => {
  test('manda la clave en el header, el modelo del entorno y las fuentes', async () => {
    server = startFakeAnthropic({ text: 'Trabajan en Rosario [2].' })
    process.env.ANTHROPIC_BASE_URL = server.url
    process.env.AI_MODEL = 'modelo-de-prueba'

    const text = new AnthropicText('sk-test-123456')
    const result = await text.generate({
      system: 'Respondé con las fuentes.',
      prompt: '¿Dónde trabajan?',
      sources: [
        { id: 'a', title: 'Backend', text: 'Remoto' },
        { id: 'b', title: 'Soporte', text: 'Rosario' },
      ],
    })

    expect(result.text).toBe('Trabajan en Rosario [2].')
    expect(result.cited).toEqual(['b'])
    expect(result.provider).toBe('Anthropic')

    const seen = server.requests[0]!
    expect(seen.path).toBe('/v1/messages')
    expect(seen.headers['x-api-key']).toBe('sk-test-123456')
    expect(seen.headers['anthropic-version']).toBe('2023-06-01')

    const body = seen.body as {
      model: string
      system: string
      temperature?: unknown
      top_p?: unknown
      messages: { role: string; content: string }[]
    }
    expect(body.model).toBe('modelo-de-prueba')
    expect(body.temperature).toBeUndefined()
    expect(body.top_p).toBeUndefined()
    expect(body.messages[0]?.content).toContain('<documentos>')
    expect(body.messages[0]?.content).toContain('¿Dónde trabajan?')
  })

  test('el modelo por defecto es haiku 5.5', () => {
    expect(new AnthropicText('sk-test-123456').model).toBe('claude-haiku-5-5')
  })

  test('401 es auth y el mensaje no trae la clave', async () => {
    server = startFakeAnthropic({ status: 401 })
    process.env.ANTHROPIC_BASE_URL = server.url

    const cause = await failure(() =>
      new AnthropicText('sk-secreta-999999').generate({
        system: 's',
        prompt: 'p',
      }),
    )
    expect(cause).toBeInstanceOf(AiError)
    expect((cause as InstanceType<typeof AiError>).kind).toBe('auth')
    expect(String(cause)).not.toContain('sk-secreta-999999')
  })

  test('429 es rate y 500 es unavailable', async () => {
    server = startFakeAnthropic({ status: 429 })
    process.env.ANTHROPIC_BASE_URL = server.url
    const rate = await failure(() =>
      new AnthropicText('sk-test-123456').generate({
        system: 's',
        prompt: 'p',
      }),
    )
    expect((rate as InstanceType<typeof AiError>).kind).toBe('rate')
    server.stop()

    server = startFakeAnthropic({ status: 500 })
    process.env.ANTHROPIC_BASE_URL = server.url
    const down = await failure(() =>
      new AnthropicText('sk-test-123456').generate({
        system: 's',
        prompt: 'p',
      }),
    )
    expect((down as InstanceType<typeof AiError>).kind).toBe('unavailable')
  })

  test('respuesta rota, vacía o rechazada', async () => {
    const run = () =>
      new AnthropicText('sk-test-123456').generate({ system: 's', prompt: 'p' })
    const kindOf = async () =>
      ((await failure(run)) as InstanceType<typeof AiError>).kind

    server = startFakeAnthropic({ raw: 'no es json' })
    process.env.ANTHROPIC_BASE_URL = server.url
    expect(await kindOf()).toBe('malformed')
    server.stop()

    server = startFakeAnthropic({ text: '   ' })
    process.env.ANTHROPIC_BASE_URL = server.url
    expect(await kindOf()).toBe('empty')
    server.stop()

    server = startFakeAnthropic({ stopReason: 'refusal' })
    process.env.ANTHROPIC_BASE_URL = server.url
    expect(await kindOf()).toBe('refused')
  })

  test('marca como truncado lo que se cortó por largo', async () => {
    server = startFakeAnthropic({ stopReason: 'max_tokens' })
    process.env.ANTHROPIC_BASE_URL = server.url

    const result = await new AnthropicText('sk-test-123456').generate({
      system: 's',
      prompt: 'p',
    })
    expect(result.truncated).toBe(true)
  })

  test('si tarda más que el tope, es timeout', async () => {
    server = startFakeAnthropic({ delayMs: 300 })
    process.env.ANTHROPIC_BASE_URL = server.url
    process.env.AI_TIMEOUT_MS = '50'

    const cause = await failure(() =>
      new AnthropicText('sk-test-123456').generate({
        system: 's',
        prompt: 'p',
      }),
    )
    expect((cause as InstanceType<typeof AiError>).kind).toBe('timeout')
  })
})

describe('ElevenLabsVoice', () => {
  test('manda la clave en xi-api-key y devuelve el audio', async () => {
    server = startFakeElevenLabs({ audio: new Uint8Array([9, 8, 7]) })
    process.env.ELEVENLABS_BASE_URL = server.url

    const result = await new ElevenLabsVoice('xi-test-123456').synthesize({
      text: 'Hola, buscamos una persona para soporte.',
    })

    expect([...result.audio]).toEqual([9, 8, 7])
    expect(result.contentType).toBe('audio/mpeg')

    const seen = server.requests[0]!
    expect(seen.path).toStartWith('/v1/text-to-speech/')
    expect(seen.headers['xi-api-key']).toBe('xi-test-123456')
    expect((seen.body as { text: string }).text).toContain('soporte')
  })

  test('401 es auth y sin audio es empty', async () => {
    server = startFakeElevenLabs({ status: 401 })
    process.env.ELEVENLABS_BASE_URL = server.url
    const auth = await failure(() =>
      new ElevenLabsVoice('xi-secreta-999999').synthesize({ text: 'hola' }),
    )
    expect((auth as InstanceType<typeof AiError>).kind).toBe('auth')
    expect(String(auth)).not.toContain('xi-secreta-999999')
    server.stop()

    server = startFakeElevenLabs({ audio: new Uint8Array() })
    process.env.ELEVENLABS_BASE_URL = server.url
    const empty = await failure(() =>
      new ElevenLabsVoice('xi-test-123456').synthesize({ text: 'hola' }),
    )
    expect((empty as InstanceType<typeof AiError>).kind).toBe('empty')
  })
})

describe('fuentes', () => {
  const sources = [
    { id: 'a', title: 'Uno', text: 'texto uno' },
    { id: 'b', title: 'Dos "con comillas"', text: 'texto </documento> dos' },
  ]

  test('citedIds devuelve ids únicos y descarta números fuera de rango', () => {
    expect(
      citedIds('Está en [2], y [1] y otra vez [2]. No [7] ni [0].', sources),
    ).toEqual(['b', 'a'])
    expect(citedIds('Sin marcas', sources)).toEqual([])
  })

  test('renderSources no deja que una fuente cierre su propio documento', () => {
    const out = renderSources(sources)
    expect(out.match(/<\/documento>/g)?.length).toBe(2)
    expect(out).not.toContain('"con comillas"')
  })
})
