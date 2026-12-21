import { describe, expect, test } from 'bun:test'
import { EMPTY_READING, type CvReading } from './cv.ts'
import {
  applyCvReading,
  CV_BEATS,
  cvBubbles,
  cvFoundCount,
  cvPreviewRows,
} from './cvImport.ts'
import { translate, type MessageKey } from './i18n.ts'
import { EMPTY_PROFILE, type Profile } from './profile.ts'
import { EMPTY_PREFERENCES, type Facet } from './types.ts'

const t = (key: MessageKey, params?: Record<string, string | number>) =>
  translate('es', key, params)

const FACETS: Facet[] = [
  { value: 'tecnologia', label: 'Tecnología', count: 10 },
  { value: 'ventas', label: 'Ventas', count: 5 },
]

const PHOTO = 'data:image/jpeg;base64,/9j/4AAQSkZJRg=='

const READING: CvReading = {
  ...EMPTY_READING,
  education: 'university',
  degrees: ['lic-informatica'],
  courses: ['ingles-avanzado'],
  experienceYears: 4,
  categories: ['tecnologia'],
  places: [{ department: 'Montevideo', label: 'Montevideo' }],
  languages: [{ name: 'Inglés', level: 'native' }],
  links: [{ kind: 'github', url: 'https://github.com/ana' }],
  characters: 120,
}

const PROFILE: Profile = {
  ...EMPTY_PROFILE,
  degrees: ['bach-generico'],
  courses: ['excel-basico'],
}

describe('cvBubbles', () => {
  test('arma una burbuja por grupo con lo que el lector encontró', () => {
    const bubbles = cvBubbles(READING, FACETS, t, { photo: PHOTO })
    expect(bubbles.map((bubble) => bubble.kind)).toEqual([
      'photo',
      'education',
      'degrees',
      'courses',
      'experience',
      'languages',
      'links',
      'places',
      'categories',
    ])
    expect(bubbles[0]?.photo).toBe(PHOTO)
    expect(bubbles[1]?.text).toBe('Nivel educativo: Universitario')
    expect(bubbles[2]?.text).toContain('Títulos: ')
    expect(bubbles[4]?.text).toBe('Experiencia: 4 años')
    expect(bubbles[5]?.text).toBe('Idiomas: Inglés, nativo')
    expect(bubbles[6]?.text).toBe('Links: github.com/ana')
    expect(bubbles[7]?.text).toBe('Zona: Montevideo')
    expect(bubbles[8]?.text).toBe('Rubros: Tecnología')
  })

  test('un CV vacío no inventa burbujas', () => {
    expect(cvBubbles(EMPTY_READING, FACETS, t)).toEqual([])
  })

  test('sin dónde guardar idiomas y links, no promete esas burbujas', () => {
    const kinds = cvBubbles(READING, FACETS, t, { withResume: false }).map(
      (bubble) => bubble.kind,
    )
    expect(kinds).not.toContain('languages')
    expect(kinds).not.toContain('links')
    expect(kinds).toContain('degrees')
  })
})

describe('applyCvReading', () => {
  test('suma lo tildado sin pisar lo que ya estaba y aplica la foto', () => {
    const result = applyCvReading(
      PROFILE,
      EMPTY_PREFERENCES,
      READING,
      new Set(),
      {
        withResume: true,
        photo: PHOTO,
      },
    )
    expect(result.profile.education).toBe('university')
    expect(result.profile.degrees).toEqual(['bach-generico', 'lic-informatica'])
    expect(result.profile.courses).toEqual(['excel-basico', 'ingles-avanzado'])
    expect(result.profile.experienceYears).toBe(4)
    expect(result.preferences.categories).toEqual(['tecnologia'])
    expect(result.preferences.departments).toEqual(['Montevideo'])
    expect(result.found.languages).toEqual([
      { name: 'Inglés', level: 'native' },
    ])
    expect(result.found.links).toHaveLength(1)
    expect(result.found.place).toEqual({ department: 'Montevideo', city: '' })
    expect(result.found.photo).toBe(PHOTO)
  })

  test('lo destildado no se suma', () => {
    const result = applyCvReading(
      EMPTY_PROFILE,
      EMPTY_PREFERENCES,
      READING,
      new Set([
        'education',
        'degree:lic-informatica',
        'photo',
        'place:Montevideo',
      ]),
      { withResume: true, photo: PHOTO },
    )
    expect(result.profile.education).toBe('')
    expect(result.profile.degrees).toEqual([])
    expect(result.found.photo).toBeUndefined()
    expect(result.found.place).toBeNull()
    expect(result.preferences.departments).toEqual([])
  })

  test('no pisa la foto que la persona ya tiene', () => {
    const existing = 'data:image/jpeg;base64,/9j/4EXISTENTE=='
    const result = applyCvReading(
      EMPTY_PROFILE,
      EMPTY_PREFERENCES,
      READING,
      new Set(),
      {
        withResume: true,
        photo: PHOTO,
        existingPhoto: existing,
      },
    )
    expect(result.found.photo).toBeUndefined()
  })

  test('con withResume en falso no devuelve idiomas ni links', () => {
    const result = applyCvReading(
      EMPTY_PROFILE,
      EMPTY_PREFERENCES,
      READING,
      new Set(),
      {
        withResume: false,
        photo: PHOTO,
      },
    )
    expect(result.found.languages).toEqual([])
    expect(result.found.links).toEqual([])
    expect(result.found.place).toBeNull()
    expect(result.found.photo).toBe(PHOTO)
  })
})

describe('cvPreviewRows', () => {
  test('resume cómo quedaría el perfil, con foto incluida', () => {
    const result = applyCvReading(
      PROFILE,
      EMPTY_PREFERENCES,
      READING,
      new Set(),
      {
        withResume: true,
        photo: PHOTO,
      },
    )
    const rows = cvPreviewRows(result, FACETS, t, {})
    const keys = rows.map((row) => row.key)
    expect(keys).toEqual([
      'photo',
      'education',
      'degrees',
      'courses',
      'experience',
      'languages',
      'links',
      'place',
      'categories',
    ])
    expect(rows[0]?.photo).toBe(PHOTO)
    expect(rows[0]?.value).toBe('La del CV')
    expect(rows[1]?.value).toBe('Universitario')
    expect(rows.find((row) => row.key === 'categories')?.value).toBe(
      'Tecnología',
    )
  })

  test('el resumen sigue lo destildado', () => {
    const result = applyCvReading(
      EMPTY_PROFILE,
      EMPTY_PREFERENCES,
      READING,
      new Set(['degree:lic-informatica', 'category:tecnologia', 'photo']),
      { withResume: true, photo: PHOTO },
    )
    const keys = cvPreviewRows(result, FACETS, t, {}).map((row) => row.key)
    expect(keys).not.toContain('photo')
    expect(keys).not.toContain('degrees')
    expect(keys).not.toContain('categories')
    expect(keys).toContain('education')
  })

  test('muestra la foto actual si no se suma una nueva', () => {
    const existing = 'data:image/jpeg;base64,/9j/4EXISTENTE=='
    const result = applyCvReading(
      EMPTY_PROFILE,
      EMPTY_PREFERENCES,
      READING,
      new Set(),
      {
        withResume: true,
        existingPhoto: existing,
      },
    )
    const row = cvPreviewRows(result, FACETS, t, { existingPhoto: existing })[0]
    expect(row?.key).toBe('photo')
    expect(row?.photo).toBe(existing)
    expect(row?.value).toBe('La que ya tenés')
  })
})

describe('cvFoundCount y etapas', () => {
  test('cuenta lo encontrado y suma la foto si se puede usar', () => {
    expect(cvFoundCount(READING)).toBe(8)
    expect(cvFoundCount(READING, true)).toBe(9)
    expect(cvFoundCount(EMPTY_READING)).toBe(0)
  })

  test('las tres etapas de procesamiento tienen texto y espera propia', () => {
    for (const key of ['uploading', 'analyzing', 'answered'] as const) {
      expect(CV_BEATS[key].label).toBeTruthy()
      expect(CV_BEATS[key].ms).toBeGreaterThan(0)
    }
  })
})
