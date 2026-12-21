import type { Job } from '../types.ts'

/**
 * Una fuente que se consulta desde el navegador con la clave de la persona.
 *
 * Cada fuente trae su propio formato y su propia autenticación; el adaptador
 * los reduce a esto: pedir ofertas, devolver `Job`s y decir en palabras qué
 * pasó si no pudo. La clave vive en este navegador. Si el proveedor abre CORS,
 * la consulta sale directo de acá; si no, pasa por el proxy propio de la API,
 * que reenvía y no guarda nada.
 */
export interface SourceSettings {
  id: ApiSourceId
  /** La clave de la persona: nunca se manda a la API ni viaja por el sync. */
  key: string
  enabled: boolean
}

export type ApiSourceId = 'treg' | 'jsearch'

/** Lo que puede salir mal, como código: el texto lo pone el diccionario. */
export type SourceError =
  | 'sin_clave'
  | 'clave_invalida'
  | 'sin_cupo'
  | 'sin_cupo_diario'
  | 'sin_respuesta'
  | 'sin_ofertas'
  | 'formato_raro'

export interface SourceResult {
  jobs: Job[]
  error: SourceError | null
}

export interface ApiSource {
  id: ApiSourceId
  /** Nombre del proveedor; es marca, no se traduce. */
  name: string
  /** Dónde se saca la clave, para el enlace del panel. */
  keyUrl: string
  needsKey: boolean
  /**
   * Puede usar la clave compartida del servidor cuando no hay clave propia:
   * pide sesión de usuario y descuenta cupo diario (#265).
   */
  sharedKey?: boolean
  /**
   * Pide las ofertas. Sin clave propia puede ir sin encabezado si es compartida.
   * El país sale del país activo de la instancia (`/api/meta`); UY por defecto.
   */
  search: (
    key: string,
    signal?: AbortSignal,
    country?: string,
  ) => Promise<SourceResult>
}
