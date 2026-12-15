import { describe, expect, test } from 'bun:test'
import type { AdminFeedback } from './api.ts'
import { feedbackGroupKey, groupFeedback } from './feedbackGroups.ts'

const item = (over: Partial<AdminFeedback> = {}): AdminFeedback => ({
  id: 'f1',
  kind: 'bug',
  message: 'El botón no hace nada',
  contact: '',
  url: 'http://localhost:5173/?job=1',
  selector: '',
  element: '',
  role: '',
  tag: '',
  text: '',
  rect: '',
  status: 'open',
  created_at: '2026-12-15T10:00:00.000Z',
  user_id: null,
  context: {},
  screenshot_url: null,
  comments: [],
  user: null,
  ...over,
})

describe('groupFeedback', () => {
  test('agrupa mismo mensaje y URL aunque cambien mayúsculas o espacios', () => {
    const a = item({ id: 'a', created_at: '2026-12-15T10:00:00.000Z' })
    const b = item({
      id: 'b',
      message: '  el botón   no hace nada ',
      url: 'HTTP://LOCALHOST:5173/?job=1',
      created_at: '2026-12-15T11:00:00.000Z',
    })
    const groups = groupFeedback([a, b])
    expect(groups).toHaveLength(1)
    expect(groups[0]?.count).toBe(2)
    expect(groups[0]?.items.map((entry) => entry.id)).toEqual(['b', 'a'])
    expect(groups[0]?.latest.id).toBe('b')
  })

  test('separa páginas distintas y ordena por el reporte más reciente', () => {
    const old = item({
      id: 'old',
      url: 'http://localhost:5173/a',
      created_at: '2026-12-15T09:00:00.000Z',
    })
    const fresh = item({
      id: 'fresh',
      url: 'http://localhost:5173/b',
      created_at: '2026-12-15T12:00:00.000Z',
    })
    const groups = groupFeedback([old, fresh])
    expect(groups.map((group) => group.latest.id)).toEqual(['fresh', 'old'])
  })

  test('un grupo queda abierto si alguno de sus reportes sigue abierto', () => {
    const resolved = item({
      id: 'r',
      status: 'resolved',
      created_at: '2026-12-15T10:00:00.000Z',
    })
    const reopened = item({
      id: 'o',
      status: 'open',
      created_at: '2026-12-15T11:00:00.000Z',
    })
    expect(groupFeedback([resolved, reopened])[0]?.status).toBe('open')
    expect(groupFeedback([resolved])[0]?.status).toBe('resolved')
  })

  test('el estado del grupo prioriza el más activo', () => {
    const dismissed = item({ id: 'd', status: 'dismissed' })
    const progress = item({ id: 'p', status: 'in_progress' })
    expect(groupFeedback([dismissed, progress])[0]?.status).toBe('in_progress')
  })

  test('la clave ignora mayúsculas y espacios sobrantes', () => {
    expect(feedbackGroupKey(item())).toBe(
      feedbackGroupKey(
        item({
          message: '  EL BOTÓN NO HACE NADA ',
          url: ' HTTP://LOCALHOST:5173/?JOB=1 '.trim(),
        }),
      ),
    )
  })
})
