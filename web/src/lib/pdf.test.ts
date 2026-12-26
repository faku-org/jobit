import { describe, expect, test } from 'bun:test'
import { imageToRgba, pickCvPhoto } from './pdf.ts'

describe('pickCvPhoto', () => {
  test('ignora marcas chicas y banners y elige la foto más grande', () => {
    const picked = pickCvPhoto([
      { width: 24, height: 24, id: 'icono' },
      { width: 600, height: 60, id: 'banner' },
      { width: 180, height: 220, id: 'foto' },
      { width: 120, height: 140, id: 'otra' },
    ])
    expect(picked?.id).toBe('foto')
  })

  test('si ninguna tiene forma de foto, usa la imagen grande más grande', () => {
    const picked = pickCvPhoto([
      { width: 300, height: 80, id: 'chica' },
      { width: 900, height: 200, id: 'ancha' },
    ])
    expect(picked?.id).toBe('ancha')
  })

  test('sin imágenes grandes no inventa una foto', () => {
    expect(pickCvPhoto([])).toBeNull()
    expect(
      pickCvPhoto([
        { width: 32, height: 32 },
        { width: 60, height: 400 },
      ]),
    ).toBeNull()
  })
})

describe('imageToRgba', () => {
  test('RGB se vuelve RGBA opaco', () => {
    const out = imageToRgba(2, 1, 2, new Uint8Array([255, 0, 0, 0, 255, 0]))
    expect(out ? [...out] : null).toEqual([255, 0, 0, 255, 0, 255, 0, 255])
  })

  test('RGBA se copia tal cual', () => {
    const out = imageToRgba(1, 2, 3, new Uint8Array([1, 2, 3, 4, 5, 6, 7, 255]))
    expect(out ? [...out] : null).toEqual([1, 2, 3, 4, 5, 6, 7, 255])
  })

  test('un bit por píxel se expande a blanco y negro, con relleno por fila', () => {
    const two = imageToRgba(2, 1, 1, new Uint8Array([128]))
    expect(two ? [...two] : null).toEqual([255, 255, 255, 255, 0, 0, 0, 255])

    /** 9 px de ancho: la segunda fila arranca en el byte siguiente. */
    const nine = imageToRgba(9, 2, 1, new Uint8Array([128, 128, 0, 0]))
    expect(nine?.at(0)).toBe(255)
    expect(nine?.at(4 * 8)).toBe(255)
    expect(nine?.at(4 * 9)).toBe(0)
  })

  test('datos que no coinciden con el tamaño o un tipo raro devuelven null', () => {
    expect(imageToRgba(10, 10, 2, new Uint8Array(3))).toBeNull()
    expect(imageToRgba(10, 10, 3, new Uint8Array(4))).toBeNull()
    expect(imageToRgba(0, 10, 2, new Uint8Array(300))).toBeNull()
    expect(imageToRgba(2, 2, 99, new Uint8Array(16))).toBeNull()
    expect(imageToRgba(2, 2, 1, new Uint8Array(0))).toBeNull()
  })
})
