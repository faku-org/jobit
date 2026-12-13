import { channels } from './tokens.ts'

/* Contraste: la misma cuenta de WCAG que usa el navegador, sobre los hex reales. */

/** sRGB linealizado, como lo define WCAG 2.x. */
const linear = (c: number): number => {
  const v = c / 255
  return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
}

/** Luminancia relativa de WCAG 2.x. */
export const relativeLuminance = (hex: string): number => {
  const [r, g, b] = channels(hex).map(linear) as [number, number, number]
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

/** Razón de contraste entre dos colores, de 1 a 21. */
export const contrastRatio = (a: string, b: string): number => {
  const la = relativeLuminance(a)
  const lb = relativeLuminance(b)
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05)
}

/** Con coma decimal, como se escribe en español: `7,56:1`. */
export const ratioText = (ratio: number): string =>
  `${ratio.toFixed(2).replace('.', ',')}:1`
