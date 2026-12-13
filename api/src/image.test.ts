import { describe, expect, test } from 'bun:test'
import { mkdtempSync, readdirSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import sharp from 'sharp'

const uploads = mkdtempSync(join(tmpdir(), 'jobit-image-'))
process.env.UPLOADS_DIR = uploads

const { detectFormat, optimizeImage } = await import('./image.ts')
const media = await import('./media.ts')

const png = (
  width: number,
  height: number,
  background = { r: 24, g: 90, b: 180, alpha: 1 },
) =>
  sharp({ create: { width, height, channels: 4, background } })
    .png()
    .toBuffer()

const jpeg = (width: number, height: number) =>
  sharp({
    create: {
      width,
      height,
      channels: 3,
      background: { r: 180, g: 60, b: 40 },
    },
  })
    .jpeg({ quality: 92 })
    .toBuffer()

/**
 * Pega un segmento APP1 con EXIF y GPS (lat −34.54, lon −58.24) atrás del SOI
 * de un JPEG. sharp no expone un GPS para escribir, así que el TIFF se arma a
 * mano: IFD0 con el puntero a la GPS (0x8825) y las cuatro etiquetas GPS.
 */
function withGpsExif(jpegBytes: Buffer): Buffer {
  const tiff = Buffer.alloc(128)
  const u16 = (offset: number, value: number) =>
    tiff.writeUInt16LE(value, offset)
  const u32 = (offset: number, value: number) =>
    tiff.writeUInt32LE(value, offset)
  tiff.write('II', 0, 'ascii')
  u16(2, 42)
  u32(4, 8)
  // IFD0 (en 8): una entrada, el puntero a la GPS.
  u16(8, 1)
  u16(10, 0x8825)
  u16(12, 4)
  u32(14, 1)
  u32(18, 26)
  u32(22, 0)
  // GPS (en 26): referencia y coordenadas en racionales.
  u16(26, 4)
  const entry = (
    at: number,
    tag: number,
    type: number,
    count: number,
    valueAt: number,
  ) => {
    u16(at, tag)
    u16(at + 2, type)
    u32(at + 4, count)
    u32(at + 8, valueAt)
  }
  entry(28, 1, 2, 2, 0)
  tiff.write('S\0', 36, 'ascii')
  entry(40, 2, 5, 3, 80)
  entry(52, 3, 2, 2, 0)
  tiff.write('W\0', 60, 'ascii')
  entry(64, 4, 5, 3, 104)
  u32(76, 0)
  const rationals = (at: number, values: [number, number][]) => {
    values.forEach(([num, den], index) => {
      u32(at + index * 8, num)
      u32(at + index * 8 + 4, den)
    })
  }
  rationals(80, [
    [34, 1],
    [54, 1],
    [12, 1],
  ])
  rationals(104, [
    [58, 1],
    [24, 1],
    [36, 1],
  ])

  const app1 = Buffer.alloc(4 + 6 + tiff.length)
  app1[0] = 0xff
  app1[1] = 0xe1
  app1.writeUInt16BE(2 + 6 + tiff.length, 2)
  app1.write('Exif\0\0', 4, 'ascii')
  tiff.copy(app1, 10)
  return Buffer.concat([jpegBytes.subarray(0, 2), app1, jpegBytes.subarray(2)])
}

describe('optimizeImage', () => {
  test('el GPS del EXIF de entrada no llega a la salida', async () => {
    const input = withGpsExif(await jpeg(320, 240))
    const before = await sharp(input).metadata()
    expect(before.exif?.length ?? 0).toBeGreaterThan(0)
    expect(
      Buffer.from(before.exif ?? []).includes(
        Buffer.from([34, 0, 0, 0, 1, 0, 0, 0]),
      ),
    ).toBe(true)

    const out = await optimizeImage(new Uint8Array(input), 'logo')
    expect(out.ok).toBe(true)
    if (!out.ok) return
    const after = await sharp(out.bytes).metadata()
    expect(after.exif?.length ?? 0).toBe(0)
    expect(Buffer.from(out.bytes).includes(Buffer.from('Exif'))).toBe(false)
    expect(detectFormat(out.bytes)?.type).toBe('image/webp')
  })

  test('aplica la orientación EXIF: 200×100 con orientation 6 sale 100×200', async () => {
    const input = await sharp({
      create: {
        width: 200,
        height: 100,
        channels: 3,
        background: { r: 10, g: 20, b: 30 },
      },
    })
      .withMetadata({ orientation: 6 })
      .jpeg()
      .toBuffer()
    const out = await optimizeImage(new Uint8Array(input), 'logo')
    expect(out.ok).toBe(true)
    if (!out.ok) return
    expect(out.width).toBe(100)
    expect(out.height).toBe(200)
  })

  test('el logo entra en 512×512 y conserva la transparencia', async () => {
    const input = await png(1024, 1024, { r: 16, g: 90, b: 200, alpha: 0.5 })
    const out = await optimizeImage(new Uint8Array(input), 'logo')
    expect(out.ok).toBe(true)
    if (!out.ok) return
    expect(out.width).toBeLessThanOrEqual(512)
    expect(out.height).toBeLessThanOrEqual(512)
    const meta = await sharp(out.bytes).metadata()
    expect(meta.hasAlpha).toBe(true)
  })

  test('nunca agranda: lo que ya está adentro queda igual', async () => {
    const logo = await optimizeImage(new Uint8Array(await png(120, 90)), 'logo')
    expect(logo.ok && logo.width === 120 && logo.height === 90).toBe(true)

    const banner = await optimizeImage(
      new Uint8Array(await jpeg(800, 400)),
      'banner',
    )
    expect(banner.ok && banner.width === 800 && banner.height === 400).toBe(
      true,
    )
  })

  test('el banner no pasa de 1600 de ancho y conserva la proporción', async () => {
    const out = await optimizeImage(
      new Uint8Array(await jpeg(2400, 1200)),
      'banner',
    )
    expect(out.ok).toBe(true)
    if (!out.ok) return
    expect(out.width).toBe(1600)
    expect(out.height).toBe(800)
  })

  test('un logo diminuto se rechaza', async () => {
    const out = await optimizeImage(new Uint8Array(await png(24, 24)), 'logo')
    expect(out.ok).toBe(false)
    if (out.ok) return
    expect(out.error).toContain('demasiado chica')
  })

  test('lo que no es imagen se rechaza antes de decodificar', async () => {
    const out = await optimizeImage(
      new TextEncoder().encode('<script>alert(1)</script>'),
      'logo',
    )
    expect(out).toEqual({
      ok: false,
      error: 'tiene que ser una imagen PNG, JPG, WEBP o GIF',
    })
  })

  test('supera el tope de bytes y se rechaza sin decodificar', async () => {
    const logo = await optimizeImage(
      new Uint8Array(8_000_001).fill(0x89),
      'logo',
    )
    expect(logo).toEqual({
      ok: false,
      error: 'la imagen supera el máximo de 8 MB',
    })
    const banner = await optimizeImage(
      new Uint8Array(15_000_001).fill(0x89),
      'banner',
    )
    expect(banner).toEqual({
      ok: false,
      error: 'la imagen supera el máximo de 15 MB',
    })
  })

  test('el timeout nativo aborta el trabajo y devuelve el error en español', async () => {
    // Ruido gaussiano de 24 MP: el encode WebP sin achicar lleva varios
    // segundos (medido: ~7 s), así que un presupuesto de 1 s lo corta el
    // timeout nativo de libvips, no la red de seguridad.
    const jpg = await sharp({
      create: {
        width: 6000,
        height: 4000,
        channels: 3,
        background: { r: 128, g: 128, b: 128 },
        noise: { type: 'gaussian', mean: 128, sigma: 50 },
      },
    })
      .jpeg({ quality: 95 })
      .toBuffer()
    const out = await optimizeImage(new Uint8Array(jpg), {
      quality: 82,
      timeoutMs: 1_000,
      tryLossless: true,
    })
    expect(out).toEqual({
      ok: false,
      error: 'la imagen tardó demasiado en procesarse',
    })
  }, 30_000)

  test('la bomba de píxeles se rechaza por el límite', async () => {
    const out = await optimizeImage(new Uint8Array(await png(100, 100)), {
      quality: 82,
      maxPixels: 1_000,
    })
    expect(out).toEqual({ ok: false, error: 'la imagen es demasiado grande' })
  })

  test('un PNG con basura pegada atrás sale recodificado y sin la basura', async () => {
    const clean = await png(120, 120)
    const dirty = Buffer.concat([clean, Buffer.from('POLYGLOT-JUNK')])
    const out = await optimizeImage(new Uint8Array(dirty), 'logo')
    expect(out.ok).toBe(true)
    if (!out.ok) return
    expect(Buffer.from(out.bytes).equals(dirty)).toBe(false)
    expect(Buffer.from(out.bytes).includes(Buffer.from('POLYGLOT-JUNK'))).toBe(
      false,
    )
    expect(detectFormat(out.bytes)?.type).toBe('image/webp')
    const meta = await sharp(out.bytes).metadata()
    expect(meta.format).toBe('webp')
  })

  test('un GIF animado sale de un solo cuadro', async () => {
    // Fixture mínima (435 B) generada con PIL: sharp no autorá GIF de varios
    // cuadros con facilidad y generar el binario con Pillow es lo más barato.
    const b64 =
      'R0lGODlheABaAIEAAP8AAAAAAAAAAAAAACH/C05FVFNDQVBFMi4wAwEAAAAh+QQACgAAACwAAAAAeABaAAAIqAABCBxIsKDBgwgTKlzIsKHDhxAjSpxIsaLFixgzatzIsaPHjyBDihxJsqTJkyhTqlzJsqXLlzBjypxJs6bNmzhz6tzJs6fPn0CDCh1KtKjRo0iTKl3KtKnTp1CjSp1KtarVq1izat3KtavXr2DDih1LtqzZs2jTql3Ltq3bt3Djyp1Lt67du3jz6t3Lt6/fv4ADCx5MuLDhw4gTK17MuLHjx5AjSy4aEAAh+QQBCgABACwAAAAAeABaAIEA/wAAAAAAAAAAAAAIqAABCBxIsKDBgwgTKlzIsKHDhxAjSpxIsaLFixgzatzIsaPHjyBDihxJsqTJkyhTqlzJsqXLlzBjypxJs6bNmzhz6tzJs6fPn0CDCh1KtKjRo0iTKl3KtKnTp1CjSp1KtarVq1izat3KtavXr2DDih1LtqzZs2jTql3Ltq3bt3Djyp1Lt67du3jz6t3Lt6/fv4ADCx5MuLDhw4gTK17MuLHjx5AjSy4aEAA7'
    const gif = Buffer.from(b64, 'base64')
    const before = await sharp(gif).metadata()
    expect(before.pages).toBe(2)

    const out = await optimizeImage(new Uint8Array(gif), 'logo')
    expect(out.ok).toBe(true)
    if (!out.ok) return
    const meta = await sharp(out.bytes).metadata()
    expect(meta.pages ?? 1).toBe(1)
  })
})

describe('media.save / read', () => {
  test('guarda recodificado con hash, lee por la URL nueva y por la vieja', async () => {
    const id = crypto.randomUUID()
    const saved = await media.save(
      id,
      'logo',
      new Uint8Array(await png(300, 300)),
    )
    expect(saved.ok).toBe(true)
    if (!saved.ok) return
    expect(saved.value).toMatch(
      new RegExp(`/api/empresas/media/${id}/logo-[0-9a-f]{12}\\.webp$`),
    )

    const parsed = media.parseMediaFile(saved.value.split('/').pop() ?? '')
    expect(parsed?.kind).toBe('logo')

    const canonical = media.read(id, 'logo', parsed?.hash)
    const legacy = media.read(id, 'logo')
    expect(canonical?.type).toBe('image/webp')
    expect(legacy?.bytes).toEqual(canonical?.bytes)
    expect(canonical?.hash).toBe(
      media.contentHash(canonical?.bytes ?? new Uint8Array()),
    )
    // Un hash que no es el del contenido no resuelve a otro archivo.
    expect(media.read(id, 'logo', '000000000000')).toBeNull()
    expect(media.parseMediaFile('logo.png')).toEqual({ kind: 'logo' })
    expect(media.parseMediaFile('otra-cosa')).toBeNull()
  })

  test('reemplazar deja un solo archivo, y subir la misma imagen no la borra', async () => {
    const id = crypto.randomUUID()
    const stored = () =>
      readdirSync(uploads).filter((name) => name.startsWith(`${id}-logo`))

    const first = await media.save(
      id,
      'logo',
      new Uint8Array(await png(300, 300)),
    )
    const second = await media.save(
      id,
      'logo',
      new Uint8Array(await png(200, 200)),
    )
    expect(first.ok && second.ok).toBe(true)
    expect(stored()).toHaveLength(1)
    expect(stored()[0]).toBe(
      `${id}-${second.ok ? second.value.split('/').pop() : ''}`,
    )

    // La misma imagen da el mismo nombre: escribir y limpiar no se la lleva.
    const again = await media.save(
      id,
      'logo',
      new Uint8Array(await png(200, 200)),
    )
    expect(again).toEqual(second)
    expect(stored()).toHaveLength(1)
  })

  test('rechaza lo que no es imagen con el mismo mensaje de siempre', async () => {
    const saved = await media.save(
      crypto.randomUUID(),
      'banner',
      new TextEncoder().encode('no soy una imagen'),
    )
    expect(saved).toEqual({
      ok: false,
      error: 'tiene que ser una imagen PNG, JPG, WEBP o GIF',
    })
  })
})
