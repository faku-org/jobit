import { describe, expect, test } from 'bun:test'
import type { Facet } from './types.ts'
import { EMPTY_PROFILE, type Profile } from './profile.ts'
import { DEPARTMENT_NAMES, EMPTY_RESUME } from './resume.ts'
import {
  departmentKey,
  detectDepartments,
  detectRubros,
  neighboursOf,
  rankDepartments,
  splitDepartments,
  splitRubros,
} from './detect.ts'

const withCourses = (
  courses: string[],
): Pick<Profile, 'degrees' | 'courses' | 'skills'> => ({
  ...EMPTY_PROFILE,
  courses,
})

const facet = (value: string, count = 1): Facet => ({
  value,
  label: value,
  count,
})

describe('detectRubros', () => {
  test('sin ninguna señal no sugiere nada', () => {
    expect(detectRubros(EMPTY_PROFILE, EMPTY_RESUME)).toEqual([])
  })

  test('cursos de programación van a tecnología primero', () => {
    const scores = detectRubros(
      withCourses(['programacion-web', 'python']),
      EMPTY_RESUME,
    )
    expect(scores[0]?.slug).toBe('tecnologia')
    expect(scores[0]?.score).toBeGreaterThan(0)
  })

  test('el puesto buscado suma más que un curso suelto', () => {
    const scores = detectRubros(withCourses(['excel-basico']), {
      ...EMPTY_RESUME,
      role: 'Cajero',
    })
    const slugs = scores.map((entry) => entry.slug)
    expect(slugs).toContain('ventas')
    expect(scores.every((entry) => entry.score > 0)).toBe(true)
  })

  test('las habilidades sumadas a mano cuentan con el guion cambiado por espacio', () => {
    const scores = detectRubros(
      { ...EMPTY_PROFILE, skills: ['marketing digital'] },
      EMPTY_RESUME,
    )
    expect(scores.some((entry) => entry.slug === 'marketing')).toBe(true)
  })

  test('ordena por puntaje de mayor a menor', () => {
    const scores = detectRubros(
      withCourses(['programacion-web', 'python', 'marketing-digital']),
      { ...EMPTY_RESUME, role: 'desarrollador' },
    )
    for (let index = 1; index < scores.length; index += 1) {
      expect(scores[index - 1]!.score).toBeGreaterThanOrEqual(
        scores[index]!.score,
      )
    }
  })
})

describe('vecinos de departamento', () => {
  test('todos los departamentos están y la relación es simétrica', () => {
    for (const name of DEPARTMENT_NAMES) {
      const near = neighboursOf(name)
      expect(near.length).toBeGreaterThan(0)
      for (const other of near) {
        expect(neighboursOf(other)).toContain(name)
      }
    }
  })

  test('Montevideo sólo toca a Canelones y San José por tierra', () => {
    expect(neighboursOf('Montevideo').sort()).toEqual(
      ['Canelones', 'San José'].sort(),
    )
  })

  test('sin departamento no hay orden que aplicar', () => {
    expect(detectDepartments(EMPTY_RESUME)).toEqual([])
    expect(detectDepartments({ department: 'Atlantis' })).toEqual([])
  })

  test('el departamento de la persona va primero, después sus vecinos', () => {
    const order = detectDepartments({ department: 'Salto' })
    expect(order[0]).toBe('Salto')
    expect(order.slice(1)).toEqual(neighboursOf('Salto'))
  })
})

describe('rankDepartments', () => {
  test('pone el departamento de la persona y sus vecinos delante', () => {
    const facets = [
      facet('Montevideo', 700),
      facet('Artigas', 3),
      facet('Salto, litoral', 40),
      facet('Rivera', 2),
    ]
    const ranked = rankDepartments(facets, { department: 'Salto' }).map(
      (entry) => entry.value,
    )
    /** Salto, después su vecino Artigas; Montevideo y Rivera siguen como venían. */
    expect(ranked).toEqual([
      'Salto, litoral',
      'Artigas',
      'Montevideo',
      'Rivera',
    ])
  })

  test('sin departamento deja el orden original', () => {
    const facets = [facet('Montevideo'), facet('Salto')]
    expect(rankDepartments(facets, EMPTY_RESUME)).toEqual(facets)
  })

  test('departmentKey saca el texto después de la coma y los acentos', () => {
    expect(departmentKey('Salto, litoral')).toBe('salto')
    expect(departmentKey('Paysandú')).toBe('paysandu')
  })
})

describe('splitRubros', () => {
  test('separa los detectados en su orden de puntaje', () => {
    const facets = [
      facet('ventas', 9),
      facet('tecnologia', 5),
      facet('salud', 4),
    ]
    const { detected, rest } = splitRubros(facets, [
      { slug: 'tecnologia', score: 5 },
      { slug: 'ventas', score: 2 },
    ])
    expect(detected.map((entry) => entry.value)).toEqual([
      'tecnologia',
      'ventas',
    ])
    expect(rest.map((entry) => entry.value)).toEqual(['salud'])
  })

  test('un slug sin faceta se saltea', () => {
    const { detected, rest } = splitRubros(
      [facet('salud')],
      [{ slug: 'tecnologia', score: 5 }],
    )
    expect(detected).toEqual([])
    expect(rest.map((entry) => entry.value)).toEqual(['salud'])
  })
})

describe('splitDepartments', () => {
  test('separa el departamento de la persona y sus vecinos del resto', () => {
    const facets = [facet('Montevideo'), facet('Artigas'), facet('Salto')]
    const { detected, rest } = splitDepartments(facets, { department: 'Salto' })
    expect(detected.map((entry) => entry.value)).toEqual(['Salto', 'Artigas'])
    expect(rest.map((entry) => entry.value)).toEqual(['Montevideo'])
  })

  test('sin departamento no detecta ninguna zona', () => {
    const facets = [facet('Montevideo')]
    expect(splitDepartments(facets, EMPTY_RESUME)).toEqual({
      detected: [],
      rest: facets,
    })
  })
})
