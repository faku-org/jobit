import { fold } from './departments.ts'

/**
 * Nombre de empresa listo para mostrar. Las fuentes publican algunas en
 * minúscula ("crapsa uruguay", "randstad"); cuando el nombre no tiene ninguna
 * mayúscula se capitaliza la inicial de cada palabra separada por espacios o
 * guiones. Si ya trae alguna mayúscula (siglas, marcas como iFood, RE/MAX) se
 * deja tal cual, solo con los espacios normalizados.
 */
export function companyDisplayName(
  name: string | null | undefined,
): string | null {
  if (name === null || name === undefined) return null
  const text = name.replace(/\s+/g, ' ').trim()
  if (text === '') return ''
  if (/\p{Lu}/u.test(text)) return text
  return text.replace(
    /(^|[\s-])(\p{L})/gu,
    (_match, separator: string, letter: string) =>
      separator + letter.toUpperCase(),
  )
}

/**
 * Avisos que ocultan a la empresa. Se compara sin tildes ni mayúsculas. Es una
 * lista cerrada a propósito: una empresa real que se llame "Reservado" es mucho
 * menos probable que un aviso anónimo.
 */
const ANONYMOUS = [
  /^confidencial$/,
  /^(empresa|importante empresa|reconocida empresa|prestigiosa empresa|multinacional|importante multinacional|empresa multinacional|empresa lider|empresa del medio|empresa del rubro|empresa de servicios|importante organizacion|importante grupo|importante cadena|importante firma)(\b|$)/,
  /^(reservado|reservada|anonimo|anonima|no informada?|no especificad[ao]|sin (nombre|especificar)|a confirmar|a definir|n\/?a)$/,
  /\bconfidencial\b/,
  /^(se )?reserva(n)? (el )?nombre/,
  /^(importante|reconocid[ao]|prestigios[ao]|destacad[ao]|lider)\s+(empresa|firma|compania|institucion|organizacion|grupo|cadena|multinacional)/,
]

export function isAnonymousCompany(
  company: string | null | undefined,
): boolean {
  const name = fold(company ?? '')
    .replace(/[^a-z0-9/ ]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
  if (name.length < 2) return true
  return ANONYMOUS.some((rule) => rule.test(name))
}
