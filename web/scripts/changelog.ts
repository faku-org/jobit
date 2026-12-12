import { readdirSync, writeFileSync } from 'node:fs'

/**
 * Genera `web/src/lib/changelog/index.ts` a partir de los archivos de
 * `entries/`. El índice no se versiona: lo arma antes de cada `dev`, `build`,
 * `typecheck`, `test` y `release`, y así dos PR nunca chocan ahí.
 */

const DIR = new URL('../src/lib/changelog/', import.meta.url)
const ENTRIES = new URL('entries/', DIR)
const INDEX = new URL('index.ts', DIR)

const versionOf = (file: string): string => file.replace(/\.ts$/, '')

const order = (version: string): number[] =>
  version.split('.').map((part) => Number(part) || 0)

const before = (one: string[], other: string[]): number => {
  const length = Math.max(one.length, other.length)
  for (let index = 0; index < length; index += 1) {
    const left = one[index] ?? 0
    const right = other[index] ?? 0
    if (left !== right) return right - left
  }
  return 0
}

const versions = readdirSync(ENTRIES)
  .filter((file) => file.endsWith('.ts'))
  .map(versionOf)
  .sort((one, other) => before(order(one), order(other)))

const alias = (version: string): string => `v${version.replace(/\./g, '_')}`

const imports = versions
  .map(
    (version) =>
      `import { entry as ${alias(version)} } from './entries/${version}.ts'`,
  )
  .join('\n')

const list = versions.map((version) => `  ${alias(version)},`).join('\n')

const source = `/**
 * Junta las entradas del changelog y las ordena de la más nueva a la más vieja.
 * Lo escribe \`bun run changelog\`; no lo edites a mano: agregá las entradas en
 * \`entries/<versión>.ts\` y regeneralo. La prueba del check falla si quedó viejo.
 */

${imports}
import type { ChangelogEntry } from './changelog.ts'

/** De la más nueva a la más vieja. */
export const CHANGELOG: readonly ChangelogEntry[] = [
${list}
]

/** La que está publicada: la primera de la lista. */
export const LATEST: ChangelogEntry = CHANGELOG[0]!

export const latestVersion: string = LATEST.version
`

writeFileSync(INDEX, source, 'utf8')
/** En dev el runner pide silencio (`LOG_LEVEL=warn`): esto es un aviso por
 * arranque, no un error. Sin la variable queda el comportamiento de siempre. */
const logLevel = (process.env.LOG_LEVEL ?? 'info').toLowerCase()
if (logLevel === 'info' || logLevel === 'debug') {
  console.log(
    `changelog: ${versions.length} entradas, la última ${versions[0]}`,
  )
}
