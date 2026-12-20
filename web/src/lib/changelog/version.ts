/**
 * Reglas del número de versión de JobIt.
 *
 * La versión es de cada release, no de cada PR: `package.json` guarda la
 * última versión publicada y los PR agregan entradas con `version: 'next'`.
 * `bun run release` calcula el próximo número desde `package.json` (un solo
 * paso: minor+1 o patch+1, nunca un salto elegido a mano) y estampa las
 * entradas pendientes.
 */

/** Marca de una entrada todavía sin publicar. */
export const NEXT_VERSION = 'next'

/** Última versión publicada antes de este esquema; desde acá se exige secuencia. */
export const SEQUENTIAL_SINCE = '0.89.0'

const VERSION_RE = /^(\d+)\.(\d+)\.(\d+)$/
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/

export interface VersionParts {
  major: number
  minor: number
  patch: number
}

export function parseVersion(version: string): VersionParts | null {
  const match = VERSION_RE.exec(version)
  if (!match) return null
  return {
    major: Number(match[1]),
    minor: Number(match[2]),
    patch: Number(match[3]),
  }
}

export function compareVersions(one: string, other: string): number {
  const left = parseVersion(one)
  const right = parseVersion(other)
  if (!left || !right) return one.localeCompare(other)
  if (left.major !== right.major) return left.major - right.major
  if (left.minor !== right.minor) return left.minor - right.minor
  return left.patch - right.patch
}

/**
 * Próxima versión de un release: un solo paso desde la última publicada.
 * `minor` (por defecto) sube el minor y pone el patch en cero; `patch` sube
 * el patch. Nunca acepta un número escrito a mano.
 */
export function nextReleaseVersion(
  current: string,
  kind: 'minor' | 'patch' = 'minor',
): string {
  const parts = parseVersion(current)
  if (!parts) throw new Error(`Versión publicada inválida: ${current}`)
  if (kind === 'patch') {
    return `${parts.major}.${parts.minor}.${parts.patch + 1}`
  }
  return `${parts.major}.${parts.minor + 1}.0`
}

/** Si `next` es exactamente un paso posterior a `previous` (minor+1 o patch+1). */
export function isSequentialNext(previous: string, next: string): boolean {
  const from = parseVersion(previous)
  const to = parseVersion(next)
  if (!from || !to) return false
  if (to.major !== from.major) {
    return to.major === from.major + 1 && to.minor === 0 && to.patch === 0
  }
  if (to.minor === from.minor) return to.patch === from.patch + 1
  return to.minor === from.minor + 1 && to.patch === 0
}

/**
 * Convierte una fuente de fragmento (`unreleased/<slug>.ts`, con
 * `ChangelogFragment` y sin `version`/`date`) en la entrada publicada que va a
 * `entries/<versión>--<slug>.ts`. La usa `bun run release`.
 */
export function stampFragment(
  source: string,
  version: string,
  date: string,
): string {
  if (!parseVersion(version)) {
    throw new Error(`Versión de release inválida: ${version}`)
  }
  if (!DATE_RE.test(date)) throw new Error(`Fecha de release inválida: ${date}`)
  if (!/\bChangelogFragment\b/.test(source)) {
    throw new Error('El fragmento no declara ChangelogFragment')
  }
  if (/\bversion\s*:/.test(source) || /\bdate\s*:/.test(source)) {
    throw new Error('El fragmento no debe traer version ni date')
  }
  const typed = source.replace(/\bChangelogFragment\b/g, 'ChangelogEntry')
  const stamped = typed.replace(
    /(export\s+const\s+entry\s*:\s*ChangelogEntry\s*=\s*\{)[ \t]*\r?\n?/,
    (_match, head: string) =>
      `${head}\n  version: '${version}',\n  date: '${date}',\n`,
  )
  if (
    stamped === typed ||
    !stamped.includes(`version: '${version}'`) ||
    !stamped.includes(`date: '${date}'`)
  ) {
    throw new Error('No se pudo estampar version/date en el fragmento')
  }
  return stamped
}
