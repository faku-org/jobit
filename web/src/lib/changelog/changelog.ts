import { type Locale, htmlLang } from '../i18n.ts'
import type { View } from '../types.ts'

/**
 * El changelog de JobIt: cada versión que se publica, con qué trae, dónde
 * probarlo y qué mirar. Es la única fuente de las dos caras del mismo dato: en
 * desarrollo, la sección que se recorre con un "Probar" por entrada; en
 * producción, lo nuevo desde la última visita.
 *
 * **Una entrada por archivo**, con su texto adentro en los tres idiomas. Así
 * dos PR abiertos a la vez no escriben nunca la misma línea: cada uno agrega
 * su archivo.
 *
 * Los PR nuevos dejan su entrada en `unreleased/<slug>.ts` como
 * `ChangelogFragment` (sin número ni fecha): no eligen versión. Las entradas
 * publicadas viven en `entries/` y `released.json`; `bun run release` estampa
 * los fragmentos con la próxima versión, calculada en un solo paso desde la
 * última publicada en `package.json`, y los mueve a `entries/`. `index.ts` los
 * junta y lo genera `bun run changelog`; la prueba del check falla si quedó
 * viejo. Ver `docs/changelog.md`.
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

/**
 * A quién se muestra la entrada. `public` es lo que nota quien busca trabajo
 * o una empresa; `internal` es solo ops, desarrollo, infraestructura,
 * documentación o el panel de administración, sin efecto visible para ellos.
 * Es obligatorio: la prueba del changelog no pasa sin elegir uno.
 */
export type ChangelogAudience = 'public' | 'internal'

export interface ChangelogEntry {
  /** Versión publicada, o `'next'` mientras el fragmento espera release. */
  version: string
  audience: ChangelogAudience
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

/**
 * Entrada de un PR todavía sin publicar: misma forma que `ChangelogEntry`
 * menos `version` y `date`, que las pone `bun run release` en un solo paso.
 */
export type ChangelogFragment = Omit<ChangelogEntry, 'version' | 'date'>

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

/** Las entradas públicas, que son las únicas que ve quien usa la app. */
export function publicEntries(
  entries: readonly ChangelogEntry[],
): ChangelogEntry[] {
  return entries.filter((entry) => entry.audience === 'public')
}

const INTERNAL_PREFIX = /^(Interno|Internal)[: ,]/

/**
 * Una nota interna dentro de una entrada pública: la que empieza con
 * "Interno:" (es/pt) o "Internal:" (en). Esas no salen en ninguna superficie
 * pública; en `/admin` sí, sin el prefijo.
 */
export function isInternalNote(note: ChangelogText): boolean {
  return (
    INTERNAL_PREFIX.test(note.es.trim()) || INTERNAL_PREFIX.test(note.en.trim())
  )
}

/** Las notas de una entrada que sí se pueden mostrar en público. */
export function publicNotes(entry: ChangelogEntry): ChangelogText[] {
  return entry.notes.filter((note) => !isInternalNote(note))
}

/** El texto de una nota sin su prefijo "Interno:" / "Internal:", para /admin. */
export function noteText(note: ChangelogText, locale: Locale): string {
  const text = note[locale].trim().replace(INTERNAL_PREFIX, '').trim()
  return text.charAt(0).toUpperCase() + text.slice(1)
}

/**
 * Lo que la persona no vio: lo publicado después de la versión que esta
 * persona ya tenía, y solo lo público —una entrada interna nunca enciende el
 * punto de novedades—. Sin versión guardada no hay novedades que anunciar —la
 * primera visita no tuvo "antes"—, así una instalación nueva no abre con siete
 * versiones viejas marcadas como nuevas.
 */
export function entriesSince(
  version: string | null,
  entries: readonly ChangelogEntry[],
): ChangelogEntry[] {
  if (!version) return []
  return publicEntries(entries).filter((entry) =>
    isNewer(entry.version, version),
  )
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
