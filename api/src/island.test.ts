import { afterEach, describe, expect, test } from 'bun:test'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { islandFile, islandOverride, islandSrc } from './island.ts'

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

describe('islandOverride', () => {
  test('acepta la entrada del dev server y un asset del build', () => {
    expect(islandOverride('/src/islands/job.ts')).toBe('/src/islands/job.ts')
    expect(islandOverride('  /src/islands/job.ts  ')).toBe(
      '/src/islands/job.ts',
    )
    expect(islandOverride('/assets/job-island-5h9yBb8D.js')).toBe(
      '/assets/job-island-5h9yBb8D.js',
    )
  })

  test('rechaza vacío, URLs externas, otras entradas y comillas', () => {
    for (const raw of [
      undefined,
      '',
      '   ',
      'src/islands/job.ts',
      'assets/job-island-abc.js',
      'https://evil.example/job.ts',
      '//evil.example/job.ts',
      '/src/islands/otro.ts',
      '/src/islands/job.ts?x=1',
      '/assets/../job.js',
      '/assets/x.js"><script>',
    ]) {
      expect(islandOverride(raw)).toBeNull()
    }
  })
})

describe('islandSrc', () => {
  const savedRoot = process.env.WEB_ROOT
  const savedOverride = process.env.ISLAND_SRC
  let dir = ''

  afterEach(() => {
    if (savedRoot === undefined) delete process.env.WEB_ROOT
    else process.env.WEB_ROOT = savedRoot
    if (savedOverride === undefined) delete process.env.ISLAND_SRC
    else process.env.ISLAND_SRC = savedOverride
    if (dir) rmSync(dir, { recursive: true, force: true })
    dir = ''
  })

  test('el override de desarrollo gana sin manifest', () => {
    delete process.env.WEB_ROOT
    process.env.ISLAND_SRC = '/src/islands/job.ts'
    expect(islandSrc([join(tmpdir(), 'no-hay-build-jobit')])).toBe(
      '/src/islands/job.ts',
    )

    process.env.ISLAND_SRC = '/assets/job-island-abc.js'
    expect(islandSrc([])).toBe('/assets/job-island-abc.js')
  })

  test('un override inválido se ignora y sin manifest no hay isla', () => {
    dir = mkdtempSync(join(tmpdir(), 'jobit-island-'))
    process.env.WEB_ROOT = dir
    delete process.env.ISLAND_SRC
    expect(islandSrc([dir])).toBeNull()

    process.env.ISLAND_SRC = 'https://evil.example/job.ts'
    expect(islandSrc([dir])).toBeNull()
  })

  test('un override inválido cae al manifest si hay build', () => {
    dir = mkdtempSync(join(tmpdir(), 'jobit-island-'))
    mkdirSync(join(dir, '.vite'))
    writeFileSync(
      join(dir, '.vite', 'manifest.json'),
      manifest('assets/job-island-abc.js'),
    )
    process.env.WEB_ROOT = dir
    process.env.ISLAND_SRC = '/src/islands/job.ts?x=1'
    expect(islandSrc()).toBe('/assets/job-island-abc.js')
  })

  test('encuentra el manifest del WEB_ROOT y lo recuerda', () => {
    dir = mkdtempSync(join(tmpdir(), 'jobit-island-'))
    mkdirSync(join(dir, '.vite'))
    writeFileSync(
      join(dir, '.vite', 'manifest.json'),
      manifest('assets/job-island-abc.js'),
    )
    process.env.WEB_ROOT = dir
    delete process.env.ISLAND_SRC
    expect(islandSrc()).toBe('/assets/job-island-abc.js')
    expect(islandSrc()).toBe('/assets/job-island-abc.js')
  })
})
