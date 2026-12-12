import { describe, expect, test } from 'bun:test'
import { jobsQueryKey } from './api.ts'
import { DEFAULT_PRIVACY, privacyOf } from './privacy.ts'
import { EMPTY_PROFILE } from './profile.ts'
import { type BoardContext, jobsQuery, keepListView } from './query.ts'
import { toRanking } from './ranking.ts'
import { EMPTY_FILTERS, EMPTY_PREFERENCES, STATE_SOURCE } from './types.ts'

const context = (overrides: Partial<BoardContext> = {}): BoardContext => ({
  filters: EMPTY_FILTERS,
  preferences: EMPTY_PREFERENCES,
  ranking: toRanking(EMPTY_PREFERENCES, EMPTY_PROFILE),
  savedIds: [],
  discardedIds: [],
  sources: [],
  myCompanies: [],
  similarOnly: false,
  reviewing: false,
  privacy: privacyOf(DEFAULT_PRIVACY, EMPTY_PROFILE),
  ...overrides,
})

const wanting = { ...EMPTY_PREFERENCES, categories: ['tecnologia'] }

describe('jobsQuery', () => {
  test('el orden por calce sale del perfil y de lo que se quiere', () => {
    const query = jobsQuery(
      'all',
      context({
        preferences: wanting,
        ranking: toRanking(wanting, EMPTY_PROFILE),
      }),
    )

    expect(query.sort).toBe('match')
    expect(query.ranking?.categories).toEqual(['tecnologia'])
  })

  test('sin nada cargado manda el orden de primer empleo', () => {
    const query = jobsQuery('all', context())

    expect(query.sort).toBe('first-job')
    expect(query.ranking).toBeUndefined()
    expect(jobsQueryKey(query)).toContain('sort=first-job')
  })

  test('el filtro Estado va a su fuente y corre contra la fecha de cierre', () => {
    const query = jobsQuery(
      'all',
      context({
        filters: { ...EMPTY_FILTERS, stateOnly: true },
        preferences: wanting,
        ranking: toRanking(wanting, EMPTY_PROFILE),
        sources: ['gallito'],
      }),
    )

    expect(query.sources).toEqual([STATE_SOURCE])
    expect(query.sort).toBe('closing')
    expect(query.ranking).toBeUndefined()
    expect(jobsQueryKey(query)).toContain('source=uruguayconcursa')
    expect(jobsQueryKey(query)).toContain('sort=closing')
  })

  test('guardadas es la lista de la persona, sin recortes ni puntaje', () => {
    const query = jobsQuery(
      'saved',
      context({
        filters: { ...EMPTY_FILTERS, category: 'ventas' },
        preferences: { ...wanting, hiddenCategories: ['salud'] },
        savedIds: ['a', 'b'],
      }),
    )

    expect(query.ids).toEqual(['a', 'b'])
    expect(query.filters.category).toBe('')
    expect(query.hiddenCategories).toBeUndefined()
    expect(query.sort).toBeUndefined()
  })

  test('una lista de guardadas vacía pide lo que no existe, no todo', () => {
    expect(jobsQuery('saved', context()).ids).toEqual(['none'])
  })

  test('la pila de descartadas se mira solo desde Ofertas', () => {
    const reviewing = context({
      discardedIds: ['x'],
      reviewing: true,
      sources: ['gallito'],
    })

    expect(jobsQuery('all', reviewing).ids).toEqual(['x'])
    /** Y sin fuente, porque una descartada puede venir de cualquier portal. */
    expect(jobsQuery('all', reviewing).sources).toBeUndefined()
    expect(jobsQuery('saved', reviewing).ids).toEqual(['none'])
    expect(
      jobsQuery('all', {
        ...reviewing,
        filters: { ...EMPTY_FILTERS, stateOnly: true },
      }).ids,
    ).toBeUndefined()
  })

  test('Estado no recorta la lista de guardadas', () => {
    const query = jobsQuery(
      'saved',
      context({
        filters: { ...EMPTY_FILTERS, stateOnly: true },
        savedIds: ['a'],
      }),
    )

    expect(query.sources).toEqual([])
    expect(query.sort).toBeUndefined()
  })
})

describe('keepListView', () => {
  test('Mercado y seguimiento no pisan la lista que se estaba mirando', () => {
    expect(keepListView('market', 'saved')).toBe('saved')
    expect(keepListView('settings', 'all')).toBe('all')
    expect(keepListView('help', 'saved')).toBe('saved')
    expect(keepListView('news', 'all')).toBe('all')
    expect(keepListView('saved', 'all')).toBe('saved')
  })
})
