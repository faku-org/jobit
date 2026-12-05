import { MAX_COLUMNS } from './salary/compare.ts'

/** Lo mínimo para que una comparación tenga sentido: dos ofertas lado a lado. */
export const MIN_COMPARE = 2

/**
 * Marca o desmarca una guardada para comparar. Nunca pasa del límite: si la
 * lista ya está llena y la oferta no está marcada, la selección queda igual.
 */
export function toggleCompareSelection(
  selected: readonly string[],
  id: string,
  limit: number = MAX_COLUMNS,
): string[] {
  if (selected.includes(id)) return selected.filter((entry) => entry !== id)
  if (selected.length >= limit) return [...selected]
  return [...selected, id]
}

export const isCompareLimitReached = (
  selected: readonly string[],
  limit: number = MAX_COLUMNS,
): boolean => selected.length >= limit

export const canCompare = (selected: readonly string[]): boolean =>
  selected.length >= MIN_COMPARE

/**
 * La selección en el orden de Guardadas, sin ids que ya no estén guardados
 * (una oferta quitada de guardadas mientras se elegía no entra a la tabla).
 */
export function orderCompareSelection(
  savedIds: readonly string[],
  selected: readonly string[],
): string[] {
  const picked = new Set(selected)
  return savedIds.filter((id) => picked.has(id))
}
