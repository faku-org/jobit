import {
  ArrowLeft,
  ArrowRight,
  Brain,
  Briefcase,
  Check,
  ChevronDown,
  ClipboardCheck,
  GraduationCap,
  ListOrdered,
  MapPin,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Target,
  UserRound,
  Wallet,
} from '../../lib/icons.tsx'
import { m, useReducedMotion } from 'motion/react'
import {
  type FormEvent,
  type ReactNode,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
} from 'react'
import type { DeviceSync } from '../../hooks/useDeviceSync.ts'
import { useMotionReduced } from '../../hooks/useDisplay.ts'
import { useLocale, useT } from '../../hooks/useLocale.ts'
import { useEtherCue } from '../../hooks/useEtherCue.ts'
import { useTestDuration } from '../../hooks/useTestDuration.ts'
import { COURSES, DEGREES } from '../../lib/catalog.ts'
import {
  detectRubros,
  splitDepartments,
  splitRubros,
} from '../../lib/detect.ts'
import {
  fadeUpTransition,
  heightTransition,
  islandTransition,
  press,
  stagger,
} from '../../lib/motion.ts'
import { htmlLang, type MessageKey } from '../../lib/i18n.ts'
import { EDUCATION_KEY } from '../../lib/education.ts'
import {
  type EtherPhase,
  etherContext,
  etherCue,
  etherWordReaction,
  isStepAnswered,
} from '../../lib/etherOnboarding.ts'
import type { EtherSignal } from '../ether/EtherCompanion.tsx'
import { addedCourses, bridgeCourses } from '../../lib/languages.ts'
import {
  EDUCATION_LEVELS,
  type EducationLevel,
  type Profile,
  withDegrees,
} from '../../lib/profile.ts'
import { SERVICES_ENABLED } from '../../lib/features.ts'
import { type Privacy, withZdr } from '../../lib/privacy.ts'
import { mergeReading, type Resume } from '../../lib/resume.ts'
import {
  SECTION_COUNT,
  completedSections,
  readTest,
} from '../../lib/selfTest.ts'
import { testMinutes } from '../../lib/selfTestTime.ts'
import type {
  Facet,
  JobType,
  Level,
  Preferences,
  WorkMode,
} from '../../lib/types.ts'
import {
  categoryStances,
  departmentStances,
  hiddenCount,
  toggleValue,
  withCategoryStances,
  withDepartmentStances,
} from '../../lib/types.ts'
import { DeviceSyncSection } from '../account/DeviceSyncSection.tsx'
import { Combobox } from '../ui/Combobox.tsx'
import { Switch } from '../ui/Switch.tsx'
import { CvImport } from './CvImport.tsx'
import { ExperienceField } from './ExperienceField.tsx'
import { PanelChip, PanelGroup, StanceChips } from './PanelControls.tsx'
import { PriorityList } from './PriorityList.tsx'
import { SalaryRange } from './SalaryRange.tsx'
import { EtherGuide } from './onboarding/EtherGuide.tsx'
import { PerfilStep } from './onboarding/PerfilStep.tsx'
import { SelfTestStep } from './onboarding/SelfTestStep.tsx'
import { StepMap } from './onboarding/StepMap.tsx'
import { rubroLabel } from '../../lib/rubros.ts'

interface OnboardingProps {
  profile: Profile
  preferences: Preferences
  /** El modo ZDR se ofrece acá y se decide en `lib/privacy.ts`, como todo lo
   * demás: el onboarding solo lo prende y lo apaga. */
  privacy: Privacy
  onChangePrivacy: (privacy: Privacy) => void
  /** Paso opcional: traer los datos de otro dispositivo con un QR o un código. */
  deviceSync: DeviceSync
  /** Datos del CV que el paso "Tu perfil" edita: nombre, zona, idiomas, puesto. */
  resume: Resume
  categories: Facet[]
  departments: Facet[]
  /** False for a browser that already got the welcome and volvió antes de
   * terminar el alta: ya sabe qué es JobIt. */
  showWelcome: boolean
  onWelcomeSeen: () => void
  /** Guarda lo contestado. Los cambios del CV viajan con el tercer argumento. */
  onFinish: (profile: Profile, preferences: Preferences, resume: Resume) => void
  /** Abre el test de autoconocimiento, ya con el onboarding guardado. */
  onOpenTest: () => void
}

const MODE_OPTIONS: { value: WorkMode; key: MessageKey }[] = [
  { value: 'onsite', key: 'onboarding.mode.onsite' },
  { value: 'remote', key: 'onboarding.mode.remote' },
  { value: 'hybrid', key: 'onboarding.mode.hybrid' },
]

const JOB_TYPE_OPTIONS: { value: JobType; key: MessageKey }[] = [
  { value: 'full_time', key: 'onboarding.jobType.full' },
  { value: 'part_time', key: 'onboarding.jobType.part' },
  { value: 'internship', key: 'onboarding.jobType.internship' },
]

const LEVEL_OPTIONS: { value: Level; key: MessageKey }[] = [
  { value: 'entry', key: 'onboarding.level.entry' },
  { value: 'mid', key: 'onboarding.level.mid' },
  { value: 'senior', key: 'onboarding.level.senior' },
]

type Translate = (
  key: MessageKey,
  params?: Record<string, string | number>,
) => string

interface Step {
  id: string
  icon: typeof Target
  title: string
  hint: string
  body: ReactNode
}

/**
 * Los pasos que una lectura de CV puede dejar contestados. La lectura se
 * revisa chip por chip antes de aplicarse, así que preguntar de nuevo lo que
 * ya quedó cargado es pedir dos veces lo mismo: esos pasos se saltean y todo
 * sigue editable después desde Perfil y Preferencias.
 */
const ANSWERED_BY_CV: Record<
  string,
  (profile: Profile, preferences: Preferences) => boolean
> = {
  studies: (profile) => profile.education !== '' || profile.degrees.length > 0,
  skills: (profile) =>
    profile.courses.length > 0 || profile.experienceYears !== null,
  areas: (_profile, preferences) => preferences.categories.length > 0,
  where: (_profile, preferences) => preferences.departments.length > 0,
}

const answeredSteps = (profile: Profile, preferences: Preferences): string[] =>
  Object.entries(ANSWERED_BY_CV)
    .filter(([, answered]) => answered(profile, preferences))
    .map(([id]) => id)

/**
 * The welcome, the setup, the questions, and the beat that hands over to the
 * app. Landing straight on the list and having a dialog drop on top of it read
 * as an interruption, so the intro owns the screen until it is done.
 *
 * The welcome and the setup are two screens and not one because they answer
 * different questions: "qué es esto y adónde va lo que cargo" comes first and
 * once, "cómo querés arrancar" comes every time the configuration is redone.
 */
type Phase = EtherPhase

/** Long enough to read one line, short enough that nobody waits for it. */
const HANDOVER_MS = 1100
/** The intro dims out over the tail of that beat, so it hands the screen over
 * instead of vanishing off it. The app fades in on the same background. */
const FAREWELL_MS = 350

/** Las frases que se prometen en la portada del alta, en orden. */
const PROMISE_KEYS: MessageKey[] = [
  'onboarding.setup.promise1',
  'onboarding.setup.promise2',
  'onboarding.setup.promise3',
]

/** What the answers add up to, said back in the words the person used. */
function summary(
  profile: Profile,
  preferences: Preferences,
  categories: Facet[],
  t: Translate,
  locale: string,
): string[] {
  const pesos = new Intl.NumberFormat(locale, { maximumFractionDigits: 0 })
  const lines: string[] = []
  const named = preferences.categories
    .map((value) => {
      const facet = categories.find((entry) => entry.value === value)
      return facet === undefined
        ? value
        : rubroLabel(facet.value, facet.label, t)
    })
    .slice(0, 3)

  if (named.length > 0) {
    lines.push(t('onboarding.summary.first', { areas: named.join(', ') }))
  }
  if (preferences.departments.length > 0) {
    lines.push(
      t('onboarding.summary.near', {
        zones: preferences.departments.join(', '),
      }),
    )
  }
  if (preferences.salary.min !== null) {
    lines.push(
      t('onboarding.summary.salary', {
        amount: pesos.format(preferences.salary.min),
      }),
    )
  }
  if (profile.education !== '') {
    lines.push(
      t('onboarding.summary.education', {
        level: t(EDUCATION_KEY[profile.education]).toLowerCase(),
      }),
    )
  }
  if (profile.experienceYears === 0) {
    lines.push(t('onboarding.summary.noExperience'))
  }
  const hidden = hiddenCount(preferences)
  if (hidden === 1) lines.push(t('onboarding.summary.hiddenOne'))
  if (hidden > 1) lines.push(t('onboarding.summary.hiddenMany', { n: hidden }))

  return lines
}

/** Shown in the two steps that need the board's own rubros and zonas. */
function WaitingForBoard() {
  const t = useT()
  return (
    <p className="rounded-xl bg-onpanel-wash px-3 py-2.5 text-xs leading-relaxed text-onpanel/60">
      {t('onboarding.waiting')}
    </p>
  )
}

/**
 * The body of a step, which says so when it holds more than it can show. A
 * phone draws no scrollbar, so a control below this fold is a control nobody
 * knows is there: the blurred veil and the masked fade are the only thing that
 * gives it away.
 *
 * The alto se mide del contenido y se limita con el viewport (`svh` en
 * teléfono y escritorio), así el contenedor es responsive sin alturas fijas; al
 * cambiar de paso o al aparecer una respuesta, la altura nueva se anima con
 * `heightTransition` en vez de saltar en seco (con «Reducir movimiento»,
 * directo).
 */
export function StepBody({
  children,
  step,
}: {
  children: ReactNode
  step: string
}) {
  const t = useT()
  const view = useRef<HTMLDivElement>(null)
  const content = useRef<HTMLDivElement>(null)
  const checkRef = useRef<() => void>(() => {})
  const [more, setMore] = useState(false)
  const [height, setHeight] = useState<number | undefined>(undefined)
  const preferred = useMotionReduced()
  const system = useReducedMotion()
  const quiet = preferred || system === true

  useEffect(() => {
    const box = view.current
    const inner = content.current
    if (!box || !inner) return

    const check = () => {
      const raw = Number.parseFloat(window.getComputedStyle(box).maxHeight)
      const limit = Number.isFinite(raw) ? raw : inner.offsetHeight
      const next = Math.min(inner.offsetHeight, limit)
      /* Se compara contra el alto final, no contra el que anima: si no, el
         aviso «Seguí bajando» parpadearía mientras la tarjeta crece. */
      setMore(inner.offsetHeight - box.scrollTop - next > 8)
      setHeight(next)
    }
    checkRef.current = check
    check()
    box.addEventListener('scroll', check, { passive: true })
    window.addEventListener('resize', check, { passive: true })
    /** Answers change the height as they are given, not only on arrival. */
    const observer = new ResizeObserver(check)
    observer.observe(inner)

    return () => {
      box.removeEventListener('scroll', check)
      window.removeEventListener('resize', check)
      observer.disconnect()
    }
  }, [step])

  return (
    <div>
      <m.div
        ref={view}
        animate={height === undefined ? undefined : { height }}
        className="max-h-[48svh] overflow-x-hidden overflow-y-auto xl:max-h-[58svh]"
        initial={false}
        transition={quiet ? { duration: 0 } : heightTransition}
        onAnimationComplete={() => checkRef.current()}
      >
        <m.div
          key={step}
          ref={content}
          animate={{ opacity: 1, x: 0 }}
          className="px-5 py-4"
          initial={{ opacity: 0, x: 12 }}
          transition={fadeUpTransition}
        >
          {children}
        </m.div>
      </m.div>

      <m.div
        animate={{
          gridTemplateRows: more ? '1fr' : '0fr',
          opacity: more ? 1 : 0,
        }}
        aria-hidden={!more}
        className="backdrop-glass scroll-hint grid overflow-hidden"
        initial={false}
        transition={quiet ? { duration: 0 } : heightTransition}
      >
        <div className="flex min-h-0 items-end justify-center gap-1 overflow-hidden px-3 pt-6 pb-2 text-caption font-medium text-onpanel/80">
          <ChevronDown aria-hidden className="size-3.5 shrink-0" />
          {t('onboarding.step.more')}
        </div>
      </m.div>
    </div>
  )
}

/**
 * The first thing somebody sees. The profile used to be a panel you had to go
 * looking for, which meant the first list anyone got was the same generic one:
 * asking here costs a minute and the answers are already applied by the time
 * the list appears. Nothing is required and nothing leaves the browser.
 */
export function Onboarding({
  profile,
  preferences,
  privacy,
  onChangePrivacy,
  deviceSync,
  resume,
  categories,
  departments,
  showWelcome,
  onWelcomeSeen,
  onFinish,
  onOpenTest,
}: OnboardingProps) {
  const [draftProfile, setDraftProfile] = useState<Profile>(profile)
  const [draftPreferences, setDraftPreferences] =
    useState<Preferences>(preferences)
  const [draftResume, setDraftResume] = useState<Resume>(resume)
  const [phase, setPhase] = useState<Phase>(showWelcome ? 'welcome' : 'setup')
  const [leaving, setLeaving] = useState(false)
  const [index, setIndex] = useState(0)
  /** A CV that gave nothing away skips its own screen: the questions start,
   * and this is the one line that explains why. */
  const [cvMissed, setCvMissed] = useState(false)
  /** Los pasos que la lectura del CV dejó contestados, sacados del recorrido. */
  const [skipped, setSkipped] = useState<string[]>([])
  /** El último "Siguiente" dejó la pregunta sin contestar: Ether lo comenta en
   * el paso que sigue, una vez, y se apaga al moverse de otra forma. */
  const [skippedPrevious, setSkippedPrevious] = useState(false)
  /** Cuántas secciones del test hay hechas en este navegador. Se lee al abrir:
   * hacer el test saca de este recorrido. */
  const [testProgress] = useState(() => ({
    done: completedSections(readTest().answers).length,
    total: SECTION_COUNT,
  }))
  /** El título de la pantalla que está a la vista: recibe el foco al cambiar. */
  const headingRef = useRef<HTMLHeadingElement>(null)
  const arrived = useRef(false)
  /** Palabras escritas en el recorrido que disparan un gesto de Ether. */
  const [wordSignal, setWordSignal] = useState<EtherSignal | null>(null)
  const wordSeen = useRef<{ field: EventTarget | null; id: string }>({
    field: null,
    id: '',
  })
  /**
   * Si la persona ya tocó los pasos de rubros o de zona (o ya traía una
   * elección guardada): la preselección de lo detectado es una sugerencia
   * para quien todavía no eligió, nunca una corrección de lo que ya eligió.
   */
  const [touchedAreas, setTouchedAreas] = useState(
    () =>
      preferences.categories.length > 0 ||
      preferences.hiddenCategories.length > 0,
  )
  const [touchedWhere, setTouchedWhere] = useState(
    () =>
      preferences.departments.length > 0 ||
      preferences.hiddenDepartments.length > 0,
  )
  const t = useT()
  const locale = useLocale()
  const duration = useTestDuration()

  const ready = categories.length > 0

  /**
   * Lo que se entrega al final, leído en el momento de entregarlo. Si el efecto
   * dependiera de esto, cada render del padre le rearmaba los dos relojes y la
   * despedida podía no llegar nunca.
   */
  const finish = useEffectEvent(() =>
    onFinish(draftProfile, draftPreferences, draftResume),
  )

  /** The handover is a beat, not a gate: it runs itself out and leaves. */
  useEffect(() => {
    if (phase !== 'done') return

    const farewell = setTimeout(
      () => setLeaving(true),
      HANDOVER_MS - FAREWELL_MS,
    )
    const handover = setTimeout(finish, HANDOVER_MS)

    return () => {
      clearTimeout(farewell)
      clearTimeout(handover)
    }
  }, [phase])

  const lines = summary(
    draftProfile,
    draftPreferences,
    categories,
    t,
    htmlLang(locale),
  )
  /** Whether there is anything to say back. The summary is the honest test:
   * counting preferences alone called a filled-in profile "nothing". */
  const answered = lines.length > 0

  const pickEducation = (level: EducationLevel) =>
    setDraftProfile((current) => ({
      ...current,
      education: current.education === level ? '' : level,
    }))

  /** Un curso de idiomas ya dice lo que dice el CV: lo elegido en "¿Y qué sabés
   * hacer?" se suma a los idiomas de "Tu perfil" para no preguntar dos veces lo
   * mismo. Solo entra lo que se agrega en esta pasada, así quitar un idioma de
   * Datos no lo trae de vuelta. */
  const pickCourses = (courses: string[]) => {
    setDraftResume((current) =>
      bridgeCourses(current, addedCourses(draftProfile.courses, courses)),
    )
    setDraftProfile((current) => ({ ...current, courses }))
  }

  /** Lo que sugiere el perfil: va primero en los pasos de rubros y de zona. */
  const rubros = splitRubros(
    categories,
    detectRubros(draftProfile, draftResume),
  )
  const zones = splitDepartments(departments.slice(0, 19), draftResume)

  /**
   * Sugerencia preseleccionada: lo detectado entra como "querido" sólo
   * mientras la persona no tocó ese paso ni traía una elección guardada.
   * Lo que está oculto a propósito no se desoculta, y tocar un chip apaga la
   * sugerencia para siempre en esta pasada.
   */
  const detectedRubrosKey = rubros.detected
    .map((facet) => facet.value)
    .join(',')
  useEffect(() => {
    if (touchedAreas || detectedRubrosKey === '') return
    const wanted = detectedRubrosKey.split(',')
    setDraftPreferences((current) => {
      const missing = wanted.filter(
        (value) =>
          !current.categories.includes(value) &&
          !current.hiddenCategories.includes(value),
      )
      if (missing.length === 0) return current
      return { ...current, categories: [...missing, ...current.categories] }
    })
  }, [detectedRubrosKey, touchedAreas])

  const detectedZonesKey = zones.detected.map((facet) => facet.value).join(',')
  useEffect(() => {
    if (touchedWhere || detectedZonesKey === '') return
    const wanted = detectedZonesKey.split(',')
    setDraftPreferences((current) => {
      const missing = wanted.filter(
        (value) =>
          !current.departments.includes(value) &&
          !current.hiddenDepartments.includes(value),
      )
      if (missing.length === 0) return current
      return { ...current, departments: [...missing, ...current.departments] }
    })
  }, [detectedZonesKey, touchedWhere])

  /**
   * One question per screen. Two of the old steps hid a control below the fold
   * of the card's own scroller on a phone, where there is no scrollbar to give
   * it away: the orden de preferencia and the sueldo were simply never seen.
   * Splitting costs a tap each and makes every control visible on arrival.
   */
  const allSteps: Step[] = [
    {
      id: 'studies',
      icon: GraduationCap,
      title: t('onboarding.studies.title'),
      hint: t('onboarding.studies.hint'),
      body: (
        <div className="space-y-5">
          <PanelGroup title={t('onboarding.studies.level')}>
            {EDUCATION_LEVELS.map((level) => (
              <PanelChip
                key={level}
                active={draftProfile.education === level}
                onClick={() => pickEducation(level)}
              >
                {t(EDUCATION_KEY[level])}
              </PanelChip>
            ))}
          </PanelGroup>

          <Combobox
            entries={DEGREES}
            label={t('onboarding.studies.degrees')}
            placeholder={t('onboarding.studies.degreesPlaceholder')}
            selected={draftProfile.degrees}
            onChange={(degrees) =>
              setDraftProfile((current) => withDegrees(current, degrees))
            }
          />
        </div>
      ),
    },
    {
      id: 'skills',
      icon: Sparkles,
      title: t('onboarding.skills.title'),
      hint: t('onboarding.skills.hint'),
      body: (
        <div className="space-y-5">
          <Combobox
            entries={COURSES}
            label={t('onboarding.skills.courses')}
            placeholder={t('onboarding.skills.coursesPlaceholder')}
            selected={draftProfile.courses}
            onChange={pickCourses}
          />

          <ExperienceField
            value={draftProfile.experienceYears}
            onChange={(experienceYears) =>
              setDraftProfile((current) => ({ ...current, experienceYears }))
            }
          />

          {draftProfile.experienceYears === 0 ? (
            <p className="rounded-xl bg-onpanel-wash px-3 py-2.5 text-xs leading-relaxed text-onpanel/70">
              {t('onboarding.skills.noExperience')}
            </p>
          ) : null}
        </div>
      ),
    },
    {
      id: 'perfil',
      icon: UserRound,
      title: t('onboarding.profile.title'),
      hint: t('onboarding.profile.hint'),
      body: <PerfilStep onChange={setDraftResume} resume={draftResume} />,
    },
    {
      id: 'areas',
      icon: Target,
      title: t('onboarding.areas.title'),
      hint: t('onboarding.areas.hint'),
      body: !ready ? (
        <WaitingForBoard />
      ) : (
        <StanceChips
          detected={rubros.detected}
          detectedTitle={t('onboarding.areas.detected')}
          facets={[...rubros.detected, ...rubros.rest]}
          hint={t('onboarding.areas.stanceHint')}
          lists={categoryStances(draftPreferences)}
          title={t('onboarding.areas.group')}
          onChange={(lists) => {
            setTouchedAreas(true)
            setDraftPreferences((current) =>
              withCategoryStances(current, lists),
            )
          }}
        />
      ),
    },
    /** Only worth asking once there are two things to put in an order. */
    ...(draftPreferences.categories.length > 1
      ? [
          {
            id: 'order',
            icon: ListOrdered,
            title: t('onboarding.order.title'),
            hint: t('onboarding.order.hint'),
            body: (
              <PriorityList
                empty={t('onboarding.order.empty')}
                labelOf={(value: string) =>
                  categories.find((facet) => facet.value === value)?.label
                }
                title={t('onboarding.order.group')}
                values={draftPreferences.categories}
                onChange={(values: string[]) =>
                  setDraftPreferences((current) => ({
                    ...current,
                    categories: values,
                  }))
                }
              />
            ),
          },
        ]
      : []),
    {
      id: 'where',
      icon: MapPin,
      title: t('onboarding.where.title'),
      hint: t('onboarding.where.hint'),
      body: !ready ? (
        <WaitingForBoard />
      ) : (
        <StanceChips
          detected={zones.detected}
          detectedTitle={t('onboarding.where.detected')}
          facets={[...zones.detected, ...zones.rest]}
          hint={t('onboarding.where.stanceHint')}
          lists={departmentStances(draftPreferences)}
          title={t('onboarding.where.group')}
          onChange={(lists) => {
            setTouchedWhere(true)
            setDraftPreferences((current) =>
              withDepartmentStances(current, lists),
            )
          }}
        />
      ),
    },
    {
      id: 'pay',
      icon: Wallet,
      title: t('onboarding.pay.title'),
      hint: t('onboarding.pay.hint'),
      body: (
        <SalaryRange
          value={draftPreferences.salary}
          onChange={(salary) =>
            setDraftPreferences((current) => ({ ...current, salary }))
          }
        />
      ),
    },
    {
      id: 'shape',
      icon: Briefcase,
      title: t('onboarding.shape.title'),
      hint: t('onboarding.shape.hint'),
      body: (
        <div className="space-y-5">
          <PanelGroup title={t('onboarding.shape.modes')}>
            {MODE_OPTIONS.map((option) => (
              <PanelChip
                key={option.value}
                active={draftPreferences.modes.includes(option.value)}
                onClick={() =>
                  setDraftPreferences((current) => ({
                    ...current,
                    modes: toggleValue(current.modes, option.value),
                  }))
                }
              >
                {t(option.key)}
              </PanelChip>
            ))}
          </PanelGroup>

          <PanelGroup title={t('onboarding.shape.jobTypes')}>
            {JOB_TYPE_OPTIONS.map((option) => (
              <PanelChip
                key={option.value}
                active={draftPreferences.jobTypes.includes(option.value)}
                onClick={() =>
                  setDraftPreferences((current) => ({
                    ...current,
                    jobTypes: toggleValue(current.jobTypes, option.value),
                  }))
                }
              >
                {t(option.key)}
              </PanelChip>
            ))}
          </PanelGroup>

          <PanelGroup title={t('onboarding.shape.levels')}>
            {LEVEL_OPTIONS.map((option) => (
              <PanelChip
                key={option.value}
                active={draftPreferences.levels.includes(option.value)}
                onClick={() =>
                  setDraftPreferences((current) => ({
                    ...current,
                    levels: toggleValue(current.levels, option.value),
                  }))
                }
              >
                {t(option.key)}
              </PanelChip>
            ))}
          </PanelGroup>
        </div>
      ),
    },
    {
      id: 'test',
      icon: Brain,
      title: t('onboarding.test.title', {
        min: testMinutes(duration),
      }),
      hint: t('onboarding.test.hint'),
      body: (
        <SelfTestStep onLater={() => goNext()} onTakeTest={() => takeTest()} />
      ),
    },
    {
      id: 'devices',
      icon: Smartphone,
      title: t('onboarding.devices.title'),
      hint: t('onboarding.devices.hint'),
      body: (
        <div className="space-y-5">
          <DeviceSyncSection centerQr privacy={privacy} sync={deviceSync} />
          <p className="text-caption leading-relaxed text-onpanel/60">
            {t('onboarding.devices.later')}
          </p>
        </div>
      ),
    },
    {
      id: 'summary',
      icon: ClipboardCheck,
      title: t('onboarding.summary.title'),
      hint: t('onboarding.summary.hint'),
      body:
        lines.length === 0 ? (
          <p className="rounded-xl bg-onpanel-wash px-3 py-3 text-sm leading-relaxed text-onpanel/70">
            {t('onboarding.summary.empty')}
          </p>
        ) : (
          <ul className="space-y-2.5">
            {lines.map((line) => (
              <li
                key={line}
                className="flex gap-2.5 text-sm leading-relaxed text-onpanel/80"
              >
                <Check
                  aria-hidden
                  className="mt-0.5 size-4 shrink-0 text-sky"
                />
                {line}
              </li>
            ))}
          </ul>
        ),
    },
  ]

  const steps = allSteps.filter((entry) => !skipped.includes(entry.id))
  const step = steps[index]
  const isLast = index === steps.length - 1
  /** Skipping is finishing without the answers of this run, not postponing the
   * question: on a first visit that leaves everything empty, and on a rerun it
   * leaves what was already saved exactly as it was. */
  const skip = () => onFinish(profile, preferences, resume)
  /** Avanza, o cierra el recorrido si era el último paso. */
  const goNext = () => {
    setSkippedPrevious(
      step !== undefined &&
        !isStepAnswered(step.id, draftProfile, draftPreferences, draftResume),
    )
    if (isLast) setPhase('done')
    else setIndex((current) => current + 1)
  }
  /** Guarda lo contestado y abre el test; el onboarding no vuelve a mostrarse. */
  const takeTest = () => {
    onFinish(draftProfile, draftPreferences, draftResume)
    onOpenTest()
  }
  const back = () => {
    setSkippedPrevious(false)
    if (index === 0) setPhase('setup')
    else setIndex((current) => current - 1)
  }
  /** Salta a otra pregunta desde el mapa: nada de lo contestado se toca. */
  const jumpTo = (position: number) => {
    setSkippedPrevious(false)
    setIndex(position)
  }

  /** Read once: what the welcome says does not change, and somebody who ya
   * pasó por acá no está pidiendo que se lo presenten de nuevo. */
  const leaveWelcome = () => {
    onWelcomeSeen()
    setPhase('setup')
  }

  /** Arranca las preguntas sacando del recorrido las que ya están contestadas,
   * así una lectura completa deja solo lo que el CV no puede saber. Los cursos
   * que trajo el CV se vuelven idiomas del perfil, igual que a mano. */
  const startSteps = (answered: string[], courses: string[]) => {
    setDraftResume((current) =>
      bridgeCourses(current, addedCourses(profile.courses, courses)),
    )
    setSkipped(answered)
    setIndex(0)
    setPhase('steps')
  }

  /* Ether: qué dice según la pantalla, el paso y lo contestado. Todo sale del
     diccionario y de estas respuestas, nada se manda a ningún lado. */
  const cue = useEtherCue(
    etherCue(
      etherContext({
        phase,
        step: phase === 'steps' ? (step?.id ?? null) : null,
        index,
        total: steps.length,
        zdr: privacy.zdr,
        cvMissed,
        cvAnswered: skipped.length,
        skippedPrevious,
        profile: draftProfile,
        preferences: draftPreferences,
        resume: draftResume,
        test: testProgress,
        summaryLines: lines.length,
      }),
      t,
    ),
    phase === 'steps' ? `steps:${step?.id ?? ''}` : phase,
  )
  /** Ether acompaña desde la izquierda, y en las preguntas se corre a la
   * derecha para dejarle la izquierda al mapa. */
  const side = phase === 'steps' ? 'right' : 'left'

  /** Al cambiar de pantalla o de paso el foco va al título, para que el lector
   * de pantalla lea dónde está y el teclado siga desde ahí. No se mueve al
   * abrir, porque nadie pidió nada todavía. */
  useEffect(() => {
    if (!arrived.current) {
      arrived.current = true
      return
    }
    headingRef.current?.focus({ preventScroll: true })
  }, [phase, step?.id])

  /** Cualquier campo de texto del recorrido: una palabra conocida hace
   * reaccionar a Ether una sola vez mientras siga escrita. */
  const handleWords = (event: FormEvent<HTMLDivElement>) => {
    const field = event.target
    if (
      !(field instanceof HTMLInputElement) &&
      !(field instanceof HTMLTextAreaElement)
    )
      return
    const reaction = etherWordReaction(field.value)
    if (!reaction) {
      wordSeen.current = { field, id: '' }
      return
    }
    if (wordSeen.current.field === field && wordSeen.current.id === reaction.id)
      return
    wordSeen.current = { field, id: reaction.id }
    setWordSignal((current) => ({
      id: (current?.id ?? 0) + 1,
      reaction: reaction.reaction,
      intensity: reaction.intensity,
    }))
  }

  return (
    <m.div
      animate={{ opacity: leaving ? 0 : 1 }}
      className="fixed inset-0 z-[60] overflow-y-auto bg-mist"
      data-onboarding
      transition={{ duration: leaving ? FAREWELL_MS / 1000 : 0 }}
      onInput={handleWords}
    >
      <div className="mx-auto grid min-h-svh w-full max-w-lg content-center gap-4 pt-[max(1.5rem,env(safe-area-inset-top))] pr-[max(1.25rem,env(safe-area-inset-right))] pb-[max(1.5rem,env(safe-area-inset-bottom))] pl-[max(1.25rem,env(safe-area-inset-left))] sm:pt-10 sm:pb-10 xl:max-w-none xl:grid-cols-[16rem_32rem_16rem] xl:justify-center xl:gap-x-8">
        <EtherGuide
          className={`xl:row-start-1 ${
            side === 'right'
              ? 'xl:col-start-3 xl:self-start'
              : 'xl:col-start-1 xl:self-center'
          }`}
          cue={cue}
          side={side}
          signal={wordSignal}
        />

        <div className="min-w-0 xl:col-start-2 xl:row-start-1 xl:self-center">
          {phase === 'welcome' ? (
            <m.section
              key="welcome"
              animate={{ opacity: 1, y: 0 }}
              className="w-full"
              initial={{ opacity: 0, y: 16 }}
              transition={fadeUpTransition}
            >
              <m.img
                alt=""
                animate={{ scale: 1, opacity: 1 }}
                className="size-12 rounded-2xl shadow-[var(--shadow-match)] sm:size-14"
                initial={{ scale: 0.8, opacity: 0 }}
                src="/logo.png"
                transition={islandTransition}
                width={56}
                height={56}
              />

              <h1
                ref={headingRef}
                className="mt-4 text-2xl leading-tight font-semibold tracking-tight text-ink outline-none sm:mt-5 sm:text-display"
                tabIndex={-1}
              >
                {t('onboarding.welcome.title')}
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-soft">
                {t('onboarding.welcome.lead')}
              </p>

              <div className="mt-5 flex gap-2.5 rounded-2xl border border-sky/60 bg-surface px-5 py-3 sm:mt-6">
                <ShieldCheck
                  aria-hidden
                  className="mt-0.5 size-4 shrink-0 text-brand"
                />
                <p className="text-sm leading-relaxed text-soft">
                  {t('onboarding.welcome.privacyLead')}{' '}
                  <strong className="font-semibold">
                    {t('onboarding.welcome.privacyStrong')}
                  </strong>
                  {t('onboarding.welcome.privacyRest')}
                  {SERVICES_ENABLED
                    ? t('onboarding.welcome.privacyService')
                    : null}
                </p>
              </div>

              <div className="mt-3 rounded-2xl border border-sky/60 bg-surface px-5 py-3">
                <Switch
                  checked={privacy.zdr}
                  hint={t('onboarding.welcome.zdrHint')}
                  label={t('onboarding.welcome.zdr')}
                  onChange={(on) => onChangePrivacy(withZdr(privacy, on))}
                  tone="surface"
                />
              </div>

              <div className="mt-6 sm:mt-7">
                <m.button
                  className="inline-flex items-center gap-2 rounded-2xl bg-panel px-5 py-3 text-sm font-semibold text-onpanel shadow-[var(--shadow-panel)] transition-opacity hover:opacity-90"
                  type="button"
                  whileTap={press}
                  onClick={leaveWelcome}
                >
                  {t('onboarding.welcome.cta')}
                  <ArrowRight aria-hidden className="size-4" />
                </m.button>
              </div>
            </m.section>
          ) : phase === 'setup' ? (
            <m.section
              key="setup"
              animate={{ opacity: 1, y: 0 }}
              className="w-full"
              initial={{ opacity: 0, y: 16 }}
              transition={fadeUpTransition}
            >
              <h1
                ref={headingRef}
                className="text-2xl leading-tight font-semibold tracking-tight text-ink outline-none sm:text-display"
                tabIndex={-1}
              >
                {t('onboarding.setup.title')}
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-soft">
                {t('onboarding.setup.lead')}
              </p>

              <ul className="mt-5 space-y-2 sm:mt-6 sm:space-y-2.5">
                {PROMISE_KEYS.map((key, position) => (
                  <m.li
                    key={key}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex gap-2.5 text-sm leading-relaxed text-soft"
                    initial={{ opacity: 0, y: 8 }}
                    transition={{
                      ...fadeUpTransition,
                      delay: stagger(position + 1, 0.07, 0.3),
                    }}
                  >
                    <Check
                      aria-hidden
                      className="mt-0.5 size-4 shrink-0 text-brand"
                    />
                    {t(key)}
                  </m.li>
                ))}
              </ul>

              {/* El atajo: las dos primeras preguntas ya están contestadas en el
                CV de quien lo tiene a mano. */}
              <div className="mt-5 rounded-[22px] bg-panel px-5 py-4 text-onpanel shadow-[var(--shadow-panel)] sm:mt-6">
                <CvImport
                  categories={categories}
                  existingPhoto={draftResume.photo}
                  preferences={draftPreferences}
                  profile={draftProfile}
                  title={t('onboarding.setup.cvTitle')}
                  withResume={false}
                  onApply={(profile, preferences, found) => {
                    setDraftProfile(profile)
                    setDraftPreferences(preferences)
                    if (found.photo) {
                      setDraftResume((current) => mergeReading(current, found))
                    }
                    setTouchedAreas(
                      preferences.categories.length > 0 ||
                        preferences.hiddenCategories.length > 0,
                    )
                    setTouchedWhere(
                      preferences.departments.length > 0 ||
                        preferences.hiddenDepartments.length > 0,
                    )
                    startSteps(
                      answeredSteps(profile, preferences),
                      profile.courses,
                    )
                  }}
                  onEmpty={() => {
                    setCvMissed(true)
                    startSteps([], draftProfile.courses)
                  }}
                />
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-2 sm:mt-7">
                <m.button
                  className="inline-flex items-center gap-2 rounded-2xl bg-panel px-5 py-3 text-sm font-semibold text-onpanel shadow-[var(--shadow-panel)] transition-opacity hover:opacity-90"
                  type="button"
                  whileTap={press}
                  onClick={() => setPhase('steps')}
                >
                  {t('onboarding.setup.answerMyself')}
                  <ArrowRight aria-hidden className="size-4" />
                </m.button>
                <button
                  className="inline-flex items-center rounded-xl px-3 py-2.5 text-sm font-medium text-muted transition-colors hover:bg-surface hover:text-ink pointer-coarse:min-h-11"
                  type="button"
                  onClick={skip}
                >
                  {t('onboarding.setup.skip')}
                </button>
              </div>
            </m.section>
          ) : phase === 'done' ? (
            <m.section
              key="done"
              animate={{ opacity: 1, y: 0 }}
              className="w-full text-center"
              initial={{ opacity: 0, y: 16 }}
              transition={fadeUpTransition}
            >
              <m.span
                animate={{ scale: 1 }}
                className="mx-auto grid size-14 place-items-center rounded-full bg-panel text-onpanel shadow-[var(--shadow-match)]"
                initial={{ scale: 0.7 }}
                transition={islandTransition}
              >
                <Check aria-hidden className="size-7" />
              </m.span>

              <h2
                ref={headingRef}
                className="mt-5 text-xl font-semibold tracking-tight text-ink outline-none"
                tabIndex={-1}
              >
                {answered
                  ? t('onboarding.done.answered')
                  : t('onboarding.done.empty')}
              </h2>
              <p className="mt-1.5 text-sm text-muted">
                {lines.length > 0 ? lines[0] : t('onboarding.done.allOffers')}
              </p>
            </m.section>
          ) : step ? (
            <m.section
              key="steps"
              animate={{ opacity: 1, y: 0 }}
              aria-labelledby="onboarding-title"
              className="w-full overflow-hidden rounded-[26px] bg-panel text-onpanel shadow-[var(--shadow-panel)] ring-1 ring-onpanel/10"
              initial={{ opacity: 0, y: 16 }}
              transition={islandTransition}
            >
              <div className="flex items-center gap-3 px-5 pt-5">
                <span className="grid size-9 shrink-0 place-items-center rounded-full bg-onpanel-wash text-onpanel">
                  <step.icon aria-hidden className="size-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-caption font-medium text-onpanel-muted tabular-nums">
                    {t('onboarding.step.counter', {
                      index: index + 1,
                      total: steps.length,
                    })}
                  </p>
                  <h2
                    ref={headingRef}
                    className="text-title leading-tight font-semibold tracking-tight text-balance outline-none sm:truncate"
                    id="onboarding-title"
                    tabIndex={-1}
                  >
                    {step.title}
                  </h2>
                </div>
                <button
                  className="-mr-2 inline-flex shrink-0 items-center justify-center rounded-lg px-2 py-1 text-caption font-medium text-onpanel-muted transition-colors hover:bg-onpanel-wash hover:text-onpanel pointer-coarse:min-h-11 pointer-coarse:min-w-11"
                  type="button"
                  onClick={skip}
                >
                  {t('onboarding.step.skip')}
                </button>
              </div>

              <div className="mt-3 flex gap-1 px-5">
                {steps.map((entry, position) => (
                  <span
                    key={entry.id}
                    className={`h-1 flex-1 rounded-full transition-colors ${
                      position <= index ? 'bg-sky' : 'bg-onpanel/15'
                    }`}
                  />
                ))}
              </div>

              <p className="px-5 pt-3 text-xs leading-relaxed text-onpanel/60">
                {step.hint}
              </p>

              {cvMissed && index === 0 ? (
                <p className="mx-5 mt-2 rounded-lg bg-onpanel-wash px-3 py-2 text-caption leading-relaxed text-onpanel/70">
                  {t('onboarding.cv.missed')}
                </p>
              ) : null}

              {skipped.length > 0 && index === 0 ? (
                <p className="mx-5 mt-2 rounded-lg bg-onpanel-wash px-3 py-2 text-caption leading-relaxed text-onpanel/70">
                  {t('onboarding.cv.answered', {
                    questions:
                      skipped.length === 1
                        ? t('onboarding.cv.one')
                        : t('onboarding.cv.many', { n: skipped.length }),
                  })}
                </p>
              ) : null}

              <StepBody step={step.id}>{step.body}</StepBody>

              <div className="flex items-center gap-2 border-t border-onpanel/10 px-5 py-3.5">
                <button
                  className="-ml-3 inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-medium text-onpanel/60 transition-colors hover:bg-onpanel-wash hover:text-onpanel pointer-coarse:min-h-11"
                  type="button"
                  onClick={back}
                >
                  <ArrowLeft aria-hidden className="size-3.5" />
                  {t('onboarding.step.back')}
                </button>

                <m.button
                  className="ml-auto inline-flex items-center gap-1.5 rounded-xl bg-sky px-4 py-2 text-sm font-medium text-ink transition-colors hover:bg-sky/85 pointer-coarse:min-h-11"
                  type="button"
                  whileTap={press}
                  onClick={goNext}
                >
                  {isLast
                    ? answered
                      ? t('onboarding.step.seeMine')
                      : t('onboarding.step.seeOffers')
                    : t('onboarding.step.next')}
                  {isLast ? (
                    <Check aria-hidden className="size-4" />
                  ) : (
                    <ArrowRight aria-hidden className="size-4" />
                  )}
                </m.button>
              </div>
            </m.section>
          ) : null}
        </div>

        {phase === 'steps' ? (
          <StepMap
            className="no-scrollbar hidden xl:col-start-1 xl:row-start-1 xl:block xl:max-h-[min(32rem,calc(100svh-8rem))] xl:self-start xl:overflow-y-auto xl:pr-1"
            index={index}
            steps={steps}
            onSelect={jumpTo}
          />
        ) : null}
      </div>
    </m.div>
  )
}
