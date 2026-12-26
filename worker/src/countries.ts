/**
 * Configuración de país de una instancia de JobIt.
 *
 * Hoy el producto es de Uruguay y el valor por defecto es `UY`, así que sin
 * variables de entorno nada cambia. `JOBIT_COUNTRY` elige el país activo y
 * `JOBIT_COUNTRIES` la lista permitida (separada por comas); el país activo
 * siempre queda dentro de la lista. Los códigos son ISO 3166-1 alfa-2 en
 * mayúsculas.
 *
 * Las fuentes de Uruguay siguen siendo las únicas con scraper propio; las de
 * búsqueda por país (Treg, JSearch) leen este valor. Ver
 * `docs/estado-y-expansion.md` para lo que falta del modo internacional.
 */
export type CountryCode = string

export const DEFAULT_COUNTRY: CountryCode = 'UY'

export interface CountryConfig {
  /** País activo de esta instancia. */
  country: CountryCode
  /** Países que acepta la instancia (el activo siempre está). */
  countries: CountryCode[]
}

/** Nombres para armar consultas y reconocer ubicaciones en texto libre. */
const COUNTRY_NAMES: Record<CountryCode, string[]> = {
  UY: ['Uruguay'],
  AR: ['Argentina'],
  BO: ['Bolivia'],
  BR: ['Brasil', 'Brazil'],
  CL: ['Chile'],
  CO: ['Colombia'],
  CR: ['Costa Rica'],
  DO: ['República Dominicana', 'Dominican Republic'],
  EC: ['Ecuador'],
  ES: ['España', 'Spain'],
  GT: ['Guatemala'],
  HN: ['Honduras'],
  MX: ['México', 'Mexico'],
  NI: ['Nicaragua'],
  PA: ['Panamá', 'Panama'],
  PE: ['Perú', 'Peru'],
  PY: ['Paraguay'],
  SV: ['El Salvador'],
  US: ['Estados Unidos', 'United States', 'USA'],
  VE: ['Venezuela'],
}

const CURRENCIES: Record<CountryCode, string> = {
  UY: 'UYU',
  AR: 'ARS',
  BO: 'BOB',
  BR: 'BRL',
  CL: 'CLP',
  CO: 'COP',
  CR: 'CRC',
  DO: 'DOP',
  EC: 'USD',
  ES: 'EUR',
  GT: 'GTQ',
  HN: 'HNL',
  MX: 'MXN',
  NI: 'NIO',
  PA: 'PAB',
  PE: 'PEN',
  PY: 'PYG',
  SV: 'USD',
  US: 'USD',
  VE: 'VES',
}

/** Moneda por defecto de un país cuando la fuente no la publica. */
export function currencyOf(code: CountryCode): string {
  return CURRENCIES[code.toUpperCase()] ?? 'USD'
}

/** Un código ISO de dos letras, en mayúsculas, o null si no lo es. */
export function parseCountry(value: unknown): CountryCode | null {
  if (typeof value !== 'string') return null
  const code = value.trim().toUpperCase()
  return /^[A-Z]{2}$/.test(code) ? code : null
}

/** Cómo se llama el país para una consulta o un texto: UY → Uruguay. */
export function countryName(code: CountryCode): string {
  return COUNTRY_NAMES[code.toUpperCase()]?.[0] ?? code.toUpperCase()
}

/** Lee `JOBIT_COUNTRY` (activo) y `JOBIT_COUNTRIES` (lista permitida). */
export function readCountryConfig(
  env: Record<string, string | undefined> = process.env,
): CountryConfig {
  const country = parseCountry(env.JOBIT_COUNTRY) ?? DEFAULT_COUNTRY
  const listed = (env.JOBIT_COUNTRIES ?? '')
    .split(',')
    .map(parseCountry)
    .filter((code): code is CountryCode => code !== null)
  const countries = [...new Set(listed)]
  if (!countries.includes(country)) countries.unshift(country)
  return { country, countries }
}

/** ¿La lista permitida cubre este país? */
export function isAllowedCountry(
  config: Pick<CountryConfig, 'countries'>,
  country: string,
): boolean {
  const code = parseCountry(country)
  return code !== null && config.countries.includes(code)
}

/** ¿El texto libre de una ubicación nombra ese país (nombre o código)? */
export function mentionsCountry(
  location: string,
  country: CountryCode,
): boolean {
  const code = country.toUpperCase()
  const haystack = location
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
  if (!haystack.trim()) return false
  if (new RegExp(`\\b${code.toLowerCase()}\\b`).test(haystack)) return true
  return (COUNTRY_NAMES[code] ?? []).some((name) => {
    const folded = name
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
    return new RegExp(`\\b${folded}\\b`).test(haystack)
  })
}
