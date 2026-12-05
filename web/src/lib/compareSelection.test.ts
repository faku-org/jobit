import { describe, expect, test } from 'bun:test'
import {
  canCompare,
  isCompareLimitReached,
  orderCompareSelection,
  toggleCompareSelection,
} from './compareSelection.ts'

describe('toggleCompareSelection', () => {
  test('agrega y quita una oferta', () => {
    const picked = toggleCompareSelection([], 'a')
    expect(picked).toEqual(['a'])
    expect(toggleCompareSelection(picked, 'a')).toEqual([])
  })

  test('no pasa del límite y deja la selección como estaba', () => {
    const full = ['a', 'b', 'c', 'd']
    expect(toggleCompareSelection(full, 'e')).toEqual(full)
    expect(toggleCompareSelection(full, 'e', 4)).toEqual(full)
  })

  test('quitar una oferta siempre funciona, aunque la lista esté llena', () => {
    expect(toggleCompareSelection(['a', 'b', 'c', 'd'], 'b')).toEqual([
      'a',
      'c',
      'd',
    ])
  })

  test('no muta la selección que recibe', () => {
    const selected = ['a']
    toggleCompareSelection(selected, 'b')
    expect(selected).toEqual(['a'])
  })
})

describe('canCompare and the limit', () => {
  test('hace falta un par para comparar', () => {
    expect(canCompare([])).toBe(false)
    expect(canCompare(['a'])).toBe(false)
    expect(canCompare(['a', 'b'])).toBe(true)
  })

  test('el límite se alcanza en 4 por defecto', () => {
    expect(isCompareLimitReached(['a', 'b', 'c'])).toBe(false)
    expect(isCompareLimitReached(['a', 'b', 'c', 'd'])).toBe(true)
  })
})

describe('orderCompareSelection', () => {
  test('sigue el orden de Guardadas y descarta lo que ya no está guardado', () => {
    expect(orderCompareSelection(['a', 'b', 'c'], ['c', 'x', 'a'])).toEqual([
      'a',
      'c',
    ])
  })
})
