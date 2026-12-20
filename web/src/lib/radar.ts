/**
 * Geometría del radar de los cinco rasgos. Sin React ni DOM: la usan el SVG de
 * la pantalla y el canvas del badge, así los dos dibujan exactamente lo mismo.
 */

import {
  DEFAULT_LOCALE,
  type Locale,
  type MessageKey,
  translate,
} from './i18n.ts'
import type { TraitKey } from './selfTest.ts'

export interface Point {
  x: number
  y: number
}

/** Nombres cortos para las puntas: "Estabilidad emocional" no entra en 390 px.
 * Va la clave: el texto lo pone el SVG en la pantalla y el canvas del badge. */
export const SHORT_LABEL: Record<TraitKey, MessageKey> = {
  extroversion: 'selftest.short.extroversion',
  amabilidad: 'selftest.short.amabilidad',
  responsabilidad: 'selftest.short.responsabilidad',
  estabilidad: 'selftest.short.estabilidad',
  apertura: 'selftest.short.apertura',
}

/** Los anillos de la grilla, en porcentaje de la escala. */
export const RING_LEVELS = [25, 50, 75, 100] as const

/** El primer eje apunta hacia arriba y los demás siguen en sentido horario. */
export const axisAngle = (index: number, count: number): number =>
  -Math.PI / 2 + (index * 2 * Math.PI) / count

export const polar = (center: Point, radius: number, angle: number): Point => ({
  x: center.x + radius * Math.cos(angle),
  y: center.y + radius * Math.sin(angle),
})

/** Redondeo corto para que el atributo `points` no cargue 15 decimales. */
const round = (value: number): number => Math.round(value * 100) / 100

export const toPoints = (points: Point[]): string =>
  points.map((point) => `${round(point.x)},${round(point.y)}`).join(' ')

export type Anchor = 'start' | 'middle' | 'end'

/**
 * Lo que dibuja un eje. `percent: null` es un rasgo sin medir (su sección no se
 * completó): el eje existe, pero no lleva punto ni cuenta para el polígono.
 */
export interface RadarInput {
  key: TraitKey
  percent: number | null
}

export interface RadarAxis {
  key: TraitKey
  labelKey: MessageKey
  percent: number | null
  angle: number
  /** Donde termina el eje (el 100 %). */
  end: Point
  /** Donde va el punto del puntaje; `null` si el rasgo no se midió. */
  value: Point | null
  /** Donde se apoya el rótulo, afuera del anillo. */
  labelAt: Point
  anchor: Anchor
}

export interface RadarGeometry {
  center: Point
  radius: number
  axes: RadarAxis[]
  /** Un polígono por anillo, de adentro hacia afuera. */
  rings: { level: number; points: string }[]
  /** True si los cinco rasgos tienen puntaje: solo entonces hay polígono que
   * dibujar; con menos, unir los puntos que hay sería inventar la forma. */
  complete: boolean
  /** El polígono del puntaje, escalado por `progress` (0 a 1). */
  polygon: (progress?: number) => string
  /** Los puntos de los rasgos medidos, escalados por `progress`. */
  dots: (progress?: number) => Point[]
  /** Un punto por eje, en el orden de los ejes; `null` en los que faltan. */
  axisDots: (progress?: number) => (Point | null)[]
}

export interface RadarOptions {
  center: Point
  radius: number
  /** Distancia entre el anillo exterior y el rótulo. */
  labelGap?: number
}

/**
 * Cinco ejes parejos. El orden de `scores` es el de los ejes: el de `TRAITS`,
 * que es el que ya usa la lista de abajo.
 */
export function radarGeometry(
  scores: RadarInput[],
  { center, radius, labelGap = 16 }: RadarOptions,
): RadarGeometry {
  const count = scores.length
  const clamp = (percent: number): number => Math.min(100, Math.max(0, percent))

  const axes: RadarAxis[] = scores.map((score, index) => {
    const angle = axisAngle(index, count)
    const cos = Math.cos(angle)
    return {
      key: score.key,
      labelKey: SHORT_LABEL[score.key],
      percent: score.percent,
      angle,
      end: polar(center, radius, angle),
      value:
        score.percent === null
          ? null
          : polar(center, (radius * clamp(score.percent)) / 100, angle),
      labelAt: polar(center, radius + labelGap, angle),
      anchor: cos > 0.25 ? 'start' : cos < -0.25 ? 'end' : 'middle',
    }
  })

  const rings = RING_LEVELS.map((level) => ({
    level,
    points: toPoints(
      axes.map((axis) => polar(center, (radius * level) / 100, axis.angle)),
    ),
  }))

  const axisDots = (progress = 1): (Point | null)[] =>
    axes.map((axis) =>
      axis.percent === null
        ? null
        : polar(
            center,
            (radius * clamp(axis.percent) * progress) / 100,
            axis.angle,
          ),
    )

  const dots = (progress = 1): Point[] =>
    axisDots(progress).filter((dot): dot is Point => dot !== null)

  return {
    center,
    radius,
    axes,
    rings,
    complete: count > 0 && axes.every((axis) => axis.percent !== null),
    dots,
    axisDots,
    polygon: (progress = 1) => toPoints(dots(progress)),
  }
}

/** La misma información que el dibujo, para quien no lo ve. */
export const radarSummary = (
  scores: { key: TraitKey; percent: number }[],
  locale: Locale = DEFAULT_LOCALE,
): string =>
  scores
    .map((score) =>
      translate(locale, 'selftest.radarSummary', {
        trait: translate(locale, SHORT_LABEL[score.key]),
        percent: score.percent,
      }),
    )
    .join(', ')
