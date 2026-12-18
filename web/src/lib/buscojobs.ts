import { courseById, degreeById, labelsFor } from './catalog.ts'
import { EDUCATION_KEY } from './education.ts'
import type { MessageKey } from './i18n.ts'
import { LINK_KIND_KEY, LINK_KIND_LABEL, type LinkKind } from './links.ts'
import type { Profile } from './profile.ts'
import { LANGUAGE_LEVEL_KEY, type Resume, languageName } from './resume.ts'
import { ownedSkills, skillLabel } from './skills.ts'

/** La función de traducción que usa el constructor; compatible con `useT`. */
export type BuscoJobsTranslate = (
  key: MessageKey,
  params?: Record<string, string | number>,
) => string

export type BuscoJobsFieldId =
  | 'name'
  | 'location'
  | 'education'
  | 'degrees'
  | 'courses'
  | 'experience'
  | 'skills'
  | 'languages'
  | 'links'
  | 'role'
  | 'references'
  | 'disability'

export interface BuscoJobsField {
  id: BuscoJobsFieldId
  label: MessageKey
  /** Vacío cuando el perfil todavía no tiene ese dato. */
  value: string
}

const linkKindText = (kind: LinkKind, t: BuscoJobsTranslate): string => {
  const key = LINK_KIND_KEY[kind]
  return key === undefined ? LINK_KIND_LABEL[kind] : t(key)
}

/**
 * El perfil en el orden de los formularios de candidato de BuscoJobs:
 * datos personales, estudios, experiencia, idiomas y conocimientos, links,
 * puesto buscado y referencias. La discapacidad solo aparece si la persona la
 * declaró. El orden es el de las secciones públicas del portal; confirmar con
 * una cuenta real está anotado como pendiente en `docs/perfil.md`.
 */
export function buscoJobsFields(
  profile: Profile,
  resume: Resume,
  t: BuscoJobsTranslate,
): BuscoJobsField[] {
  const location = [resume.department, resume.city]
    .map((part) => part.trim())
    .filter(Boolean)
    .join(', ')

  const degrees = labelsFor(profile.degrees, degreeById).join(', ')
  const courses = labelsFor(profile.courses, courseById).join(', ')

  const experience =
    profile.experienceYears === null
      ? ''
      : profile.experienceYears === 0
        ? t('cv.noExperience')
        : profile.experienceYears === 1
          ? t('experience.one')
          : t('experience.years', { n: profile.experienceYears })

  const skills = ownedSkills(profile, resume)
    .map((skill) => skillLabel(skill.slug))
    .join(', ')

  const languages = resume.languages
    .map(
      (language) =>
        `${languageName(language.name, t)} (${t(LANGUAGE_LEVEL_KEY[language.level]).toLowerCase()})`,
    )
    .join(', ')

  const links = resume.links
    .map((link) => `${linkKindText(link.kind, t)}: ${link.url}`)
    .join(', ')

  const role = [
    resume.role.trim(),
    resume.lead ? t('buscojobs.leadership') : '',
  ]
    .filter(Boolean)
    .join(' · ')

  const references = resume.references
    .map((reference) =>
      [
        reference.name.trim(),
        reference.relation.trim(),
        reference.contact.trim(),
      ]
        .filter(Boolean)
        .join(' — '),
    )
    .filter(Boolean)
    .join(', ')

  const fields: BuscoJobsField[] = [
    { id: 'name', label: 'buscojobs.field.name', value: resume.name.trim() },
    { id: 'location', label: 'buscojobs.field.location', value: location },
    {
      id: 'education',
      label: 'buscojobs.field.education',
      value:
        profile.education === '' ? '' : t(EDUCATION_KEY[profile.education]),
    },
    { id: 'degrees', label: 'buscojobs.field.degrees', value: degrees },
    { id: 'courses', label: 'buscojobs.field.courses', value: courses },
    {
      id: 'experience',
      label: 'buscojobs.field.experience',
      value: experience,
    },
    { id: 'skills', label: 'buscojobs.field.skills', value: skills },
    { id: 'languages', label: 'buscojobs.field.languages', value: languages },
    { id: 'links', label: 'buscojobs.field.links', value: links },
    { id: 'role', label: 'buscojobs.field.role', value: role },
    {
      id: 'references',
      label: 'buscojobs.field.references',
      value: references,
    },
  ]

  if (resume.disability.declared) {
    fields.push({
      id: 'disability',
      label: 'buscojobs.field.disability',
      value: resume.disability.note.trim() || t('buscojobs.declaredYes'),
    })
  }

  return fields
}

/** Todo lo que tiene dato, con su etiqueta, para pegar en orden. */
export function buscoJobsText(
  fields: BuscoJobsField[],
  t: BuscoJobsTranslate,
): string {
  return fields
    .filter((field) => field.value !== '')
    .map((field) => `${t(field.label)}: ${field.value}`)
    .join('\n')
}
