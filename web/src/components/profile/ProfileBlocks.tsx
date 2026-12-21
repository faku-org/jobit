import { ChevronDown, Compass, Lock, RotateCcw } from '../../lib/icons.tsx'
import { AnimatePresence, m } from 'motion/react'
import { lazy, Suspense, useState } from 'react'
import { useT } from '../../hooks/useLocale.ts'
import { useTestDuration } from '../../hooks/useTestDuration.ts'
import { COURSES, DEGREES } from '../../lib/catalog.ts'
import { ITEM_COUNT, SECTION_COUNT } from '../../lib/selfTest.ts'
import { testTimeText } from '../../lib/selfTestTime.ts'
import { fadeUpTransition, revealPresence } from '../../lib/motion.ts'
import {
  EDUCATION_LABEL,
  EDUCATION_LEVELS,
  type EducationLevel,
  type Profile,
  withDegrees,
} from '../../lib/profile.ts'
import { type Usage, anonymousStats } from '../../lib/stats.ts'
import type { MessageKey } from '../../lib/i18n.ts'
import {
  PRIVACY_CATEGORIES,
  type Privacy,
  type PrivacyCategory,
  allows,
  locked,
  withCategory,
  withZdr,
} from '../../lib/privacy.ts'
import type { Resume, ResumeFound } from '../../lib/resume.ts'
import { pendingEvents } from '../../lib/track.ts'
import type { Facet, Preferences } from '../../lib/types.ts'
import { Combobox } from '../ui/Combobox.tsx'
import { Switch } from '../ui/Switch.tsx'
import { DangerZone } from './DangerZone.tsx'
import { ExperienceField } from './ExperienceField.tsx'
import { SkillsField } from './SkillsField.tsx'
import { PanelChip, PanelGroup } from './PanelControls.tsx'
import { type ResumePart, ResumeSections } from './ResumeSections.tsx'

interface ProfileBasicsProps {
  profile: Profile
  /** Sus datos aportan habilidades a las que se cargan acá. */
  resume: Resume | null
  onChange: (profile: Profile) => void
}

interface CvBlockProps {
  part: 'importar' | ResumePart
  profile: Profile
  /** Read only by the CV import, which can suggest rubros to prefer. */
  preferences: Preferences
  categories: Facet[]
  /** Lo que la persona cargó para el CV; vive sólo en este navegador. */
  resume: Resume
  onImportCv: (
    profile: Profile,
    preferences: Preferences,
    found: ResumeFound,
  ) => void
  onChangeResume: (resume: Resume) => void
  /** Las habilidades que se aceptan de un sitio enlazado van al perfil. */
  onChangeProfile: (profile: Profile) => void
  /** Qué puede salir del navegador: decide si se pueden leer los links. */
  privacy: Privacy
  onChangePreferences: (preferences: Preferences) => void
  onSearchBoard: () => void
}

interface TestEntryProps {
  /** Lleva al test de autoconocimiento, que es otra vista. */
  onOpenTest: () => void
  onPrefetchTest: () => void
}

interface PrivacyBlockProps {
  profile: Profile
  /** La decisión ya armada: qué puede salir y si el modo ZDR lo bloquea. */
  privacy: Privacy
  usage: Usage
  /** What the erase is about to throw away, so it can say it out loud before
   * doing it. */
  counts: { saved: number; applications: number; dismissed: number }
  onChangePrivacy: (privacy: Privacy) => void
  onEraseEverything: () => void
  onReplayOnboarding: () => void
}

/** Un interruptor por categoría, con lo que manda y lo que se pierde al
 * apagarlo. El texto vive en el diccionario, como todo lo visible. */
const CATEGORY_KEYS: Record<
  PrivacyCategory,
  {
    label: MessageKey
    hint: MessageKey
    /** Lo que sale mientras está prendido. */
    sends: MessageKey
    /** Lo que se pierde al apagarlo. */
    loses: MessageKey
  }
> = {
  stats: {
    label: 'settings.privacy.stats.label',
    hint: 'settings.privacy.stats.hint',
    sends: 'settings.privacy.stats.sends',
    loses: 'settings.privacy.stats.loses',
  },
  sync: {
    label: 'settings.privacy.sync.label',
    hint: 'settings.privacy.sync.hint',
    sends: 'settings.privacy.sync.sends',
    loses: 'settings.privacy.sync.loses',
  },
  feeds: {
    label: 'settings.privacy.feeds.label',
    hint: 'settings.privacy.feeds.hint',
    sends: 'settings.privacy.feeds.sends',
    loses: 'settings.privacy.feeds.loses',
  },
  ranking: {
    label: 'settings.privacy.ranking.label',
    hint: 'settings.privacy.ranking.hint',
    sends: 'settings.privacy.ranking.sends',
    loses: 'settings.privacy.ranking.loses',
  },
  links: {
    label: 'settings.privacy.links.label',
    hint: 'settings.privacy.links.hint',
    sends: 'settings.privacy.links.sends',
    loses: 'settings.privacy.links.loses',
  },
  calendar: {
    label: 'settings.privacy.calendar.label',
    hint: 'settings.privacy.calendar.hint',
    sends: 'settings.privacy.calendar.sends',
    loses: 'settings.privacy.calendar.loses',
  },
}

const CvImport = lazy(() =>
  import('./CvImport.tsx').then((module) => ({ default: module.CvImport })),
)

/**
 * What the person studied, used to order the list and to tell whether an offer
 * asks for more than they have. It lives in this browser only: the privacy
 * section governs the one thing that ever leaves, and shows it verbatim.
 */
export function ProfileBasics({
  profile,
  resume,
  onChange,
}: ProfileBasicsProps) {
  const pickEducation = (level: EducationLevel) =>
    onChange({
      ...profile,
      education: profile.education === level ? '' : level,
    })

  return (
    <>
      <PanelGroup title="Nivel educativo">
        {EDUCATION_LEVELS.map((level) => (
          <PanelChip
            key={level}
            active={profile.education === level}
            onClick={() => pickEducation(level)}
          >
            {EDUCATION_LABEL[level]}
          </PanelChip>
        ))}
      </PanelGroup>

      <Combobox
        entries={DEGREES}
        label="Títulos"
        placeholder="Buscá tu título: bachillerato, UTU, licenciatura…"
        selected={profile.degrees}
        onChange={(degrees) => onChange(withDegrees(profile, degrees))}
      />

      <Combobox
        entries={COURSES}
        label="Cursos y certificaciones"
        placeholder="Buscá: inglés, Excel, libreta, primeros auxilios…"
        selected={profile.courses}
        onChange={(courses) => onChange({ ...profile, courses })}
      />

      <SkillsField profile={profile} resume={resume} onChange={onChange} />

      <ExperienceField
        value={profile.experienceYears}
        onChange={(experienceYears) =>
          onChange({ ...profile, experienceYears })
        }
      />
    </>
  )
}

/** Importar el CV, o las partes del CV a mano: cada `part` es una sub-sección
 * de Configuración con sus bloques repartidos entre las columnas. */
export function CvBlock({
  part,
  profile,
  preferences,
  categories,
  resume,
  onImportCv,
  onChangeResume,
  onChangeProfile,
  privacy,
  onChangePreferences,
  onSearchBoard,
}: CvBlockProps) {
  if (part === 'importar')
    return (
      <>
        <Suspense fallback={null}>
          <CvImport
            columns
            categories={categories}
            existingPhoto={resume.photo}
            preferences={preferences}
            profile={profile}
            onApply={onImportCv}
          />
        </Suspense>
        <ResumeSections
          part="export"
          preferences={preferences}
          profile={profile}
          resume={resume}
          privacy={privacy}
          onChange={onChangeResume}
          onChangeProfile={onChangeProfile}
          onChangePreferences={onChangePreferences}
          onSearchBoard={onSearchBoard}
        />
      </>
    )

  return (
    <ResumeSections
      part={part}
      preferences={preferences}
      profile={profile}
      resume={resume}
      privacy={privacy}
      onChange={onChangeResume}
      onChangeProfile={onChangeProfile}
      onChangePreferences={onChangePreferences}
      onSearchBoard={onSearchBoard}
    />
  )
}

/** La entrada al test de autoconocimiento, que es una vista propia. */
export function TestEntry({ onOpenTest, onPrefetchTest }: TestEntryProps) {
  const t = useT()
  const duration = useTestDuration()
  return (
    <button
      className="flex w-full items-start gap-2.5 rounded-xl bg-onpanel-wash px-3 py-2.5 text-left transition-colors hover:bg-onpanel/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
      type="button"
      onClick={onOpenTest}
      onFocus={onPrefetchTest}
      onMouseEnter={onPrefetchTest}
      onPointerDown={onPrefetchTest}
    >
      <Compass aria-hidden className="mt-0.5 size-4 shrink-0 text-brand" />
      <span>
        <span className="block text-sm font-medium text-onpanel">
          {t('selftest.entry.title')}
        </span>
        <span className="mt-0.5 block text-caption leading-relaxed text-onpanel/75">
          {t('selftest.entry.lead', {
            count: ITEM_COUNT,
            sections: SECTION_COUNT,
            time: testTimeText(duration, t),
          })}
        </span>
      </span>
    </button>
  )
}

/**
 * Todo lo opcional que puede salir de este navegador, interruptor por
 * interruptor, con la carga útil a la vista, el borrado de todo y las legales.
 * Es el lugar de la app donde alguien está mirando qué se guarda y qué se
 * comparte, y la decisión la toma `lib/privacy.ts`, no esta pantalla.
 */
export function PrivacyBlock({
  profile,
  privacy,
  usage,
  counts,
  onChangePrivacy,
  onEraseEverything,
  onReplayOnboarding,
}: PrivacyBlockProps) {
  const t = useT()
  const [showPayload, setShowPayload] = useState(false)
  const payload = anonymousStats(profile, usage)
  /* Lo que está en la cola ahora mismo, no un ejemplo: si dice que no se
     manda el texto que escribiste, se puede comprobar acá. */
  const events = pendingEvents()
  const frozen = locked(privacy)

  return (
    <div className="space-y-5">
      <div
        className={`space-y-3 rounded-xl px-3 py-2.5 ${
          frozen ? 'bg-onpanel-wash' : 'border border-onpanel-wash'
        }`}
      >
        <Switch
          checked={privacy.zdr}
          hint={t('settings.privacy.zdr.hint')}
          label={t('settings.privacy.zdr.label')}
          onChange={(on) => onChangePrivacy(withZdr(privacy, on))}
        />
        {frozen ? (
          <p className="flex items-start gap-1.5 text-caption leading-relaxed text-onpanel/60">
            <Lock aria-hidden className="mt-0.5 size-3 shrink-0" />
            {t('settings.privacy.zdr.locked')}
          </p>
        ) : null}
      </div>

      <div className="space-y-4">
        {PRIVACY_CATEGORIES.map((category) => {
          const keys = CATEGORY_KEYS[category]
          const on = allows(privacy, category)

          return (
            <Switch
              key={category}
              checked={on}
              disabled={frozen}
              hint={
                <>
                  {t(keys.hint)}{' '}
                  <span className="text-onpanel/60">
                    {on ? t(keys.sends) : t(keys.loses)}
                  </span>
                </>
              }
              label={t(keys.label)}
              onChange={(next) =>
                onChangePrivacy(withCategory(privacy, category, next))
              }
            />
          )
        })}

        {/* Sin interruptor a propósito: el texto de búsqueda es la búsqueda
            misma, no una categoría aparte que se pueda apagar. */}
        <div className="space-y-1">
          <p className="text-sm font-medium text-onpanel">
            {t('settings.privacy.search.label')}
          </p>
          <p className="text-caption leading-relaxed text-onpanel-faint">
            {t('settings.privacy.search.hint')}
          </p>
        </div>
      </div>

      <div className="space-y-2">
        <button
          aria-expanded={showPayload}
          className="inline-flex items-center gap-1 text-caption font-medium text-onpanel/60 transition-colors hover:text-onpanel"
          type="button"
          onClick={() => setShowPayload((current) => !current)}
        >
          <ChevronDown
            aria-hidden
            className={`size-3 transition-transform ${showPayload ? 'rotate-180' : ''}`}
          />
          {t('settings.privacy.showPayload')}
        </button>

        <AnimatePresence initial={false}>
          {showPayload ? (
            <m.div
              {...revealPresence}
              className="grid overflow-hidden"
              transition={fadeUpTransition}
            >
              <pre className="min-h-0 overflow-x-auto rounded-lg bg-onpanel-wash p-2.5 text-caption leading-relaxed text-onpanel/80">
                {JSON.stringify({ resumen: payload, eventos: events }, null, 2)}
              </pre>
            </m.div>
          ) : null}
        </AnimatePresence>
      </div>

      <div className="space-y-3 border-t border-onpanel/10 pt-3">
        <div>
          <p className="text-sm font-semibold text-onpanel">
            {t('settings.replay.title')}
          </p>
          <p className="mt-0.5 text-caption leading-relaxed text-onpanel/60">
            {t('settings.replay.hint')}
          </p>
        </div>
        <button
          className="inline-flex min-h-10 w-full items-center gap-2 rounded-lg bg-onpanel-wash px-2.5 py-2 text-left text-caption font-medium text-onpanel/80 transition-colors pointer-coarse:min-h-11 hover:bg-onpanel/20 hover:text-onpanel focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
          type="button"
          onClick={onReplayOnboarding}
        >
          <RotateCcw aria-hidden className="size-3.5 shrink-0" />
          {t('settings.replay.action')}
        </button>
      </div>

      <DangerZone counts={counts} onEraseEverything={onEraseEverything} />

      {/* Las legales van acá y no en un pie de página: es el único lugar de la
          app donde alguien está mirando qué se guarda y qué se comparte. */}
      <p className="flex flex-wrap gap-x-3 gap-y-1 text-caption text-onpanel/60">
        <a
          className="underline underline-offset-2 transition-colors hover:text-onpanel"
          href="/privacidad"
          rel="noopener noreferrer"
          target="_blank"
        >
          {t('settings.privacy.policy')}
        </a>
        <a
          className="underline underline-offset-2 transition-colors hover:text-onpanel"
          href="/terminos"
          rel="noopener noreferrer"
          target="_blank"
        >
          {t('settings.privacy.terms')}
        </a>
      </p>
    </div>
  )
}
