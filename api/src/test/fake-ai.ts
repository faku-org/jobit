import type {
  TextProvider,
  TextRequest,
  TextResult,
  VoiceProvider,
  VoiceRequest,
  VoiceResult,
} from '../ai/types.ts'
import { citedIds } from '../ai/sources.ts'

/**
 * Falsos de los proveedores de IA para los tests. Ninguno toca la red real:
 * los dos primeros viven en el proceso; los servidores de abajo contestan por
 * HTTP en un puerto local para ejercitar los clientes de verdad
 * (ANTHROPIC_BASE_URL / ELEVENLABS_BASE_URL).
 */

export interface FakeText extends TextProvider {
  calls: TextRequest[]
}

/** Texto en el proceso. `reply` decide qué contesta; por defecto cita la
 * primera fuente si hay y, si no, dice que no sabe. */
export function fakeText(
  reply?: (request: TextRequest) => string,
  model = 'fake-text-1',
): FakeText {
  const calls: TextRequest[] = []
  return {
    name: 'FakeText',
    model,
    calls,
    async generate(request: TextRequest): Promise<TextResult> {
      calls.push(request)
      const sources = request.sources ?? []
      const text = reply
        ? reply(request)
        : sources.length > 0
          ? `Respuesta de prueba [1].`
          : 'No sé.'
      return {
        text,
        cited: citedIds(text, sources),
        model,
        provider: 'FakeText',
        truncated: false,
      }
    },
  }
}

export interface FakeVoice extends VoiceProvider {
  calls: VoiceRequest[]
}

export function fakeVoice(model = 'fake-voice-1'): FakeVoice {
  const calls: VoiceRequest[] = []
  return {
    name: 'FakeVoice',
    model,
    calls,
    async synthesize(request: VoiceRequest): Promise<VoiceResult> {
      calls.push(request)
      return {
        // Cabecera ID3 de un MP3: lo justo para que parezca audio.
        audio: new Uint8Array([0x49, 0x44, 0x33, 0x03, 0x00, 0x00, 0x01, 0x02]),
        contentType: 'audio/mpeg',
        model,
        provider: 'FakeVoice',
      }
    },
  }
}

export interface RecordedRequest {
  path: string
  headers: Record<string, string>
  body: unknown
}

export interface FakeServer {
  url: string
  requests: RecordedRequest[]
  stop(): void
}

async function record(request: Request): Promise<RecordedRequest> {
  const headers: Record<string, string> = {}
  request.headers.forEach((value, name) => {
    headers[name.toLowerCase()] = value
  })
  const raw = await request.text()
  let body: unknown = raw
  try {
    body = JSON.parse(raw)
  } catch {
    // No era JSON: queda el texto.
  }
  return { path: new URL(request.url).pathname, headers, body }
}

export interface FakeAnthropicOptions {
  /** El texto que devuelve. */
  text?: string
  stopReason?: string
  /** Fuerza una respuesta con ese status en vez del JSON. */
  status?: number
  /** Devuelve este cuerpo tal cual (para probar respuestas rotas). */
  raw?: string
  delayMs?: number
}

/** Un servidor con la forma de `POST /v1/messages`. */
export function startFakeAnthropic(
  options: FakeAnthropicOptions = {},
): FakeServer {
  const requests: RecordedRequest[] = []
  const server = Bun.serve({
    port: 0,
    async fetch(request) {
      const seen = await record(request)
      requests.push(seen)

      if (options.delayMs) await Bun.sleep(options.delayMs)
      if (options.status && options.status !== 200) {
        // El cuerpo imita al de un error real: trae la clave que mandaron, para
        // probar que el cliente no lo copia a sus mensajes.
        return new Response(
          JSON.stringify({ error: { message: seen.headers['x-api-key'] } }),
          { status: options.status },
        )
      }
      if (options.raw !== undefined) return new Response(options.raw)

      const model =
        typeof seen.body === 'object' && seen.body !== null
          ? (seen.body as { model?: string }).model
          : undefined
      return Response.json({
        id: 'msg_fake',
        type: 'message',
        role: 'assistant',
        model: model ?? 'fake',
        content: [{ type: 'text', text: options.text ?? 'Hola [1]' }],
        stop_reason: options.stopReason ?? 'end_turn',
      })
    },
  })

  return {
    url: `http://127.0.0.1:${server.port}`,
    requests,
    stop: () => server.stop(true),
  }
}

export interface FakeElevenLabsOptions {
  status?: number
  /** Los bytes que devuelve. Vacío para probar el caso sin audio. */
  audio?: Uint8Array
}

/** Un servidor con la forma de `POST /v1/text-to-speech/{voice}`. */
export function startFakeElevenLabs(
  options: FakeElevenLabsOptions = {},
): FakeServer {
  const requests: RecordedRequest[] = []
  const server = Bun.serve({
    port: 0,
    async fetch(request) {
      const seen = await record(request)
      requests.push(seen)

      if (options.status && options.status !== 200) {
        return new Response(
          JSON.stringify({ detail: seen.headers['xi-api-key'] }),
          { status: options.status },
        )
      }
      return new Response(options.audio ?? new Uint8Array([1, 2, 3, 4]), {
        headers: { 'content-type': 'audio/mpeg' },
      })
    },
  })

  return {
    url: `http://127.0.0.1:${server.port}`,
    requests,
    stop: () => server.stop(true),
  }
}
