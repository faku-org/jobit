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

/**
 * Negro o blanco, el que más contraste da sobre `hex`. Entre esos dos siempre
 * hay uno por encima de 4,5:1 (el peor caso, luminancia ~0,18, da ~4,66:1),
 * así que un texto sobre un color de marca elegido por la empresa nunca queda
 * ilegible por construcción: crema sobre lima es imposible si se elige así.
 * Si el valor no es un `#rrggbb`, se asume fondo claro y va negro.
 */
export const textOnColor = (hex: string): '#000000' | '#ffffff' => {
  if (!/^#[0-9a-f]{6}$/i.test(hex)) return '#000000'
  return contrastRatio(hex, '#000000') >= contrastRatio(hex, '#ffffff')
    ? '#000000'
    : '#ffffff'
}

/**
 * `fg` con alfa `alpha` (0..1) compuesto sobre `bg`, en sRGB: el color efectivo
 * de una banda translúcida (`color-mix(in srgb, fg alpha%, transparent)`) sobre
 * un fondo opaco. Es la misma cuenta que hace el navegador al pintar el vidrio.
 */
export const compositeOver = (
  fg: string,
  alpha: number,
  bg: string,
): string => {
  if (!/^#[0-9a-f]{6}$/i.test(fg) || !/^#[0-9a-f]{6}$/i.test(bg))
    return '#000000'
  const a = Math.min(1, Math.max(0, alpha))
  const over = channels(fg)
  const under = channels(bg)
  return `#${under
    .map((c, i) => Math.round(a * (over[i] ?? 0) + (1 - a) * c))
    .map((c) => c.toString(16).padStart(2, '0'))
    .join('')}`
}

/** Con coma decimal, como se escribe en español: `7,56:1`. */
export const ratioText = (ratio: number): string =>
  `${ratio.toFixed(2).replace('.', ',')}:1`
