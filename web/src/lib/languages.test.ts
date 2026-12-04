import { describe, expect, test } from 'bun:test'
import { COURSES } from './catalog.ts'
import {
  COURSE_LANGUAGES,
  addedCourses,
  bridgeCourses,
  languageOfCourse,
} from './languages.ts'
import { EMPTY_RESUME, MAX_LANGUAGES, type Resume } from './resume.ts'

const withLanguages = (languages: Resume['languages']): Resume => ({
  ...EMPTY_RESUME,
  languages,
})

describe('languageOfCourse', () => {
  test('un curso de inglés da el nivel que dice su id', () => {
    expect(languageOfCourse('ingles-intermedio')).toEqual({
      name: 'Inglés',
      level: 'intermediate',
    })
    expect(languageOfCourse('ingles-basico')?.level).toBe('basic')
    expect(languageOfCourse('ingles-avanzado')?.level).toBe('advanced')
  })

  test('los cursos sin nivel entran como básico', () => {
    expect(languageOfCourse('portugues')).toEqual({
      name: 'Portugués',
      level: 'basic',
    })
  })

  test('un curso que no es de idiomas no da nada', () => {
    expect(languageOfCourse('excel-basico')).toBeNull()
    expect(languageOfCourse('no-existe')).toBeNull()
  })

  test('cada curso mapeado existe en el catálogo y es del grupo Idiomas', () => {
    for (const courseId of Object.keys(COURSE_LANGUAGES)) {
      const entry = COURSES.find((course) => course.id === courseId)
      expect(entry?.group).toBe('Idiomas')
    }
  })
})

describe('bridgeCourses', () => {
  test('agrega el idioma de un curso que no estaba en el CV', () => {
    const resume = bridgeCourses(EMPTY_RESUME, ['ingles-intermedio'])
    expect(resume.languages).toEqual([
      { name: 'Inglés', level: 'intermediate' },
    ])
  })

  test('no pisa un nivel que la persona ya cargó', () => {
    const current = withLanguages([{ name: 'inglés', level: 'native' }])
    const resume = bridgeCourses(current, ['ingles-basico'])
    expect(resume.languages).toEqual([{ name: 'inglés', level: 'native' }])
    expect(resume).toBe(current)
  })

  test('es idempotente', () => {
    const once = bridgeCourses(EMPTY_RESUME, ['ingles-avanzado', 'portugues'])
    const twice = bridgeCourses(once, ['ingles-avanzado', 'portugues'])
    expect(twice.languages).toEqual(once.languages)
    expect(twice).toBe(once)
  })

  test('ignora cursos repetidos en la misma tanda', () => {
    const resume = bridgeCourses(EMPTY_RESUME, [
      'ingles-basico',
      'ingles-intermedio',
    ])
    expect(resume.languages).toEqual([{ name: 'Inglés', level: 'basic' }])
  })

  test('respeta el máximo de idiomas', () => {
    const full = Array.from({ length: MAX_LANGUAGES }, (_, index) => ({
      name: `Idioma ${index}`,
      level: 'basic' as const,
    }))
    const resume = bridgeCourses(withLanguages(full), ['portugues'])
    expect(resume.languages).toHaveLength(MAX_LANGUAGES)
    expect(resume.languages.some((l) => l.name === 'Portugués')).toBe(false)
  })

  test('sin cursos de idiomas devuelve el mismo objeto', () => {
    expect(bridgeCourses(EMPTY_RESUME, ['excel-basico'])).toBe(EMPTY_RESUME)
  })
})

describe('addedCourses', () => {
  test('sólo devuelve los cursos nuevos', () => {
    expect(
      addedCourses(['excel-basico'], ['excel-basico', 'ingles-basico']),
    ).toEqual(['ingles-basico'])
  })

  test('quitar un curso no agrega nada', () => {
    expect(addedCourses(['ingles-basico'], [])).toEqual([])
  })
})
