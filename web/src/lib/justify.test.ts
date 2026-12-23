import { describe, expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

/**
 * Texto justificado (#367): la app y las páginas SSR justifican el texto que
 * se lee en tarjetas y contenedores, con guionado automático, y dejan los
 * títulos a la izquierda.
 */
const app = readFileSync(join(import.meta.dir, '..', 'index.css'), 'utf8')
const server = readFileSync(
  join(
    import.meta.dir,
    '..',
    '..',
    '..',
    'api',
    'src',
    'pages',
    'css',
    'base.css',
  ),
  'utf8',
)

const block = (source: string, selector: string): string => {
  const at = source.indexOf(selector)
  if (at === -1) return ''
  const open = source.indexOf('{', at)
  let depth = 0
  for (let index = open; index < source.length; index += 1) {
    if (source[index] === '{') depth += 1
    else if (source[index] === '}') {
      depth -= 1
      if (depth === 0) return source.slice(open + 1, index)
    }
  }
  return ''
}

describe('texto justificado', () => {
  test('la base de la app justifica y los títulos quedan a la izquierda', () => {
    const base = app.slice(app.indexOf('@layer base'))
    const body = block(base, 'body {')
    expect(body).toContain('text-align: justify')
    expect(body).toContain('text-justify: inter-word')
    expect(body).toContain('hyphens: auto')
    const headings = block(app, ':where(h1, h2, h3, h4, h5, h6) {')
    expect(headings).toContain('text-align: start')
  })

  test('las páginas SSR justifican y los títulos quedan a la izquierda', () => {
    const body = block(server, 'body {')
    expect(body).toContain('text-align: justify')
    expect(body).toContain('text-justify: inter-word')
    expect(body).toContain('hyphens: auto')
    expect(server).toMatch(
      /h1,\s*h2,\s*h3,\s*h4,\s*h5,\s*h6,[\s\S]*text-align: start/,
    )
  })
})
