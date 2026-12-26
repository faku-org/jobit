import type { JobsQueryOptions } from './api.ts'
import type { Privacy } from './privacy.ts'
import type { Ranking } from './ranking.ts'
import { isEmptyRanking } from './ranking.ts'
import type { Filters, Preferences, Sort, View } from './types.ts'
import { STATE_SOURCE, hasSalaryPreference } from './types.ts'

/**
 * Todo lo que decide qué ofertas pide una vista, menos la vista. Está acá y no
 * en App porque la misma cuenta la necesitan dos: la lista que se está
 * mirando y el prefetch de la que se va a tocar.
 */
export interface BoardContext {
  filters: Filters
  preferences: Preferences
  ranking: Ranking
  savedIds: string[]
  discardedIds: string[]
  /** Los portales elegidos; el filtro Estado ignora esto y va a su fuente. */
  sources: string[]
  /** Empresas donde trabajó la persona, para el filtro "De mi experiencia". */
  myCompanies: string[]
  /** "Solo similares": la lista se recorta a lo que coincide. */
  similarOnly: boolean
  /** Solo en Ofertas: mirar la pila de descartadas es una pasada aparte. */
  reviewing: boolean
  /** Qué puede salir: decide si el perfil viaja en el orden. */
  privacy: Privacy
}

/** Un id que ninguna oferta tiene, para que una consulta imposible vuelva vacía. */
const NO_MATCH = 'none'

/**
 * La lista de guardadas es el orden de la persona, y la de Estado es una
 * carrera contra la fecha de cierre: ninguna de las dos es lugar para que un
 * puntaje opine. Sin nada cargado no hay encaje que ordenar: manda el orden
 * de primer empleo, que no necesita perfil ni viaja en la consulta.
 */
function sortFor(
  view: View,
  stateOnly: boolean,
  preferences: Preferences,
  ranking: Ranking,
): Sort | undefined {
  if (stateOnly) return 'closing'
  if (view === 'saved') return undefined
  if (isEmptyRanking(ranking)) return 'first-job'
  return preferences.rankByFit ? 'match' : undefined
}

export function jobsQuery(view: View, context: BoardContext): JobsQueryOptions {
  const { filters, preferences, ranking, sources, similarOnly } = context
  const isSaved = view === 'saved'
  /** "Estado" es un filtro de Ofertas: en Guardadas no recorta nada. */
  const isState = view === 'all' && filters.stateOnly
  /** Descartadas se revisan solo desde Ofertas, y ahí se muestran todas,
   * vengan del portal que vengan. */
  const reviewing = context.reviewing && view === 'all' && !isState
  const sort = sortFor(view, isState, preferences, ranking)

  return {
    filters: { ...filters, category: isSaved ? '' : filters.category },
    ids: isSaved
      ? context.savedIds.length > 0
        ? context.savedIds
        : [NO_MATCH]
      : reviewing
        ? context.discardedIds
        : undefined,
    preferences: similarOnly ? preferences : undefined,
    hiddenCategories: isSaved ? undefined : preferences.hiddenCategories,
    hiddenDepartments: isSaved ? undefined : preferences.hiddenDepartments,
    salary:
      !isSaved && hasSalaryPreference(preferences.salary)
        ? preferences.salary
        : undefined,
    sources: isState ? [STATE_SOURCE] : reviewing ? undefined : sources,
    myCompanies: filters.myCompanies ? context.myCompanies : undefined,
    sort,
    ranking: isState || isEmptyRanking(ranking) ? undefined : ranking,
    privacy: context.privacy,
  }
}

/** Las que se pintan con una consulta de ofertas: Seguimiento sale de lo que
 * hay guardado y Mercado tiene su propio informe. */
export const BOARD_VIEWS: View[] = ['all', 'saved']

/** Mercado, seguimiento y las páginas (perfil, ayuda…) no tienen lista
 * propia: se queda la última que sí, para no abortar ni tirar lo que ya se
 * trajo. */
export function keepListView(view: View, last: View): View {
  return BOARD_VIEWS.includes(view) ? view : last
}
