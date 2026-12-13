/**
 * Los destacados como pills: partir lo que se pega o se escribe separando
 * con comas, saltos o Enter, y sumar las piezas sin vacíos. Puro y probado;
 * el componente solo dibuja y reacciona al teclado.
 */

/** Separa un texto por comas o saltos de línea y recorta cada pieza. */
export const splitHighlightInput = (text: string): string[] =>
  text
    .split(/[,\n\r]+/)
    .map((item) => item.trim())
    .filter(Boolean)

/** Suma piezas nuevas a las que ya están como pills, sin vacíos. */
export const addHighlights = (
  current: string[],
  incoming: string[],
): string[] => [
  ...current,
  ...incoming.map((item) => item.trim()).filter(Boolean),
]

/**
 * Lo que pasa al escribir en el campo: si el texto trae un separador, las
 * piezas de antes del último separador quedan como pills y el resto sigue
 * en el campo. Sin separador no cambia nada.
 */
export const commitSeparatedInput = (
  current: string[],
  draft: string,
): { pills: string[]; draft: string } => {
  const lastSeparator = Math.max(
    draft.lastIndexOf(','),
    draft.lastIndexOf('\n'),
  )
  if (lastSeparator < 0) return { pills: current, draft }
  const committed = splitHighlightInput(draft.slice(0, lastSeparator + 1))
  return {
    pills: addHighlights(current, committed),
    draft: draft.slice(lastSeparator + 1),
  }
}
