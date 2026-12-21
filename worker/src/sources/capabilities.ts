import type { SourceId } from '../types.ts'
import { DEFAULT_COUNTRY, parseCountry } from '../countries.ts'

/**
 * Qué cubre cada fuente y si sirve fuera del país para el que se escribió su
 * scraper. Es la misma tabla para el worker, la API y la web: así el panel de
 * fuentes puede filtrar y anotar sin adivinar.
 *
 * `anyCountry` significa que la fuente busca por país (Treg, JSearch) y acepta
 * el país configurado sin tocar el scraper. Las demás tienen scraper propio de
 * Uruguay y se omiten limpiamente cuando el país activo es otro.
 */
export interface SourceCapability {
  /** Países donde el scraper propio opera hoy; `'any'` = búsqueda por país. */
  countries: readonly string[] | 'any'
  /** Acepta cualquier país configurado (búsqueda por país). */
  anyCountry: boolean
  /** Necesita una clave de la persona (fuente por API / BYOK). */
  keyed: boolean
}

export const SOURCE_CAPABILITIES: Record<SourceId | 'jobit', SourceCapability> =
  {
    buscojobs: { countries: ['UY'], anyCountry: false, keyed: false },
    gallito: { countries: ['UY'], anyCountry: false, keyed: false },
    uruguayconcursa: { countries: ['UY'], anyCountry: false, keyed: false },
    empleo: { countries: ['UY'], anyCountry: false, keyed: false },
    computrabajo: { countries: ['UY'], anyCountry: false, keyed: false },
    randstad: { countries: ['UY'], anyCountry: false, keyed: false },
    treg: { countries: 'any', anyCountry: true, keyed: true },
    jsearch: { countries: 'any', anyCountry: true, keyed: true },
    /** El descubrimiento (Exa) y el filtro por departamento son de Uruguay. */
    sitio_propio: { countries: ['UY'], anyCountry: false, keyed: false },
    /** Ofertas publicadas directamente en JobIt: no dependen del país. */
    jobit: { countries: 'any', anyCountry: true, keyed: false },
  }

/** ¿La fuente opera en el país dado? Desconocidas no cubren ninguno. */
export function sourceCoversCountry(id: string, country: string): boolean {
  const capability = (
    SOURCE_CAPABILITIES as Record<string, SourceCapability | undefined>
  )[id]
  if (!capability) return false
  if (capability.anyCountry) return true
  const code = parseCountry(country) ?? DEFAULT_COUNTRY
  return capability.countries !== 'any' && capability.countries.includes(code)
}

/** Países que cubre una fuente, para mostrar en el panel. */
export function coveredCountries(id: string): readonly string[] | 'any' {
  const capability = (
    SOURCE_CAPABILITIES as Record<string, SourceCapability | undefined>
  )[id]
  if (!capability) return []
  return capability.anyCountry ? 'any' : capability.countries
}
