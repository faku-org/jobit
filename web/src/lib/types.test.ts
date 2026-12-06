import { describe, expect, test } from 'bun:test'
import { EMPTY_FILTERS, activeFilterCount, hasActiveFilters } from './types.ts'

describe('activeFilterCount', () => {
  test('sin filtros es cero y coincide con hasActiveFilters', () => {
    expect(activeFilterCount(EMPTY_FILTERS)).toBe(0)
    expect(hasActiveFilters(EMPTY_FILTERS)).toBe(false)
  })

  test('cuenta cada filtro puesto', () => {
    const filters = {
      ...EMPTY_FILTERS,
      q: 'cajero',
      department: 'Montevideo',
      noExperience: true,
    }
    expect(activeFilterCount(filters)).toBe(3)
    expect(hasActiveFilters(filters)).toBe(true)
  })
})
