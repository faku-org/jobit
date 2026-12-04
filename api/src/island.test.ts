import { afterEach, describe, expect, test } from 'bun:test'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { islandFile, islandSrc } from './island.ts'

const manifest = (file: unknown): string =>
  JSON.stringify({ 'src/islands/job.ts': { file, isEntry: true } })

describe('islandFile', () => {
  test('lee el archivo de la entrada de la isla', () => {
    expect(islandFile(manifest('assets/job-island-5h9yBb8D.js'))).toBe(
      '/assets/job-island-5h9yBb8D.js',
    )
  })

  test('sin la entrada, con basura o con una ruta rara no devuelve nada', () => {
    expect(islandFile('{}')).toBeNull()
    expect(islandFile('no es json')).toBeNull()
    expect(islandFile(manifest('../../etc/passwd'))).toBeNull()
    expect(islandFile(manifest('assets/x.js"><script>'))).toBeNull()
    expect(islandFile(manifest(42))).toBeNull()
  })
})

describe('islandSrc', () => {
  const saved = process.env.WEB_ROOT
  let dir = ''

  afterEach(() => {
    if (saved === undefined) delete process.env.WEB_ROOT
    else process.env.WEB_ROOT = saved
    if (dir) rmSync(dir, { recursive: true, force: true })
    dir = ''
  })

  test('encuentra el manifest del WEB_ROOT y lo recuerda', () => {
    dir = mkdtempSync(join(tmpdir(), 'jobit-island-'))
    mkdirSync(join(dir, '.vite'))
    writeFileSync(
      join(dir, '.vite', 'manifest.json'),
      manifest('assets/job-island-abc.js'),
    )
    process.env.WEB_ROOT = dir
    expect(islandSrc()).toBe('/assets/job-island-abc.js')
    expect(islandSrc()).toBe('/assets/job-island-abc.js')
  })
})
