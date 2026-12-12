import { singleDepartment } from '../departments.ts'
import type { JobDetail, JobStub } from '../types.ts'
import type { PageState, RawOffer } from './types.ts'

/** Area/title keywords to the UI rubros. Anything else is `otros`. */
const AREA_RULES: [RegExp, string][] = [
  [
    /desarroll|program|software|sistemas|\bit\b|tecnolog|devops|qa\b|datos|data/i,
    'tecnologia',
  ],
  [/venta|comercial|ejecutiv[oa] de cuentas/i, 'ventas'],
  [/atenci[oó]n al cliente|call center|soporte|customer/i, 'atencion-cliente'],
  [/contab|finanz|tesorer|auditor|impuest/i, 'contabilidad-finanzas'],
  [
    /log[ií]stic|distribuci|chofer|transporte|dep[oó]sito|almac[eé]n/i,
    'logistica',
  ],
  [
    /producci[oó]n|operari|planta|manufactur|mantenimiento industrial/i,
    'produccion',
  ],
  [/m[eé]dic|enfermer|salud|farmac|cl[ií]nic/i, 'salud'],
  [/ingenier/i, 'ingenieria'],
  [/marketing|publicidad|comunicaci/i, 'marketing'],
  [/recursos humanos|rrhh|talento|selecci[oó]n/i, 'rrhh'],
  [/docente|profesor|educaci|capacitaci/i, 'educacion'],
  [/dise[nñ]|creativ|ux\b|ui\b/i, 'diseno'],
  [/administra|secretar|gesti[oó]n|asistente/i, 'administracion'],
  [/limpieza|oficial|alba[nñ]il|electricista|sanitari|construcci/i, 'oficios'],
]

export function categoryOf(area: string | null, title: string): string {
  const haystack = `${area ?? ''} ${title}`
  for (const [pattern, slug] of AREA_RULES)
    if (pattern.test(haystack)) return slug
  return 'otros'
}

export const sourceIdOf = (
  state: Pick<PageState, 'key'>,
  offer: RawOffer,
): string => `${state.key}:${offer.id}`

export function toStub(state: PageState, offer: RawOffer): JobStub {
  return {
    source: 'sitio_propio',
    source_id: sourceIdOf(state, offer),
    title: offer.title,
    company: offer.company ?? state.company,
    department: singleDepartment(offer.location),
    city: null,
    category_raw: categoryOf(offer.area, offer.title),
    date_posted: offer.date ?? offer.first_seen,
    remote: offer.remote,
    job_type: null,
    no_experience: false,
    apply_url: offer.url,
  }
}

/** Detail payload the cache keeps: the offer as scraped. */
export function toDetail(offer: RawOffer): JobDetail {
  return {
    description: offer.description,
    requirements: null,
    salary: null,
    experience_years_min: null,
    education_level: null,
    schedule: null,
    vacancies: null,
    closes_at: null,
    opens_at: null,
    no_experience: false,
    job_type: null,
  }
}
