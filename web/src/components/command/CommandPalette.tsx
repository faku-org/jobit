import {
  ArrowRight,
  Briefcase,
  Loader2,
  MapPin,
  Search,
  X,
} from '../../lib/icons.tsx'
import { m } from 'motion/react'
import {
  type KeyboardEvent as ReactKeyboardEvent,
  type RefObject,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import { useMotionReduced } from '../../hooks/useDisplay.ts'
import { useDebounced } from '../../hooks/useDebounced.ts'
import { useLocale, useT } from '../../hooks/useLocale.ts'
import { fetchEtherStatus } from '../../lib/api.ts'
import { type EtherStatus, type EtherStatusState } from '../../lib/ether.ts'
import { SERVICES_ENABLED } from '../../lib/features.ts'
import {
  formatLocation,
  formatSalary,
  JOB_TYPE_KEY,
  WORK_MODE_KEY,
} from '../../lib/format.ts'
import { paletteTransition } from '../../lib/motion.ts'
import type { Job } from '../../lib/types.ts'
import { EtherChat } from './EtherChat.tsx'
import {
  COMMAND_GROUP_LABEL,
  COMMAND_GROUP_ORDER,
  type PaletteCommand,
  type PaletteDestination,
  filterCommands,
  moveSelection,
  paletteCommands,
} from './commands.ts'
import {
  PALETTE_SEARCH_DEBOUNCE_MS,
  type PaletteSearchStatus,
  runPaletteSearch,
  shouldSearch,
} from './paletteSearch.ts'

export interface CommandPaletteProps {
  onClose: () => void
  onNavigate: (destination: PaletteDestination) => void
  onOpenJob: (job: Job) => void
  onReplayOnboarding: () => void
  /** Botón de la isla al que vuelve el foco si se abrió con el atajo. */
  returnFocusTo?: RefObject<HTMLElement | null>
}

type Mode = 'search' | 'chat'

interface SearchState {
  status: PaletteSearchStatus
  query: string
  jobs: Job[]
  total: number
}

const EMPTY_SEARCH: SearchState = {
  status: 'idle',
  query: '',
  jobs: [],
  total: 0,
}

type Row =
  | { kind: 'command'; key: string; command: PaletteCommand }
  | { kind: 'job'; key: string; job: Job }
  | { kind: 'view-all'; key: string; query: string; total: number }

const TITLE_ID = 'command-palette-title'
const LIST_ID = 'command-palette-listbox'
const SEARCH_GROUP_ID = 'command-palette-offers'
const FOCUSABLE =
  'button:not([disabled]):not([tabindex="-1"]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
const optionId = (index: number): string => `${LIST_ID}-option-${index}`

const iconButton = `grid size-9 pointer-coarse:size-11 shrink-0 place-items-center rounded-full text-muted transition-colors hover:bg-mist hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand`
const kbdClass =
  'rounded-md border border-sky/50 bg-mist px-1.5 py-0.5 font-mono text-caption text-soft'

/**
 * La paleta Ctrl+K: búsqueda semántica de ofertas, comandos para moverse por
 * JobIt y, en cuentas premium, el asistente Ether en el mismo panel.
 *
 * El texto de búsqueda y la conversación son efímeros: viven en este estado
 * mientras la paleta está abierta y se pierden al cerrarla. La búsqueda no se
 * guarda en ningún lado y la API recibe una consulta suelta por pedido.
 */
export function CommandPalette({
  onClose,
  onNavigate,
  onOpenJob,
  onReplayOnboarding,
  returnFocusTo,
}: CommandPaletteProps) {
  const t = useT()
  const locale = useLocale()
  const reduced = useMotionReduced()
  const [mode, setMode] = useState<Mode>('search')
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const [search, setSearch] = useState<SearchState>(EMPTY_SEARCH)
  const [etherStatus, setEtherStatus] = useState<EtherStatus | null>(null)
  const [etherState, setEtherState] = useState<EtherStatusState>('loading')
  const [statusTick, setStatusTick] = useState(0)

  const inputRef = useRef<HTMLInputElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const onCloseRef = useRef(onClose)
  const returnFocusRef = useRef(returnFocusTo)

  useEffect(() => {
    onCloseRef.current = onClose
    returnFocusRef.current = returnFocusTo
  }, [onClose, returnFocusTo])

  const commands = useMemo(() => paletteCommands(SERVICES_ENABLED), [])
  const filtered = useMemo(
    () => filterCommands(commands, query, locale),
    [commands, query, locale],
  )
  const commandGroups = useMemo(
    () =>
      COMMAND_GROUP_ORDER.map((group) => ({
        group,
        commands: filtered.filter((command) => command.group === group),
      })).filter((entry) => entry.commands.length > 0),
    [filtered],
  )

  /** El pedido sale recién cuando el texto frena, con al menos dos letras. */
  const debounced = useDebounced(query.trim(), PALETTE_SEARCH_DEBOUNCE_MS)
  useEffect(() => {
    if (mode !== 'search' || !shouldSearch(debounced)) {
      setSearch(EMPTY_SEARCH)
      return
    }
    const q = debounced.trim()
    const controller = new AbortController()
    setSearch({ status: 'loading', query: q, jobs: [], total: 0 })
    void runPaletteSearch(q, controller.signal).then((outcome) => {
      if (outcome.status === 'aborted' || controller.signal.aborted) return
      setSearch({
        status: outcome.status,
        query: q,
        jobs: outcome.jobs,
        total: outcome.total,
      })
    })
    return () => controller.abort()
  }, [mode, debounced])

  /** El estado de Ether se consulta al abrir la paleta y después de preguntar. */
  useEffect(() => {
    const controller = new AbortController()
    let alive = true
    setEtherState((current) => (current === 'error' ? 'loading' : current))
    fetchEtherStatus(controller.signal)
      .then((value) => {
        if (!alive) return
        setEtherStatus(value)
        setEtherState('ready')
      })
      .catch(() => {
        if (!alive || controller.signal.aborted) return
        setEtherState((current) => (current === 'loading' ? 'error' : current))
      })
    return () => {
      alive = false
      controller.abort()
    }
  }, [statusTick])

  /** Foco atrapado, Esc, bloqueo del scroll y vuelta del foco al cerrar. */
  useEffect(() => {
    const opener =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    inputRef.current?.focus()

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        onCloseRef.current()
        return
      }
      if (event.key !== 'Tab') return
      const panel = panelRef.current
      if (!panel) return
      const items = Array.from(
        panel.querySelectorAll<HTMLElement>(FOCUSABLE),
      ).filter((item) => item.getAttribute('aria-hidden') !== 'true')
      const first = items[0]
      const last = items[items.length - 1]
      if (!first || !last) return
      const current = document.activeElement
      if (!panel.contains(current)) {
        event.preventDefault()
        first.focus()
      } else if (event.shiftKey && current === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && current === last) {
        event.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = overflow
      const target = returnFocusRef.current?.current ?? opener
      target?.focus()
    }
  }, [])

  useEffect(() => {
    if (mode === 'search') inputRef.current?.focus()
  }, [mode])

  const activeQuery = query.trim()
  const searchable = shouldSearch(activeQuery)
  const searchStatus: PaletteSearchStatus = !searchable
    ? 'idle'
    : search.query === activeQuery
      ? search.status
      : 'loading'
  const searchJobs = searchStatus === 'ready' ? search.jobs : []
  const searchTotal =
    search.query === activeQuery && searchStatus === 'ready' ? search.total : 0

  const commandRows: Row[] = commandGroups.flatMap((entry) =>
    entry.commands.map((command) => ({
      kind: 'command' as const,
      key: `command-${command.id}`,
      command,
    })),
  )
  const resultRows: Row[] =
    searchStatus === 'ready'
      ? [
          ...searchJobs.map((job) => ({
            kind: 'job' as const,
            key: `job-${job.id}`,
            job,
          })),
          {
            kind: 'view-all' as const,
            key: 'view-all',
            query: activeQuery,
            total: searchTotal,
          },
        ]
      : []
  const rows: Row[] = [...commandRows, ...resultRows]
  const indexByKey = new Map(rows.map((row, index) => [row.key, index]))
  const activeIndex =
    rows.length === 0 ? -1 : Math.min(Math.max(active, 0), rows.length - 1)
  const rowIndex = (key: string): number => indexByKey.get(key) ?? -1

  useEffect(() => {
    setActive(0)
  }, [query, mode])

  useEffect(() => {
    if (activeIndex < 0) return
    document
      .getElementById(optionId(activeIndex))
      ?.scrollIntoView({ block: 'nearest' })
  }, [activeIndex])

  const refreshStatus = () => setStatusTick((tick) => tick + 1)
  const onRemaining = (remaining: number) =>
    setEtherStatus((current) => (current ? { ...current, remaining } : current))

  const runCommand = (command: PaletteCommand) => {
    const action = command.action
    if (action.kind === 'view') {
      onNavigate({ view: action.view, tab: action.tab })
      onClose()
    } else if (action.kind === 'settings') {
      onNavigate({ view: 'settings', section: action.section })
      onClose()
    } else if (action.kind === 'replay-onboarding') {
      onReplayOnboarding()
      onClose()
    } else {
      setMode('chat')
    }
  }

  const executeRow = (row: Row) => {
    if (row.kind === 'command') {
      runCommand(row.command)
    } else if (row.kind === 'job') {
      onOpenJob(row.job)
      onClose()
    } else {
      onNavigate({ view: 'all', query: row.query })
      onClose()
    }
  }

  const onInputKeyDown = (event: ReactKeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      if (rows.length > 0) setActive(moveSelection(activeIndex, 1, rows.length))
      return
    }
    if (event.key === 'ArrowUp') {
      event.preventDefault()
      if (rows.length > 0)
        setActive(moveSelection(activeIndex, -1, rows.length))
      return
    }
    if (event.key === 'Enter') {
      event.preventDefault()
      const row = activeIndex >= 0 ? rows[activeIndex] : undefined
      if (row) executeRow(row)
    }
  }

  const onBack = () => {
    setMode('search')
  }

  const renderRow = (row: Row) => {
    const index = rowIndex(row.key)
    if (index < 0) return null
    const selected = index === activeIndex
    const common = {
      'aria-selected': selected,
      className: `flex min-h-10 w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left transition-colors pointer-coarse:min-h-11 ${
        selected ? 'bg-wash text-ink' : 'text-soft hover:bg-mist hover:text-ink'
      }`,
      id: optionId(index),
      role: 'option' as const,
      tabIndex: -1,
      type: 'button' as const,
      onClick: () => executeRow(row),
      onMouseMove: () => setActive(index),
    }

    if (row.kind === 'command') {
      const Icon = row.command.icon
      return (
        <button key={row.key} {...common}>
          <Icon aria-hidden className="size-4 shrink-0 text-muted" />
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-medium text-ink">
              {t(row.command.labelKey)}
            </span>
            {row.command.hintKey ? (
              <span className="block truncate text-xs text-muted">
                {t(row.command.hintKey)}
              </span>
            ) : null}
          </span>
          {row.command.premium ? (
            <span className="shrink-0 rounded-full bg-wash px-1.5 py-0.5 text-caption font-medium text-muted">
              {t('command.premium')}
            </span>
          ) : null}
          <ArrowRight
            aria-hidden
            className={`size-3.5 shrink-0 ${
              selected ? 'text-brand' : 'text-faint'
            }`}
          />
        </button>
      )
    }

    if (row.kind === 'job') {
      const job = row.job
      const modeLabel = t(WORK_MODE_KEY[job.remote ?? 'onsite'])
      const typeLabel = job.job_type ? t(JOB_TYPE_KEY[job.job_type]) : null
      const salary = formatSalary(job.salary, locale)
      return (
        <button key={row.key} {...common}>
          <span
            aria-hidden
            className="grid size-8 shrink-0 place-items-center rounded-xl bg-wash text-muted"
          >
            <Briefcase className="size-4" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-medium text-ink">
              {job.title}
            </span>
            <span className="mt-0.5 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs text-muted">
              {job.company ? (
                <span className="truncate font-medium text-soft">
                  {job.company}
                </span>
              ) : null}
              {job.company ? <span aria-hidden>·</span> : null}
              <span className="inline-flex items-center gap-1">
                <MapPin aria-hidden className="size-3 shrink-0" />
                {formatLocation(job.city, job.department)}
              </span>
            </span>
            <span className="mt-1 flex flex-wrap gap-1 text-caption text-muted">
              <span className="rounded-full bg-wash px-1.5 py-0.5">
                {modeLabel}
              </span>
              {typeLabel ? (
                <span className="rounded-full bg-wash px-1.5 py-0.5">
                  {typeLabel}
                </span>
              ) : null}
              {salary ? (
                <span className="rounded-full bg-wash px-1.5 py-0.5 tabular-nums">
                  {salary}
                </span>
              ) : null}
            </span>
          </span>
          <ArrowRight
            aria-hidden
            className={`size-3.5 shrink-0 ${
              selected ? 'text-brand' : 'text-faint'
            }`}
          />
        </button>
      )
    }

    return (
      <button key={row.key} {...common}>
        <span
          aria-hidden
          className="grid size-8 shrink-0 place-items-center rounded-xl bg-wash text-brand"
        >
          <Search className="size-4" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-medium text-ink">
            {t('command.search.viewAll')}
          </span>
          {row.total > 0 ? (
            <span className="block truncate text-xs text-muted">
              {t('command.search.count', { n: row.total })}
            </span>
          ) : null}
        </span>
        <ArrowRight
          aria-hidden
          className={`size-3.5 shrink-0 ${
            selected ? 'text-brand' : 'text-faint'
          }`}
        />
      </button>
    )
  }

  const initial = reduced ? false : { opacity: 0, y: 12, scale: 0.98 }
  const scrimInitial = reduced ? false : { opacity: 0 }
  const transition = reduced ? { duration: 0 } : paletteTransition

  return (
    <div className="fixed inset-0 z-70 flex items-start justify-center sm:items-center sm:p-6">
      <m.div
        animate={{ opacity: 1 }}
        aria-hidden
        className="absolute inset-0 bg-[var(--scrim)]"
        initial={scrimInitial}
        onClick={onClose}
        transition={transition}
      />
      <m.div
        ref={panelRef}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        aria-labelledby={TITLE_ID}
        aria-modal="true"
        className="relative flex w-full flex-col overflow-hidden border border-sky/50 bg-surface shadow-[var(--shadow-panel)] max-sm:mt-[env(safe-area-inset-top)] max-sm:h-[calc(100dvh-env(safe-area-inset-top))] max-sm:rounded-b-3xl max-sm:border-x-0 max-sm:border-t-0 sm:max-h-[min(72dvh,40rem)] sm:max-w-xl sm:rounded-3xl"
        initial={initial}
        role="dialog"
        transition={transition}
      >
        {mode === 'search' ? (
          <>
            <header className="flex items-center gap-2 border-b border-sky/40 px-3 py-3 sm:px-4">
              <Search aria-hidden className="size-4 shrink-0 text-brand" />
              <h2 className="sr-only" id={TITLE_ID}>
                {t('command.title')}
              </h2>
              <input
                ref={inputRef}
                aria-activedescendant={
                  activeIndex >= 0 ? optionId(activeIndex) : undefined
                }
                aria-autocomplete="list"
                aria-controls={LIST_ID}
                aria-expanded="true"
                aria-label={t('command.inputLabel')}
                autoComplete="off"
                className="min-w-0 flex-1 bg-transparent py-2 text-base text-ink outline-none placeholder:text-faint sm:text-sm"
                placeholder={t('command.placeholder')}
                role="combobox"
                spellCheck={false}
                type="text"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                onKeyDown={onInputKeyDown}
              />
              <button
                aria-label={t('command.close')}
                className={iconButton}
                type="button"
                onClick={onClose}
              >
                <X aria-hidden className="size-4" />
              </button>
            </header>

            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-2">
              <div
                aria-label={t('command.results')}
                id={LIST_ID}
                role="listbox"
              >
                {commandGroups.map(({ group, commands: groupCommands }) => (
                  <div
                    key={group}
                    aria-labelledby={`command-palette-group-${group}`}
                    role="group"
                  >
                    <div
                      className="px-3 pt-2 pb-1 text-caption font-semibold tracking-wide text-muted uppercase"
                      id={`command-palette-group-${group}`}
                    >
                      {t(COMMAND_GROUP_LABEL[group])}
                    </div>
                    {groupCommands.map((command) =>
                      renderRow({
                        kind: 'command',
                        key: `command-${command.id}`,
                        command,
                      }),
                    )}
                  </div>
                ))}

                {searchable ? (
                  <div aria-labelledby={SEARCH_GROUP_ID} role="group">
                    <div
                      className="flex items-center justify-between gap-2 px-3 pt-2 pb-1 text-caption font-semibold tracking-wide text-muted uppercase"
                      id={SEARCH_GROUP_ID}
                    >
                      <span>{t('command.group.offers')}</span>
                      {searchStatus === 'ready' && searchTotal > 0 ? (
                        <span className="font-normal normal-case tabular-nums">
                          {t('command.search.count', { n: searchTotal })}
                        </span>
                      ) : null}
                    </div>
                    {searchStatus === 'loading' ? (
                      <div
                        className="flex items-center gap-2 px-3 py-2.5 text-xs text-muted"
                        role="status"
                      >
                        <Loader2
                          aria-hidden
                          className="size-4 animate-spin text-brand"
                        />
                        {t('command.search.loading')}
                      </div>
                    ) : null}
                    {searchStatus === 'unavailable' ? (
                      <p
                        className="px-3 py-2 text-xs leading-relaxed text-muted"
                        role="status"
                      >
                        {t('command.search.unavailable')}
                      </p>
                    ) : null}
                    {searchStatus === 'error' ? (
                      <p
                        className="px-3 py-2 text-xs leading-relaxed text-muted"
                        role="status"
                      >
                        {t('command.search.error')}
                      </p>
                    ) : null}
                    {searchStatus === 'empty' ? (
                      <p
                        className="px-3 py-2 text-xs leading-relaxed text-muted"
                        role="status"
                      >
                        {t('command.search.empty')}
                      </p>
                    ) : null}
                    {searchStatus === 'ready'
                      ? resultRows.map(renderRow)
                      : null}
                  </div>
                ) : null}
              </div>

              {activeQuery && commandGroups.length === 0 && !searchable ? (
                <div className="px-3 py-4 text-center">
                  <p className="text-sm text-soft">{t('command.empty')}</p>
                  <p className="mt-1 text-xs text-muted">
                    {t('command.minChars')}
                  </p>
                </div>
              ) : null}
            </div>

            <footer className="hidden items-center justify-between gap-3 border-t border-sky/40 px-4 py-2.5 text-caption text-muted sm:flex">
              <span className="inline-flex items-center gap-1.5">
                <kbd className={kbdClass}>↑</kbd>
                <kbd className={kbdClass}>↓</kbd>
                <span>{t('command.hint.navigate')}</span>
                <kbd className={`${kbdClass} ml-2`}>↵</kbd>
                <span>{t('command.hint.select')}</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <kbd className={kbdClass}>{t('command.kbd.esc')}</kbd>
                <span>{t('command.hint.close')}</span>
              </span>
            </footer>
          </>
        ) : (
          <EtherChat
            status={etherStatus}
            statusState={etherState}
            titleId={TITLE_ID}
            onBack={onBack}
            onClose={onClose}
            onRefreshStatus={refreshStatus}
            onRemaining={onRemaining}
          />
        )}
      </m.div>
    </div>
  )
}
