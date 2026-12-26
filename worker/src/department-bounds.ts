import { departmentOf } from './departments.ts'

/**
 * Rectángulo aproximado de cada departamento, en grados, para descartar un
 * lugar que Google ubicó en otro. Pasa con las agencias (Randstad,
 * ManpowerGroup): para "Randstad, Artigas" Google devuelve su oficina de
 * Montevideo, y el mapa mostraba en Montevideo un trabajo del interior.
 *
 * Son rectángulos a mano, no los límites reales: alcanzan para separar el
 * interior de Montevideo, no para distinguir dos departamentos vecinos.
 * Por eso se les suma `MARGIN` de holgura.
 */
const BOUNDS: Record<string, readonly [number, number, number, number]> = {
  // [lat sur, lat norte, lng oeste, lng este]
  Montevideo: [-34.95, -34.7, -56.43, -56.02],
  Canelones: [-34.9, -34.2, -56.45, -55.38],
  Maldonado: [-34.98, -34.2, -55.45, -54.55],
  Rocha: [-34.7, -33.5, -54.6, -53.35],
  'Treinta y Tres': [-33.6, -32.6, -55.1, -53.75],
  'Cerro Largo': [-33.0, -31.85, -55.2, -53.15],
  Rivera: [-32.2, -30.85, -56.15, -54.45],
  Artigas: [-31.15, -30.08, -58.05, -56.0],
  Salto: [-31.95, -30.7, -58.1, -56.2],
  Paysandú: [-32.7, -31.55, -58.2, -56.4],
  'Río Negro': [-33.4, -32.25, -58.45, -56.6],
  Soriano: [-34.1, -33.05, -58.45, -57.05],
  Colonia: [-34.5, -33.7, -58.45, -57.1],
  'San José': [-34.8, -33.85, -57.2, -56.3],
  Flores: [-33.95, -33.25, -57.15, -56.35],
  Florida: [-34.5, -33.2, -56.45, -55.1],
  Durazno: [-33.55, -32.45, -57.15, -55.4],
  Tacuarembó: [-32.95, -31.05, -56.75, -54.85],
  Lavalleja: [-34.6, -33.2, -55.6, -54.5],
}

/** Unos 15 km: el borde real no es recto y una oficina puede quedar justo al lado. */
const MARGIN = 0.15

/**
 * Si el punto puede estar en el departamento de la oferta. Sin departamento,
 * o con uno que no es de la lista, no hay con qué comparar y se acepta.
 */
export function insideDepartment(
  department: string | null | undefined,
  lat: number,
  lng: number,
): boolean {
  const name = departmentOf(department ?? undefined)
  if (!name) return true
  const box = BOUNDS[name]
  if (!box) return true
  const [south, north, west, east] = box
  return (
    lat >= south - MARGIN &&
    lat <= north + MARGIN &&
    lng >= west - MARGIN &&
    lng <= east + MARGIN
  )
}
