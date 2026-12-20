import { describe, expect, test } from 'bun:test'
import { firstJobId } from './useFirstJobId.ts'

describe('firstJobId', () => {
  test('toma el id de la primera oferta de la respuesta', () => {
    expect(firstJobId({ jobs: [{ id: 'abc123' }, { id: 'def456' }] })).toBe(
      'abc123',
    )
  })

  test('sin ofertas o con basura devuelve null y el panel usa el id de ejemplo', () => {
    expect(firstJobId({ jobs: [] })).toBeNull()
    expect(firstJobId({ jobs: [{ id: 7 }] })).toBeNull()
    expect(firstJobId({ jobs: [{ id: '' }] })).toBeNull()
    expect(firstJobId({})).toBeNull()
    expect(firstJobId(null)).toBeNull()
  })
})
