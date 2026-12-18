import { describe, expect, test } from 'bun:test'
import { buscoJobsFields, buscoJobsText } from './buscojobs.ts'
import { COURSES, DEGREES, courseById, degreeById } from './catalog.ts'
import { type MessageKey, translate } from './i18n.ts'
import { presentationMessage } from './message.ts'
import { EMPTY_PROFILE, type Profile } from './profile.ts'
import { EMPTY_RESUME, type Resume } from './resume.ts'

const t = (key: MessageKey, params?: Record<string, string | number>): string =>
  translate('es', key, params)

const fullProfile: Profile = {
  ...EMPTY_PROFILE,
  education: 'university',
  degrees: [DEGREES[0]?.id ?? ''],
  courses: [COURSES[0]?.id ?? ''],
  experienceYears: 3,
  skills: ['excel'],
}

const fullResume: Resume = {
  ...EMPTY_RESUME,
  name: 'Ana Pérez',
  department: 'Montevideo',
  city: 'Cordón',
  languages: [{ name: 'Inglés', level: 'advanced' }],
  role: 'Desarrolladora',
  lead: true,
  links: [{ kind: 'linkedin', url: 'https://linkedin.com/in/ana' }],
  references: [{ name: 'Beto', relation: 'Jefe', contact: '099 123 456' }],
}

describe('buscoJobsFields', () => {
  test('ordena el perfil como los formularios de BuscoJobs', () => {
    const fields = buscoJobsFields(fullProfile, fullResume, t)
    expect(fields.map((field) => field.id)).toEqual([
      'name',
      'location',
      'education',
      'degrees',
      'courses',
      'experience',
      'skills',
      'languages',
      'links',
      'role',
      'references',
    ])
    const byId = new Map(fields.map((field) => [field.id, field.value]))
    expect(byId.get('name')).toBe('Ana Pérez')
    expect(byId.get('location')).toBe('Montevideo, Cordón')
    expect(byId.get('education')).toBe('Universitario')
    expect(byId.get('degrees')).toBe(degreeById(DEGREES[0]?.id ?? '')?.label)
    expect(byId.get('courses')).toBe(courseById(COURSES[0]?.id ?? '')?.label)
    expect(byId.get('experience')).toBe('3 años')
    expect(byId.get('skills')).toBe('Inglés, Excel')
    expect(byId.get('languages')).toBe('Inglés (avanzado)')
    expect(byId.get('links')).toBe('LinkedIn: https://linkedin.com/in/ana')
    expect(byId.get('role')).toBe('Desarrolladora · Jefatura')
    expect(byId.get('references')).toBe('Beto — Jefe — 099 123 456')
  })

  test('sin experiencia no inventa años y los vacíos quedan vacíos', () => {
    const fields = buscoJobsFields(
      { ...EMPTY_PROFILE, experienceYears: 0 },
      EMPTY_RESUME,
      t,
    )
    const byId = new Map(fields.map((field) => [field.id, field.value]))
    expect(byId.get('experience')).toBe('Sin experiencia')
    expect(byId.get('name')).toBe('')
    expect(byId.get('location')).toBe('')
    expect(byId.get('languages')).toBe('')
    expect(byId.get('role')).toBe('')
  })

  test('la discapacidad solo aparece si está declarada', () => {
    const hidden = buscoJobsFields(fullProfile, fullResume, t)
    expect(hidden.some((field) => field.id === 'disability')).toBe(false)

    const declared = buscoJobsFields(
      fullProfile,
      {
        ...fullResume,
        disability: { declared: true, note: 'Silla de ruedas' },
      },
      t,
    )
    expect(declared.at(-1)).toEqual({
      id: 'disability',
      label: 'buscojobs.field.disability',
      value: 'Silla de ruedas',
    })

    const yesOnly = buscoJobsFields(
      fullProfile,
      { ...fullResume, disability: { declared: true, note: '' } },
      t,
    )
    expect(yesOnly.at(-1)?.value).toBe('Sí')
  })
})

describe('buscoJobsText', () => {
  test('copia solo lo que tiene dato, con su etiqueta', () => {
    const fields = buscoJobsFields(
      { ...EMPTY_PROFILE, experienceYears: 1 },
      { ...EMPTY_RESUME, name: 'Ana' },
      t,
    )
    expect(buscoJobsText(fields, t)).toBe(
      'Nombre: Ana\nAños de experiencia: 1 año',
    )
  })
})

describe('presentationMessage', () => {
  test('arma un mensaje corto con nombre, puesto, idiomas y links', () => {
    const text = presentationMessage(fullResume)
    expect(text).toContain('Hola, soy Ana Pérez.')
    expect(text).toContain('Busco trabajo como Desarrolladora.')
    expect(text).toContain('Idiomas: Inglés (avanzado).')
    expect(text).toContain('Links: https://linkedin.com/in/ana.')
  })

  test('sin datos igual se lee bien', () => {
    expect(presentationMessage(EMPTY_RESUME)).toBe(
      'Hola. Busco trabajo y me gustaría que me tengan en cuenta. Quedo a disposición para ampliar cualquier dato.',
    )
  })
})
