import { type Locale, type MessageKey, htmlLang } from './i18n.ts'
import type { View } from './types.ts'

/**
 * El changelog de JobIt: cada versión que se publica, con qué trae, dónde
 * probarlo y qué mirar. Es la única fuente de las dos caras del mismo dato: en
 * desarrollo, la sección que se recorre con un "Probar" por entrada; en
 * producción, lo nuevo desde la última visita.
 *
 * Acá solo hay datos tipados. El texto va por el diccionario (`changelog.*`),
 * así el mismo listado se lee en los tres idiomas, y la prueba del check exige
 * que la versión de `package.json` tenga su entrada y que cada destino exista.
 * Cada PR agrega la suya (ver `docs/changelog.md`).
 */

/** Adónde lleva una entrada: una vista de la app y, si aplica, su ancla. */
export interface ChangelogWhere {
  view: View
  /** Ancla dentro de la vista (`?view=settings#fuentes`). */
  section?: string
  /** Qué mirar al llegar. */
  check: MessageKey
}

export interface ChangelogEntry {
  /** La misma versión del `package.json` de la raíz, sin la `v`. */
  version: string
  /** El día del release, `AAAA-MM-DD`. */
  date: string
  title: MessageKey
  summary: MessageKey
  /** Cómo está hecho, para quien quiere el detalle y no el titular. */
  notes: MessageKey[]
  /** Issues y PRs de GitHub, solo el número. */
  issues: number[]
  where: ChangelogWhere
}

/** De la más nueva a la más vieja: la primera es la que está en la calle. */
export const CHANGELOG: readonly ChangelogEntry[] = [
  {
    version: '0.48.0',
    date: '2026-12-04',
    title: 'changelog.v0480.title',
    summary: 'changelog.v0480.summary',
    notes: ['changelog.v0480.note'],
    issues: [151],
    where: { view: 'settings', check: 'changelog.v0480.check' },
  },
  {
    version: '0.47.0',
    date: '2026-12-04',
    title: 'changelog.v0470.title',
    summary: 'changelog.v0470.summary',
    notes: ['changelog.v0470.note'],
    issues: [150],
    where: { view: 'test', check: 'changelog.v0470.check' },
  },
  {
    version: '0.46.0',
    date: '2026-12-04',
    title: 'changelog.v0460.title',
    summary: 'changelog.v0460.summary',
    notes: ['changelog.v0460.note'],
    issues: [149],
    where: { view: 'settings', check: 'changelog.v0460.check' },
  },
  {
    version: '0.45.0',
    date: '2026-12-04',
    title: 'changelog.v0450.title',
    summary: 'changelog.v0450.summary',
    notes: ['changelog.v0450.note'],
    issues: [148],
    where: {
      view: 'settings',
      section: 'cuenta',
      check: 'changelog.v0450.check',
    },
  },
  {
    version: '0.44.0',
    date: '2026-12-04',
    title: 'changelog.v0440.title',
    summary: 'changelog.v0440.summary',
    notes: ['changelog.v0440.note'],
    issues: [147],
    where: { view: 'help', check: 'changelog.v0440.check' },
  },
  {
    version: '0.38.0',
    date: '2026-12-04',
    title: 'changelog.v0380.title',
    summary: 'changelog.v0380.summary',
    notes: ['changelog.v0380.note'],
    issues: [146],
    where: { view: 'services', check: 'changelog.v0380.check' },
  },
  {
    version: '0.34.0',
    date: '2026-12-04',
    title: 'changelog.v0340.title',
    summary: 'changelog.v0340.summary',
    notes: ['changelog.v0340.note'],
    issues: [145],
    where: { view: 'all', check: 'changelog.v0340.check' },
  },
  {
    version: '0.33.0',
    date: '2026-12-04',
    title: 'changelog.v0330.title',
    summary: 'changelog.v0330.summary',
    notes: ['changelog.v0330.note'],
    issues: [140],
    where: { view: 'all', check: 'changelog.v0330.check' },
  },
  {
    version: '0.30.0',
    date: '2026-12-04',
    title: 'changelog.v0300.title',
    summary: 'changelog.v0300.summary',
    notes: ['changelog.v0300.note'],
    issues: [131],
    where: {
      view: 'settings',
      section: 'privacidad',
      check: 'changelog.v0300.check',
    },
  },
  {
    version: '0.29.1',
    date: '2026-12-04',
    title: 'changelog.v0291.title',
    summary: 'changelog.v0291.summary',
    notes: ['changelog.v0291.note'],
    issues: [136],
    where: { view: 'all', check: 'changelog.v0291.check' },
  },
  {
    version: '0.29.0',
    date: '2026-12-04',
    title: 'changelog.v0290.title',
    summary: 'changelog.v0290.summary',
    notes: ['changelog.v0290.note'],
    issues: [134],
    where: {
      view: 'changelog',
      check: 'changelog.v0290.check',
    },
  },
  {
    version: '0.28.0',
    date: '2026-12-04',
    title: 'changelog.v0280.title',
    summary: 'changelog.v0280.summary',
    notes: ['changelog.v0280.note'],
    issues: [117],
    where: { view: 'all', check: 'changelog.v0280.check' },
  },
  {
    version: '0.27.0',
    date: '2026-12-04',
    title: 'changelog.v0270.title',
    summary: 'changelog.v0270.summary',
    notes: ['changelog.v0270.note'],
    issues: [120, 130, 133],
    where: {
      view: 'settings',
      section: 'agentes',
      check: 'changelog.v0270.check',
    },
  },
  {
    version: '0.24.0',
    date: '2026-12-04',
    title: 'changelog.v0240.title',
    summary: 'changelog.v0240.summary',
    notes: ['changelog.v0240.note'],
    issues: [116],
    where: { view: 'all', check: 'changelog.v0240.check' },
  },
  {
    version: '0.23.0',
    date: '2026-12-04',
    title: 'changelog.v0230.title',
    summary: 'changelog.v0230.summary',
    notes: ['changelog.v0230.note'],
    issues: [113],
    where: { view: 'all', check: 'changelog.v0230.check' },
  },
  {
    version: '0.22.0',
    date: '2026-12-04',
    title: 'changelog.v0220.title',
    summary: 'changelog.v0220.summary',
    notes: ['changelog.v0220.note'],
    issues: [112],
    where: { view: 'all', check: 'changelog.v0220.check' },
  },
]

/** La que está publicada: la primera de la lista. */
export const LATEST = CHANGELOG[0] as ChangelogEntry

export const latestVersion: string = LATEST.version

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
  entries: readonly ChangelogEntry[] = CHANGELOG,
): ChangelogEntry[] {
  if (!version) return []
  return entries.filter((entry) => isNewer(entry.version, version))
}

const RELEASE_DAY = 'AAAA-MM-DD'

/** "4 de diciembre de 2026", en el idioma que se está leyendo. */
export function releaseDay(date: string, locale: Locale): string {
  const at = Date.parse(`${date}T12:00:00Z`)
  if (Number.isNaN(at)) return releaseDayFallback(date)
  return new Intl.DateTimeFormat(htmlLang(locale), {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(at)
}

/** Un día mal escrito igual se muestra: mejor crudo que vacío. */
const releaseDayFallback = (date: string): string =>
  date === '' ? RELEASE_DAY : date
