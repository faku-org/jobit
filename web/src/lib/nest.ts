import type { CSSProperties } from 'react'

/* Radios concéntricos. Una caja con esquinas redondas y padding deja a sus
   hijos a una distancia fija del borde; para que las curvas queden paralelas,
   el radio del hijo es el del contenedor menos esa distancia:

     interno = max(0, externo − padding del externo − borde del externo)

   Es la misma cuenta al revés (externo = interno + padding). El padding que
   cuenta es el del contenedor, no el del hijo.

   `nest` es el contenedor: devuelve las clases (radio + padding, así la cuenta
   y lo que se pinta salen del mismo número), la expresión del radio de lo que
   va adentro (`inner`) y la publica como `--r-in`. Un hijo simple usa `INNER`
   (lee `--r-in` por herencia, así que los wrappers sin radio ni padding no la
   cortan). Un hijo que es a su vez contenedor recibe `inner` como radio:
   la expresión se compone acá, en TS, y no con `var(--r-in)` sobre sí mismo,
   que sería circular. */

export type Radius = 'lg' | 'xl' | '2xl' | '3xl'
export type Pad = 1 | 2 | 2.5 | 3 | 4 | 5 | 6 | 8

/* Las clases van escritas enteras: Tailwind solo genera lo que lee. */
const RADIUS_CLASS: Record<Radius, string> = {
  lg: 'rounded-lg',
  xl: 'rounded-xl',
  '2xl': 'rounded-2xl',
  '3xl': 'rounded-3xl',
}

const PAD_CLASS: Record<Pad, string> = {
  1: 'p-1',
  2: 'p-2',
  2.5: 'p-2.5',
  3: 'p-3',
  4: 'p-4',
  5: 'p-5',
  6: 'p-6',
  8: 'p-8',
}

/* El mismo valor que los tokens de Tailwind, por si el token no se emitió. */
const RADIUS_VALUE: Record<Radius, string> = {
  lg: 'var(--radius-lg, 0.5rem)',
  xl: 'var(--radius-xl, 0.75rem)',
  '2xl': 'var(--radius-2xl, 1rem)',
  '3xl': 'var(--radius-3xl, 1.5rem)',
}

/** El radio que le toca a un hijo simple de un contenedor hecho con `nest`. */
export const INNER = 'rounded-[var(--r-in)]'

/**
 * La cuenta sola: radio externo, padding (unidades de spacing) y borde (px).
 * `floor` es el radio mínimo (un token, o `0` para esquina recta). Con el
 * squircle, que a igual radio es más seco que un círculo, un radio interno de
 * 5px se lee casi recto: el piso lo evita a costa de que las curvas dejen de
 * ser exactamente paralelas.
 */
export function innerRadius(
  outer: string,
  pad: number,
  border = 0,
  floor: Radius | 0 = 0,
): string {
  const min = floor === 0 ? '0px' : RADIUS_VALUE[floor]
  return `max(${min}, calc(${outer} - var(--spacing) * ${pad} - ${border}px))`
}

export type Nest = {
  /** Radio y padding del contenedor. */
  className: string
  /** `--r-in` para los hijos simples y, si es un contenedor anidado, su radio. */
  style: CSSProperties
  /** El radio de lo que va adentro, para pasarlo a un `nest` anidado. */
  inner: string
}

/**
 * Contenedor con radio y padding, y el radio de lo que va adentro.
 *
 * `radius` es un token (`'2xl'`) o, si este contenedor va dentro de otro, el
 * `inner` del de afuera. `border` es el ancho del borde en px, si lo hay.
 */
export function nest(
  radius: Radius | (string & {}),
  pad: Pad,
  border = 0,
  floor: Radius | 0 = 0,
): Nest {
  const token = radius in RADIUS_CLASS ? (radius as Radius) : null
  const outer = token ? RADIUS_VALUE[token] : radius
  const inner = innerRadius(outer, pad, border, floor)

  return {
    className: token
      ? `${RADIUS_CLASS[token]} ${PAD_CLASS[pad]}`
      : PAD_CLASS[pad],
    style: {
      ...(token ? null : { borderRadius: outer }),
      '--r-in': inner,
    } as CSSProperties,
    inner,
  }
}
