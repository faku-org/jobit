import { aiTimeout, anthropicUrl, textModel } from './config.ts'
import { citedIds, renderSources } from './sources.ts'
import {
  AiError,
  type TextProvider,
  type TextRequest,
  type TextResult,
} from './types.ts'

/**
 * Texto contra la API de mensajes de Anthropic, con `fetch` y sin SDK: es una
 * sola llamada y el proveedor tiene que poder apuntarse a un servidor falso en
 * los tests (ANTHROPIC_BASE_URL).
 *
 * Con Haiku 5.5 no se manda temperature ni top_p ni top_k: el modelo los
 * rechaza. La clave solo viaja en el header y no aparece en ningún mensaje de
 * error ni en ningún log.
 */
const API_VERSION = '2023-06-01'
const DEFAULT_MAX_TOKENS = 1024

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null

/** El código HTTP del proveedor, traducido a algo que la ruta sabe resolver.
 * No se copia el cuerpo de la respuesta: puede traer fragmentos de la clave. */
function errorForStatus(status: number): AiError {
  if (status === 401 || status === 403) {
    return new AiError('auth', 'el proveedor rechazó la clave', status)
  }
  if (status === 429) {
    return new AiError('rate', 'el proveedor pidió esperar', status)
  }
  if (status >= 500) {
    return new AiError(
      'unavailable',
      `el proveedor respondió ${status}`,
      status,
    )
  }
  return new AiError('status', `el proveedor respondió ${status}`, status)
}

export class AnthropicText implements TextProvider {
  readonly name = 'Anthropic'
  readonly model: string
  readonly #apiKey: string

  constructor(apiKey: string, model: string = textModel()) {
    this.#apiKey = apiKey
    this.model = model
  }

  async generate(request: TextRequest): Promise<TextResult> {
    const sources = request.sources ?? []
    const documents = renderSources(sources)
    const content = documents
      ? `${documents}\n\n${request.prompt}`
      : request.prompt

    let response: Response
    try {
      response = await fetch(`${anthropicUrl()}/v1/messages`, {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          'x-api-key': this.#apiKey,
          'anthropic-version': API_VERSION,
        },
        body: JSON.stringify({
          model: this.model,
          max_tokens: request.maxTokens ?? DEFAULT_MAX_TOKENS,
          system: request.system,
          messages: [{ role: 'user', content }],
        }),
        signal: AbortSignal.timeout(aiTimeout()),
      })
    } catch (cause) {
      const timedOut =
        cause instanceof Error &&
        (cause.name === 'TimeoutError' || cause.name === 'AbortError')
      throw new AiError(
        timedOut ? 'timeout' : 'unavailable',
        timedOut
          ? 'el proveedor tardó demasiado'
          : 'no se pudo hablar con el proveedor',
      )
    }

    if (!response.ok) throw errorForStatus(response.status)

    let payload: unknown
    try {
      payload = await response.json()
    } catch {
      throw new AiError('malformed', 'la respuesta del proveedor no es JSON')
    }

    if (!isObject(payload) || !Array.isArray(payload.content)) {
      throw new AiError('malformed', 'la respuesta del proveedor no trae texto')
    }
    if (payload.stop_reason === 'refusal') {
      throw new AiError('refused', 'el modelo no quiso contestar eso')
    }

    const text = payload.content
      .map((block) =>
        isObject(block) &&
        block.type === 'text' &&
        typeof block.text === 'string'
          ? block.text
          : '',
      )
      .join('')
      .trim()
    if (!text) throw new AiError('empty', 'el modelo no devolvió texto')

    return {
      text,
      cited: citedIds(text, sources),
      model: typeof payload.model === 'string' ? payload.model : this.model,
      provider: this.name,
      truncated: payload.stop_reason === 'max_tokens',
    }
  }
}
