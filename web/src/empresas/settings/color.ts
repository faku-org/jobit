/**
 * Color de marca del panel de empresa: conversiones, teclado del selector
 * propio y extracción de colores dominantes de una imagen ya muestreada.
 *
 * Todo es puro (sin DOM ni canvas): la extracción recibe los píxeles RGBA y
 * devuelve `#rrggbb`, así se prueba con un arreglo generado en el test.
 */

export interface Hsv {
  /** 0–360 */
  hue: number
  /** 0–100 */
  saturation: number
  /** 0–100 */
  value: number
}

export const clamp = (n: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, n))

export const isHexColor = (value: string): boolean =>
  /^#[0-9a-f]{6}$/i.test(value.trim())

const channel = (n: number): string =>
  Math.round(clamp(n, 0, 255))
    .toString(16)
    .padStart(2, '0')

export const rgbToHex = (r: number, g: number, b: number): string =>
  `#${channel(r)}${channel(g)}${channel(b)}`

export const hexToRgb = (
  hex: string,
): { r: number; g: number; b: number } | null => {
  const match = /^#?([0-9a-f]{6})$/i.exec(hex.trim())
  if (!match) return null
  const n = Number.parseInt(match[1]!, 16)
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 }
}

export const hexToHsv = (hex: string): Hsv | null => {
  const rgb = hexToRgb(hex)
  if (!rgb) return null
  const r = rgb.r / 255
  const g = rgb.g / 255
  const b = rgb.b / 255
  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  const delta = max - min
  let hue = 0
  if (delta !== 0) {
    if (max === r) hue = 60 * (((g - b) / delta) % 6)
    else if (max === g) hue = 60 * ((b - r) / delta + 2)
    else hue = 60 * ((r - g) / delta + 4)
  }
  if (hue < 0) hue += 360
  return {
    hue,
    saturation: max === 0 ? 0 : (delta / max) * 100,
    value: max * 100,
  }
}

export const hsvToHex = ({ hue, saturation, value }: Hsv): string => {
  const h = (((hue % 360) + 360) % 360) / 60
  const s = clamp(saturation, 0, 100) / 100
  const v = clamp(value, 0, 100) / 100
  const c = v * s
  const x = c * (1 - Math.abs((h % 2) - 1))
  const m = v - c
  let rgb: [number, number, number] = [0, 0, 0]
  if (h < 1) rgb = [c, x, 0]
  else if (h < 2) rgb = [x, c, 0]
  else if (h < 3) rgb = [0, c, x]
  else if (h < 4) rgb = [0, x, c]
  else if (h < 5) rgb = [x, 0, c]
  else rgb = [c, 0, x]
  return rgbToHex((rgb[0] + m) * 255, (rgb[1] + m) * 255, (rgb[2] + m) * 255)
}

/**
 * Una flecha mueve 1 paso (1° de tono, 1% de saturación/brillo) y con Shift
 * 10. Devuelve el mismo `hsv` si la tecla no es de flecha.
 */
export const nudgeHsv = (
  hsv: Hsv,
  key: string,
  shift: boolean,
): { hsv: Hsv; handled: boolean } => {
  const step = shift ? 10 : 1
  switch (key) {
    case 'ArrowLeft':
      return {
        hsv: { ...hsv, saturation: clamp(hsv.saturation - step, 0, 100) },
        handled: true,
      }
    case 'ArrowRight':
      return {
        hsv: { ...hsv, saturation: clamp(hsv.saturation + step, 0, 100) },
        handled: true,
      }
    case 'ArrowUp':
      return {
        hsv: { ...hsv, value: clamp(hsv.value + step, 0, 100) },
        handled: true,
      }
    case 'ArrowDown':
      return {
        hsv: { ...hsv, value: clamp(hsv.value - step, 0, 100) },
        handled: true,
      }
    default:
      return { hsv, handled: false }
  }
}

export const nudgeHue = (
  hue: number,
  key: string,
  shift: boolean,
): { hue: number; handled: boolean } => {
  const step = shift ? 10 : 1
  if (key === 'ArrowLeft' || key === 'ArrowDown')
    return { hue: (((hue - step) % 360) + 360) % 360, handled: true }
  if (key === 'ArrowRight' || key === 'ArrowUp')
    return { hue: (hue + step) % 360, handled: true }
  if (key === 'Home') return { hue: 0, handled: true }
  if (key === 'End') return { hue: 359, handled: true }
  return { hue, handled: false }
}

interface Bin {
  r: number
  g: number
  b: number
  count: number
}

/**
 * Colores dominantes de una imagen muestreada (RGBA, como `getImageData`).
 * Ignora los píxeles casi transparentes y los fondos casi blancos o casi
 * negros, agrupa por cuantización gruesa y se queda con los grupos más
 * poblados que no sean casi el mismo color. Sin píxeles útiles, `[]`.
 */
export const extractDominantColors = (
  data: ArrayLike<number>,
  count = 5,
): string[] => {
  const bins = new Map<number, Bin>()
  for (let i = 0; i + 3 < data.length; i += 4) {
    const a = data[i + 3] ?? 255
    if (a < 128) continue
    const r = data[i] ?? 0
    const g = data[i + 1] ?? 0
    const b = data[i + 2] ?? 0
    const nearWhite = r > 240 && g > 240 && b > 240
    const nearBlack = r < 18 && g < 18 && b < 18
    if (nearWhite || nearBlack) continue
    const key = ((r >> 5) << 6) | ((g >> 5) << 3) | (b >> 5)
    const bin = bins.get(key)
    if (bin) {
      bin.r += r
      bin.g += g
      bin.b += b
      bin.count += 1
    } else {
      bins.set(key, { r, g, b, count: 1 })
    }
  }
  const ranked = [...bins.values()].sort((x, y) => y.count - x.count)
  const picked: { r: number; g: number; b: number }[] = []
  for (const bin of ranked) {
    if (picked.length >= count) break
    const avg = {
      r: bin.r / bin.count,
      g: bin.g / bin.count,
      b: bin.b / bin.count,
    }
    const repeated = picked.some(
      (p) =>
        (p.r - avg.r) ** 2 + (p.g - avg.g) ** 2 + (p.b - avg.b) ** 2 < 48 ** 2,
    )
    if (!repeated) picked.push(avg)
  }
  return picked.map((p) => rgbToHex(p.r, p.g, p.b))
}

/** Une dos listas de sugerencias sin repetir colores casi iguales. */
export const mergeSuggestions = (lists: string[][], count = 5): string[] => {
  const out: string[] = []
  for (const list of lists) {
    for (const hex of list) {
      if (out.length >= count) return out
      const rgb = hexToRgb(hex)
      if (!rgb) continue
      const repeated = out.some((current) => {
        const other = hexToRgb(current)
        return (
          other !== null &&
          (other.r - rgb.r) ** 2 +
            (other.g - rgb.g) ** 2 +
            (other.b - rgb.b) ** 2 <
            48 ** 2
        )
      })
      if (!repeated) out.push(hex.toLowerCase())
    }
  }
  return out
}
