import { fold } from './catalog.ts'
import {
  MAX_LANGUAGES,
  type LanguageLevel,
  type Resume,
  type ResumeLanguage,
} from './resume.ts'

/**
 * Puente entre los cursos de idiomas (`profile.courses`, catálogo de cursos) y
 * los idiomas del CV (`resume.languages`, con nivel). Un curso de inglés dice
 * algo que el CV también tiene que decir: "Inglés · Intermedio" en Datos. Acá
 * vive la tabla y las funciones puras; quien llama decide cuándo corre.
 *
 * Los cursos de portugués, italiano, francés y alemán no traen nivel, así que
 * entran como "básico": es lo que dice un curso, no una prueba de nivel, y se
 * corrige desde Datos.
 */
export const COURSE_LANGUAGES: Record<
  string,
  { name: string; level: LanguageLevel }
> = {
  'ingles-basico': { name: 'Inglés', level: 'basic' },
  'ingles-intermedio': { name: 'Inglés', level: 'intermediate' },
  'ingles-avanzado': { name: 'Inglés', level: 'advanced' },
  portugues: { name: 'Portugués', level: 'basic' },
  italiano: { name: 'Italiano', level: 'basic' },
  frances: { name: 'Francés', level: 'basic' },
  aleman: { name: 'Alemán', level: 'basic' },
  'lengua-senas': { name: 'Lengua de señas uruguaya', level: 'basic' },
}

/** El idioma que corresponde a un curso del catálogo, o null si no es de idiomas. */
export function languageOfCourse(courseId: string): ResumeLanguage | null {
  const entry = COURSE_LANGUAGES[courseId]
  return entry ? { name: entry.name, level: entry.level } : null
}

/**
 * Suma a `resume.languages` los idiomas de los cursos dados que todavía no
 * están. Nunca pisa un nivel que la persona ya cargó ni saca nada, y respeta
 * `MAX_LANGUAGES`. Idempotente: correrla dos veces da lo mismo que correrla una.
 * Devuelve el mismo objeto si no hay nada que sumar.
 */
export function bridgeCourses(resume: Resume, courseIds: string[]): Resume {
  const languages = [...resume.languages]
  const known = new Set(languages.map((language) => fold(language.name)))
  let changed = false

  for (const courseId of courseIds) {
    if (languages.length >= MAX_LANGUAGES) break
    const language = languageOfCourse(courseId)
    if (!language || known.has(fold(language.name))) continue
    known.add(fold(language.name))
    languages.push(language)
    changed = true
  }

  return changed ? { ...resume, languages } : resume
}

/**
 * Los cursos que aparecen en `next` y no estaban en `previous`. Para cuando
 * cambian los cursos en Perfil: sólo se suman los que la persona agregó, así
 * que quitar un idioma de Datos no lo vuelve a traer en el próximo cambio.
 */
export const addedCourses = (previous: string[], next: string[]): string[] =>
  next.filter((courseId) => !previous.includes(courseId))
