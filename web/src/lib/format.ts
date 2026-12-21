import { EDUCATION_KEY, type EducationLevel } from './education.ts'
import { type Locale, type MessageKey, htmlLang, translate } from './i18n.ts'
import type {
  ApplicationStatus,
  JobType,
  Level,
  Remote,
  Salary,
} from './types.ts'

const DAY_MS = 86_400_000

/** Los nombres de los valores cerrados de una oferta salen del paquete
 * compartido: la exportación del mercado los escribe desde la API y tienen que
 * decir lo mismo que la pantalla. */
export {
  JOB_TYPE_LABEL,
  LEVEL_LABEL,
  SOURCE_LABEL,
  WORK_MODE_LABEL,
} from '@jobit/worker/labels'

/**
 * Los mismos valores cerrados, por clave del diccionario (las que ya usa el
 * onboarding para el perfil): el idioma es de la pantalla, el dato guardado en
 * la oferta no cambia.
 */
export const JOB_TYPE_KEY: Record<JobType, MessageKey> = {
  full_time: 'onboarding.jobType.full',
  part_time: 'onboarding.jobType.part',
  internship: 'onboarding.jobType.internship',
}

export const LEVEL_KEY: Record<Level, MessageKey> = {
  entry: 'onboarding.level.entry',
  mid: 'onboarding.level.mid',
  senior: 'onboarding.level.senior',
}

export const WORK_MODE_KEY: Record<Remote | 'onsite', MessageKey> = {
  onsite: 'onboarding.mode.onsite',
  remote: 'onboarding.mode.remote',
  hybrid: 'onboarding.mode.hybrid',
}

export { EDUCATION_KEY, type EducationLevel }

/** Este no: el seguimiento de una postulación solo existe en el navegador. */
export const APPLICATION_STATUS_KEY: Record<ApplicationStatus, MessageKey> = {
  applied: 'status.applied',
  interview: 'status.interview',
  closed: 'status.closed',
}

export const applicationStatusLabel = (
  status: ApplicationStatus,
  locale: Locale = 'es',
): string => translate(locale, APPLICATION_STATUS_KEY[status])

/** "hoy", "ayer", "hace 5 días", "hace 3 semanas". */
export function relativeDate(
  iso: string,
  locale: Locale = 'es',
  now: number = Date.now(),
): string {
  const posted = Date.parse(iso)
  if (Number.isNaN(posted)) return ''

  const days = Math.max(Math.floor((now - posted) / DAY_MS), 0)
  if (days === 0) return translate(locale, 'dates.today')
  if (days === 1) return translate(locale, 'dates.yesterday')
  if (days < 7) return translate(locale, 'dates.daysAgo', { n: days })

  const weeks = Math.floor(days / 7)
  if (weeks === 1) return translate(locale, 'dates.weekAgo')
  if (days < 30) return translate(locale, 'dates.weeksAgo', { n: weeks })

  const months = Math.floor(days / 30)
  return months === 1
    ? translate(locale, 'dates.monthAgo')
    : translate(locale, 'dates.monthsAgo', { n: months })
}

/** Armar un formateador cuesta más que usarlo, y una tarjeta pide varios: se
 * arman una vez por idioma y se reusan. */
const CACHE = new Map<string, unknown>()

const memo = <T>(key: string, make: () => T): T => {
  const cached = CACHE.get(key)
  if (cached !== undefined) return cached as T
  const value = make()
  CACHE.set(key, value)
  return value
}

const dateFormat = (
  locale: Locale,
  kind: string,
  options: Intl.DateTimeFormatOptions,
): Intl.DateTimeFormat =>
  memo(`date:${kind}:${locale}`, () => {
    return new Intl.DateTimeFormat(htmlLang(locale), options)
  })

const numberFormat = (locale: Locale, digits: number): Intl.NumberFormat =>
  memo(`number:${locale}:${digits}`, () => {
    return new Intl.NumberFormat(htmlLang(locale), {
      maximumFractionDigits: digits,
    })
  })

export function formatScrapedAt(iso: string, locale: Locale = 'es'): string {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return ''
  return dateFormat(locale, 'stamp', {
    day: 'numeric',
    month: 'long',
    hour: '2-digit',
    minute: '2-digit',
    // Cada motor de Intl elige su reloj por defecto (1.4.x usa 12 h y 1.5 usa 24 h).
    hour12: true,
  }).format(date)
}

/**
 * Cierra una frase con un solo punto. Las fechas de Intl ya terminan en punto
 * ("... a las 03:30 p. m."), así que agregar el punto de la oración encima
 * duplicaba el cierre ("p. m.."). Una cadena vacía (fecha inválida) queda vacía.
 */
export function withFinalPeriod(text: string): string {
  const value = text.trim()
  if (!value) return value
  if (/[.!?…]$/.test(value)) return value.replace(/\.{2,}$/, '.')
  return `${value}.`
}

export function formatSalary(
  salary: Salary | null,
  locale: Locale = 'es',
): string | null {
  if (!salary) return null
  const symbol = salary.currency === 'USD' ? 'US$' : '$'
  const money = numberFormat(locale, 0)
  if (salary.min && salary.max) {
    return translate(locale, 'salary.range', {
      symbol,
      min: money.format(salary.min),
      max: money.format(salary.max),
    })
  }
  const single = salary.min ?? salary.max
  return single ? `${symbol} ${money.format(single)}` : null
}

/** Un monto en pesos: "$ 24.120", y con el signo adelante cuando es un
 * descuento. Sin idioma cae al español, como el resto del módulo. */
export function formatPesos(value: number, locale: Locale = 'es'): string {
  const sign = value < 0 ? '−' : ''
  return `${sign}$ ${numberFormat(locale, 0).format(Math.abs(value))}`
}

export function formatLocation(
  city: string | null,
  department: string | null,
): string {
  if (city && department && city !== department) return `${city}, ${department}`
  return city ?? department ?? 'Uruguay'
}

/** "martes 1 de diciembre · 15:30" para un día `YYYY-MM-DD` y una hora `HH:MM`
 * que no pasan por zona horaria: son los que escribió la persona. */
export function formatInterviewWhen(
  date: string,
  time: string,
  locale: Locale = 'es',
): string {
  const [year = 0, month = 1, dayOfMonth = 1] = date.split('-').map(Number)
  const when = new Date(year, month - 1, dayOfMonth)
  if (Number.isNaN(when.getTime())) return time
  const format = dateFormat(locale, 'interview', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  })
  return `${format.format(when)} · ${time}`
}

/** "el 3 de setiembre". */
export function formatDay(iso: string, locale: Locale = 'es'): string {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return ''
  return dateFormat(locale, 'day', {
    day: 'numeric',
    month: 'long',
  }).format(date)
}

/** "cierra hoy", "cierra mañana", "cierra en 5 días", "cerrada". */
export function closesIn(
  iso: string | null,
  locale: Locale = 'es',
  now: number = Date.now(),
): string | null {
  if (!iso) return null
  const closes = Date.parse(iso)
  if (Number.isNaN(closes)) return null

  const days = Math.ceil((closes - now) / DAY_MS)
  if (days < 0) return translate(locale, 'dates.closed')
  if (days === 0) return translate(locale, 'dates.closesToday')
  if (days === 1) return translate(locale, 'dates.closesTomorrow')
  if (days < 30) return translate(locale, 'dates.closesInDays', { n: days })

  return translate(locale, 'dates.closesOn', { date: formatDay(iso, locale) })
}

/**
 * El día calendario que nombra un ISO, sin mirar la zona horaria: el worker
 * emite la apertura como medianoche UTC (`2027-01-26T00:00:00.000Z`), que en
 * Uruguay es la noche anterior, pero el aviso abre el 26.
 */
const calendarDay = (iso: string): { day: Date; year: number } | null => {
  const match = iso.match(/^(\d{4})-(\d{2})-(\d{2})/)
  if (!match?.[1] || !match[2] || !match[3]) return null
  const year = Number(match[1])
  const day = new Date(Date.UTC(year, Number(match[2]) - 1, Number(match[3])))
  return Number.isNaN(day.getTime()) ? null : { day, year }
}

const formatCalendarDay = (
  iso: string,
  locale: Locale,
  withYear: boolean,
): string => {
  const parsed = calendarDay(iso)
  if (!parsed) return ''
  return dateFormat(locale, withYear ? 'openDayYear' : 'openDay', {
    day: 'numeric',
    month: 'long',
    ...(withYear ? { year: 'numeric' as const } : {}),
    timeZone: 'UTC',
  }).format(parsed.day)
}

/** True when the source says applications have not opened yet. */
export function isNotYetOpen(
  iso: string | null | undefined,
  now: number = Date.now(),
): boolean {
  if (!iso) return false
  const opens = openingInstant(iso)
  return !Number.isNaN(opens) && opens > now
}

/**
 * La fuente da el día de apertura como medianoche UTC (`2027-01-26T00:00Z`),
 * pero el día es de Uruguay: abre a las 00:00 de acá, que son las 03:00 UTC.
 * Leído tal cual, el llamado figuraba abierto desde las 21 h del día anterior.
 * Uruguay no tiene horario de verano desde 2015, así que el desfase es fijo.
 */
export function openingInstant(iso: string): number {
  const day = iso.match(/^(\d{4}-\d{2}-\d{2})(?:T00:00(?::00(?:\.000)?)?Z)?$/)
  return day ? Date.parse(`${day[1]}T00:00:00-03:00`) : Date.parse(iso)
}

/**
 * "Abre el 26 de enero", con el año cuando la apertura no es este año
 * ("Abre el 26 de enero de 2027"). Null cuando ya abrió o no hay fecha.
 */
export function opensOn(
  iso: string | null | undefined,
  locale: Locale = 'es',
  now: number = Date.now(),
): string | null {
  if (!iso || !isNotYetOpen(iso, now)) return null
  const parsed = calendarDay(iso)
  if (!parsed) return null
  const withYear = parsed.year !== new Date(now).getUTCFullYear()
  return translate(locale, 'dates.opensOn', {
    date: formatCalendarDay(iso, locale, withYear),
  })
}

/** Si el aviso cierra hoy, mañana o ya cerró: el chip se marca. */
export function closingSoon(
  iso: string | null,
  now: number = Date.now(),
): boolean {
  if (!iso) return false
  const closes = Date.parse(iso)
  if (Number.isNaN(closes)) return false
  return Math.ceil((closes - now) / DAY_MS) <= 1
}

export const pluralOffers = (total: number, locale: Locale = 'es'): string =>
  total === 1
    ? translate(locale, 'dates.offers.one')
    : translate(locale, 'dates.offers.other', {
        n: numberFormat(locale, 20).format(total),
      })
