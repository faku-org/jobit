import type { MessageKey } from './i18n.ts'

/** La misma firma que devuelve `useT()`, sin atarse al hook. */
type Translate = (
  key: MessageKey,
  params?: Record<string, string | number>,
) => string

/**
 * Los rubros del tablero, por slug. La API los manda con la etiqueta en español
 * (`CATEGORIES` en `worker/src/categories.ts`, que también usa la exportación
 * del mercado), así que la interfaz traduce por slug y lo que se guarda —el
 * slug— no cambia: los filtros, el perfil y las ofertas siguen hablando el
 * mismo idioma de datos.
 */
export const RUBRO_KEY: Record<string, MessageKey> = {
  ventas: 'rubro.ventas',
  'atencion-cliente': 'rubro.atencionCliente',
  administracion: 'rubro.administracion',
  oficios: 'rubro.oficios',
  produccion: 'rubro.produccion',
  logistica: 'rubro.logistica',
  'contabilidad-finanzas': 'rubro.contabilidadFinanzas',
  tecnologia: 'rubro.tecnologia',
  'datos-analisis': 'rubro.datosAnalisis',
  salud: 'rubro.salud',
  ingenieria: 'rubro.ingenieria',
  marketing: 'rubro.marketing',
  rrhh: 'rubro.rrhh',
  educacion: 'rubro.educacion',
  diseno: 'rubro.diseno',
  otros: 'rubro.otros',
}

/**
 * El nombre visible de un rubro: el del diccionario si el slug es uno de los
 * nuestros, y si no la etiqueta que vino de la API (un rubro nuevo que este
 * paquete todavía no conoce sigue leyéndose, sin romper nada).
 */
export const rubroLabel = (
  slug: string,
  label: string,
  t: Translate,
): string => {
  const key = RUBRO_KEY[slug]
  return key === undefined ? label : t(key)
}
