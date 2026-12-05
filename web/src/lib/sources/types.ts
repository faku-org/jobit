import type { Job } from '../types.ts'

/**
 * Una fuente que se consulta desde el navegador con la clave de la persona.
 *
 * Cada fuente trae su propio formato y su propia autenticación; el adaptador
 * los reduce a esto: pedir ofertas, devolver `Job`s y decir en palabras qué
 * pasó si no pudo. La clave y la consulta viven en esta pestaña: lo único que
 * sale del navegador es la consulta hacia el proxy propio de la API, que
 * reenvía y no guarda nada.
 */
export interface SourceSettings {
  id: ApiSourceId
  /** La clave de la persona: nunca se manda a la API ni viaja por el sync. */
  key: string
  enabled: boolean
}

export type ApiSourceId = 'treg'

/** Lo que puede salir mal, como código: el texto lo pone el diccionario. */
export type SourceError =
  | 'sin_clave'
  | 'clave_invalida'
  | 'sin_cupo'
  | 'sin_respuesta'
  | 'sin_ofertas'
  | 'formato_raro'

export interface SourceResult {
  jobs: Job[]
  error: SourceError | null
}

export interface ApiSource {
  id: ApiSourceId
  /** Dónde se saca la clave, para el enlace del panel. */
  keyUrl: string
  needsKey: boolean
  /** Pide las ofertas. Sin clave no se llama: devuelve `sin_clave`. */
  search: (key: string, signal?: AbortSignal) => Promise<SourceResult>
}

/** La respuesta del proxy propio, que a su vez devuelve lo del gateway. */
export const PROXY_PATH = '/api/fuentes/treg'
