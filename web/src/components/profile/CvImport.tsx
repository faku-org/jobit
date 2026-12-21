import {
  Check,
  Pencil,
  Plus,
  ShieldCheck,
  Upload,
  X,
} from '../../lib/icons.tsx'
import { AnimatePresence, m } from 'motion/react'
import { type ChangeEvent, useEffect, useRef, useState } from 'react'
import { useT } from '../../hooks/useLocale.ts'
import { useMotionReduced } from '../../hooks/useDisplay.ts'
import { holdBusy } from '../../hooks/useSettlingBusy.ts'
import { EDUCATION_KEY } from '../../lib/education.ts'
import { COURSES, DEGREES } from '../../lib/catalog.ts'
import {
  type CvReading,
  EMPTY_READING,
  isEmptyReading,
  readCv,
} from '../../lib/cv.ts'
import {
  applyCvReading,
  CV_BEATS,
  CV_BUBBLE_MS,
  cvBubbles,
  cvFoundCount,
  cvPreviewRows,
  type CvBeat,
  type CvBubble,
  type CvStage,
} from '../../lib/cvImport.ts'
import { fadeUpTransition, press, stagger } from '../../lib/motion.ts'
import { EDUCATION_LEVELS, type Profile } from '../../lib/profile.ts'
import {
  LANGUAGE_LEVEL_KEY,
  type ResumeFound,
  type ResumeLanguage,
  type ResumeLink,
} from '../../lib/resume.ts'
import type { Facet, Preferences } from '../../lib/types.ts'
import { Aura } from '../ui/Aura.tsx'
import { EtherCompanion } from '../ether/EtherCompanion.tsx'
import { Combobox } from '../ui/Combobox.tsx'
import { ExperienceField } from './ExperienceField.tsx'
import { LanguagesField } from './LanguagesField.tsx'
import { LinksField } from './LinksField.tsx'
import { PanelChip } from './PanelControls.tsx'
import { rubroLabel } from '../../lib/rubros.ts'
import { CvEtherProcessing, CvProfilePreview } from './CvImportEther.tsx'

/** Las auras de acá viven sobre el panel y no sobre una tarjeta. */
const ON_PANEL = '[--aura-base:var(--color-panel)] [--aura-tone:40%]'

interface CvImportProps {
  profile: Profile
  preferences: Preferences
  categories: Facet[]
  /** Lo tildado de idiomas, links y ubicación va como tercer argumento. */
  onApply: (
    profile: Profile,
    preferences: Preferences,
    found: ResumeFound,
  ) => void
  /** Si quien llama guarda idiomas y links (el panel del perfil). El onboarding
   * todavía no tiene dónde, así que no los ofrece: tildar algo que se pierde
   * sería mentirle a la persona. */
  withResume?: boolean
  /** Foto que ya está en el perfil: no se pisa; se avisa y se mantiene. */
  existingPhoto?: string
  /** Dentro de un panel de columnas: cada pieza (la entrada, el resumen, cada
   * grupo leído, el botón de sumar) sale como hija directa para que se reparta
   * entre las columnas en vez de ser una tarjeta que no entra en una. */
  columns?: boolean
  title?: string
  onEmpty?: () => void
}

const MAX_FILE_BYTES = 8 * 1024 * 1024
const ACCEPT = '.pdf,.txt,.md,.markdown,text/plain,application/pdf'

const isPdf = (file: File): boolean =>
  file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')

/**
 * El lector de PDF se trae recién cuando hace falta, y se trae desde acá: un
 * `import()` adentro del componente es sintaxis que el compilador de React no
 * sabe leer, y le hacía perder la memoización de todo `CvImport`.
 */
const readFile = async (
  file: File,
): Promise<{ text: string; photo: string | null }> =>
  isPdf(file)
    ? (await import('../../lib/pdf.ts')).extractPdf(file)
    : { text: await file.text(), photo: null }

const labelOf = (id: string): string =>
  [...DEGREES, ...COURSES].find((entry) => entry.id === id)?.label ?? id

function Pick({
  label,
  checked,
  onToggle,
}: {
  label: string
  checked: boolean
  onToggle: () => void
}) {
  return (
    <button
      aria-pressed={checked}
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
        checked
          ? 'bg-sky text-ink'
          : 'bg-onpanel-wash text-onpanel-muted hover:bg-onpanel-wash'
      }`}
      type="button"
      onClick={onToggle}
    >
      {checked ? <Check aria-hidden className="size-3" /> : null}
      {label}
    </button>
  )
}

function Group({
  title,
  children,
  fix,
}: {
  title: string
  /** Lo que se leyó, para tildar o destilar de a uno. */
  children: React.ReactNode
  /** "Algo está mal": cambia lo leído por el mismo control del perfil. */
  fix?: {
    open: boolean
    edited: boolean
    onToggle: () => void
    editor: React.ReactNode
  }
}) {
  const t = useT()
  return (
    <div>
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm font-semibold text-onpanel">
          {title}
          {fix?.edited && !fix.open ? (
            <span className="ml-1.5 font-medium tracking-normal normal-case">
              {t('cv.corrected')}
            </span>
          ) : null}
        </p>
        {fix ? (
          <button
            aria-expanded={fix.open}
            aria-label={
              fix.open
                ? t('cv.fixAria.open', { title: title.toLowerCase() })
                : t('cv.fixAria.closed', { title: title.toLowerCase() })
            }
            className="inline-flex min-h-8 shrink-0 items-center gap-1 rounded-lg px-1.5 text-caption font-medium text-onpanel/75 transition-colors hover:bg-onpanel/15 hover:text-onpanel focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
            type="button"
            onClick={fix.onToggle}
          >
            {fix.open ? (
              <Check aria-hidden className="size-3" />
            ) : (
              <Pencil aria-hidden className="size-3" />
            )}
            {fix.open ? t('cv.fixDone') : t('cv.fixOpen')}
          </button>
        ) : null}
      </div>
      {fix?.open ? (
        <div className="mt-2 space-y-2">
          {fix.editor}
          <p className="text-caption leading-relaxed text-onpanel-faint">
            {t('cv.fixNote')}
          </p>
        </div>
      ) : (
        <div className="mt-2 flex flex-wrap gap-1.5">{children}</div>
      )}
    </div>
  )
}

/**
 * Reads a CV — or a LinkedIn profile saved as PDF — and matches it against the
 * same closed lists the profile uses. The file is opened in this browser and
 * nothing is uploaded; there is no server that could receive it.
 */
export function CvImport({
  profile,
  preferences,
  categories,
  onApply,
  onEmpty,
  withResume = true,
  existingPhoto = '',
  columns = false,
  title,
}: CvImportProps) {
  const t = useT()
  const reduced = useMotionReduced()
  const heading = title ?? t('cv.title')
  const [stage, setStage] = useState<CvStage>('idle')
  const [reading, setReading] = useState<CvReading>(EMPTY_READING)
  const [dropped, setDropped] = useState<Set<string>>(new Set())
  /** Foto extraída del PDF en este navegador, o null si no traía. */
  const [extractedPhoto, setExtractedPhoto] = useState<string | null>(null)
  /** El PDF se abrió pero no tenía una foto que se pueda usar. */
  const [photoMissing, setPhotoMissing] = useState(false)
  const [bubbles, setBubbles] = useState<CvBubble[]>([])
  /** Cuántas burbujas de Ether ya se mostraron. */
  const [shown, setShown] = useState(0)
  /** Grupos abiertos en "Algo está mal", y los que ya se corrigieron. */
  const [fixing, setFixing] = useState<Set<string>>(new Set())
  const [edited, setEdited] = useState<Set<string>>(new Set())
  const [error, setError] = useState<string | null>(null)
  const input = useRef<HTMLInputElement>(null)
  const reviewRef = useRef<HTMLDivElement>(null)
  const readTicket = useRef(0)

  useEffect(
    () => () => {
      readTicket.current += 1
    },
    [],
  )

  /** Las burbujas salen de a una sobre lo que el lector ya encontró. Con
   * «Reducir movimiento» aparecen todas juntas, sin espera. */
  useEffect(() => {
    if (bubbles.length === 0) {
      setShown(0)
      return
    }
    if (reduced) {
      setShown(bubbles.length)
      return
    }
    setShown(1)
    if (bubbles.length === 1) return
    let count = 1
    const id = window.setInterval(() => {
      count += 1
      setShown(Math.min(count, bubbles.length))
      if (count >= bubbles.length) window.clearInterval(id)
    }, CV_BUBBLE_MS)
    return () => window.clearInterval(id)
  }, [bubbles, reduced])

  useEffect(() => {
    if (stage !== 'review') return
    reviewRef.current?.scrollIntoView({
      behavior: reduced ? 'auto' : 'smooth',
      block: 'nearest',
    })
  }, [stage, reduced])

  const kept = (key: string) => !dropped.has(key)
  const toggle = (key: string) =>
    setDropped((current) => {
      const next = new Set(current)
      if (next.has(key)) next.delete(key)
      else next.add(key)
      return next
    })

  const flip = (key: string) =>
    setFixing((current) => {
      const next = new Set(current)
      if (next.has(key)) next.delete(key)
      else next.add(key)
      return next
    })

  /** Lo que la persona corrige es lo que quiere: queda tildado. */
  const correct = (group: string, revive: string[] = [group]) => {
    setEdited((current) => new Set(current).add(group))
    setDropped((current) => {
      const next = new Set(current)
      for (const key of revive) next.delete(key)
      return next
    })
  }

  const fixDegrees = (degrees: string[]) => {
    correct(
      'degrees',
      degrees.map((id) => `degree:${id}`),
    )
    setReading((current) => ({ ...current, degrees }))
  }
  const fixCourses = (courses: string[]) => {
    correct(
      'courses',
      courses.map((id) => `course:${id}`),
    )
    setReading((current) => ({ ...current, courses }))
  }
  const fixLanguages = (languages: ResumeLanguage[]) => {
    correct(
      'languages',
      languages.map((language) => `lang:${language.name}`),
    )
    setReading((current) => ({ ...current, languages }))
  }
  const fixLinks = (links: ResumeLink[]) => {
    correct(
      'links',
      links.map((link) => `link:${link.url}`),
    )
    setReading((current) => ({ ...current, links }))
  }

  const reset = () => {
    setStage('idle')
    setReading(EMPTY_READING)
    setDropped(new Set())
    setFixing(new Set())
    setEdited(new Set())
    setExtractedPhoto(null)
    setPhotoMissing(false)
    setBubbles([])
    setShown(0)
    setError(null)
  }

  const finish = (read: CvReading, extracted: string | null) => {
    /* Sin dónde guardarlos, idiomas y links no cuentan como hallazgo. */
    const found = withResume ? read : { ...read, languages: [], links: [] }
    const hasPhoto = extracted !== null && existingPhoto === ''
    if (isEmptyReading(found) && !hasPhoto && onEmpty) {
      reset()
      onEmpty()
      return
    }

    setReading(found)
    setDropped(new Set())
    setFixing(new Set())
    setEdited(new Set())
    setStage('review')
    if (isEmptyReading(found)) {
      setError(
        found.characters < 40 ? t('cv.error.scanned') : t('cv.error.nothing'),
      )
    } else {
      setError(null)
    }
  }

  const runReading = async (
    source: () => Promise<{ text: string; photo: string | null }>,
    pdf: boolean,
  ) => {
    const ticket = ++readTicket.current
    setError(null)
    setExtractedPhoto(null)
    setPhotoMissing(false)
    setBubbles([])
    setShown(0)
    const live = (next: CvStage) =>
      ticket === readTicket.current && setStage(next)

    try {
      live('uploading')
      const uploadStarted = performance.now()
      const extracted = await source()
      if (ticket !== readTicket.current) return
      const read = readCv(extracted.text)
      const usablePhoto = existingPhoto === '' ? extracted.photo : null
      setExtractedPhoto(extracted.photo)
      setPhotoMissing(pdf && extracted.photo === null)
      setBubbles(
        cvBubbles(read, categories, t, {
          photo: usablePhoto,
          withResume,
        }),
      )
      await holdBusy(uploadStarted, CV_BEATS.uploading.ms)
      if (ticket !== readTicket.current) return

      live('analyzing')
      await holdBusy(performance.now(), CV_BEATS.analyzing.ms)
      if (ticket !== readTicket.current) return

      live('answered')
      await holdBusy(performance.now(), CV_BEATS.answered.ms)
      if (ticket !== readTicket.current) return
      finish(read, extracted.photo)
    } catch (cause) {
      /** The message stays generic; the console keeps the real reason. */
      console.error('CV import failed', cause)
      if (ticket !== readTicket.current) return
      setStage('idle')
      setExtractedPhoto(null)
      setPhotoMissing(false)
      setBubbles([])
      setShown(0)
      setError(t('cv.error.open'))
    }
  }

  const onFile = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return

    if (file.size > MAX_FILE_BYTES) {
      setError(t('cv.error.size'))
      return
    }

    void runReading(() => readFile(file), isPdf(file))
  }

  const usablePhoto =
    extractedPhoto !== null && existingPhoto === '' ? extractedPhoto : null

  const apply = () => {
    const result = applyCvReading(profile, preferences, reading, dropped, {
      withResume,
      existingPhoto,
      photo: extractedPhoto,
    })
    onApply(result.profile, result.preferences, result.found)
    reset()
  }

  const found = cvFoundCount(reading, usablePhoto !== null)
  const foundText = found === 1 ? t('cv.foundOne') : t('cv.found', { n: found })
  const previewRows =
    stage === 'review'
      ? cvPreviewRows(
          applyCvReading(profile, preferences, reading, dropped, {
            withResume,
            existingPhoto,
            photo: extractedPhoto,
          }),
          categories,
          t,
          { existingPhoto },
        )
      : []

  const fixFor = (key: string, editor: React.ReactNode) => ({
    open: fixing.has(key),
    edited: edited.has(key),
    onToggle: () => flip(key),
    editor,
  })

  const groups: { key: string; node: React.ReactNode }[] = []
  if (usablePhoto !== null) {
    groups.push({
      key: 'photo',
      node: (
        <Group title={t('cv.group.photo')}>
          <div className="flex flex-wrap items-center gap-2">
            <img
              alt={t('cv.photo.alt')}
              className="size-12 shrink-0 rounded-full object-cover"
              height={48}
              src={usablePhoto}
              width={48}
            />
            <Pick
              checked={kept('photo')}
              label={t('cv.photo.use')}
              onToggle={() => toggle('photo')}
            />
          </div>
        </Group>
      ),
    })
  }
  if (reading.places.length > 0) {
    groups.push({
      key: 'places',
      node: (
        <Group title={t('cv.group.place')}>
          {reading.places.map((place) => (
            <Pick
              key={place.department}
              checked={kept(`place:${place.department}`)}
              label={place.label}
              onToggle={() => toggle(`place:${place.department}`)}
            />
          ))}
        </Group>
      ),
    })
  }
  if (reading.education !== '') {
    groups.push({
      key: 'education',
      node: (
        <Group
          fix={fixFor(
            'education',
            <div className="flex flex-wrap gap-1.5">
              {EDUCATION_LEVELS.map((level) => (
                <PanelChip
                  key={level}
                  active={reading.education === level}
                  onClick={() => {
                    correct('education')
                    setReading((current) => ({ ...current, education: level }))
                  }}
                >
                  {t(EDUCATION_KEY[level])}
                </PanelChip>
              ))}
            </div>,
          )}
          title={t('cv.group.education')}
        >
          <Pick
            checked={kept('education')}
            label={t(EDUCATION_KEY[reading.education])}
            onToggle={() => toggle('education')}
          />
        </Group>
      ),
    })
  }
  if (reading.degrees.length > 0 || fixing.has('degrees')) {
    groups.push({
      key: 'degrees',
      node: (
        <Group
          fix={fixFor(
            'degrees',
            <Combobox
              entries={DEGREES}
              hideLabel
              label={t('cv.group.degrees')}
              placeholder={t('cv.degreesPlaceholder')}
              selected={reading.degrees}
              onChange={fixDegrees}
            />,
          )}
          title={t('cv.group.degrees')}
        >
          {reading.degrees.map((id) => (
            <Pick
              key={id}
              checked={kept(`degree:${id}`)}
              label={labelOf(id)}
              onToggle={() => toggle(`degree:${id}`)}
            />
          ))}
        </Group>
      ),
    })
  }
  if (reading.courses.length > 0 || fixing.has('courses')) {
    groups.push({
      key: 'courses',
      node: (
        <Group
          fix={fixFor(
            'courses',
            <Combobox
              entries={COURSES}
              hideLabel
              label={t('cv.group.courses')}
              placeholder={t('cv.coursesPlaceholder')}
              selected={reading.courses}
              onChange={fixCourses}
            />,
          )}
          title={t('cv.group.courses')}
        >
          {reading.courses.map((id) => (
            <Pick
              key={id}
              checked={kept(`course:${id}`)}
              label={labelOf(id)}
              onToggle={() => toggle(`course:${id}`)}
            />
          ))}
        </Group>
      ),
    })
  }
  if (reading.experienceYears !== null) {
    groups.push({
      key: 'experience',
      node: (
        <Group
          fix={fixFor(
            'experience',
            <ExperienceField
              value={reading.experienceYears}
              onChange={(experienceYears) => {
                if (experienceYears === null) return
                correct('experience')
                setReading((current) => ({ ...current, experienceYears }))
              }}
            />,
          )}
          title={t('cv.group.experience')}
        >
          <Pick
            checked={kept('experience')}
            label={
              reading.experienceYears === 0
                ? t('cv.noExperience')
                : reading.experienceYears === 1
                  ? t('experience.one')
                  : t('experience.years', { n: reading.experienceYears ?? 0 })
            }
            onToggle={() => toggle('experience')}
          />
        </Group>
      ),
    })
  }
  if (reading.languages.length > 0 || fixing.has('languages')) {
    groups.push({
      key: 'languages',
      node: (
        <Group
          fix={fixFor(
            'languages',
            <LanguagesField
              value={reading.languages}
              onChange={fixLanguages}
            />,
          )}
          title={t('cv.group.languages')}
        >
          {reading.languages.map((language) => (
            <Pick
              key={language.name}
              checked={kept(`lang:${language.name}`)}
              label={`${language.name}, ${t(LANGUAGE_LEVEL_KEY[language.level]).toLowerCase()}`}
              onToggle={() => toggle(`lang:${language.name}`)}
            />
          ))}
        </Group>
      ),
    })
  }
  if (reading.links.length > 0 || fixing.has('links')) {
    groups.push({
      key: 'links',
      node: (
        <Group
          fix={fixFor(
            'links',
            <LinksField value={reading.links} onChange={fixLinks} />,
          )}
          title={t('cv.group.links')}
        >
          {reading.links.map((link) => (
            <Pick
              key={link.url}
              checked={kept(`link:${link.url}`)}
              label={link.url.replace(/^https?:\/\/(www\.)?/, '')}
              onToggle={() => toggle(`link:${link.url}`)}
            />
          ))}
        </Group>
      ),
    })
  }
  if (reading.categories.length > 0) {
    groups.push({
      key: 'categories',
      node: (
        <Group title={t('cv.group.categories')}>
          {reading.categories.map((slug) => (
            <Pick
              key={slug}
              checked={kept(`category:${slug}`)}
              label={(() => {
                const facet = categories.find((entry) => entry.value === slug)
                return facet === undefined
                  ? slug
                  : rubroLabel(facet.value, facet.label, t)
              })()}
              onToggle={() => toggle(`category:${slug}`)}
            />
          ))}
        </Group>
      ),
    })
  }

  const beat: CvBeat | null =
    stage === 'uploading' || stage === 'analyzing' || stage === 'answered'
      ? stage
      : null
  const liveBubble = shown > 0 ? bubbles[shown - 1] : undefined
  const announcement =
    stage === 'review'
      ? found === 0
        ? t('cv.none')
        : foundText
      : beat !== null
        ? liveBubble
          ? t('cv.ether.found', { text: liveBubble.text })
          : t(CV_BEATS[beat].label)
        : ''

  const entry = (
    <div className="space-y-3">
      <div>
        <p className="text-sm font-semibold text-onpanel">{heading}</p>
        <p className="mt-1 text-caption leading-relaxed text-onpanel-muted">
          {t('cv.explainBefore')} <strong>{t('cv.explainHere')}</strong>
          {t('cv.explainAfter', {
            extra: withResume ? t('cv.extraLinks') : '',
          })}
        </p>
      </div>

      <input
        ref={input}
        accept={ACCEPT}
        className="hidden"
        type="file"
        onChange={onFile}
      />

      {stage === 'idle' ? (
        <button
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-onpanel-wash px-3 py-2.5 text-xs font-medium text-onpanel/85 transition-colors hover:bg-onpanel/20 hover:text-onpanel pointer-coarse:min-h-11"
          type="button"
          onClick={() => input.current?.click()}
        >
          <Upload aria-hidden className="size-4" />
          {t('cv.pick')}
        </button>
      ) : null}

      {beat !== null ? (
        <CvEtherProcessing bubbles={bubbles} shown={shown} stage={beat} />
      ) : null}

      {error ? (
        <p className="rounded-lg bg-onpanel-wash px-2.5 py-2 text-caption leading-relaxed text-onpanel/70">
          {error}
        </p>
      ) : null}
    </div>
  )

  const reviewHeader = (
    <div className="flex items-center gap-2">
      <EtherCompanion mood="celebrate" size={44} />
      <p className="min-w-0 flex-1 text-xs font-semibold text-onpanel">
        {found === 0 ? t('cv.none') : foundText}
      </p>
      <button
        aria-label={t('cv.discard')}
        className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg text-onpanel-muted transition-colors hover:bg-onpanel/15 hover:text-onpanel focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand pointer-coarse:min-h-11 pointer-coarse:min-w-11"
        type="button"
        onClick={reset}
      >
        <X aria-hidden className="size-3.5" />
      </button>
    </div>
  )

  const photoNotice =
    extractedPhoto !== null && existingPhoto !== '' ? (
      <div className="flex items-center gap-2 rounded-lg bg-onpanel-wash px-2.5 py-2">
        <img
          alt=""
          className="size-8 shrink-0 rounded-full object-cover"
          height={32}
          src={extractedPhoto}
          width={32}
        />
        <p className="text-caption leading-relaxed text-onpanel/70">
          {t('cv.photo.existing')}
        </p>
      </div>
    ) : photoMissing ? (
      <p className="rounded-lg bg-onpanel-wash px-2.5 py-2 text-caption leading-relaxed text-onpanel/70">
        {t('cv.photo.none')}
      </p>
    ) : null

  const live = (
    <div
      aria-atomic="true"
      aria-live="polite"
      className="sr-only"
      role="status"
    >
      {announcement}
    </div>
  )

  if (columns) {
    return (
      <>
        {live}
        {entry}

        {stage === 'review' ? (
          <>
            <div ref={reviewRef} className="space-y-2">
              {reviewHeader}
            </div>

            {photoNotice}

            <CvProfilePreview rows={previewRows} />

            {found > 0 ? (
              <p className="text-caption leading-relaxed text-onpanel/80">
                {t('cv.tapHint')}
              </p>
            ) : null}

            {groups.map((group) => (
              <div key={group.key}>{group.node}</div>
            ))}

            <div className="space-y-2">
              <button
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-onpanel/20 px-3.5 py-2.5 text-xs font-semibold whitespace-nowrap text-ink shadow-[var(--shadow-hairline)] transition-[box-shadow,background-color] hover:bg-brand/10 focus-visible:ring-4 focus-visible:ring-brand/30 focus-visible:disabled:opacity-40 disabled:shadow-none pointer-coarse:min-h-11"
                disabled={found === 0}
                type="button"
                onClick={apply}
              >
                <Plus aria-hidden className="size-3.5" />
                {t('cv.addToProfile')}
              </button>
              <span className="inline-flex items-center justify-center gap-1 text-caption text-onpanel-faint">
                <ShieldCheck aria-hidden className="size-3" />
                {t('cv.notLeft')}
              </span>
            </div>
          </>
        ) : null}
      </>
    )
  }

  return (
    <div className="space-y-3">
      {live}
      {entry}

      <AnimatePresence initial={false}>
        {stage === 'review' ? (
          <m.div
            ref={reviewRef}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            initial={{ opacity: 0, y: 16 }}
            transition={fadeUpTransition}
          >
            <Aura className={ON_PANEL} intro={false} radius="xl">
              <div className="space-y-4 rounded-xl px-3 py-3">
                {reviewHeader}

                {photoNotice}

                <CvProfilePreview rows={previewRows} />

                {found > 0 ? (
                  <p className="text-caption leading-relaxed text-onpanel/80">
                    {t('cv.tapHint')}
                  </p>
                ) : null}

                {groups.map((group, index) => (
                  <m.div
                    key={group.key}
                    animate={{ opacity: 1, y: 0 }}
                    initial={{ opacity: 0, y: 10 }}
                    transition={{
                      ...fadeUpTransition,
                      delay: stagger(index, 0.07, 0.4),
                    }}
                  >
                    {group.node}
                  </m.div>
                ))}

                <div className="space-y-2 border-t border-onpanel/10 pt-3">
                  <m.button
                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-onpanel/20 px-3.5 py-2.5 text-xs font-semibold whitespace-nowrap text-ink shadow-[var(--shadow-hairline)] transition-[box-shadow,background-color] hover:bg-brand/10 hover:shadow-[var(--shadow-hairline)] focus-visible:ring-4 focus-visible:ring-brand/30 focus-visible:disabled:opacity-40 disabled:shadow-none pointer-coarse:min-h-11"
                    disabled={found === 0}
                    type="button"
                    whileTap={press}
                    onClick={apply}
                  >
                    <Plus aria-hidden className="size-3.5" />
                    {t('cv.addToProfile')}
                  </m.button>
                  <span className="inline-flex items-center justify-center gap-1 text-caption text-onpanel-faint">
                    <ShieldCheck aria-hidden className="size-3" />
                    {t('cv.notLeft')}
                  </span>
                </div>
              </div>
            </Aura>
          </m.div>
        ) : null}
      </AnimatePresence>
    </div>
  )
}
