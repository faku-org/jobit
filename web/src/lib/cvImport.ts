import { courseById, degreeById } from './catalog.ts'
import { EDUCATION_KEY } from './education.ts'
import type { MessageKey } from './i18n.ts'
import { placeCity, type CvReading } from './cv.ts'
import type { Profile } from './profile.ts'
import {
  LANGUAGE_LEVEL_KEY,
  type ResumeFound,
  type ResumeLanguage,
} from './resume.ts'
import { rubroLabel } from './rubros.ts'
import type { Facet, Preferences } from './types.ts'

/** La misma firma que devuelve `useT()`, sin atarse al hook. */
type Translate = (
  key: MessageKey,
  params?: Record<string, string | number>,
) => string

/** Las etapas de la importación: entrada, procesamiento de Ether y revisión. */
export type CvStage = 'idle' | 'uploading' | 'analyzing' | 'answered' | 'review'

export type CvBeat = Exclude<CvStage, 'idle' | 'review'>

/** Cada latido del procesamiento: qué dice Ether y cuánto se queda a la vista.
 * El tiempo mínimo se salta con «Reducir movimiento» (`holdBusy`). */
export const CV_BEATS: Record<CvBeat, { label: MessageKey; ms: number }> = {
  uploading: { label: 'cv.beat.uploading', ms: 900 },
  analyzing: { label: 'cv.beat.analyzing', ms: 1800 },
  answered: { label: 'cv.beat.answered', ms: 1100 },
}

/** Cada cuánto aparece una burbuja con lo que Ether encontró. */
export const CV_BUBBLE_MS = 320

export type CvBubbleKind =
  | 'photo'
  | 'education'
  | 'degrees'
  | 'courses'
  | 'experience'
  | 'languages'
  | 'links'
  | 'places'
  | 'categories'

export interface CvBubble {
  kind: CvBubbleKind
  /** Clave estable dentro de la lista. */
  key: string
  /** Texto ya traducido con lo que el lector encontró. */
  text: string
  /** Miniatura de la foto, sólo en la burbuja de foto. */
  photo?: string
}

export const experienceText = (years: number, t: Translate): string =>
  years === 0
    ? t('cv.noExperience')
    : years === 1
      ? t('experience.one')
      : t('experience.years', { n: years })

const list = (items: string[]): string => items.join(', ')

const degreeLabel = (id: string): string => degreeById(id)?.label ?? id
const courseLabel = (id: string): string => courseById(id)?.label ?? id

const languageText = (language: ResumeLanguage, t: Translate): string =>
  `${language.name}, ${t(LANGUAGE_LEVEL_KEY[language.level]).toLowerCase()}`

const placeText = (place: { department: string; city?: string }): string => {
  const city = place.city ?? ''
  return city === '' ? place.department : `${city}, ${place.department}`
}

/** Lo que el CV trajo, grupo por grupo, para las burbujas del procesamiento.
 * Sólo se arma con lo que `readCv` encontró de verdad: nada inventado. */
export function cvBubbles(
  reading: CvReading,
  categories: Facet[],
  t: Translate,
  options: { photo?: string | null; withResume?: boolean } = {},
): CvBubble[] {
  const bubbles: CvBubble[] = []
  const withResume = options.withResume !== false

  if (options.photo) {
    bubbles.push({
      kind: 'photo',
      key: 'photo',
      text: t('cv.bubble.photo'),
      photo: options.photo,
    })
  }
  if (reading.education !== '') {
    bubbles.push({
      kind: 'education',
      key: 'education',
      text: t('cv.bubble.education', {
        value: t(EDUCATION_KEY[reading.education]),
      }),
    })
  }
  if (reading.degrees.length > 0) {
    bubbles.push({
      kind: 'degrees',
      key: 'degrees',
      text: t('cv.bubble.degrees', {
        value: list(reading.degrees.map(degreeLabel)),
      }),
    })
  }
  if (reading.courses.length > 0) {
    bubbles.push({
      kind: 'courses',
      key: 'courses',
      text: t('cv.bubble.courses', {
        value: list(reading.courses.map(courseLabel)),
      }),
    })
  }
  if (reading.experienceYears !== null) {
    bubbles.push({
      kind: 'experience',
      key: 'experience',
      text: t('cv.bubble.experience', {
        value: experienceText(reading.experienceYears, t),
      }),
    })
  }
  if (withResume && reading.languages.length > 0) {
    bubbles.push({
      kind: 'languages',
      key: 'languages',
      text: t('cv.bubble.languages', {
        value: list(reading.languages.map((entry) => languageText(entry, t))),
      }),
    })
  }
  if (withResume && reading.links.length > 0) {
    bubbles.push({
      kind: 'links',
      key: 'links',
      text: t('cv.bubble.links', {
        value: list(
          reading.links.map((link) =>
            link.url.replace(/^https?:\/\/(www\.)?/, ''),
          ),
        ),
      }),
    })
  }
  if (reading.places.length > 0) {
    bubbles.push({
      kind: 'places',
      key: 'places',
      text: t('cv.bubble.places', {
        value: list(reading.places.map((place) => place.label)),
      }),
    })
  }
  if (reading.categories.length > 0) {
    bubbles.push({
      kind: 'categories',
      key: 'categories',
      text: t('cv.bubble.categories', {
        value: list(
          reading.categories.map((slug) => {
            const facet = categories.find((entry) => entry.value === slug)
            return rubroLabel(slug, facet?.label ?? slug, t)
          }),
        ),
      }),
    })
  }

  return bubbles
}

/** Cuántas cosas encontró el lector, foto incluida si se puede sumar. */
export const cvFoundCount = (reading: CvReading, hasPhoto = false): number =>
  reading.degrees.length +
  reading.courses.length +
  reading.categories.length +
  reading.places.length +
  reading.languages.length +
  reading.links.length +
  (reading.education === '' ? 0 : 1) +
  (reading.experienceYears === null ? 0 : 1) +
  (hasPhoto ? 1 : 0)

export interface CvApplyOptions {
  withResume: boolean
  /** Foto ya guardada en el perfil: no se pisa. */
  existingPhoto?: string
  /** Foto extraída del PDF, si hubo. */
  photo?: string | null
}

export interface CvApplyResult {
  profile: Profile
  preferences: Preferences
  found: ResumeFound
}

/** Lo que se suma al perfil con lo que quedó tildado. `dropped` guarda las
 * claves que la persona sacó; "Algo está mal" las vuelve a tildar. */
export function applyCvReading(
  profile: Profile,
  preferences: Preferences,
  reading: CvReading,
  dropped: ReadonlySet<string>,
  options: CvApplyOptions,
): CvApplyResult {
  const keep = (key: string) => !dropped.has(key)
  const degrees = reading.degrees.filter((id) => keep(`degree:${id}`))
  const courses = reading.courses.filter((id) => keep(`course:${id}`))
  const wanted = reading.categories.filter((slug) => keep(`category:${slug}`))
  const places = reading.places.filter((place) =>
    keep(`place:${place.department}`),
  )
  const place = places[0]
  const existingPhoto = options.existingPhoto ?? ''
  const photo =
    keep('photo') && options.photo && existingPhoto === ''
      ? options.photo
      : null

  return {
    profile: {
      ...profile,
      degrees: [...new Set([...profile.degrees, ...degrees])],
      courses: [...new Set([...profile.courses, ...courses])],
      education:
        reading.education !== '' && keep('education')
          ? reading.education
          : profile.education,
      experienceYears:
        reading.experienceYears !== null && keep('experience')
          ? reading.experienceYears
          : profile.experienceYears,
    },
    preferences: {
      ...preferences,
      categories: [...new Set([...preferences.categories, ...wanted])].filter(
        (slug) => !preferences.hiddenCategories.includes(slug),
      ),
      departments: [
        ...new Set([
          ...preferences.departments,
          ...places.map((entry) => entry.department),
        ]),
      ].filter((name) => !preferences.hiddenDepartments.includes(name)),
    },
    found: {
      languages: options.withResume
        ? reading.languages.filter((language) => keep(`lang:${language.name}`))
        : [],
      links: options.withResume
        ? reading.links.filter((link) => keep(`link:${link.url}`))
        : [],
      place:
        options.withResume && place
          ? { department: place.department, city: placeCity(place) }
          : null,
      ...(photo ? { photo } : {}),
    },
  }
}

export interface CvPreviewRow {
  key: string
  label: string
  value: string
  /** Miniatura, sólo en la fila de la foto. */
  photo?: string
}

/** Cómo quedaría el perfil con lo que quedó tildado: resumen para la revisión,
 * antes de confirmar. Incluye lo que ya estaba y lo que se suma. */
export function cvPreviewRows(
  result: CvApplyResult,
  categories: Facet[],
  t: Translate,
  options: { existingPhoto?: string } = {},
): CvPreviewRow[] {
  const rows: CvPreviewRow[] = []
  const { profile, preferences } = result
  const { found } = result
  const existingPhoto = options.existingPhoto ?? ''

  if (found.photo) {
    rows.push({
      key: 'photo',
      label: t('cv.group.photo'),
      value: t('cv.preview.photoValue'),
      photo: found.photo,
    })
  } else if (existingPhoto !== '') {
    rows.push({
      key: 'photo',
      label: t('cv.group.photo'),
      value: t('cv.preview.photoExisting'),
      photo: existingPhoto,
    })
  }
  if (profile.education !== '') {
    rows.push({
      key: 'education',
      label: t('cv.group.education'),
      value: t(EDUCATION_KEY[profile.education]),
    })
  }
  if (profile.degrees.length > 0) {
    rows.push({
      key: 'degrees',
      label: t('cv.group.degrees'),
      value: list(profile.degrees.map(degreeLabel)),
    })
  }
  if (profile.courses.length > 0) {
    rows.push({
      key: 'courses',
      label: t('cv.group.courses'),
      value: list(profile.courses.map(courseLabel)),
    })
  }
  if (profile.experienceYears !== null) {
    rows.push({
      key: 'experience',
      label: t('cv.group.experience'),
      value: experienceText(profile.experienceYears, t),
    })
  }
  if (found.languages.length > 0) {
    rows.push({
      key: 'languages',
      label: t('cv.group.languages'),
      value: list(found.languages.map((entry) => languageText(entry, t))),
    })
  }
  if (found.links.length > 0) {
    rows.push({
      key: 'links',
      label: t('cv.group.links'),
      value: list(
        found.links.map((link) => link.url.replace(/^https?:\/\/(www\.)?/, '')),
      ),
    })
  }
  if (found.place) {
    rows.push({
      key: 'place',
      label: t('cv.group.place'),
      value: placeText(found.place),
    })
  }
  if (preferences.categories.length > 0) {
    rows.push({
      key: 'categories',
      label: t('cv.group.categories'),
      value: list(
        preferences.categories.map((slug) => {
          const facet = categories.find((entry) => entry.value === slug)
          return rubroLabel(slug, facet?.label ?? slug, t)
        }),
      ),
    })
  }

  return rows
}
