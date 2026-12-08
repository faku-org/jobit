import { categoryLabel } from '@jobit/worker/categories'
import { WORK_MODE_KEY } from './format.ts'
import { type Locale, type MessageKey, htmlLang, translate } from './i18n.ts'
import type { WorkMode } from './types.ts'

/**
 * Lo que la sección Servicios sabe de un servicio, que es exactamente lo que
 * la API publica. Nada de esto se guarda en el navegador: la sección se lee,
 * no se colecciona, así que no hay guardadas ni descartadas como en el
 * tablero de ofertas.
 */
export type Currency = 'UYU' | 'USD'

export interface ServicePrice {
  kind: 'base' | 'extra'
  label: string
  amount: number
  currency: Currency
  unit: string
  notes: string
}

export interface ServiceHour {
  /** 0 es domingo, como en Date.getDay(). */
  weekday: number
  from: string
  to: string
}

/** Sin el id de la cuenta: quién publica se dice con `owner_handle` y
 * `owner_name`, que es lo único que hace falta para contratar. */
export interface Service {
  id: string
  title: string
  slug: string
  summary: string
  description: string
  category: string
  department: string
  city: string
  remote: string
  fixed_price: boolean
  work_style: string
  experience_years: number | null
  availability_note: string
  response_time: string
  status: string
  rating_avg: number
  rating_count: number
  created_at: string
  updated_at: string
  published_at: string
  skills: string[]
  prices: ServicePrice[]
  hours: ServiceHour[]
  /** Quién está atrás. Nunca el correo: para contratar alcanza con el nombre. */
  owner_handle: string
  owner_name: string
  /** Hoy aparece como destacado, o sea, pagó (o se le otorgó) aparecer antes.
   * Siempre se dice: ver `FEATURED_LABEL`. */
  featured: boolean
  /** Hasta qué día está destacado. Solo lo ve quien publica, en lo suyo. */
  boost_until?: string
}

/** El destacado nunca va camuflado: la palabra se ve en la tarjeta y en la
 * ficha, y la explicación está a un toque. */
export const FEATURED_KEY: MessageKey = 'svc.featured.label'
export const FEATURED_HINT_KEY: MessageKey = 'svc.featured.hint'

/** La tasa con la que la API pudo comparar precios entre monedas. */
export interface Rate {
  usd_uyu: number
  day: string
  approximate: boolean
}

export interface ServicesPage {
  total: number
  offset: number
  limit: number
  services: Service[]
  /** Falso cuando no hay tasa: el orden por precio se apaga en vez de mentir. */
  price_sort: boolean
  rate: Rate | null
}

export interface ServiceFacet {
  value: string
  count: number
}

export interface ServicesMeta {
  count: number
  categories: ServiceFacet[]
  departments: ServiceFacet[]
  remote: ServiceFacet[]
}

export const SERVICE_SORTS = ['recent', 'rating', 'price'] as const
export type ServiceSort = (typeof SERVICE_SORTS)[number]

export const SERVICE_SORT_KEY: Record<ServiceSort, MessageKey> = {
  recent: 'svc.sort.recent',
  rating: 'svc.sort.rating',
  price: 'svc.sort.price',
}

/** Lo que ve quien publica sobre lo suyo. "pending" no es "publicado": la
 * moderación es previa y el panel lo dice con esas palabras. */
export const SERVICE_STATUS_KEY: Record<string, MessageKey> = {
  draft: 'svc.status.draft',
  pending: 'svc.status.pending',
  published: 'svc.status.published',
  suspended: 'svc.status.suspended',
}

export const WORK_STYLE_KEY: Record<string, MessageKey> = {
  individual: 'svc.style.individual',
  equipo: 'svc.style.equipo',
  empresa: 'svc.style.empresa',
}

export const RESPONSE_TIME_KEY: Record<string, MessageKey> = {
  'mismo-dia': 'svc.response.mismo-dia',
  '48-horas': 'svc.response.48-horas',
  semana: 'svc.response.semana',
}

export const PRICE_UNIT_KEY: Record<string, MessageKey> = {
  hora: 'svc.unit.hora',
  jornada: 'svc.unit.jornada',
  semana: 'svc.unit.semana',
  mes: 'svc.unit.mes',
  proyecto: 'svc.unit.proyecto',
  unidad: 'svc.unit.unidad',
}

/** Domingo primero, como `Date.getDay()`, que es como viaja el weekday. */
export const WEEKDAY_KEY: MessageKey[] = [
  'svc.weekday.0',
  'svc.weekday.1',
  'svc.weekday.2',
  'svc.weekday.3',
  'svc.weekday.4',
  'svc.weekday.5',
  'svc.weekday.6',
]

export const REPORT_REASONS = [
  'spam',
  'enganoso',
  'inapropiado',
  'no-es-un-servicio',
] as const
export type ReportReason = (typeof REPORT_REASONS)[number]

export const REPORT_REASON_KEY: Record<ReportReason, MessageKey> = {
  spam: 'svc.report.spam',
  enganoso: 'svc.report.enganoso',
  inapropiado: 'svc.report.inapropiado',
  'no-es-un-servicio': 'svc.report.no-es-un-servicio',
}

export interface ServiceFilters {
  q: string
  category: string
  department: string
  mode: WorkMode | ''
  /** El tope se lee en la moneda elegida; sin tasa, un tope en dólares no se
   * aplica, así que la API contesta la lista entera en vez de recortar mal. */
  priceMax: number | null
  currency: Currency
  ratingMin: number | null
  sort: ServiceSort
}

export const EMPTY_SERVICE_FILTERS: ServiceFilters = {
  q: '',
  category: '',
  department: '',
  mode: '',
  priceMax: null,
  currency: 'UYU',
  ratingMin: null,
  sort: 'recent',
}

export const hasActiveServiceFilters = (filters: ServiceFilters): boolean =>
  filters.q.trim() !== '' ||
  filters.category !== '' ||
  filters.department !== '' ||
  filters.mode !== '' ||
  filters.priceMax !== null ||
  filters.ratingMin !== null ||
  filters.sort !== 'recent'

/** Una página de servicios es más corta que una de ofertas: cada tarjeta dice
 * bastante más y la lista se recorre mirando, no descartando. */
export const SERVICES_PAGE_SIZE = 24

export function servicesQuery(filters: ServiceFilters, offset = 0): string {
  const params = new URLSearchParams()
  const q = filters.q.trim()

  if (q) params.set('q', q)
  if (filters.category) params.set('category', filters.category)
  if (filters.department) params.set('department', filters.department)
  if (filters.mode) params.set('remote', filters.mode)
  if (filters.priceMax !== null) {
    params.set('price_max', String(filters.priceMax))
    params.set('currency', filters.currency)
  }
  if (filters.ratingMin !== null)
    params.set('rating_min', String(filters.ratingMin))
  if (filters.sort !== 'recent') params.set('sort', filters.sort)

  params.set('limit', String(SERVICES_PAGE_SIZE))
  params.set('offset', String(offset))
  return params.toString()
}

async function getJson<T>(url: string, signal?: AbortSignal): Promise<T> {
  const response = await fetch(url, { signal })
  if (!response.ok) throw new Error(`La API respondió ${response.status}`)
  return (await response.json()) as T
}

export const fetchServices = (
  query: string,
  signal?: AbortSignal,
): Promise<ServicesPage> =>
  getJson<ServicesPage>(`/api/services?${query}`, signal)

export const fetchServicesMeta = (
  signal?: AbortSignal,
): Promise<ServicesMeta> => getJson<ServicesMeta>('/api/services/meta', signal)

export const fetchService = (
  slug: string,
  signal?: AbortSignal,
): Promise<Service> =>
  getJson<Service>(`/api/services/${encodeURIComponent(slug)}`, signal)

/**
 * El enlace de apoyo voluntario, o null si no hay. Es un pedido común y
 * corriente: no manda nada de quien mira, y abrir el enlace no registra nada ni
 * acá ni en la API.
 */
export async function fetchSupportUrl(
  signal?: AbortSignal,
): Promise<string | null> {
  const { url } = await getJson<{ url: string | null }>('/api/support', signal)
  return url
}

export type BoostPricing =
  | { available: true; pricePerDayUyu: number; currency: 'UYU' }
  | { available: false }

/** Si el cobro del destacado está configurado, y a cuánto por día. Sin
 * configuración la API contesta `available: false` y no se muestra nada. */
export const fetchBoostPricing = (
  signal?: AbortSignal,
): Promise<BoostPricing> => getJson<BoostPricing>('/api/payments/boost', signal)

/** Denunciar no pide cuenta y no manda quién fue: un motivo y nada más. */
export async function reportService(
  slug: string,
  reason: ReportReason,
): Promise<void> {
  const response = await fetch(
    `/api/services/${encodeURIComponent(slug)}/report`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reason }),
    },
  )
  if (!response.ok) throw new Error(`La API respondió ${response.status}`)
}

/** Un formateador por idioma: armarlos cuesta más que usarlos. */
const money = new Map<Locale, Intl.NumberFormat>()

const moneyFor = (locale: Locale): Intl.NumberFormat =>
  money.get(locale) ??
  (() => {
    const format = new Intl.NumberFormat(htmlLang(locale), {
      maximumFractionDigits: 0,
    })
    money.set(locale, format)
    return format
  })()

/** "$ 1.200 por hora", "US$ 30". */
export function formatPrice(
  price: ServicePrice,
  locale: Locale = 'es',
): string {
  const symbol = price.currency === 'USD' ? 'US$' : '$'
  const unit = PRICE_UNIT_KEY[price.unit]
  return `${symbol} ${moneyFor(locale).format(price.amount)}${
    unit ? ` ${translate(locale, unit)}` : ''
  }`
}

/** El precio que la tarjeta muestra: el primero de los base, que es el que la
 * persona puso como precio del servicio. Los extras se ven en la ficha. */
export const basePrice = (service: Service): ServicePrice | null =>
  service.prices.find((price) => price.kind === 'base') ?? null

export const extraPrices = (service: Service): ServicePrice[] =>
  service.prices.filter((price) => price.kind === 'extra')

export const serviceCategoryLabel = (service: Service): string =>
  categoryLabel(service.category)

export const serviceModeLabel = (
  service: Service,
  locale: Locale = 'es',
): string =>
  translate(locale, WORK_MODE_KEY[(service.remote || 'onsite') as WorkMode])

export function serviceLocation(
  service: Service,
  locale: Locale = 'es',
): string {
  const { city, department, remote } = service
  if (remote === 'remote' && !department)
    return translate(locale, 'svc.location.remote')
  if (city && department && city !== department) return `${city}, ${department}`
  return city || department || 'Uruguay'
}

/** Las horas agrupadas por día, que es como se leen: "Lunes 09:00 a 18:00". */
export interface DayHours {
  weekday: number
  label: string
  ranges: string[]
}

export function hoursByDay(
  hours: ServiceHour[],
  locale: Locale = 'es',
): DayHours[] {
  const days = new Map<number, DayHours>()

  for (const hour of hours) {
    const key = WEEKDAY_KEY[hour.weekday]
    const label = key ? translate(locale, key) : ''
    const day = days.get(hour.weekday) ?? {
      weekday: hour.weekday,
      label,
      ranges: [],
    }
    day.ranges.push(
      translate(locale, 'svc.hours.range', { from: hour.from, to: hour.to }),
    )
    days.set(hour.weekday, day)
  }

  return [...days.values()].sort((a, b) => a.weekday - b.weekday)
}

const dayFormats = new Map<Locale, Intl.DateTimeFormat>()

const dayFormat = (locale: Locale): Intl.DateTimeFormat => {
  const cached = dayFormats.get(locale)
  if (cached) return cached
  const format = new Intl.DateTimeFormat(htmlLang(locale), {
    day: 'numeric',
    month: 'long',
  })
  dayFormats.set(locale, format)
  return format
}

/** Las fechas de un servicio son días (YYYY-MM-DD) y no instantes. Se leen
 * como hora local: parseadas como UTC, en Uruguay se mostrarían un día antes. */
export function formatServiceDay(value: string, locale: Locale = 'es'): string {
  const date = new Date(`${value}T00:00:00`)
  return Number.isNaN(date.getTime()) ? '' : dayFormat(locale).format(date)
}

export const pluralServices = (total: number, locale: Locale = 'es'): string =>
  total === 1
    ? translate(locale, 'svc.count.one')
    : translate(locale, 'svc.count.other', {
        n: moneyFor(locale).format(total),
      })
