import { aiTimeout, elevenLabsUrl, voiceId, voiceModel } from './config.ts'
import {
  AiError,
  type VoiceProvider,
  type VoiceRequest,
  type VoiceResult,
} from './types.ts'

/**
 * Voz contra la API de texto a voz de ElevenLabs. Devuelve MP3. Como el texto,
 * va por `fetch` y se puede apuntar a un servidor falso (ELEVENLABS_BASE_URL).
 * La clave solo viaja en el header `xi-api-key`.
 */
const MAX_AUDIO_BYTES = 20_000_000

export class ElevenLabsVoice implements VoiceProvider {
  readonly name = 'ElevenLabs'
  readonly model: string
  readonly #apiKey: string

  constructor(apiKey: string, model: string = voiceModel()) {
    this.#apiKey = apiKey
    this.model = model
  }

  async synthesize(request: VoiceRequest): Promise<VoiceResult> {
    const url = `${elevenLabsUrl()}/v1/text-to-speech/${encodeURIComponent(voiceId())}?output_format=mp3_44100_128`

    let response: Response
    try {
      response = await fetch(url, {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          accept: 'audio/mpeg',
          'xi-api-key': this.#apiKey,
        },
        body: JSON.stringify({ text: request.text, model_id: this.model }),
        signal: AbortSignal.timeout(aiTimeout()),
      })
    } catch (cause) {
      const timedOut =
        cause instanceof Error &&
        (cause.name === 'TimeoutError' || cause.name === 'AbortError')
      throw new AiError(
        timedOut ? 'timeout' : 'unavailable',
        timedOut
          ? 'el proveedor de voz tardó demasiado'
          : 'no se pudo hablar con el proveedor de voz',
      )
    }

    if (!response.ok) {
      const status = response.status
      if (status === 401 || status === 403) {
        throw new AiError(
          'auth',
          'el proveedor de voz rechazó la clave',
          status,
        )
      }
      if (status === 429) {
        throw new AiError('rate', 'el proveedor de voz pidió esperar', status)
      }
      throw new AiError(
        status >= 500 ? 'unavailable' : 'status',
        `el proveedor de voz respondió ${status}`,
        status,
      )
    }

    const audio = new Uint8Array(await response.arrayBuffer())
    if (audio.byteLength === 0) {
      throw new AiError('empty', 'el proveedor de voz no devolvió audio')
    }
    if (audio.byteLength > MAX_AUDIO_BYTES) {
      throw new AiError('malformed', 'el audio devuelto es demasiado grande')
    }

    return {
      audio,
      contentType: response.headers.get('content-type') ?? 'audio/mpeg',
      model: this.model,
      provider: this.name,
    }
  }
}
