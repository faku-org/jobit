import { existsSync, writeFileSync } from 'node:fs'

/**
 * Crea el fragmento de changelog de un PR en `unreleased/<slug>.ts`, sin
 * versión ni fecha: el número lo pone `bun run release` cuando se publica.
 * Uso: `bun run changelog:new <slug>`, por ejemplo `aura-en-mobile`.
 */
const DIR = new URL('../src/lib/changelog/', import.meta.url)
const UNRELEASED = new URL('unreleased/', DIR)
const ENTRIES = new URL('entries/', DIR)

const slug = process.argv[2] ?? ''
if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
  console.error(
    'Uso: bun run changelog:new <slug> (minúsculas, números y guiones)',
  )
  process.exit(1)
}

const target = new URL(`${slug}.ts`, UNRELEASED)
if (existsSync(target) || existsSync(new URL(`${slug}.ts`, ENTRIES))) {
  console.error(`changelog:new: ya existe un archivo con el slug ${slug}`)
  process.exit(1)
}

const template = `import type { ChangelogFragment } from '../changelog.ts'

/** Una línea de qué cambió. */
export const entry: ChangelogFragment = {
  audience: 'public',
  title: { es: '', en: '', pt: '' },
  summary: { es: '', en: '', pt: '' },
  notes: [{ es: '', en: '', pt: '' }],
  issues: [],
  where: {
    view: 'all',
    check: { es: '', en: '', pt: '' },
  },
}
`

writeFileSync(target, template, 'utf8')
console.log(`changelog:new: creado web/src/lib/changelog/unreleased/${slug}.ts`)
console.log(
  'Completá es/en/pt, audience, issues y where. No agregues version ni date: las estampa bun run release.',
)
