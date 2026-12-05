import type { TextSource } from './types.ts'

/** Lo que va entre etiquetas es dato, no instrucción: se desarman los `<` para
 * que un aviso no pueda cerrar la etiqueta y hablarle al modelo desde afuera. */
const escape = (text: string): string => text.replaceAll('<', '‹')

/**
 * Los pasajes numerados desde 1. El modelo los cita con `[n]` y `citedIds` lo
 * traduce de vuelta a ids.
 */
export function renderSources(sources: TextSource[]): string {
  if (sources.length === 0) return ''
  const body = sources
    .map(
      (source, index) =>
        `<documento n="${index + 1}" titulo="${escape(source.title).replaceAll('"', "'")}">\n${escape(source.text)}\n</documento>`,
    )
    .join('\n')
  return `<documentos>\n${body}\n</documentos>`
}

/** Ids de los pasajes que el texto cita con `[n]`, sin repetir y en orden de
 * aparición. Un número que no corresponde a ningún pasaje se ignora: el modelo
 * no puede citar lo que no se le dio. */
export function citedIds(text: string, sources: TextSource[]): string[] {
  const ids: string[] = []
  for (const match of text.matchAll(/\[(\d{1,3})\]/g)) {
    const source = sources[Number(match[1]) - 1]
    if (source && !ids.includes(source.id)) ids.push(source.id)
  }
  return ids
}
