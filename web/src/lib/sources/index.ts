import { sourceCoversCountry } from '@jobit/worker/sources/capabilities'
import { DEFAULT_COUNTRY } from '@jobit/worker/countries'
import { jsearch } from './jsearch.ts'
import { treg } from './treg.ts'
import type { ApiSource, ApiSourceId, SourceSettings } from './types.ts'

export type {
  ApiSource,
  ApiSourceId,
  SourceError,
  SourceSettings,
} from './types.ts'

/** Las fuentes por API que la web sabe consultar, en el orden del panel. */
export const API_SOURCES: ApiSource[] = [treg, jsearch]

export const apiSource = (id: ApiSourceId): ApiSource | undefined =>
  API_SOURCES.find((source) => source.id === id)

/** Las fuentes por API que cubren el país activo, en el orden del panel. */
export const sourcesForCountry = (
  country = DEFAULT_COUNTRY,
  sources: ApiSource[] = API_SOURCES,
): ApiSource[] =>
  sources.filter((source) => sourceCoversCountry(source.id, country))

/** Lo que hay cuando nadie configuró nada: cada fuente apagada y sin clave. */
export const EMPTY_SOURCE_SETTINGS: SourceSettings[] = API_SOURCES.map(
  (source) => ({ id: source.id, key: '', enabled: false }),
)

const isId = (value: unknown): value is ApiSourceId =>
  API_SOURCES.some((source) => source.id === value)

/**
 * Lo guardado en este navegador, recortado: una clave de 4 KB o un id que ya
 * no existe (una fuente retirada) no llegan al estado.
 */
export function readSourceSettings(value: unknown): SourceSettings[] {
  const list = Array.isArray(value) ? value : []
  const read = list.flatMap((item): SourceSettings[] => {
    if (typeof item !== 'object' || item === null) return []
    const raw = item as Record<string, unknown>
    if (!isId(raw.id)) return []
    return [
      {
        id: raw.id,
        key: typeof raw.key === 'string' ? raw.key.slice(0, 512).trim() : '',
        enabled: raw.enabled === true,
      },
    ]
  })

  /** Ninguna fuente configurada todavía: se ofrece igual para poder cargarla. */
  return API_SOURCES.map(
    (source) =>
      read.find((item) => item.id === source.id) ?? {
        id: source.id,
        key: '',
        enabled: false,
      },
  )
}
