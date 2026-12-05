import { type Locale, htmlLang } from '../i18n.ts'
import type { View } from '../types.ts'

/**
 * El changelog de JobIt: cada versión que se publica, con qué trae, dónde
 * probarlo y qué mirar. Es la única fuente de las dos caras del mismo dato: en
 * desarrollo, la sección que se recorre con un "Probar" por entrada; en
 * producción, lo nuevo desde la última visita.
 *
 * **Una entrada por archivo** (`entries/<versión>.ts`), con su texto adentro en
 * los tres idiomas. Así dos PR abiertos a la vez no escriben nunca la misma
 * línea: cada uno agrega su archivo. `index.ts` los junta y lo genera
 * `bun run changelog`; la prueba del check falla si quedó viejo.
 *
 * La versión de la app sale de la última entrada, no de `package.json`: un PR
 * no toca `package.json`, que se pone al día con `bun run release` al cerrar la
 * tanda. Ver `docs/changelog.md`.
 */

/** El texto de una entrada en los tres idiomas, con las tres completo. */
export type ChangelogText = Record<Locale, string>

/** Adónde lleva una entrada: una vista de la app y, si aplica, su ancla. */
export interface ChangelogWhere {
  view: View
  /** Ancla dentro de la vista (`?view=settings#fuentes`). */
  section?: string
  /** Qué mirar al llegar. */
  check: ChangelogText
}

export interface ChangelogEntry {
  /** La misma del nombre del archivo, sin la `v`. */
  version: string
  /** El día del release, `AAAA-MM-DD`. */
  date: string
  title: ChangelogText
  summary: ChangelogText
  /** Cómo está hecho, para quien quiere el detalle y no el titular. */
  notes: ChangelogText[]
  /** Issues y PRs de GitHub, solo el número. */
  issues: number[]
  where: ChangelogWhere
}

/** Lo que va en la barra de direcciones para probar una entrada. */
export const whereHref = ({ view, section }: ChangelogWhere): string =>
  `?view=${view}${section ? `#${section}` : ''}`

const parts = (version: string): number[] =>
  version.split('.').map((part) => Number(part) || 0)

/** Compara dos versiones por número: `true` si `a` es posterior a `b`. */
export function isNewer(a: string, b: string): boolean {
  const left = parts(a)
  const right = parts(b)
  const length = Math.max(left.length, right.length)
  for (let index = 0; index < length; index += 1) {
    const one = left[index] ?? 0
    const other = right[index] ?? 0
    if (one !== other) return one > other
  }
  return false
}

/**
 * Lo que la persona no vio: lo publicado después de la versión que esta
 * persona ya tenía. Sin versión guardada no hay novedades que anunciar —la
 * primera visita no tuvo "antes"—, así una instalación nueva no abre con siete
 * versiones viejas marcadas como nuevas.
 */
export function entriesSince(
  version: string | null,
  entries: readonly ChangelogEntry[],
): ChangelogEntry[] {
  if (!version) return []
  return entries.filter((entry) => isNewer(entry.version, version))
}

/** "4 de diciembre de 2026", en el idioma que se está leyendo. */
export function releaseDay(date: string, locale: Locale): string {
  const at = Date.parse(`${date}T12:00:00Z`)
  if (Number.isNaN(at)) return date
  return new Intl.DateTimeFormat(htmlLang(locale), {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(at)
}
