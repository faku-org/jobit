import { useCallback, useEffect, useMemo, useState } from 'react'
import { isCourseId, isDegreeId } from '../lib/catalog.ts'
import { DEFAULT_DISPLAY, type Display, readDisplay } from '../lib/display.ts'
import { ETHER_CONSENT_KEY } from '../lib/ether.ts'
import { type CustomFeed, MAX_FEEDS, isFeedUrl } from '../lib/feed.ts'
import { addedCourses, bridgeCourses } from '../lib/languages.ts'
import {
  DEFAULT_PRIVACY,
  type Privacy,
  type PrivacySettings,
  privacyOf,
  readPrivacy,
  settingsOf,
} from '../lib/privacy.ts'
import {
  EDUCATION_LEVELS,
  EMPTY_PROFILE,
  type EducationLevel,
  type Profile,
} from '../lib/profile.ts'
import { EMPTY_RESUME, type Resume, sanitizeResume } from '../lib/resume.ts'
import {
  clearSessionVisit,
  snoozeOnboardingUntil,
} from '../lib/onboardingGate.ts'
import { clearSalarySettings } from '../lib/salary/settings.ts'
import { clearTest } from '../lib/selfTest.ts'
import { MAX_SKILLS, isSkillSlug } from '../lib/skills.ts'
import {
  EMPTY_SOURCE_SETTINGS,
  type SourceSettings,
  readSourceSettings,
} from '../lib/sources/index.ts'
import type { SyncedState } from '../lib/sync.ts'
import {
  type Application,
  type ApplicationStatus,
  EMPTY_PREFERENCES,
  EMPTY_SALARY,
  isMix,
  type Job,
  type JobType,
  type Level,
  type Preferences,
  type SalaryPreference,
  type Theme,
  type WorkMode,
  toApplication,
} from '../lib/types.ts'

const STORAGE_KEY = 'jobit.prefs.v1'

export interface Stored {
  saved: string[]
  dismissed: string[]
  preferences: Preferences
  applications: Application[]
  /** Job boards to read from; empty means every source the API offers. */
  sources: string[]
  /** Extra feeds somebody pointed the app at; read in the browser only. */
  feeds: CustomFeed[]
  /** Fuentes por API y su clave: de este navegador, nunca del servidor. */
  apiSources: SourceSettings[]
  /** Empresas donde trabajó la persona, por slug; para "De mi experiencia". */
  companies: string[]
  theme: Theme
  /** Escala, movimiento, contraste y enlaces: del dispositivo, como el tema. */
  display: Display
  profile: Profile
  /** Foto, idiomas, links y referencias del CV. Solo de este navegador: no
   * entra en `SyncedState` ni en las estadísticas. */
  resume: Resume
  /** When the anonymous summary was last sent, so it goes at most once a day. */
  statsSentAt: string
  /** When this browser was told what JobIt is, so the welcome is shown once.
   * Borrar todos mis datos takes it with everything else, which is what it
   * promises: después de borrar, la bienvenida vuelve a aparecer. */
  introSeenAt: string
  /** Visitas a la app antes de completar el onboarding, una por sesión. */
  onboardingVisits: number
  /** Hasta cuándo no se muestra el recordatorio ni se abre el onboarding
   * (ISO, vacío si no está pospuesto). */
  onboardingSnoozedUntil: string
  /** Si al confirmar una postulación se abre el modal para practicar. Es de
   * este navegador, como el tema: no viaja por la cuenta. */
  practiceAlways: boolean
  /** Si ya se pasaron los cursos de idiomas a `resume.languages` (una sola vez,
   * al leer). Sin esto, quitar un idioma de Datos lo volvería a traer. */
  languagesBridged: boolean
  /** La última versión de JobIt que esta persona ya vio en el changelog; vacía
   * en una instalación nueva, así la primera visita no anuncia nada. */
  changelogSeen: string
  /** Qué de lo opcional puede salir del navegador, más el modo ZDR. Es de este
   * navegador, como el tema: no viaja por la cuenta. */
  privacy: PrivacySettings
}

const EMPTY: Stored = {
  saved: [],
  dismissed: [],
  preferences: EMPTY_PREFERENCES,
  applications: [],
  sources: [],
  feeds: [],
  apiSources: EMPTY_SOURCE_SETTINGS,
  companies: [],
  theme: 'system',
  display: DEFAULT_DISPLAY,
  profile: EMPTY_PROFILE,
  resume: EMPTY_RESUME,
  statsSentAt: '',
  introSeenAt: '',
  onboardingVisits: 0,
  onboardingSnoozedUntil: '',
  practiceAlways: true,
  languagesBridged: true,
  changelogSeen: '',
  privacy: DEFAULT_PRIVACY,
}

/** Titles and courses are picked from a list, so the cap is a sanity bound. */
const MAX_ENTRIES = 40
const MAX_SALARY = 1_000_000
const MAX_EXPERIENCE_YEARS = 60

const MODES: WorkMode[] = ['onsite', 'remote', 'hybrid']
const LEVELS: Level[] = ['entry', 'mid', 'senior']
const JOB_TYPES: JobType[] = ['full_time', 'part_time', 'internship']
const THEMES: Theme[] = ['light', 'dark', 'system']
const STATUSES: ApplicationStatus[] = ['applied', 'interview', 'closed']

const strings = (value: unknown): string[] =>
  Array.isArray(value)
    ? value.filter((item): item is string => typeof item === 'string')
    : []

/** Ordered lists keep their order and lose their duplicates. */
const unique = (value: unknown, limit = MAX_ENTRIES): string[] => [
  ...new Set(strings(value).slice(0, limit)),
]

const within = <T extends string>(value: unknown, allowed: T[]): T[] => [
  ...new Set(
    strings(value).filter((item): item is T =>
      (allowed as string[]).includes(item),
    ),
  ),
]

const oneOf = <T extends string>(
  value: unknown,
  allowed: T[],
  fallback: T,
): T =>
  typeof value === 'string' && (allowed as string[]).includes(value)
    ? (value as T)
    : fallback

const text = (value: unknown, fallback = ''): string =>
  typeof value === 'string' ? value : fallback

/** A stored number that has to land inside a range to mean anything. */
function bounded(value: unknown, max: number): number | null {
  if (typeof value !== 'number' || Number.isNaN(value)) return null
  return Math.min(Math.max(Math.round(value), 0), max)
}

function readSalary(value: unknown): SalaryPreference {
  if (typeof value !== 'object' || value === null) return EMPTY_SALARY
  const raw = value as Record<string, unknown>
  const min = bounded(raw.min, MAX_SALARY)
  const max = bounded(raw.max, MAX_SALARY)

  return {
    min,
    /** An upside-down range would silently match nothing. */
    max: min !== null && max !== null && max < min ? null : max,
    includeUnknown: raw.includeUnknown !== false,
  }
}

/** Nothing can be wanted and hidden at once, whatever the storage says. */
const withoutHidden = (wanted: string[], hidden: string[]): string[] =>
  wanted.filter((value) => !hidden.includes(value))

function readPreferences(value: unknown): Preferences {
  if (typeof value !== 'object' || value === null) return EMPTY_PREFERENCES
  const raw = value as Record<string, unknown>
  const hiddenCategories = unique(raw.hiddenCategories)
  const hiddenDepartments = unique(raw.hiddenDepartments)

  return {
    modes: within(raw.modes, MODES),
    categories: withoutHidden(unique(raw.categories), hiddenCategories),
    hiddenCategories,
    departments: withoutHidden(unique(raw.departments), hiddenDepartments),
    hiddenDepartments,
    levels: within(raw.levels, LEVELS),
    jobTypes: within(raw.jobTypes, JOB_TYPES),
    salary: readSalary(raw.salary),
    rankByFit: raw.rankByFit !== false,
    mix: isMix(raw.mix) ? raw.mix : 'balanced',
  }
}

/** Entries are catalog ids now; anything else was typed by an older version
 * and cannot be matched against an offer, so it is dropped. */
const catalogIds = (value: unknown, known: (id: string) => boolean): string[] =>
  unique(value).filter(known)

function readProfile(value: unknown): Profile {
  if (typeof value !== 'object' || value === null) return EMPTY_PROFILE
  const raw = value as Record<string, unknown>

  return {
    education: oneOf<EducationLevel | ''>(
      raw.education,
      [...EDUCATION_LEVELS, ''],
      '',
    ),
    degrees: catalogIds(raw.degrees, isDegreeId),
    courses: catalogIds(raw.courses, isCourseId),
    experienceYears: bounded(raw.experienceYears, MAX_EXPERIENCE_YEARS),
    skills: catalogIds(raw.skills, isSkillSlug).slice(0, MAX_SKILLS),
    skillsOff: catalogIds(raw.skillsOff, isSkillSlug),
    shareStats: raw.shareStats !== false,
    onboardedAt: text(raw.onboardedAt),
  }
}

/**
 * "Sin experiencia previa" used to be a preference of its own, asked again a
 * panel away from the profile's own "años de experiencia". Only the profile
 * asks now, so the old answer moves there instead of being dropped; somebody
 * who already said how many years they have keeps what they said.
 */
function withMigratedExperience(
  profile: Profile,
  preferences: unknown,
): Profile {
  if (profile.experienceYears !== null) return profile
  if (typeof preferences !== 'object' || preferences === null) return profile
  const raw = preferences as Record<string, unknown>
  return raw.noExperience === true
    ? { ...profile, experienceYears: 0 }
    : profile
}

function readFeeds(value: unknown): CustomFeed[] {
  if (!Array.isArray(value)) return []

  return value
    .flatMap((item): CustomFeed[] => {
      if (typeof item !== 'object' || item === null) return []
      const raw = item as Record<string, unknown>
      const url = text(raw.url)
      if (typeof raw.id !== 'string' || !isFeedUrl(url)) return []
      return [
        {
          id: raw.id,
          url,
          label: text(raw.label, 'Fuente propia').slice(0, 40),
          enabled: raw.enabled !== false,
        },
      ]
    })
    .slice(0, MAX_FEEDS)
}

function readApplications(value: unknown): Application[] {
  if (!Array.isArray(value)) return []

  return value.flatMap((item): Application[] => {
    if (typeof item !== 'object' || item === null) return []
    const raw = item as Record<string, unknown>
    if (typeof raw.id !== 'string') return []
    return [
      {
        id: raw.id,
        status: oneOf(raw.status, STATUSES, 'applied'),
        appliedAt: text(raw.appliedAt),
        title: text(raw.title, 'Oferta'),
        company: typeof raw.company === 'string' ? raw.company : null,
        category: text(raw.category),
        categoryLabel: text(raw.categoryLabel, 'Sin rubro'),
        source: text(raw.source),
        applyUrl: text(raw.applyUrl),
      },
    ]
  })
}

/** Vuelve a leer un objeto crudo como estado guardado. Lo usa el arranque y el
 * sync: lo que llega de la cuenta se trata como no confiable y se recorta con
 * las mismas reglas que el almacenamiento local. */
function parseStored(parsed: Record<string, unknown>): Stored {
  return {
    saved: strings(parsed.saved),
    dismissed: strings(parsed.dismissed),
    preferences: readPreferences(parsed.preferences),
    applications: readApplications(parsed.applications),
    sources: strings(parsed.sources),
    feeds: readFeeds(parsed.feeds),
    apiSources: readSourceSettings(parsed.apiSources),
    companies: unique(parsed.companies),
    theme: oneOf(parsed.theme, THEMES, 'system'),
    display: readDisplay(parsed.display),
    profile: withMigratedExperience(
      readProfile(parsed.profile),
      parsed.preferences,
    ),
    resume:
      parsed.languagesBridged === true
        ? sanitizeResume(parsed.resume)
        : bridgeCourses(
            sanitizeResume(parsed.resume),
            readProfile(parsed.profile).courses,
          ),
    statsSentAt: text(parsed.statsSentAt),
    introSeenAt: text(parsed.introSeenAt),
    onboardingVisits: bounded(parsed.onboardingVisits, 999) ?? 0,
    onboardingSnoozedUntil: text(parsed.onboardingSnoozedUntil),
    practiceAlways: parsed.practiceAlways !== false,
    languagesBridged: true,
    changelogSeen: text(parsed.changelogSeen),
    privacy: readPrivacy(parsed.privacy),
  }
}

function read(): Stored {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return EMPTY
    return parseStored(JSON.parse(raw) as Record<string, unknown>)
  } catch {
    return EMPTY
  }
}

/** Lo guardado en este navegador, ya recortado: lo lee también la isla de la
 * ficha del servidor (`islands/job-fit.tsx`), que no monta el hook. */
export const readStored = read

/** El estado que viaja por la cuenta, saneado. Solo lo que el sync toca. */
export function readSynced(value: unknown): SyncedState {
  const parsed =
    typeof value === 'object' && value !== null
      ? (value as Record<string, unknown>)
      : {}
  const stored = parseStored(parsed)
  return {
    saved: stored.saved,
    dismissed: stored.dismissed,
    preferences: stored.preferences,
    applications: stored.applications,
    sources: stored.sources,
    feeds: stored.feeds,
    companies: stored.companies,
    profile: stored.profile,
  }
}

const toggle = (list: string[], id: string): string[] =>
  list.includes(id) ? list.filter((item) => item !== id) : [...list, id]

export interface JobPrefs {
  saved: Set<string>
  dismissed: Set<string>
  preferences: Preferences
  applications: Application[]
  appliedIds: Set<string>
  sources: string[]
  feeds: CustomFeed[]
  /** Fuentes por API: su clave es de este navegador, no viaja por la cuenta. */
  apiSources: SourceSettings[]
  /** Empresas donde trabajó la persona, por slug. */
  companies: string[]
  theme: Theme
  display: Display
  profile: Profile
  resume: Resume
  statsSentAt: string
  introSeenAt: string
  onboardingVisits: number
  onboardingSnoozedUntil: string
  /** Si al confirmar una postulación se abre el modal para practicar. */
  practiceAlways: boolean
  /** La última versión del changelog que esta persona ya miró. */
  changelogSeen: string
  /** La decisión de privacidad ya armada, con el interruptor del perfil. */
  privacy: Privacy
  /** Guarda la elección completa: los interruptores y `profile.shareStats`. */
  setPrivacy: (privacy: Privacy) => void
  /** Lo que viaja por la cuenta y cómo reemplazarlo al bajar cambios. */
  synced: SyncedState
  applySynced: (state: SyncedState) => void
  toggleSaved: (id: string) => void
  toggleDismissed: (id: string) => void
  clearDismissed: () => void
  setPreferences: (preferences: Preferences) => void
  setSources: (sources: string[]) => void
  setFeeds: (feeds: CustomFeed[]) => void
  setApiSources: (sources: SourceSettings[]) => void
  setCompanies: (companies: string[]) => void
  setTheme: (theme: Theme) => void
  setDisplay: (display: Display) => void
  setProfile: (profile: Profile) => void
  setResume: (resume: Resume) => void
  setPracticeAlways: (value: boolean) => void
  /** Saves what the onboarding collected in one write, so the list is not
   * refetched once per step of it. */
  completeOnboarding: (
    profile: Profile,
    preferences: Preferences,
    resume: Resume,
  ) => void
  /** Wipes everything this browser holds and starts over from nothing. */
  eraseEverything: () => void
  markStatsSent: (at: string) => void
  /** Records that the welcome was read, so quien vuelve a mitad del alta cae
   * directo en las preguntas. */
  markIntroSeen: () => void
  /** Suma una visita para decidir cuándo proponer el onboarding. */
  noteOnboardingVisit: () => void
  /** «Ahora no»: pospone el recordatorio y el disparo automático. */
  snoozeOnboarding: () => void
  /** Records the last version the person read in the changelog. */
  markChangelogSeen: (version: string) => void
  /** Records that the person did send the application, keeping a snapshot. */
  addApplication: (job: Job) => void
  setApplicationStatus: (id: string, status: ApplicationStatus) => void
  removeApplication: (id: string) => void
}

/** Shortlist, discard pile, follow-up list and settings, kept in the browser so
 * no account is needed. */
export function useJobPrefs(): JobPrefs {
  /** Read on the first render: coming back through an effect would render the
   * whole list once on the defaults and again on the real state. */
  const [stored, setStored] = useState<Stored>(read)

  useEffect(() => {
    if (stored === EMPTY) return
    localStorage.setItem(STORAGE_KEY, JSON.stringify(stored))
  }, [stored])

  /**
   * La parte que viaja por la cuenta, con identidad estable: cambia solo cuando
   * cambia algo sincronizable, así el envío no se dispara en cada render.
   */
  /** Una sola decisión por estado guardado: quien manda algo compara con
   * `allows` en el módulo, no acá. */
  const privacy = useMemo(
    () => privacyOf(stored.privacy, stored.profile),
    [stored.privacy, stored.profile],
  )

  const synced = useMemo<SyncedState>(
    () => ({
      saved: stored.saved,
      dismissed: stored.dismissed,
      preferences: stored.preferences,
      applications: stored.applications,
      sources: stored.sources,
      feeds: stored.feeds,
      companies: stored.companies,
      profile: stored.profile,
    }),
    [
      stored.saved,
      stored.dismissed,
      stored.preferences,
      stored.applications,
      stored.sources,
      stored.feeds,
      stored.companies,
      stored.profile,
    ],
  )

  /** Reemplaza lo sincronizable sin tocar lo que es de este navegador: el tema,
   * la marca de la intro y la fecha del último resumen anónimo. */
  const applySynced = useCallback((state: SyncedState) => {
    setStored((current) => ({ ...current, ...state }))
  }, [])

  /**
   * Saving and discarding are opposite answers to the same question, so an
   * offer is never both: shortlisting something takes it out of the discard
   * pile and discarding it takes it off the shortlist.
   */
  const toggleSaved = useCallback((id: string) => {
    setStored((current) => {
      const saved = toggle(current.saved, id)
      return saved.includes(id)
        ? {
            ...current,
            saved,
            dismissed: current.dismissed.filter((item) => item !== id),
          }
        : { ...current, saved }
    })
  }, [])

  const toggleDismissed = useCallback((id: string) => {
    setStored((current) => {
      const dismissed = toggle(current.dismissed, id)
      return dismissed.includes(id)
        ? {
            ...current,
            dismissed,
            saved: current.saved.filter((item) => item !== id),
          }
        : { ...current, dismissed }
    })
  }, [])

  const clearDismissed = useCallback(() => {
    setStored((current) => ({ ...current, dismissed: [] }))
  }, [])

  const setPreferences = useCallback((preferences: Preferences) => {
    setStored((current) => ({ ...current, preferences }))
  }, [])

  const setSources = useCallback((sources: string[]) => {
    setStored((current) => ({ ...current, sources }))
  }, [])

  const setFeeds = useCallback((feeds: CustomFeed[]) => {
    setStored((current) => ({ ...current, feeds: feeds.slice(0, MAX_FEEDS) }))
  }, [])

  const setApiSources = useCallback((apiSources: SourceSettings[]) => {
    setStored((current) => ({ ...current, apiSources }))
  }, [])

  const setCompanies = useCallback((companies: string[]) => {
    setStored((current) => ({ ...current, companies }))
  }, [])

  const setTheme = useCallback((theme: Theme) => {
    setStored((current) => ({ ...current, theme }))
  }, [])

  const setDisplay = useCallback((display: Display) => {
    setStored((current) => ({ ...current, display }))
  }, [])

  /** Un curso de idiomas nuevo en Perfil suma su idioma al CV, sin pisar nada. */
  const setProfile = useCallback((profile: Profile) => {
    setStored((current) => ({
      ...current,
      profile,
      resume: bridgeCourses(
        current.resume,
        addedCourses(current.profile.courses, profile.courses),
      ),
    }))
  }, [])

  const setResume = useCallback((resume: Resume) => {
    setStored((current) => ({ ...current, resume }))
  }, [])

  const setPracticeAlways = useCallback((practiceAlways: boolean) => {
    setStored((current) => ({ ...current, practiceAlways }))
  }, [])

  /** La privacidad se elige entera aunque se guarde en dos lugares: los
   * interruptores de este navegador y `profile.shareStats`, que viaja con la
   * cuenta. Ver `lib/privacy.ts`. */
  const setPrivacy = useCallback((privacy: Privacy) => {
    setStored((current) => ({
      ...current,
      privacy: settingsOf(privacy),
      profile: { ...current.profile, shareStats: privacy.shareStats },
    }))
  }, [])

  const completeOnboarding = useCallback(
    (profile: Profile, preferences: Preferences, resume: Resume) => {
      setStored((current) => ({
        ...current,
        preferences,
        profile: { ...profile, onboardedAt: new Date().toISOString() },
        onboardingVisits: 0,
        onboardingSnoozedUntil: '',
        resume: bridgeCourses(
          resume,
          addedCourses(current.profile.courses, profile.courses),
        ),
      }))
    },
    [],
  )

  const eraseEverything = useCallback(() => {
    clearTest()
    clearSalarySettings()
    clearSessionVisit()
    try {
      localStorage.removeItem(STORAGE_KEY)
      localStorage.removeItem(ETHER_CONSENT_KEY)
    } catch {
      /** A browser that refuses storage has nothing to erase either. */
    }
    /** Not EMPTY itself: that object is the sentinel the writer skips, and the
     * erased state has to be written so a reload does not resurrect the old one. */
    setStored({
      ...EMPTY,
      feeds: [],
      apiSources: EMPTY_SOURCE_SETTINGS.map((source) => ({ ...source })),
      profile: { ...EMPTY_PROFILE },
      resume: { ...EMPTY_RESUME },
    })
  }, [])

  const markStatsSent = useCallback((at: string) => {
    setStored((current) => ({ ...current, statsSentAt: at }))
  }, [])

  /** Lo que el changelog ya no tiene que anunciar como nuevo. */
  const markChangelogSeen = useCallback((version: string) => {
    setStored((current) =>
      current.changelogSeen === version
        ? current
        : { ...current, changelogSeen: version },
    )
  }, [])

  const markIntroSeen = useCallback(() => {
    setStored((current) =>
      current.introSeenAt === ''
        ? { ...current, introSeenAt: new Date().toISOString() }
        : current,
    )
  }, [])

  const noteOnboardingVisit = useCallback(() => {
    setStored((current) =>
      current.profile.onboardedAt !== ''
        ? current
        : { ...current, onboardingVisits: current.onboardingVisits + 1 },
    )
  }, [])

  const snoozeOnboarding = useCallback(() => {
    setStored((current) => ({
      ...current,
      onboardingVisits: 0,
      onboardingSnoozedUntil: snoozeOnboardingUntil(),
    }))
  }, [])

  const addApplication = useCallback((job: Job) => {
    setStored((current) =>
      current.applications.some((entry) => entry.id === job.id)
        ? current
        : {
            ...current,
            applications: [toApplication(job), ...current.applications],
          },
    )
  }, [])

  const setApplicationStatus = useCallback(
    (id: string, status: ApplicationStatus) => {
      setStored((current) => ({
        ...current,
        applications: current.applications.map((entry) =>
          entry.id === id ? { ...entry, status } : entry,
        ),
      }))
    },
    [],
  )

  const removeApplication = useCallback((id: string) => {
    setStored((current) => ({
      ...current,
      applications: current.applications.filter((entry) => entry.id !== id),
    }))
  }, [])

  return {
    saved: new Set(stored.saved),
    dismissed: new Set(stored.dismissed),
    preferences: stored.preferences,
    applications: stored.applications,
    appliedIds: new Set(stored.applications.map((entry) => entry.id)),
    sources: stored.sources,
    apiSources: stored.apiSources,
    feeds: stored.feeds,
    companies: stored.companies,
    theme: stored.theme,
    display: stored.display,
    profile: stored.profile,
    resume: stored.resume,
    statsSentAt: stored.statsSentAt,
    introSeenAt: stored.introSeenAt,
    onboardingVisits: stored.onboardingVisits,
    onboardingSnoozedUntil: stored.onboardingSnoozedUntil,
    practiceAlways: stored.practiceAlways,
    changelogSeen: stored.changelogSeen,
    privacy,
    synced,
    applySynced,
    toggleSaved,
    toggleDismissed,
    clearDismissed,
    setPreferences,
    setSources,
    setFeeds,
    setApiSources,
    setCompanies,
    setTheme,
    setDisplay,
    setProfile,
    setResume,
    setPracticeAlways,
    setPrivacy,
    completeOnboarding,
    eraseEverything,
    markStatsSent,
    markIntroSeen,
    noteOnboardingVisit,
    snoozeOnboarding,
    markChangelogSeen,
    addApplication,
    setApplicationStatus,
    removeApplication,
  }
}
