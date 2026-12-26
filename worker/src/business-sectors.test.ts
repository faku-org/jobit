import { describe, expect, test } from 'bun:test'
import {
  SECTORS,
  SECTOR_TOTAL,
  SECTOR_YEAR,
  SECTOR_YEARS,
  companiesNow,
  isIndexableSector,
  sectorBySlug,
} from './business-sectors.ts'
import { CATEGORIES } from './categories.ts'

/** Lo que el INE cuenta y la lista deja afuera: secciones O, T y U. */
const LEFT_OUT = { companies: 90 + 683 + 620, people: 8_681 + 2_162 + 648 }

const sum = (values: readonly number[]): number =>
  values.reduce((total, value) => total + value, 0)

describe('sectores', () => {
  test('la suma da el total que publica el INE', () => {
    expect(sum(SECTORS.map(companiesNow)) + LEFT_OUT.companies).toBe(
      companiesNow(SECTOR_TOTAL),
    )
    expect(sum(SECTORS.map((sector) => sector.people)) + LEFT_OUT.people).toBe(
      SECTOR_TOTAL.people,
    )
  })

  test('cada sector cierra con sus actividades y tiene la serie entera', () => {
    expect(SECTOR_YEARS.at(-1)).toBe(SECTOR_YEAR)
    for (const sector of SECTORS) {
      const { slug, activities } = sector
      expect(sector.companies, slug).toHaveLength(SECTOR_YEARS.length)
      expect(sum(activities.map((row) => row.companies)), slug).toBe(
        companiesNow(sector),
      )
      expect(sum(activities.map((row) => row.people)), slug).toBe(sector.people)
    }
  })

  test('las direcciones son únicas y los rubros existen', () => {
    const slugs = SECTORS.map((sector) => sector.slug)
    expect(new Set(slugs).size).toBe(slugs.length)
    const rubros: string[] = CATEGORIES.map((category) => category.slug)
    for (const { slug, rubro } of SECTORS) {
      expect(slug).toMatch(/^[a-z-]+$/)
      if (rubro !== null) expect(rubros).toContain(rubro)
    }
  })

  test('un sector con pocos datos no se ofrece a los buscadores', () => {
    const indexable = (slug: string) => {
      const sector = sectorBySlug(slug)
      return sector ? isIndexableSector(sector) : null
    }
    expect(indexable('comercio')).toBe(true)
    expect(indexable('ensenanza')).toBe(true)
    expect(indexable('energia')).toBe(false)
    expect(indexable('inmobiliarias')).toBe(false)
    expect(indexable('no-existe')).toBeNull()
  })
})
