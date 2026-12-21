import { type CountryConfig, readCountryConfig } from '../countries.ts'
import type { Source, SourceId } from '../types.ts'
import { buscojobs } from './buscojobs.ts'
import { sourceCoversCountry } from './capabilities.ts'
import { computrabajo } from './computrabajo.ts'
import { empleo } from './empleo.ts'
import { gallito } from './gallito.ts'
import { jsearch, jsearchEnabled } from './jsearch.ts'
import { randstad } from './randstad.ts'
import { sitioPropio, sitioPropioEnabled } from './sitio-propio.ts'
import { treg, tregEnabled } from './treg.ts'
import { uruguayconcursa } from './uruguayconcursa.ts'

export interface SourceSelection extends CountryConfig {
  /** Fuentes que corren en el país configurado. */
  sources: Source[]
  /** Fuentes que se omitieron porque su scraper es de otro país. */
  skipped: SourceId[]
}

/**
 * Elige las fuentes de la corrida según `JOBIT_COUNTRY` y las variables que
 * encienden cada integración. Sin configuración el resultado es el de siempre:
 * las fuentes uruguayas activas y Treg/JSearch/sitio propio apagados hasta que
 * su variable los prenda. Con otro país, las fuentes con scraper uruguayo se
 * omiten limpiamente en vez de traer ofertas que no corresponden.
 */
export function selectSources(
  env: Record<string, string | undefined> = process.env,
): SourceSelection {
  const config = readCountryConfig(env)
  const candidates: Source[] = [
    buscojobs,
    uruguayconcursa,
    empleo,
    computrabajo,
    gallito,
    randstad,
    ...(tregEnabled(env) ? [treg] : []),
    ...(jsearchEnabled(env) ? [jsearch] : []),
    ...(sitioPropioEnabled(env) ? [sitioPropio] : []),
  ]
  const sources: Source[] = []
  const skipped: SourceId[] = []
  for (const source of candidates) {
    if (sourceCoversCountry(source.id, config.country)) sources.push(source)
    else skipped.push(source.id)
  }
  return { ...config, sources, skipped }
}
