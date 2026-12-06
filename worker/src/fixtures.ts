/**
 * Datos de prueba para Maps y Exa en local: las dos cosas que se pagan por
 * consulta y que, sin clave, dejan el mapa y las páginas de empleo vacíos.
 *
 * Entran solo cuando alguien las pide por nombre:
 *
 *   GEO_PROVIDER=fixture bun run scrape
 *   EXA_FIXTURE=1 bun run discover:careers
 *
 * No salen a la red y no gastan cuota. Las coordenadas se arman con el
 * departamento que nombra el aviso y un desvío fijo por consulta: alcanzan para
 * ver el mapa, "Cómo llegar" y la ficha, y **no** son la dirección real. Nunca
 * van a la caché de geo ni a producción (ver docs/worker.md).
 */
import { DEPARTMENTS, fold } from './departments.ts'
import type { GeoProvider } from './geo.ts'

/** La capital de cada departamento: la consulta del aviso nombra uno de estos. */
const CAPITALS: Record<(typeof DEPARTMENTS)[number], [number, number]> = {
  Montevideo: [-34.9011, -56.1645],
  Canelones: [-34.5228, -56.2778],
  Maldonado: [-34.9087, -54.9581],
  Rocha: [-34.4833, -54.3333],
  'Treinta y Tres': [-33.2333, -54.3833],
  'Cerro Largo': [-32.3703, -54.1678],
  Rivera: [-30.9053, -55.5506],
  Artigas: [-30.4, -56.4667],
  Salto: [-31.3833, -57.9667],
  Paysandú: [-32.3214, -58.0756],
  'Río Negro': [-33.1333, -58.3],
  Soriano: [-33.25, -58.0333],
  Colonia: [-34.4667, -57.85],
  'San José': [-34.3333, -56.7167],
  Flores: [-33.5167, -56.9],
  Florida: [-34.1, -56.2167],
  Durazno: [-33.3833, -56.5167],
  Tacuarembó: [-31.7167, -55.9833],
  Lavalleja: [-34.3667, -55.2333],
}

/** FNV-1a: el mismo texto da siempre el mismo número, sin azar entre corridas. */
function hash(text: string): number {
  let value = 0x811c9dc5
  for (let index = 0; index < text.length; index++) {
    value ^= text.charCodeAt(index)
    value = Math.imul(value, 0x01000193) >>> 0
  }
  return value
}

/** Hasta ~2 km alrededor de la capital: se ve separado en el mapa, no inventa. */
const JITTER = 0.02

/**
 * El proveedor de ubicación de prueba. Contesta para toda consulta, con el
 * departamento que la consulta nombre (Montevideo si no nombra ninguno).
 */
export function fixtureProvider(): GeoProvider {
  return {
    name: 'fixture',
    async search(query: string) {
      const haystack = fold(query)
      const department =
        DEPARTMENTS.find((name) => haystack.includes(fold(name))) ??
        'Montevideo'
      const [lat, lng] = CAPITALS[department]
      const seed = hash(query)
      const spread = (offset: number): number =>
        (((seed >>> offset) % 2001) / 1000 - 1) * JITTER
      return {
        id: `fixture:${department}:${seed.toString(16)}`,
        // El nombre sale de la consulta para pasar la comprobación de que el
        // lugar devuelto es el que se pidió.
        name: query.split(',')[0]?.trim() ?? 'Empresa de prueba',
        lat: Number((lat + spread(0)).toFixed(6)),
        lng: Number((lng + spread(11)).toFixed(6)),
      }
    },
  }
}

/** Aviso único, para que nadie deje el modo de prueba prendido sin darse cuenta. */
export const FIXTURE_GEO_WARNING =
  'geo: proveedor de prueba (fixture), coordenadas inventadas: no usar en producción'

/**
 * Páginas de empleo de mentira para el descubrimiento con Exa: dos en ATS
 * (para probar el agrupado por tenant) y seis en el sitio propio de la empresa.
 * Son URLs de ejemplo; que respondan o no es asunto del scrapeo que venga
 * después.
 */
export const FIXTURE_CAREERS: { url: string; title: string }[] = [
  { url: 'https://boards.greenhouse.io/empresa-uruguaya', title: 'Empleos' },
  { url: 'https://empresa-ejemplo.breezy.hr/', title: 'Trabajá con nosotros' },
  {
    url: 'https://www.urudata.com/trabaja-con-nosotros',
    title: 'Trabajá con nosotros | Urudata',
  },
  {
    url: 'https://www.conatel.com.uy/empleos',
    title: 'Empleos | Conatel',
  },
  { url: 'https://www.zureo.com/careers', title: 'Careers | Zureo' },
  {
    url: 'https://www.pedidosya.com.uy/trabaja-con-nosotros',
    title: 'Trabajá con nosotros | PedidosYa',
  },
  { url: 'https://www.ta-ta.com.uy/empleos', title: 'Empleos | Ta-Ta' },
  {
    url: 'https://www.dlocal.com/careers/',
    title: 'Careers | dLocal',
  },
]

const EXA_FIXTURE_QUERY = 'https://api.exa.ai/search'

/**
 * `fetch` de mentira para `discover()`: contesta la forma real de Exa
 * (`results` + `costDollars`) sin salir a la red. Rota la lista con la consulta
 * así distintas búsquedas traen distintas páginas, como en una corrida real.
 */
export const fixtureExaFetch = (async (
  input: string | URL | Request,
  _init?: RequestInit,
): Promise<Response> => {
  const url = typeof input === 'string' ? input : String(input)
  if (!url.startsWith(EXA_FIXTURE_QUERY))
    throw new Error(`fixture de Exa: pedido inesperado a ${url}`)

  const body = String(_init?.body ?? '')
  let query = ''
  try {
    query = String((JSON.parse(body) as { query?: unknown }).query ?? '')
  } catch {
    query = ''
  }

  const start = hash(query) % FIXTURE_CAREERS.length
  const results = Array.from({ length: 3 }, (_, index) => {
    const page = FIXTURE_CAREERS[(start + index) % FIXTURE_CAREERS.length]!
    return { url: page.url, title: page.title }
  })

  return new Response(JSON.stringify({ results, costDollars: { total: 0 } }), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  })
}) as typeof fetch
