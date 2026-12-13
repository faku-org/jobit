import { describe, expect, test } from 'bun:test'
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'

/**
 * Cada variable que el código lee tiene que estar en algún `.env.example`,
 * y cada variable de un `.env.example` tiene que ser leída por algún lado.
 * Los ejemplos son la unión raíz + api + web + worker + mcp: un mismo nombre
 * puede vivir en más de un archivo (PORT no significa lo mismo en cada
 * workspace), así que la comparación es de conjuntos, no por archivo.
 */

const ROOT = join(import.meta.dir, '../..')

const EXAMPLES = [
  '.env.example',
  'api/.env.example',
  'web/.env.example',
  'worker/.env.example',
  'mcp/.env.example',
]

const CODE_DIRS = [
  'api/src',
  'api/scripts',
  'web/src',
  'web/scripts',
  'worker/src',
  'mcp/src',
  'scripts',
  'deploy',
]

const CODE_FILES = ['web/vite.config.ts']

/** Builtins del runtime/build, no configuración de la app: no van al ejemplo. */
const IGNORED = new Set(['NODE_ENV', 'DEV', 'MODE', 'PROD', 'SSR', 'BASE_URL'])

const PATTERNS: RegExp[] = [
  /(?:process\.env|Bun\.env|import\.meta\.env)\??\.([A-Z][A-Z0-9_]*)/g,
  /(?:process\.env|Bun\.env)\[["']([A-Z][A-Z0-9_]*)["']\]/g,
  /\benv(?:String|Int|Bool|Number|Str)?\(["']([A-Z][A-Z0-9_]*)["']/g,
  /\benv\?\.\s*([A-Z][A-Z0-9_]*)/g,
  /\benv\.([A-Z][A-Z0-9_]*)/g,
  /\bEnvironment=([A-Z][A-Z0-9_]*)/g,
]

function* walk(dir: string): Generator<string> {
  for (const entry of readdirSync(dir)) {
    if (entry === 'node_modules' || entry === 'dist') continue
    const path = join(dir, entry)
    if (statSync(path).isDirectory()) yield* walk(path)
    else yield path
  }
}

function readVars(): Set<string> {
  const found = new Set<string>()
  const files: string[] = []
  for (const dir of CODE_DIRS) {
    const base = join(ROOT, dir)
    if (existsSync(base)) files.push(...walk(base))
  }
  for (const file of CODE_FILES) files.push(join(ROOT, file))

  for (const file of files) {
    if (
      !/\.(ts|tsx|js|mjs|service|timer|conf|sh)$/.test(file) ||
      file.includes('.test.') ||
      file.includes('changelog/entries/')
    ) {
      continue
    }
    const text = readFileSync(file, 'utf8')
    for (const pattern of PATTERNS) {
      pattern.lastIndex = 0
      for (const match of text.matchAll(pattern)) {
        if (match[1] && !IGNORED.has(match[1])) found.add(match[1])
      }
    }
    // Indirecta: un helper `process.env[nombre]` con el nombre en un mapa
    // (api/src/ai/config.ts: AI_DAILY_*). Ahí los literales SCREAMING con
    // guion bajo del archivo son nombres de entorno, no constantes sueltas
    // ('POST' no cuenta: los nombres indirectos de este repo llevan _).
    if (/process\.env\[[a-zA-Z_]/.test(text)) {
      for (const match of text.matchAll(
        /['"]([A-Z][A-Z0-9_]*_[A-Z0-9_]+)['"]/g,
      )) {
        if (match[1] && !IGNORED.has(match[1])) found.add(match[1])
      }
    }
  }
  return found
}

function exampleVars(): Set<string> {
  const found = new Set<string>()
  for (const example of EXAMPLES) {
    const path = join(ROOT, example)
    expect(existsSync(path), `${example} debería existir`).toBe(true)
    for (const line of readFileSync(path, 'utf8').split('\n')) {
      const match = line.match(/^\s*#?\s*([A-Z][A-Z0-9_]*)=/)
      if (match?.[1] && !IGNORED.has(match[1])) found.add(match[1])
    }
  }
  return found
}

describe('.env.example', () => {
  test('cubre exactamente las variables que el código lee', () => {
    const read = readVars()
    const example = exampleVars()
    const missing = [...read].filter((name) => !example.has(name)).sort()
    const extra = [...example].filter((name) => !read.has(name)).sort()
    expect(
      { missing, extra },
      `sin ejemplo: ${missing.join(', ') || '—'}; sin lectura: ${extra.join(', ') || '—'}`,
    ).toEqual({ missing: [], extra: [] })
  })
})
