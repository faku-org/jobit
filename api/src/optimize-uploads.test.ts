import { afterAll, describe, expect, test } from 'bun:test'
import {
  existsSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import sharp from 'sharp'

process.env.DB_FILE = ':memory:'
const dir = mkdtempSync(join(tmpdir(), 'jobit-opt-uploads-'))
process.env.UPLOADS_DIR = dir
afterAll(() => rmSync(dir, { recursive: true, force: true }))

const companies = await import('./companies.ts')
const { optimizeUploads } = await import('../scripts/optimize-uploads.ts')

const run = (apply: boolean) =>
  optimizeUploads({
    dir,
    apply,
    companies: companies.list(),
    updateMedia: (id, kind, url) => companies.setMedia(id, kind, url),
  })

describe('optimize-uploads', () => {
  test('dry-run no escribe; --apply recodifica, actualiza la fila y borra el viejo; repetir no cambia nada', async () => {
    const created = await companies.create({
      name: 'Migración SA',
      email: 'hola@migracion.uy',
      website: 'https://migracion.uy',
    })
    expect(created.ok).toBe(true)
    if (!created.ok) return
    const id = created.value.id

    // El archivo viejo, tal cual quedaba antes del pipeline: JPEG grande.
    const raw = await sharp({
      create: {
        width: 900,
        height: 900,
        channels: 3,
        background: { r: 120, g: 40, b: 200 },
      },
    })
      .jpeg({ quality: 95 })
      .toBuffer()
    const oldName = `${id}-logo.jpg`
    writeFileSync(join(dir, oldName), raw)
    const legacyUrl = `/api/empresas/media/${id}/logo`
    await companies.setMedia(id, 'logo', legacyUrl)

    const dry = await run(false)
    expect(dry.processed).toBe(1)
    expect(dry.errors).toBe(0)
    expect(dry.bytesBefore).toBe(raw.byteLength)
    expect(dry.bytesAfter).toBeLessThan(raw.byteLength)
    expect(existsSync(join(dir, oldName))).toBe(true)
    expect(readdirSync(dir)).toEqual([oldName])
    expect(companies.byId(id)?.logo).toBe(legacyUrl)

    const applied = await run(true)
    expect(applied.processed).toBe(1)
    expect(applied.errors).toBe(0)
    const url = companies.byId(id)?.logo ?? ''
    expect(url).toMatch(
      new RegExp(`/api/empresas/media/${id}/logo-[0-9a-f]{12}\\.webp$`),
    )
    const names = readdirSync(dir)
    expect(names).toHaveLength(1)
    expect(names[0]).not.toBe(oldName)
    const migrated = readFileSync(join(dir, names[0] ?? ''))
    expect(migrated.byteLength).toBe(applied.bytesAfter)
    const meta = await sharp(migrated).metadata()
    expect(meta.format).toBe('webp')
    expect(meta.width).toBeLessThanOrEqual(512)

    // Idempotente: la segunda corrida saltea lo ya recodificado.
    const again = await run(true)
    expect(again.processed).toBe(0)
    expect(again.skipped).toBe(1)
    expect(companies.byId(id)?.logo).toBe(url)
    expect(readFileSync(join(dir, names[0] ?? ''))).toEqual(migrated)
  })

  test('sin directorio de uploads no hay nada que procesar', async () => {
    const summary = await optimizeUploads({
      dir: join(dir, 'no-existe'),
      apply: true,
      companies: [],
      updateMedia: () => ({ ok: true, value: null }),
    })
    expect(summary).toEqual({
      apply: true,
      processed: 0,
      skipped: 0,
      errors: 0,
      bytesBefore: 0,
      bytesAfter: 0,
    })
  })
})
