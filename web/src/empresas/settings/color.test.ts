import { describe, expect, test } from 'bun:test'
import {
  extractDominantColors,
  hexToHsv,
  hsvToHex,
  mergeSuggestions,
  nudgeHue,
  nudgeHsv,
} from './color.ts'

const closeTo = (hex: string, r: number, g: number, b: number): boolean => {
  const n = Number.parseInt(hex.slice(1), 16)
  return (
    Math.abs(((n >> 16) & 255) - r) < 24 &&
    Math.abs(((n >> 8) & 255) - g) < 24 &&
    Math.abs((n & 255) - b) < 24
  )
}

describe('selector de color: conversiones', () => {
  test('hex ↔ HSV conserva el color', () => {
    for (const hex of [
      '#2196f3',
      '#ff0000',
      '#00c864',
      '#7a3cff',
      '#000000',
      '#ffffff',
    ]) {
      const hsv = hexToHsv(hex)
      expect(hsv).not.toBeNull()
      expect(hsvToHex(hsv!)).toBe(hex)
    }
  })

  test('un hex inválido no se convierte', () => {
    expect(hexToHsv('rojo')).toBeNull()
    expect(hexToHsv('#123')).toBeNull()
  })
})

describe('selector de color: teclado', () => {
  test('las flechas mueven saturación y brillo de a 1, con Shift de a 10', () => {
    const base = { hue: 210, saturation: 50, value: 60 }
    expect(nudgeHsv(base, 'ArrowRight', false).hsv.saturation).toBe(51)
    expect(nudgeHsv(base, 'ArrowRight', true).hsv.saturation).toBe(60)
    expect(nudgeHsv(base, 'ArrowLeft', true).hsv.saturation).toBe(40)
    expect(nudgeHsv(base, 'ArrowUp', false).hsv.value).toBe(61)
    expect(nudgeHsv(base, 'ArrowDown', true).hsv.value).toBe(50)
  })

  test('saturación y brillo se cortan en 0 y 100', () => {
    const base = { hue: 0, saturation: 98, value: 2 }
    expect(nudgeHsv(base, 'ArrowRight', true).hsv.saturation).toBe(100)
    expect(nudgeHsv(base, 'ArrowDown', true).hsv.value).toBe(0)
  })

  test('el tono envuelve en 360 y con Shift salta de a 10', () => {
    expect(nudgeHue(359, 'ArrowRight', false)).toEqual({
      hue: 0,
      handled: true,
    })
    expect(nudgeHue(0, 'ArrowLeft', false).hue).toBe(359)
    expect(nudgeHue(200, 'ArrowRight', true).hue).toBe(210)
    expect(nudgeHue(200, 'Home', false).hue).toBe(0)
    expect(nudgeHue(200, 'End', false).hue).toBe(359)
  })

  test('una tecla que no es flecha no se maneja', () => {
    const base = { hue: 10, saturation: 20, value: 30 }
    expect(nudgeHsv(base, 'a', false)).toEqual({ hsv: base, handled: false })
    expect(nudgeHue(10, 'a', false).handled).toBe(false)
  })
})

describe('extracción de colores del logo/banner', () => {
  test('encuentra los colores de una imagen generada y descarta fondo y negro', () => {
    // 10×10: fondo casi blanco, una franja casi negra, píxeles transparentes,
    // un bloque rojo y uno azul.
    const data = new Uint8ClampedArray(10 * 10 * 4)
    const set = (
      x: number,
      y: number,
      r: number,
      g: number,
      b: number,
      a = 255,
    ) => {
      const i = (y * 10 + x) * 4
      data[i] = r
      data[i + 1] = g
      data[i + 2] = b
      data[i + 3] = a
    }
    for (let y = 0; y < 10; y += 1) {
      for (let x = 0; x < 10; x += 1) {
        if (y < 2) set(x, y, 250, 250, 250)
        else if (y < 3) set(x, y, 5, 5, 5)
        else if (y < 4) set(x, y, 220, 40, 30, 0)
        else if (x < 5) set(x, y, 220, 40, 30)
        else set(x, y, 30, 80, 220)
      }
    }
    const colors = extractDominantColors(data, 5)
    expect(colors.length).toBeGreaterThanOrEqual(2)
    expect(colors.some((c) => closeTo(c, 220, 40, 30))).toBe(true)
    expect(colors.some((c) => closeTo(c, 30, 80, 220))).toBe(true)
    expect(colors.some((c) => closeTo(c, 250, 250, 250))).toBe(false)
    expect(colors.some((c) => closeTo(c, 5, 5, 5))).toBe(false)
  })

  test('una imagen toda blanca/blanda no sugiere nada', () => {
    const data = new Uint8ClampedArray(4 * 4 * 4).fill(255)
    expect(extractDominantColors(data)).toEqual([])
  })

  test('une las sugerencias del logo y el banner sin repetir casi iguales', () => {
    const merged = mergeSuggestions([
      ['#d8281e', '#1e50dc'],
      ['#d83028', '#00a050'],
    ])
    expect(merged).toEqual(['#d8281e', '#1e50dc', '#00a050'])
  })
})
