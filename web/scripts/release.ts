import {
  existsSync,
  readFileSync,
  readdirSync,
  unlinkSync,
  writeFileSync,
} from 'node:fs'
import {
  nextReleaseVersion,
  stampFragment,
} from '../src/lib/changelog/version.ts'

/**
 * Cierra un release: calcula la próxima versión en un solo paso desde
 * `package.json` (minor por defecto, `--patch` para un hotfix), estampa con
 * esa versión y la fecha de hoy los fragmentos de `unreleased/<slug>.ts`, los
 * mueve a `entries/<versión>--<slug>.ts`, los anota en `released.json` y
 * actualiza `package.json`.
 *
 * Los PR no tocan `package.json` ni eligen número: agregan su fragmento con
 * `version` y `date` ausentes. No se acepta una versión escrita a mano.
 */
const PACKAGE = new URL('../../package.json', import.meta.url)
const CHANGELOG = new URL('../src/lib/changelog/', import.meta.url)
const ENTRIES = new URL('entries/', CHANGELOG)
const UNRELEASED = new URL('unreleased/', CHANGELOG)
const RELEASED = new URL('released.json', CHANGELOG)

const args = process.argv.slice(2)
let kind: 'minor' | 'patch' = 'minor'
for (const arg of args) {
  if (arg === '--patch') kind = 'patch'
  else if (arg === '--minor') kind = 'minor'
  else {
    console.error(
      `release: argumento no permitido "${arg}". La versión la calcula el release: usá --patch para un hotfix o nada para minor.`,
    )
    process.exit(1)
  }
}

const manifest = JSON.parse(readFileSync(PACKAGE, 'utf8')) as {
  version: string
}
const current = manifest.version
const files = existsSync(UNRELEASED)
  ? readdirSync(UNRELEASED)
      .filter((name) => name.endsWith('.ts'))
      .sort((one, other) => one.localeCompare(other))
  : []

if (files.length === 0) {
  console.log(`release: no hay entradas sin publicar (sigue en ${current})`)
  process.exit(0)
}

const next = nextReleaseVersion(current, kind)
const today = new Date().toISOString().slice(0, 10)
const released = JSON.parse(readFileSync(RELEASED, 'utf8')) as string[]

const stamped = files.map((file) => {
  const slug = file.replace(/\.ts$/, '')
  const target = `${next}--${slug}.ts`
  if (released.includes(target) || existsSync(new URL(target, ENTRIES))) {
    throw new Error(`La entrada ${target} ya existe en entries/`)
  }
  const source = readFileSync(new URL(file, UNRELEASED), 'utf8')
  return { file, target, source: stampFragment(source, next, today) }
})

for (const entry of stamped) {
  writeFileSync(new URL(entry.target, ENTRIES), entry.source, 'utf8')
  unlinkSync(new URL(entry.file, UNRELEASED))
}

const updated = [...released, ...stamped.map((entry) => entry.target)].sort(
  (one, other) => one.localeCompare(other),
)
writeFileSync(RELEASED, `${JSON.stringify(updated, null, 2)}\n`, 'utf8')

manifest.version = next
writeFileSync(PACKAGE, `${JSON.stringify(manifest, null, 2)}\n`, 'utf8')

/* Regenera los índices ya mismo para que no queden apuntando a archivos que
 * se movieron; los scripts normales lo vuelven a hacer igual. */
await import('./changelog.ts')

console.log(
  `release: ${current} → ${next} (${stamped.length} entrada${stamped.length === 1 ? '' : 's'} publicada${stamped.length === 1 ? '' : 's'})`,
)
