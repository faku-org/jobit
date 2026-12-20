import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import {
  compareVersions,
  nextReleaseVersion,
} from '../src/lib/changelog/version.ts'
import type {
  ChangelogEntry,
  ChangelogFragment,
} from '../src/lib/changelog/changelog.ts'

/**
 * Genera `web/src/lib/changelog/index.ts` (todas las entradas, para `/admin`
 * y las pruebas) y `public.ts` (solo las entradas `audience: 'public'`, que
 * es lo único que importa el bundle de la app: lo interno ni siquiera viaja
 * en el JS que recibe quien usa JobIt).
 *
 * Entradas publicadas: archivos de `entries/` (listados en `released.json`).
 * Fragmentos sin publicar: archivos de `unreleased/<slug>.ts`; el índice les
 * asigna la próxima versión provisional (un paso desde `package.json`) para
 * que en desarrollo se vean como lo que van a ser. `bun run release` los
 * estampa y los mueve a `entries/`. Los índices no se versionan: los arma
 * antes de cada `dev`, `build`, `typecheck`, `test` y `release`, y así dos PR
 * nunca chocan ahí.
 */

const DIR = new URL('../src/lib/changelog/', import.meta.url)
const ENTRIES = new URL('entries/', DIR)
const UNRELEASED = new URL('unreleased/', DIR)
const INDEX = new URL('index.ts', DIR)
const PUBLIC_INDEX = new URL('public.ts', DIR)
const PACKAGE = new URL('../../../../package.json', DIR)

const rootManifest = JSON.parse(readFileSync(PACKAGE, 'utf8')) as {
  version: string
}

interface LoadedEntry {
  relativePath: string
  raw: ChangelogEntry | ChangelogFragment
  unreleased: boolean
  effectiveVersion: string
  audience: ChangelogEntry['audience']
}

const loadDir = async (
  directory: URL,
  prefix: 'entries' | 'unreleased',
  unreleased: boolean,
  effectiveVersion: string,
): Promise<LoadedEntry[]> => {
  if (!existsSync(directory)) return []
  const names = readdirSync(directory)
    .filter((name) => name.endsWith('.ts'))
    .sort((one, other) => one.localeCompare(other))
  const loaded: LoadedEntry[] = []
  for (const name of names) {
    const module = (await import(new URL(name, directory).href)) as {
      entry: ChangelogEntry | ChangelogFragment
    }
    loaded.push({
      relativePath: `./${prefix}/${name}`,
      raw: module.entry,
      unreleased,
      effectiveVersion,
      audience: module.entry.audience,
    })
  }
  return loaded
}

const entries = await loadDir(ENTRIES, 'entries', false, '')
const fragments = await loadDir(
  UNRELEASED,
  'unreleased',
  true,
  nextReleaseVersion(rootManifest.version),
)
const loaded = [...entries]
  .map((item) => ({
    ...item,
    effectiveVersion: (item.raw as ChangelogEntry).version,
  }))
  .concat(fragments)
  .sort((one, other) => {
    const byVersion = compareVersions(
      other.effectiveVersion,
      one.effectiveVersion,
    )
    return byVersion !== 0
      ? byVersion
      : one.relativePath.localeCompare(other.relativePath)
  })

const today = new Date().toISOString().slice(0, 10)

const renderIndex = (
  subset: readonly LoadedEntry[],
  names: {
    list: string
    latest: string
    latestExport: string
    latestVersionExport: string
    comment: string
  },
): string => {
  const imports: string[] = []
  const wrappers: string[] = []
  const ids: string[] = []
  subset.forEach((item, index) => {
    const raw = `raw${index}`
    const id = `entry${index}`
    imports.push(
      `import { entry as ${raw} } from '${item.relativePath.replace(/\.ts$/, '.ts')}'`,
    )
    if (item.unreleased) {
      wrappers.push(
        `const ${id}: ChangelogEntry = { ...${raw}, version: '${item.effectiveVersion}', date: '${today}' }`,
      )
    } else {
      wrappers.push(`const ${id}: ChangelogEntry = ${raw}`)
    }
    ids.push(id)
  })
  return `/**
 * ${names.comment}
 * Lo escribe \`bun run changelog\`; no lo edites a mano: agregá las entradas
 * publicadas en \`entries/\` o un fragmento en \`unreleased/\` y regeneralo.
 */

import type { ChangelogEntry } from './changelog.ts'
${imports.join('\n')}

${wrappers.join('\n')}

/** De la más nueva a la más vieja. */
export const ${names.list}: readonly ChangelogEntry[] = [
${ids.map((id) => `  ${id},`).join('\n')}
]

/** La que está publicada: la primera de la lista. */
export const ${names.latest}: ChangelogEntry = ${names.list}[0]!

export const ${names.latestVersionExport}: string = ${names.latest}.version
`
}

writeFileSync(
  INDEX,
  renderIndex(loaded, {
    list: 'CHANGELOG',
    latest: 'LATEST',
    latestVersionExport: 'latestVersion',
    comment:
      'Junta las entradas del changelog y las ordena de la más nueva a la más vieja.',
  }),
  'utf8',
)

const publicLoaded = loaded.filter((item) => item.audience === 'public')

writeFileSync(
  PUBLIC_INDEX,
  renderIndex(publicLoaded, {
    list: 'PUBLIC_CHANGELOG',
    latest: 'LATEST_PUBLIC',
    latestVersionExport: 'latestPublicVersion',
    comment:
      'Solo las entradas públicas del changelog, de la más nueva a la más vieja. Este es el índice que importa la app: las entradas internas no están acá ni como código, así que no llegan al bundle público. Las completas, para `/admin`, viven en `index.ts`.',
  }),
  'utf8',
)

/** En dev el runner pide silencio (`LOG_LEVEL=warn`): esto es un aviso por
 * arranque, no un error. Sin la variable queda el comportamiento de siempre. */
const logLevel = (process.env.LOG_LEVEL ?? 'info').toLowerCase()
if (logLevel === 'info' || logLevel === 'debug') {
  const pending =
    fragments.length > 0 ? `, ${fragments.length} sin publicar` : ''
  console.log(
    `changelog: ${loaded.length} entradas, la última ${loaded[0]?.effectiveVersion ?? '-'}${pending}`,
  )
}
