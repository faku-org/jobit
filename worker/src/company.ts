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
