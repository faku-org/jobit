import type { Reaction } from '@wefaber/orb/rig'
import { EDUCATION_KEY } from './education.ts'
import type { MessageKey } from './i18n.ts'
import type { Profile } from './profile.ts'
import type { Resume } from './resume.ts'
import { hiddenCount, type Preferences } from './types.ts'

/**
 * Lo que Ether dice durante el recorrido de bienvenida. Es una guía escrita de
 * antemano: cada frase sale del diccionario (es, en, pt) y la elige esta
 * función pura a partir de dónde está la persona y de lo que ya contestó. No
 * llama a ningún servicio ni lee nada fuera del navegador. La forma del
 * resultado (`EtherCue`) es la costura para, más adelante, cambiar la
 * selección por el asistente real sin tocar la pantalla.
 */

type Translate = (
  key: MessageKey,
  params?: Record<string, string | number>,
) => string

/** Las pantallas del recorrido. */
export type EtherPhase = 'welcome' | 'setup' | 'steps' | 'done'

/** Cómo se ve Ether en cada frase: saluda, piensa, señala, celebra o acompaña. */
export type EtherMood = 'greet' | 'think' | 'point' | 'celebrate' | 'support'

export interface EtherCue {
  /** Identifica el mensaje: si no cambia, el lector de pantalla no lo repite. */
  id: string
  mood: EtherMood
  /** La clave del cuerpo del mensaje. */
  key: MessageKey
  /** La frase que va antes (por ejemplo, "Sin problema con lo anterior"). */
  lead?: MessageKey
  /** El texto final, ya en el idioma elegido. */
  text: string
}

/** Lo que Ether necesita saber, sin los datos en sí: cantidades y banderas. */
export interface EtherContext {
  phase: EtherPhase
  /** El id del paso activo; `null` fuera de las preguntas. */
  step: string | null
  /** Posición del paso entre los que quedan (empieza en 0). */
  index: number
  total: number
  /** El modo privado total está prendido. */
  zdr: boolean
  /** La lectura del CV no encontró nada que cargar. */
  cvMissed: boolean
  /** Cuántas preguntas contestó solo el CV. */
  cvAnswered: number
  /** El paso anterior se pasó sin contestar nada. */
  skippedPrevious: boolean
  education: Profile['education']
  degrees: number
  courses: number
  /** `null` mientras no se eligió; `0` es "sin experiencia". */
  experienceYears: number | null
  role: string
  areas: number
  zones: number
  salary: boolean
  /** Modalidades, jornadas y niveles elegidos, sumados. */
  shape: number
  /** Cosas que se sacaron de la lista (rubros y zonas). */
  hidden: number
  test: { done: number; total: number }
  /** Líneas del resumen: lo que la persona va a ver aplicado. */
  summaryLines: number
}

/** Arma el contexto desde los borradores del onboarding. */
export function etherContext(input: {
  phase: EtherPhase
  step: string | null
  index: number
  total: number
  zdr: boolean
  cvMissed: boolean
  cvAnswered: number
  skippedPrevious: boolean
  profile: Profile
  preferences: Preferences
  resume: Resume
  test: { done: number; total: number }
  summaryLines: number
}): EtherContext {
  const { profile, preferences, resume } = input
  return {
    phase: input.phase,
    step: input.step,
    index: input.index,
    total: input.total,
    zdr: input.zdr,
    cvMissed: input.cvMissed,
    cvAnswered: input.cvAnswered,
    skippedPrevious: input.skippedPrevious,
    education: profile.education,
    degrees: profile.degrees.length,
    courses: profile.courses.length,
    experienceYears: profile.experienceYears,
    role: resume.role.trim().slice(0, 40),
    areas: preferences.categories.length,
    zones: preferences.departments.length,
    salary: preferences.salary.min !== null,
    shape:
      preferences.modes.length +
      preferences.jobTypes.length +
      preferences.levels.length,
    hidden: hiddenCount(preferences),
    test: input.test,
    summaryLines: input.summaryLines,
  }
}

/** Un mensaje antes de resolver el texto: la clave y, si hace falta, huecos. */
interface Pick {
  mood: EtherMood
  key: MessageKey
  params?: Record<string, string | number>
}

/** Qué decir en cada pantalla, antes de ponerle texto. */
export function pickCue(context: EtherContext, t: Translate): Pick {
  switch (context.phase) {
    case 'welcome':
      return context.zdr
        ? { mood: 'support', key: 'onboarding.ether.welcome.zdr' }
        : { mood: 'greet', key: 'onboarding.ether.welcome.hello' }
    case 'setup':
      return { mood: 'point', key: 'onboarding.ether.setup.ask' }
    case 'done':
      return context.summaryLines > 0
        ? {
            mood: 'celebrate',
            key: 'onboarding.ether.done.answered',
            params: { n: context.summaryLines },
          }
        : { mood: 'greet', key: 'onboarding.ether.done.empty' }
    case 'steps':
      return pickStep(context, t)
  }
}

function pickStep(context: EtherContext, t: Translate): Pick {
  /* La primera pregunta recibe lo que pasó con el CV antes de explicarse. */
  if (context.index === 0 && context.cvAnswered > 0) {
    return {
      mood: 'celebrate',
      key: 'onboarding.ether.cv.answered',
      params: {
        questions:
          context.cvAnswered === 1
            ? t('onboarding.cv.one')
            : t('onboarding.cv.many', { n: context.cvAnswered }),
      },
    }
  }
  if (context.index === 0 && context.cvMissed) {
    return { mood: 'support', key: 'onboarding.ether.cv.missed' }
  }

  switch (context.step) {
    case 'studies':
      if (context.education !== '') {
        return {
          mood: 'greet',
          key: 'onboarding.ether.studies.level',
          params: {
            level: t(EDUCATION_KEY[context.education]).toLowerCase(),
          },
        }
      }
      if (context.degrees > 0) {
        return { mood: 'greet', key: 'onboarding.ether.studies.degrees' }
      }
      return { mood: 'point', key: 'onboarding.ether.studies.ask' }

    case 'skills':
      if (context.experienceYears === 0) {
        return { mood: 'support', key: 'onboarding.ether.skills.noExperience' }
      }
      if (context.courses > 0) {
        return {
          mood: 'greet',
          key: 'onboarding.ether.skills.courses',
          params: { n: context.courses },
        }
      }
      if (context.experienceYears !== null) {
        return { mood: 'greet', key: 'onboarding.ether.skills.experience' }
      }
      return { mood: 'point', key: 'onboarding.ether.skills.ask' }

    case 'perfil':
      if (context.role !== '') {
        return {
          mood: 'greet',
          key: 'onboarding.ether.perfil.role',
          params: { role: context.role },
        }
      }
      return { mood: 'think', key: 'onboarding.ether.perfil.ask' }

    case 'areas':
      if (context.areas > 1) {
        return {
          mood: 'celebrate',
          key: 'onboarding.ether.areas.many',
          params: { n: context.areas },
        }
      }
      if (context.areas === 1) {
        return { mood: 'greet', key: 'onboarding.ether.areas.one' }
      }
      return { mood: 'point', key: 'onboarding.ether.areas.ask' }

    case 'order':
      return { mood: 'point', key: 'onboarding.ether.order.ask' }

    case 'where':
      if (context.zones > 0) {
        return {
          mood: 'greet',
          key: 'onboarding.ether.where.some',
          params: { n: context.zones },
        }
      }
      return { mood: 'point', key: 'onboarding.ether.where.ask' }

    case 'pay':
      return context.salary
        ? { mood: 'greet', key: 'onboarding.ether.pay.set' }
        : { mood: 'think', key: 'onboarding.ether.pay.ask' }

    case 'shape':
      return context.shape > 0
        ? { mood: 'greet', key: 'onboarding.ether.shape.some' }
        : { mood: 'point', key: 'onboarding.ether.shape.ask' }

    case 'test': {
      const { done, total } = context.test
      if (total > 0 && done >= total) {
        return { mood: 'celebrate', key: 'onboarding.ether.test.done' }
      }
      if (done > 0) {
        return {
          mood: 'greet',
          key: 'onboarding.ether.test.partial',
          params: { done, total },
        }
      }
      return {
        mood: 'think',
        key: 'onboarding.ether.test.ask',
        params: { total },
      }
    }

    case 'devices':
      return { mood: 'think', key: 'onboarding.ether.devices.ask' }

    case 'summary':
      return context.summaryLines > 0
        ? {
            mood: 'celebrate',
            key: 'onboarding.ether.summary.some',
            params: { n: context.summaryLines },
          }
        : { mood: 'support', key: 'onboarding.ether.summary.empty' }

    default:
      return { mood: 'point', key: 'onboarding.ether.setup.ask' }
  }
}

/**
 * El mensaje de este momento. Si el paso anterior se pasó sin contestar, antes
 * del texto del paso va una línea que le saca el peso: nada es obligatorio.
 */
export function etherCue(context: EtherContext, t: Translate): EtherCue {
  const picked = pickCue(context, t)
  const lead =
    context.phase === 'steps' && context.index > 0 && context.skippedPrevious
      ? ('onboarding.ether.lead.skipped' as const)
      : undefined

  const body = t(picked.key, picked.params)
  const text = lead === undefined ? body : `${t(lead)} ${body}`

  return {
    id: `${lead ?? ''}|${picked.key}|${JSON.stringify(picked.params ?? {})}`,
    mood: picked.mood,
    key: picked.key,
    ...(lead === undefined ? {} : { lead }),
    text,
  }
}

/**
 * Qué pasos cuentan como contestados. Sirve para que Ether sepa si la persona
 * pasó de largo una pregunta y le saque el peso: los pasos que no son
 * preguntas (orden, test, dispositivos, resumen) nunca cuentan como salteados.
 */
const ANSWERED_BY_STEP: Record<
  string,
  (profile: Profile, preferences: Preferences, resume: Resume) => boolean
> = {
  studies: (profile) => profile.education !== '' || profile.degrees.length > 0,
  skills: (profile) =>
    profile.courses.length > 0 || profile.experienceYears !== null,
  perfil: (_profile, _preferences, resume) =>
    resume.name.trim() !== '' ||
    resume.role.trim() !== '' ||
    resume.city.trim() !== '' ||
    resume.department !== '' ||
    resume.languages.length > 0,
  areas: (_profile, preferences) =>
    preferences.categories.length > 0 ||
    preferences.hiddenCategories.length > 0,
  where: (_profile, preferences) =>
    preferences.departments.length > 0 ||
    preferences.hiddenDepartments.length > 0,
  pay: (_profile, preferences) => preferences.salary.min !== null,
  shape: (_profile, preferences) =>
    preferences.modes.length +
      preferences.jobTypes.length +
      preferences.levels.length >
    0,
}

export const isStepAnswered = (
  step: string,
  profile: Profile,
  preferences: Preferences,
  resume: Resume,
): boolean => ANSWERED_BY_STEP[step]?.(profile, preferences, resume) ?? true

/** Lo que el orbe contesta cuando la persona escribe una palabra conocida. */
export interface EtherWordReaction {
  /** Identifica el disparador: mientras siga escrito no se repite. */
  id: string
  reaction: Reaction
  intensity: number
}

/** Lista corta y deliberada: saludos, gracias, duda y entusiasmo, en los tres
 * idiomas del recorrido. Se compara sin mayúsculas ni acentos. */
const WORD_TRIGGERS: {
  id: string
  reaction: Reaction
  intensity: number
  pattern: RegExp
}[] = [
  {
    id: 'greet',
    reaction: 'hop',
    intensity: 0.75,
    pattern: /\b(hola|buenas|buen dia|hello|hi|hey|ola|oi)\b/,
  },
  {
    id: 'thanks',
    reaction: 'wink',
    intensity: 0.8,
    pattern: /\b(gracias|thanks|thank you|obrigado|obrigada|valeu)\b/,
  },
  {
    id: 'doubt',
    reaction: 'ground',
    intensity: 0.9,
    pattern: /\b(no se|ni idea|no tengo|dunno|no idea|nao sei|nem ideia)\b/,
  },
  {
    id: 'delight',
    reaction: 'excited',
    intensity: 0.85,
    pattern:
      /\b(genial|buenisimo|me encanta|excelente|great|awesome|love it|otimo|adorei|incrivel|wow)\b/,
  },
]

const foldText = (text: string): string =>
  text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()

/** Si lo escrito contiene un disparador, devuelve la reacción coherente con el
 * guion (saluda, agradece, acompaña la duda o festeja) y si no, `null`. */
export function etherWordReaction(text: string): EtherWordReaction | null {
  const folded = foldText(text)
  if (folded.trim() === '') return null
  const match = WORD_TRIGGERS.find((trigger) => trigger.pattern.test(folded))
  return match
    ? {
        id: match.id,
        reaction: match.reaction,
        intensity: match.intensity,
      }
    : null
}
