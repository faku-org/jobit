import { roleOf } from '@jobit/worker/roles'
import type { Service, ServiceFilters } from './services.ts'
import type { Filters, Job, View } from './types.ts'
import { VIEWS } from './url.ts'

/**
 * Eventos de uso, al lado del resumen diario de stats.ts. Se arman acá, en un
 * solo lugar, por la misma razón: para que lo que se comparte se pueda leer de
 * un vistazo y mostrárselo entero a quien lo comparte.
 *
 * Lo que se escribe en el buscador no sale del navegador: sale el puesto que
 * ese texto nombra, del mismo catálogo con el que se cuentan los avisos, o
 * "otro" cuando no nombra ninguno.
 */
export interface SearchEvent {
  kind: 'search'
  role: string
  category: string
  filters: string[]
  results: number
}

/** El id de la oferta, que identifica un aviso público y no a quien lo abrió. */
export interface ApplyEvent {
  kind: 'apply'
  job: string
  source: string
  category: string
}

/**
 * Lo que alimenta las métricas de una empresa que publica acá. Lleva solo el
 * id de la oferta, que es público, y viaja por el mismo canal anónimo: no hay
 * usuario ni nada que lo ligue a quien lo mandó.
 */
export interface OfferViewEvent {
  kind: 'offer_view'
  id: string
}

/** El clic que abre el aviso original: el paso del medio del embudo. */
export interface OfferClickEvent {
  kind: 'offer_click'
  id: string
}

/** La postulación que la persona confirma al volver ("sí, la mandé"). */
export interface OfferApplyEvent {
  kind: 'offer_apply'
  id: string
}

/**
 * La sección de servicios. Llevan el id público del servicio, su rubro y, al
 * contactar, el medio: nunca texto libre, usuario ni sesión.
 */
export interface ServiceSearchEvent {
  kind: 'service_search'
  category: string
  filters: string[]
  results: number
}

export interface ServiceViewEvent {
  kind: 'service_view'
  id: string
  category: string
}

export interface ServiceContactEvent {
  kind: 'service_contact'
  id: string
  category: string
  channel: string
}

/**
 * Qué sección principal se abrió. Solo el nombre de la lista cerrada de
 * `lib/url.ts` (`VIEWS`): nunca la URL, la query ni texto libre.
 */
export interface SectionViewEvent {
  kind: 'section_view'
  section: View
}

/**
 * El test de autoconocimiento terminado. No lleva nada: ni respuestas, ni
 * puntajes, ni el perfil que dio. El servidor solo suma una fila con el día, y
 * eso alcanza para saber cuántas personas lo completan por día.
 */
export interface TestDoneEvent {
  kind: 'test_done'
  /** Minutos enteros que llevó el test, si se pudo medir en esta sesión. Es el
   * único número que viaja: el servidor lo recorta a 1..60. */
  minutes?: number
}

export const testDoneEvent = (minutes?: number): TestDoneEvent =>
  minutes === undefined ? { kind: 'test_done' } : { kind: 'test_done', minutes }

export type UsageEvent =
  | TestDoneEvent
  | SearchEvent
  | ApplyEvent
  | OfferViewEvent
  | OfferClickEvent
  | OfferApplyEvent
  | ServiceSearchEvent
  | ServiceViewEvent
  | ServiceContactEvent
  | SectionViewEvent

/** Los nombres de los filtros puestos, sin sus valores: sirve para saber cuáles
 * se usan, no qué buscó nadie en particular. */
function activeFilters(filters: Filters): string[] {
  const names: string[] = []
  if (filters.q.trim() !== '') names.push('q')
  if (filters.category !== '') names.push('category')
  if (filters.department !== '') names.push('department')
  if (filters.level !== '') names.push('level')
  if (filters.mode !== '') names.push('remote')
  if (filters.jobType !== '') names.push('job_type')
  if (filters.noExperience) names.push('no_experience')
  if (filters.days !== null) names.push('days')
  return names
}

export function searchEvent(filters: Filters, results: number): SearchEvent {
  return {
    kind: 'search',
    role: roleOf(filters.q)?.slug ?? 'otro',
    category: filters.category,
    filters: activeFilters(filters),
    results: Math.min(Math.max(Math.round(results), 0), 1_000_000),
  }
}

export const applyEvent = (job: Job): ApplyEvent => ({
  kind: 'apply',
  job: job.id,
  source: job.source,
  category: job.category,
})

/**
 * Solo las ofertas publicadas en JobIt tienen una empresa del otro lado
 * mirando estas cuentas; las scrapeadas no, así que no mandan nada.
 */
export const offerView = (job: Job): OfferViewEvent | null =>
  job.source === 'jobit' ? { kind: 'offer_view', id: job.id } : null

export const offerClick = (job: Job): OfferClickEvent | null =>
  job.source === 'jobit' ? { kind: 'offer_click', id: job.id } : null

export const offerApply = (job: Job): OfferApplyEvent | null =>
  job.source === 'jobit' ? { kind: 'offer_apply', id: job.id } : null

/** Los nombres de filtro que entiende `/api/services`, con los mismos nombres
 * que el servidor acepta (`SERVICE_FILTERS` en `api/src/events.ts`): cuáles se
 * usan, nunca con qué valor. El texto buscado no viaja. */
function activeServiceFilters(filters: ServiceFilters): string[] {
  const names: string[] = []
  if (filters.q.trim() !== '') names.push('q')
  if (filters.category !== '') names.push('category')
  if (filters.department !== '') names.push('department')
  if (filters.mode !== '') names.push('remote')
  if (filters.priceMax !== null) {
    names.push('price')
    names.push('currency')
  }
  if (filters.ratingMin !== null) names.push('rating')
  if (filters.sort !== 'recent') names.push('sort')
  return names
}

export function serviceSearchEvent(
  filters: ServiceFilters,
  results: number,
): ServiceSearchEvent {
  return {
    kind: 'service_search',
    category: filters.category,
    filters: activeServiceFilters(filters),
    results: Math.min(Math.max(Math.round(results), 0), 1_000_000),
  }
}

/** Abrir la ficha de un servicio. Lleva solo su id público y su rubro. */
export const serviceView = (service: Service): ServiceViewEvent => ({
  kind: 'service_view',
  id: service.id,
  category: service.category,
})

/** La sección que se abrió, si está en la lista cerrada de vistas. */
export const sectionView = (view: View): SectionViewEvent | null =>
  VIEWS.includes(view) ? { kind: 'section_view', section: view } : null
