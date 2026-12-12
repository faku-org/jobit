import { afterAll, describe, expect, test } from 'bun:test'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

process.env.DB_FILE = ':memory:'
const uploads = mkdtempSync(join(tmpdir(), 'jobit-logo-'))
process.env.UPLOADS_DIR = uploads
afterAll(() => rmSync(uploads, { recursive: true, force: true }))

const companies = await import('./companies.ts')
const { MIN_SIDE, acceptable, fillLogo, iconCandidates, imageSide } =
  await import('./logo.ts')
import type { Deps, RawResponse } from './link-reader.ts'

/** Un PNG mínimo con el ancho y alto que se pidan: alcanza la cabecera. */
function png(side: number): Uint8Array {
  const bytes = new Uint8Array(64)
  bytes.set([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])
  const view = new DataView(bytes.buffer)
  view.setUint32(16, side)
  view.setUint32(20, side)
  return bytes
}

const page = (head: string): RawResponse => ({
  status: 200,
  headers: { 'content-type': 'text/html' },
  body: new TextEncoder().encode(`<html><head>${head}</head></html>`),
})

const image = (bytes: Uint8Array, type = 'image/png'): RawResponse => ({
  status: 200,
  headers: { 'content-type': type },
  body: bytes,
})

function world(
  pages: Record<string, RawResponse>,
  ip = '93.184.216.34',
): { deps: Deps; asked: string[] } {
  const asked: string[] = []
  return {
    asked,
    deps: {
      lookup: async () => [{ address: ip, family: 4 }],
      request: async (hop) => {
        asked.push(hop.url.toString())
        const found = pages[hop.url.toString()]
        if (!found) return { status: 404, headers: {}, body: new Uint8Array() }
        return found
      },
    },
  }
}

describe('iconCandidates', () => {
  test('el de Apple primero, después los icon por tamaño, y la ruta por convención', () => {
    const html = `
      <link rel="icon" href="/fav-32.png" sizes="32x32">
      <link rel="icon" type="image/png" href="/fav-192.png" sizes="192x192">
      <link rel="apple-touch-icon" href="/apple.png">`
    expect(iconCandidates(html, 'https://acme.uy/')).toEqual([
      'https://acme.uy/apple.png',
      'https://acme.uy/fav-192.png',
      'https://acme.uy/fav-32.png',
      'https://acme.uy/apple-touch-icon.png',
    ])
  })

  test('deja afuera SVG, ICO y esquemas raros', () => {
    const html = `
      <link rel="icon" href="/favicon.ico">
      <link rel="icon" type="image/svg+xml" href="/logo.svg">
      <link rel="icon" href="data:image/png;base64,AAAA">
      <link rel="shortcut icon" href="/x.svg?v=2">`
    expect(iconCandidates(html, 'https://acme.uy/')).toEqual([
      'https://acme.uy/apple-touch-icon.png',
    ])
  })

  test('resuelve rutas relativas contra la URL final', () => {
    expect(
      iconCandidates(
        '<link rel=icon href=img/i.png>',
        'https://acme.uy/es/',
      )[0],
    ).toBe('https://acme.uy/es/img/i.png')
  })
})

describe('acceptable', () => {
  test('lee el lado de un PNG', () => {
    expect(imageSide(png(180))).toBe(180)
  })

  test('un favicon de 16 px no sirve como logo', () => {
    expect(acceptable(png(16))).toBe(false)
    expect(acceptable(png(MIN_SIDE))).toBe(true)
  })

  test('lo que no es imagen no sirve', () => {
    expect(acceptable(new TextEncoder().encode('<svg onload=alert(1)>'))).toBe(
      false,
    )
  })
})

describe('fillLogo', () => {
  const create = async (website: string) => {
    const created = await companies.create({
      name: `Acme ${crypto.randomUUID().slice(0, 6)}`,
      email: `${crypto.randomUUID()}@acme.uy`,
      website,
    })
    if (!created.ok) throw new Error(created.error)
    return created.value
  }

  test('baja el ícono del sitio y lo deja como logo', async () => {
    const company = await create('https://acme.uy')
    const { deps } = world({
      'https://acme.uy/': page('<link rel="apple-touch-icon" href="/a.png">'),
      'https://acme.uy/a.png': image(png(180)),
    })
    expect(await fillLogo(company.id, deps)).toBe(true)
    expect(companies.byId(company.id)?.logo).toBe(
      `/api/empresas/media/${company.id}/logo`,
    )
  })

  test('salta el ícono chico y prueba el siguiente', async () => {
    const company = await create('https://beta.uy')
    const { deps, asked } = world({
      'https://beta.uy/': page(
        '<link rel="icon" href="/big.png" sizes="64x64"><link rel="icon" href="/tiny.png" sizes="16x16">',
      ),
      'https://beta.uy/big.png': image(png(16)),
      'https://beta.uy/tiny.png': image(png(16)),
      'https://beta.uy/apple-touch-icon.png': image(png(120)),
    })
    expect(await fillLogo(company.id, deps)).toBe(true)
    expect(asked.at(-1)).toBe('https://beta.uy/apple-touch-icon.png')
  })

  test('no pisa un logo que ya tiene', async () => {
    const company = await create('https://gamma.uy')
    companies.setMedia(company.id, 'logo', '/propio.png')
    const { deps, asked } = world({})
    expect(await fillLogo(company.id, deps)).toBe(false)
    expect(asked).toEqual([])
    expect(companies.byId(company.id)?.logo).toBe('/propio.png')
  })

  test('un sitio que resuelve a una IP privada no se lee', async () => {
    const company = await create('https://interno.uy')
    const { deps, asked } = world(
      { 'https://interno.uy/': page('<link rel="icon" href="/a.png">') },
      '10.0.0.5',
    )
    expect(await fillLogo(company.id, deps)).toBe(false)
    expect(asked).toEqual([])
  })

  test('si el sitio no responde, la empresa queda sin logo', async () => {
    const company = await create('https://caido.uy')
    const { deps } = world({})
    expect(await fillLogo(company.id, deps)).toBe(false)
    expect(companies.byId(company.id)?.logo).toBe('')
  })

  test('una imagen que no es PNG, JPG, WEBP ni GIF no se guarda', async () => {
    const company = await create('https://svg.uy')
    const { deps } = world({
      'https://svg.uy/': page('<link rel="apple-touch-icon" href="/a.png">'),
      'https://svg.uy/a.png': image(
        new TextEncoder().encode('<svg></svg>'),
        'image/png',
      ),
    })
    expect(await fillLogo(company.id, deps)).toBe(false)
  })
})
