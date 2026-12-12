import { describe, expect, test } from 'bun:test'
import {
  EMPTY_FILTERS,
  activeFilterCount,
  desktopHiddenFilterCount,
  hasActiveFilters,
} from './types.ts'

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

describe('desktopHiddenFilterCount', () => {
  test('lo visible de entrada no cuenta: Rubro, Departamento y Sin experiencia', () => {
    const filters = {
      ...EMPTY_FILTERS,
      category: 'ventas',
      department: 'Montevideo',
      noExperience: true,
    }
    expect(desktopHiddenFilterCount(filters)).toBe(0)
  })

  test('cuenta lo que queda detrás de Más filtros', () => {
    const filters = {
      ...EMPTY_FILTERS,
      company: 'acme',
      jobType: 'internship' as const,
      level: 'entry' as const,
      mode: 'remote' as const,
      days: 7,
    }
    expect(desktopHiddenFilterCount(filters)).toBe(5)
  })

  test('Estado solo cuenta donde se muestra', () => {
    const filters = { ...EMPTY_FILTERS, stateOnly: true, myCompanies: true }
    expect(desktopHiddenFilterCount(filters)).toBe(2)
    expect(desktopHiddenFilterCount(filters, { includeState: false })).toBe(1)
  })
})
