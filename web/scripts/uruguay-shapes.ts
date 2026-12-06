/**
 * Genera `web/src/lib/uruguay.ts` a partir del GeoJSON de los departamentos
 * (geoBoundaries URY ADM1, ODbL, derivado de OpenStreetMap). Se corre a mano,
 * una vez, con el archivo descargado; el resultado va al repo y la app no pide
 * nada a ningún servidor.
 *
 *   bun run scripts/uruguay-shapes.ts <ury-adm1.geojson>
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'

type Ring = [number, number][]
interface Feature {
  properties: { shapeName: string }
  geometry:
    | { type: 'Polygon'; coordinates: Ring[] }
    | { type: 'MultiPolygon'; coordinates: Ring[][] }
}

const WIDTH = 240
/** Tolerancia de simplificación, en unidades del viewBox. */
const TOLERANCE = 0.35

const input = process.argv[2]
if (!input) throw new Error('uso: bun run scripts/uruguay-shapes.ts <geojson>')

const { features } = JSON.parse(readFileSync(input, 'utf8')) as {
  features: Feature[]
}

const area = (ring: Ring): number => {
  let sum = 0
  for (let i = 0; i < ring.length; i++) {
    const [x1, y1] = ring[i]!
    const [x2, y2] = ring[(i + 1) % ring.length]!
    sum += x1 * y2 - x2 * y1
  }
  return Math.abs(sum / 2)
}

/** El anillo exterior más grande: las islas chicas no se ven a esta escala. */
const mainRing = (feature: Feature): Ring => {
  const rings =
    feature.geometry.type === 'Polygon'
      ? [feature.geometry.coordinates[0]!]
      : feature.geometry.coordinates.map((polygon) => polygon[0]!)
  return rings.reduce((best, ring) => (area(ring) > area(best) ? ring : best))
}

const all = features.map((feature) => ({
  name: feature.properties.shapeName,
  ring: mainRing(feature),
}))

const lats = all.flatMap(({ ring }) => ring.map(([, lat]) => lat))
const lons = all.flatMap(({ ring }) => ring.map(([lon]) => lon))
const minLon = Math.min(...lons)
const maxLon = Math.max(...lons)
const minLat = Math.min(...lats)
const maxLat = Math.max(...lats)
const midLat = ((minLat + maxLat) / 2) * (Math.PI / 180)
/** Equirectangular con el coseno de la latitud media: casi sin deformar. */
const scale = WIDTH / ((maxLon - minLon) * Math.cos(midLat))
const height = Math.ceil((maxLat - minLat) * scale)

const project = ([lon, lat]: [number, number]): [number, number] => [
  (lon - minLon) * Math.cos(midLat) * scale,
  (maxLat - lat) * scale,
]

const distance = (
  p: [number, number],
  a: [number, number],
  b: [number, number],
): number => {
  const dx = b[0] - a[0]
  const dy = b[1] - a[1]
  if (dx === 0 && dy === 0) return Math.hypot(p[0] - a[0], p[1] - a[1])
  const t = Math.max(
    0,
    Math.min(
      1,
      ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy),
    ),
  )
  return Math.hypot(p[0] - (a[0] + t * dx), p[1] - (a[1] + t * dy))
}

/** Douglas-Peucker. */
const simplify = (points: [number, number][]): [number, number][] => {
  if (points.length < 3) return points
  const keep = new Array<boolean>(points.length).fill(false)
  keep[0] = true
  keep[points.length - 1] = true
  const stack: [number, number][] = [[0, points.length - 1]]
  while (stack.length > 0) {
    const [start, end] = stack.pop()!
    let far = -1
    let max = 0
    for (let i = start + 1; i < end; i++) {
      const d = distance(points[i]!, points[start]!, points[end]!)
      if (d > max) {
        max = d
        far = i
      }
    }
    if (far !== -1 && max > TOLERANCE) {
      keep[far] = true
      stack.push([start, far], [far, end])
    }
  }
  return points.filter((_, i) => keep[i])
}

const round = (n: number) => Math.min(Math.max(n, 0), n).toFixed(1)

const toPath = (ring: Ring): string => {
  const open =
    ring.at(0)?.join() === ring.at(-1)?.join() ? ring.slice(0, -1) : ring
  const points = simplify(open.map(project))
  return `M${points.map(([x, y]) => `${round(x)} ${round(y)}`).join('L')}Z`
}

const shapes = all.map(({ name, ring }) => ({ name, d: toPath(ring) }))

const out = `/**
 * Mapa de Uruguay con sus 19 departamentos, para el mapa de calor de Mercado.
 * Geometría de geoBoundaries (URY ADM1, © contribuidores de OpenStreetMap,
 * licencia ODbL), simplificada y proyectada con \`scripts/uruguay-shapes.ts\`.
 * Sirve para ubicar dónde se concentran las ofertas, no para medir límites.
 * Está embebido: no sale a ningún CDN ni a tiles.
 *
 * Generado: no se edita a mano. Los nombres son los de
 * \`worker/src/departments.ts\`; un test lo verifica.
 */

export const URUGUAY_VIEWBOX = '0 0 ${WIDTH} ${height}'

/** Todos los contornos juntos: el trazo del país por detrás de los departamentos. */
export const URUGUAY_OUTLINE =
  ${JSON.stringify(shapes.map((s) => s.d).join(''))}

export const DEPARTMENT_SHAPES: readonly { name: string; d: string }[] = ${JSON.stringify(shapes, null, 2)}
`

writeFileSync(resolve(import.meta.dir, '../src/lib/uruguay.ts'), out)
console.log(`${shapes.length} departamentos, viewBox ${WIDTH}x${height}`)
