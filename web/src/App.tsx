import { GitCompareArrows, LayoutList, MapPin } from './lib/icons.tsx'
import { m } from 'motion/react'
import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { CategoryChips } from './components/board/CategoryChips.tsx'
import { DynamicIsland } from './components/board/DynamicIsland.tsx'
import { SiteFooter } from './components/page/SiteFooter.tsx'
import { BackToTop } from './components/ui/BackToTop.tsx'
import { FadeUp } from './components/ui/FadeUp.tsx'
import { SectionTransition } from './components/ui/SectionTransition.tsx'
import { Tabs } from './components/ui/Tabs.tsx'
import { FilterBar } from './components/board/FilterBar.tsx'
import { RubroPrep } from './components/board/RubroPrep.tsx'
import { RubroResources } from './components/board/RubroResources.tsx'
import { JobCard } from './components/job/JobCard.tsx'
import { JobList } from './components/job/JobList.tsx'
import { ServiceModal } from './components/service/ServiceModal.tsx'
import { Services } from './components/service/Services.tsx'
import { EmployerModal } from './components/employer/EmployerModal.tsx'
import { PracticeDialog } from './components/job/PracticeDialog.tsx'
import {
  EmptyState,
  ErrorState,
  JobListSkeleton,
} from './components/board/States.tsx'
import type { TagActions } from './components/job/JobChips.tsx'
import { SavedTabs } from './components/board/SavedTabs.tsx'
import { CompareBar } from './components/board/CompareBar.tsx'
import { ViewTabs } from './components/board/ViewTabs.tsx'
import { MobileTabBar } from './components/board/MobileTabBar.tsx'
import { MyApplicationsLink } from './components/postulaciones/MyApplicationsLink.tsx'
import { MarketSkeleton } from './components/market/MarketSkeleton.tsx'
import { useAccountSync } from './hooks/useAccountSync.ts'
import { useDeviceSync } from './hooks/useDeviceSync.ts'
import {
  PUBLIC_CHANGELOG,
  type ChangelogWhere,
  entriesSince,
  latestPublicVersion,
} from './lib/changelog.ts'
import { useCalendarConnect } from './hooks/useCalendarConnect.ts'
import { useFollowUp } from './hooks/useFollowUp.ts'
import { useDisplay } from './hooks/useDisplay.ts'
import { useJobPrefs } from './hooks/useJobPrefs.ts'
import { useJobLink } from './hooks/useJobLink.ts'
import { useJobs } from './hooks/useJobs.ts'
import { useMeta } from './hooks/useMeta.ts'
import { useServiceLink } from './hooks/useServiceLink.ts'
import { useSession } from './hooks/useSession.ts'
import { useViewLink } from './hooks/useViewLink.ts'
import { useApiSources } from './hooks/useApiSources.ts'
import { useCustomFeeds } from './hooks/useCustomFeeds.ts'
import { useEmployers } from './hooks/useEmployers.ts'
import { prefetchMarket, useMarket } from './hooks/useMarket.ts'
import { useAnalyst } from './hooks/useAnalyst.ts'
import { useNews } from './hooks/useNews.ts'
import { onIdle, usePrefetchViews } from './hooks/usePrefetch.ts'
import { useStats } from './hooks/useStats.ts'
import {
  useSearchTracking,
  useSectionTracking,
  useTracking,
} from './hooks/useTracking.ts'
import { useTheme } from './hooks/useTheme.ts'
import { isPaletteShortcut } from './components/command/commands.ts'
import type { PaletteDestination } from './components/command/commands.ts'
import { type Translate, useLocale, useT } from './hooks/useLocale.ts'
import { takePendingCode } from './lib/deviceSync.ts'
import { isAbortError, jobsQueryKey } from './lib/api.ts'
import { employerSlug, isWorkedAt } from './lib/employers.ts'
import { parseSearch, withoutToken } from './lib/search.ts'
import {
  loadJob,
  prefetchJobIds,
  prefetchJobs,
  readJob,
} from './lib/jobsCache.ts'
import {
  BOARD_VIEWS,
  type BoardContext,
  jobsQuery,
  keepListView,
} from './lib/query.ts'
import { fadeUpTransition } from './lib/motion.ts'
import { pluralOffers } from './lib/format.ts'
import { readDevFlags } from './lib/dev.ts'
import {
  markVisitThisSession,
  shouldOpenOnboarding,
  shouldShowOnboardingReminder,
  isOnboardingSnoozed,
} from './lib/onboardingGate.ts'
import { isOnboarded } from './lib/profile.ts'
import { filtersFromSearch, mergeReading } from './lib/resume.ts'
import { pickHighlights } from './lib/match.ts'
import { cardReasons, recommender } from './lib/recommend.ts'
import { toRanking } from './lib/ranking.ts'
import type { Service } from './lib/services.ts'
import { SERVICES_ENABLED } from './lib/features.ts'
import {
  isCompareLimitReached,
  orderCompareSelection,
  toggleCompareSelection,
} from './lib/compareSelection.ts'
import { MAX_COLUMNS } from './lib/salary/compare.ts'
import { readViewState } from './lib/url.ts'
import {
  EMPTY_FILTERS,
  type Filters,
  type Application,
  type Job,
  type SavedTab,
  type Tag,
  type View,
  applyTagToFilters,
  groupByCategory,
  activeFilterCount,
  hasActiveFilters,
  hiddenCount,
  matchesFilters,
  matchesPreferences,
  preferenceCount,
  togglePreferredTag,
} from './lib/types.ts'

const loadOnboarding = () =>
  import('./components/profile/Onboarding.tsx').then((module) => ({
    default: module.Onboarding,
  }))
const loadOnboardingReminder = () =>
  import('./components/profile/OnboardingReminder.tsx').then((module) => ({
    default: module.OnboardingReminder,
  }))
const loadMarket = () =>
  import('./components/market/Market.tsx').then((module) => ({
    default: module.Market,
  }))
const loadSearchPanel = () =>
  import('./components/map/SearchPanel.tsx').then((module) => ({
    default: module.SearchPanel,
  }))
const loadJobModal = () =>
  import('./components/job/JobModal.tsx').then((module) => ({
    default: module.JobModal,
  }))
const loadTracking = () =>
  import('./components/board/Tracking.tsx').then((module) => ({
    default: module.Tracking,
  }))
const loadNews = () =>
  import('./components/news/News.tsx').then((module) => ({
    default: module.News,
  }))
const loadAnalyst = () =>
  import('./components/market/Analyst.tsx').then((module) => ({
    default: module.Analyst,
  }))
const loadSelfTest = () =>
  import('./components/test/SelfTest.tsx').then((module) => ({
    default: module.SelfTest,
  }))
const loadHelp = () =>
  import('./components/help/HelpPage.tsx').then((module) => ({
    default: module.HelpPage,
  }))
const loadSettings = () =>
  import('./components/settings/SettingsPage.tsx').then((module) => ({
    default: module.SettingsPage,
  }))
const loadSalary = () =>
  import('./components/salary/SalaryPage.tsx').then((module) => ({
    default: module.SalaryPage,
  }))
const loadBusiness = () =>
  import('./components/business/BusinessPage.tsx').then((module) => ({
    default: module.BusinessPage,
  }))
const loadChangelog = () =>
  import('./components/changelog/ChangelogPage.tsx').then((module) => ({
    default: module.ChangelogPage,
  }))
const loadFeedbackTool = () =>
  import('./components/feedback/FeedbackTool.tsx').then((module) => ({
    default: module.FeedbackTool,
  }))
const loadCommandPalette = () =>
  import('./components/command/CommandPalette.tsx').then((module) => ({
    default: module.CommandPalette,
  }))

const loadMyApplications = () =>
  import('./components/postulaciones/MyApplicationsPage.tsx').then(
    (module) => ({ default: module.MyApplicationsPage }),
  )

const Onboarding = lazy(loadOnboarding)
const OnboardingReminder = lazy(loadOnboardingReminder)
const MyApplicationsPage = lazy(loadMyApplications)
const Market = lazy(loadMarket)
const SearchPanel = lazy(loadSearchPanel)
const JobModal = lazy(loadJobModal)
const Tracking = lazy(loadTracking)
const News = lazy(loadNews)
const Analyst = lazy(loadAnalyst)
const SelfTest = lazy(loadSelfTest)
const HelpPage = lazy(loadHelp)
const SettingsPage = lazy(loadSettings)
const SalaryPage = lazy(loadSalary)
const BusinessPage = lazy(loadBusiness)
const ChangelogPage = lazy(loadChangelog)
const FeedbackTool = lazy(loadFeedbackTool)
const CommandPalette = lazy(loadCommandPalette)

/**
 * One line under the tabs saying what each list is for. The shortlist and the
 * follow-up looked interchangeable without it, and they are not: one is before
 * applying and the other is after.
 */
const viewHint = (
  view: View,
  savedTab: SavedTab,
  stateOnly: boolean,
  t: Translate,
): string => {
  if (view === 'all' && stateOnly) return t('board.hint.state')
  if (view !== 'saved') return ''
  return savedTab === 'tracking'
    ? t('board.hint.tracking')
    : t('board.hint.saved')
}

/** La ventana del tablero que mira Novedades para recomendar. */
const NEWS_DAYS = 30

export default function App() {
  /** Read once on mount, so a shared link paints its own section on the first
   * render instead of the board and then a jump. */
  const [linked] = useState(readViewState)
  /** `?dev=onboarding` replays the whole first visit over storage that already
   * has answers in it, which is the only way to look at it twice. It ends
   * where the real one ends: finishing hands the app over as always. */
  const [dev] = useState(readDevFlags)
  const [replayingIntro, setReplayingIntro] = useState(dev.onboarding)
  /** Abre el onboarding cuando la persona lo pide o cuando ya usó la app. */
  const [introOpen, setIntroOpen] = useState(false)
  /** Una acción que se disfruta con el perfil armado (guardar, postularse)
   * muestra el recordatorio de Ether aunque sea la primera visita. */
  const [featureNudge, setFeatureNudge] = useState(false)
  const [filters, setFilters] = useState<Filters>(linked.filters)
  const [view, setView] = useState<View>(linked.view)
  /** A deliberate detour to look at what was discarded, not a display option:
   * discarding means gone, and this is the way back. */
  const [reviewingDiscarded, setReviewingDiscarded] = useState(false)
  /** La hoja de filtros del teléfono (debajo de `md`). */
  const [filtersOpen, setFiltersOpen] = useState(false)
  /** La paleta Ctrl+K: se abre desde cualquier lugar y no guarda estado. */
  const [paletteOpen, setPaletteOpen] = useState(false)
  const paletteTriggerRef = useRef<HTMLButtonElement>(null)
  /** Ofertas: ver la lista o el mapa con la misma consulta. */
  const [mapMode, setMapMode] = useState(false)
  const [onlySimilar, setOnlySimilar] = useState(false)
  /** El feedback se abre desde Preferencias: sin botón flotante sobre las ofertas. */
  const [feedbackOpen, setFeedbackOpen] = useState(false)
  /** The saved view filters by rubro on the client, over its own chips. */
  const [savedCategory, setSavedCategory] = useState('')
  const [openJob, setOpenJob] = useState<Job | null>(null)
  /** El sueldo que la ficha deja a la calculadora, si publicaba uno en pesos. */
  const [salarySeed, setSalarySeed] = useState<number | null>(null)
  /** La oferta que se abrió desde "Armar mensaje" de su tarjeta: la ficha
   * arranca en la página de componer en vez de la oferta. */
  const [composeId, setComposeId] = useState<string | null>(null)
  const openComposer = (job: Job) => {
    setComposeId(job.id)
    setOpenJob(job)
  }
  const closeJob = () => {
    setOpenJob(null)
    setComposeId(null)
  }
  const [openService, setOpenService] = useState<Service | null>(null)
  /** La empresa cuyo stand está abierto, si hay alguna. */
  const [openEmployer, setOpenEmployer] = useState<{
    slug: string
    label: string
  } | null>(null)
  /** Guardadas trae dos listas; cuál se mira va en la URL (`&tab=tracking`). */
  const [savedTab, setSavedTab] = useState<SavedTab>(linked.tab)
  /** Comparar en Guardadas: si el modo está activo, lo marcado, y la lista que
   * se llevó a la calculadora (`null` fuera de la comparación). */
  const [compareMode, setCompareMode] = useState(false)
  const [compareSelection, setCompareSelection] = useState<string[]>([])
  const [compareIds, setCompareIds] = useState<string[] | null>(null)
  /** Opening a tracked application means fetching the offer behind its
   * snapshot; it may be gone, and then the row says so instead. */
  const [openingId, setOpeningId] = useState<string | null>(null)
  const [goneIds, setGoneIds] = useState<Set<string>>(new Set())
  /** La oferta que se acaba de seguir, para abrir el modal de práctica. */
  const [practiceJob, setPracticeJob] = useState<{
    title: string
    category: string
    label: string
  } | null>(null)

  const locale = useLocale()
  const t = useT()
  const prefs = useJobPrefs()
  /** Notas y entrevistas: su propia clave, fuera de lo que viaja por la cuenta. */
  const followUp = useFollowUp()
  /** Quién está adentro y qué eligió sincronizar. Va acá, arriba de la isla,
   * porque el sync toca las mismas preferencias que el resto del panel. */
  const session = useSession()
  const accountSync = useAccountSync(
    prefs,
    session.user,
    session.ready,
    prefs.privacy,
  )
  /** Vincular dispositivos sin cuenta: otro mecanismo, otro estado. */
  const deviceSync = useDeviceSync(prefs, prefs.privacy)
  /** Quien abre la página con el QR de otro dispositivo viene a vincular, no a
   * hacer el recorrido de bienvenida: los datos que llegan ya lo traen hecho. */
  const [arrivedByLink] = useState(() => takePendingCode() !== null)
  const meta = useMeta()
  const employers = useEmployers(filters.category)

  /**
   * Los atajos del buscador (`@empresa`, `puesto:`, …) se leen del texto crudo
   * y pisan al filtro manual de su dimensión. La URL guarda el texto crudo, así
   * que el enlace compartido reproduce la búsqueda.
   */
  const search = parseSearch(filters.q)
  const effectiveFilters: Filters = {
    ...filters,
    ...search.filters,
    q: search.text,
    /* Estado filtra Ofertas; en las demás listas no cuenta ni ensucia. */
    stateOnly: view === 'all' && filters.stateOnly,
  }
  /**
   * El onboarding no se abre en la primera visita: primero se ve el tablero.
   * Se abre cuando la persona lo pide, se cumple el umbral de visitas o se
   * reproduce desde Configuración (`replayingIntro` o `?dev=onboarding`).
   */
  const showIntro = (introOpen || replayingIntro) && !arrivedByLink
  const onboarded = isOnboarded(prefs.profile)

  /** Cuenta la visita una vez por sesión y, si ya van tres sin onboarding,
   * lo abre solo. Quien llegó por QR de vinculación no cuenta. */
  useEffect(() => {
    if (arrivedByLink || replayingIntro || onboarded) return
    if (isOnboardingSnoozed(prefs.onboardingSnoozedUntil)) return
    if (!markVisitThisSession()) return
    const visits = prefs.onboardingVisits + 1
    prefs.noteOnboardingVisit()
    if (
      shouldOpenOnboarding({
        onboarded: false,
        visits,
        snoozedUntil: prefs.onboardingSnoozedUntil,
      })
    )
      setIntroOpen(true)
    // Solo en el arranque: las visitas siguientes son otra sesión.
  }, [])

  /** Ctrl+K / Cmd+K abre la paleta en toda la app. La herramienta de anotación
   * de desarrollo usa su propio teclado: si está capturando, se respeta. */
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (!isPaletteShortcut(event)) return
      const target = event.target
      if (target instanceof Element && target.closest('[data-annotate-tool]'))
        return
      if (document.documentElement.style.cursor === 'crosshair') return
      if (showIntro) return
      event.preventDefault()
      if (paletteOpen) return
      void loadCommandPalette()
      setPaletteOpen(true)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [paletteOpen, showIntro])

  useTheme(prefs.theme)
  useDisplay(prefs.display)
  useJobLink(openJob, setOpenJob)
  useServiceLink(openService, setOpenService)
  useViewLink(
    view,
    filters,
    savedTab,
    (state) => {
      setView(state.view)
      setSavedTab(state.tab)
      setFilters(state.filters)
      setSavedCategory('')
      setReviewingDiscarded(false)
    },
    !showIntro,
  )
  /** Vuelta de Google/Outlook: el token queda en la sesión del navegador y
   * la vista vuelve a la que originó la conexión. */
  useCalendarConnect((returnTo) => {
    const restored = readViewState(
      new URL(returnTo, window.location.origin).search,
    )
    setView(restored.view)
    setSavedTab(restored.tab)
    setFilters(restored.filters)
  })

  const savedIds = [...prefs.saved].sort()
  /** Lo marcado para comparar que sigue guardado, en el orden de Guardadas. */
  const compareChosen = orderCompareSelection(savedIds, compareSelection)
  const comparing = compareMode && view === 'saved' && savedTab === 'saved'
  const discardedIds = [...prefs.dismissed].sort()
  const isSavedView = view === 'saved'
  const isTrackingView = isSavedView && savedTab === 'tracking'
  /** Estado es el filtro de Ofertas que deja los llamados de Uruguay Concursa. */
  const isStateView = effectiveFilters.stateOnly
  const isMarketView = view === 'market'
  const isServicesView = SERVICES_ENABLED && view === 'services'
  const isNewsView = view === 'news'
  const isAnalystView = view === 'analyst'
  const isTestView = view === 'test'
  const isHelpView = view === 'help'
  const isSalaryView = view === 'salary'
  const isBusinessView = view === 'business'
  const isSettingsView = view === 'settings'
  const isChangelogView = view === 'changelog'
  /** Páginas propias: sin pestañas, con su botón para volver al listado. */
  const isApplicationsView = view === 'postulaciones'
  const isPageView =
    isNewsView ||
    isAnalystView ||
    isTestView ||
    isHelpView ||
    isBusinessView ||
    isSettingsView ||
    isChangelogView ||
    isApplicationsView
  /** Las listas que muestran la barra de filtros (el control de la isla sigue
   * a esto). */
  const boardFilters =
    !isPageView &&
    !isSalaryView &&
    !isTrackingView &&
    !isServicesView &&
    !isMarketView
  /**
   * The pile is reviewed in one place only. Discarding works anywhere, but the
   * pile is global: offering it inside Estado would show a count of offers most
   * of which that view cannot list, which is the leak this replaced.
   */
  const canReviewDiscarded = view === 'all'
  const reviewing =
    reviewingDiscarded && canReviewDiscarded && discardedIds.length > 0
  const isMapMode = mapMode && view === 'all' && !reviewing
  const market = useMarket(
    isMarketView || isNewsView || isAnalystView || isBusinessView,
  )
  const analyst = useAnalyst(isAnalystView)
  const customFeeds = useCustomFeeds(prefs.feeds, prefs.privacy)
  const apiSources = useApiSources(
    prefs.apiSources,
    prefs.privacy,
    meta?.country,
  )
  const hasPreferences = preferenceCount(prefs.preferences) > 0
  const similarOnly = onlySimilar && hasPreferences
  /** El recordatorio de Ether no tapa el tablero: espera a la segunda visita
   * o a una acción que se disfruta con el perfil (guardar, postularse). */
  const snoozedOnboarding = isOnboardingSnoozed(prefs.onboardingSnoozedUntil)
  const showOnboardingReminder =
    !onboarded &&
    !arrivedByLink &&
    !showIntro &&
    !snoozedOnboarding &&
    (featureNudge ||
      shouldShowOnboardingReminder({
        onboarded,
        visits: prefs.onboardingVisits,
        snoozedUntil: prefs.onboardingSnoozedUntil,
      }))

  /**
   * Everything the person told the app, profile included, turned into what
   * should come first. The API sorts on it, so the order holds over the whole
   * board and not just over the page that happens to be loaded; changing the
   * profile changes this object, which changes the query, which refetches.
   */
  const ranking = toRanking(prefs.preferences, prefs.profile)
  /**
   * Todo lo que decide qué ofertas pide una lista. Sale de acá y no de cada
   * vista porque la misma cuenta la necesitan dos: la que se está mirando y la
   * que se va a tocar, que se trae de fondo con esta misma consulta.
   */
  const board: BoardContext = {
    filters: effectiveFilters,
    preferences: prefs.preferences,
    ranking,
    savedIds,
    discardedIds,
    sources: prefs.sources,
    myCompanies: prefs.companies,
    similarOnly,
    reviewing,
    privacy: prefs.privacy,
  }

  /** Mercado y seguimiento no tienen lista: se queda la última para no abortar
   * el pedido ni vaciar lo que ya estaba en caché. */
  const listViewRef = useRef<View>('all')
  const listView = keepListView(view, listViewRef.current)
  listViewRef.current = listView
  const query = jobsQuery(listView, board)
  const sort = query.sort

  const {
    jobs,
    total,
    status,
    hasMore,
    moreFailed,
    loadMore,
    retry: retryJobs,
  } = useJobs(query, true)

  /** Una lista de guardadas vacía no tiene nada que adelantar: sabemos sin
   * preguntar que vuelve vacía. */
  const worthPrefetching = (candidate: View): boolean =>
    candidate !== listView && (candidate !== 'saved' || savedIds.length > 0)

  /** Las otras listas, traídas en el rato libre que deja la primera. */
  const asleep = BOARD_VIEWS.filter(worthPrefetching).map((candidate) =>
    jobsQueryKey(jobsQuery(candidate, board)),
  )
  usePrefetchViews(asleep, !showIntro && status === 'ready')

  /** Estado es otra consulta (fuente + cierre) y si espera a que Ofertas
   * termine siempre llega tarde. Se pide en cuanto hay app, en paralelo. */
  const stateKey = jobsQueryKey(
    jobsQuery('all', {
      ...board,
      filters: { ...board.filters, stateOnly: true },
    }),
  )
  useEffect(() => {
    if (showIntro) return
    prefetchJobs(stateKey)
  }, [showIntro, stateKey])

  /** Al apuntar una pestaña, antes del clic: lo que tarda en bajar el dedo
   * suele alcanzar para que la lista ya esté cuando se suelta. */
  const trackedKey = prefs.applications.map((entry) => entry.id).join(',')

  /**
   * La consulta de Novedades: el tablero reciente ordenado por encaje. Esa
   * pestaña no tiene filtros manuales propios, así que sale sin ellos; lo que
   * la persona busca ya vive en Preferencias.
   */
  const newsBoard: BoardContext = {
    ...board,
    filters: { ...EMPTY_FILTERS, days: NEWS_DAYS },
    similarOnly: false,
    reviewing: false,
  }
  const newsQuery = jobsQuery('all', newsBoard)
  /** Lo que la persona sigue: sus guardadas y sus postulaciones. */
  const followedIds = [
    ...new Set([...savedIds, ...prefs.applications.map((entry) => entry.id)]),
  ]
  const news = useNews(newsQuery, followedIds, isNewsView)

  const prefetchView = (next: View) => {
    if (next === 'news') {
      void loadNews()
      prefetchMarket()
      prefetchJobs(jobsQueryKey(newsQuery))
    } else if (next === 'market') prefetchMarket()
    else if (next === 'business') {
      void loadBusiness()
      prefetchMarket()
    } else if (next === 'changelog') void loadChangelog()
    else if (next === 'all' || next === 'saved') {
      if (worthPrefetching(next))
        prefetchJobs(jobsQueryKey(jobsQuery(next, board)))
    }
  }

  /** Seguimiento vive dentro de Guardadas: su código y las ofertas detrás de
   * cada postulación se traen antes del clic. */
  const prefetchTracking = () => {
    void loadTracking()
    prefetchJobIds(trackedKey.split(',').filter(Boolean))
  }

  /** La ficha es 20 KB: si se pide al abrir, el clic espera el JS. Se trae
   * apenas hay app, no cuando ya se tocó una tarjeta. */
  useEffect(() => {
    if (showIntro) return
    void loadJobModal()
  }, [showIntro])

  /** Las filas de seguimiento y las ofertas detrás. En esa pestaña no corre
   * useJobs, así que no se espera a que el tablero esté listo. */
  useEffect(() => {
    if (showIntro) return
    const warm = (): void => {
      void loadTracking()
      prefetchJobIds(trackedKey.split(',').filter(Boolean))
    }
    if (isTrackingView) {
      warm()
      return
    }
    if (status !== 'ready') return
    return onIdle(warm)
  }, [showIntro, isTrackingView, status, trackedKey])

  const matches = new Set(
    hasPreferences
      ? jobs.flatMap((job) =>
          matchesPreferences(job, prefs.preferences) ? [job.id] : [],
        )
      : [],
  )

  /**
   * Offers from feeds the person added. The API never sees them, so the same
   * filters are applied here, and they stay in their own group rather than
   * being mixed into a ranking computed over a board they are not part of.
   */
  const feedJobs =
    isSavedView || isStateView || isMarketView || isServicesView || reviewing
      ? []
      : [...apiSources.jobs, ...customFeeds.jobs].filter(
          (job) =>
            matchesFilters(job, effectiveFilters) &&
            !prefs.preferences.hiddenCategories.includes(job.category) &&
            (job.department === null ||
              !prefs.preferences.hiddenDepartments.includes(job.department)) &&
            !prefs.dismissed.has(job.id),
        )

  const kept = reviewing
    ? jobs
    : jobs.filter((job) => !prefs.dismissed.has(job.id))
  const recommend = recommender(
    prefs.preferences,
    prefs.profile,
    prefs.resume,
    locale,
  )
  const highlights = pickHighlights(
    [
      ...(openJob ? [openJob] : []),
      ...feedJobs.filter((job) => job.id !== openJob?.id),
      ...kept.filter((job) => job.id !== openJob?.id),
    ],
    prefs.preferences,
    ranking,
    prefs.profile,
    recommend,
  )
  const savedGroups = isSavedView ? groupByCategory(kept) : []
  const visible =
    isSavedView && savedCategory
      ? kept.filter((job) => job.category === savedCategory)
      : kept
  const discardedHere = jobs.length - kept.length
  const isDirty =
    hasActiveFilters(effectiveFilters) || similarOnly || savedCategory !== ''

  const reset = () => {
    setFilters(EMPTY_FILTERS)
    setOnlySimilar(false)
    setSavedCategory('')
  }

  /** Chips act on the list they are in: the rubro of a saved offer narrows the
   * saved view, everything else goes through the filters. */
  const tagActions: TagActions = {
    preferences: prefs.preferences,
    profile: prefs.profile,
    onFilter: (tag: Tag) => {
      if (isSavedView && tag.dimension === 'category')
        return setSavedCategory(tag.value)
      setFilters((current) => applyTagToFilters(current, tag))
    },
    onTogglePreferred: (tag: Tag) =>
      prefs.setPreferences(togglePreferredTag(prefs.preferences, tag)),
  }

  const usage = {
    saved: prefs.saved.size,
    applications: prefs.applications.length,
    interviews: prefs.applications.filter(
      (entry) => entry.status === 'interview',
    ).length,
    closed: prefs.applications.filter((entry) => entry.status === 'closed')
      .length,
    sources: prefs.sources,
  }

  useStats(
    prefs.profile,
    usage,
    prefs.statsSentAt,
    prefs.markStatsSent,
    prefs.privacy,
  )
  useTracking(prefs.privacy)
  useSearchTracking(effectiveFilters, total, status === 'ready')
  useSectionTracking(view, !showIntro)

  /** Las empresas que la persona cargó como suyas: solo marcan la oferta. */
  const workedSlugs = new Set(prefs.companies)
  const workedAt = (job: Job) => isWorkedAt(job.company, workedSlugs)

  /** Abre el stand de la empresa de una oferta, si tiene una. */
  const openEmployerFor = (job: Job) => {
    if (job.company)
      setOpenEmployer({ slug: employerSlug(job.company), label: job.company })
  }

  /** "Probar" de una entrada del changelog: la sección va al ancla antes de
   * cambiar de vista, que es lo que la escribe en la barra de direcciones. */
  const tryChangelogWhere = (where: ChangelogWhere) => {
    if (where.section) {
      const url = new URL(window.location.href)
      url.hash = where.section
      window.history.replaceState(window.history.state, '', url)
    }
    changeView(where.view)
  }

  /** Lo que llegó desde la última visita: el punto en Preferencias y el
   * "nuevo" de cada entrada. */
  const { changelogSeen, markChangelogSeen } = prefs
  const unseen = entriesSince(changelogSeen || null, PUBLIC_CHANGELOG)
  /** Lo que ya estaba visto cuando se abrió el changelog: sin esto, anotar la
   * versión al entrar apagaría el chip "Nuevo" antes de pintarlo. */
  const [changelogSeenAtOpen, setChangelogSeenAtOpen] = useState<string | null>(
    null,
  )

  /** La primera visita no tiene "antes": se anota la versión que ya está en la
   * calle para que lo que llegue después sí se anuncie. */
  useEffect(() => {
    if (!changelogSeen) markChangelogSeen(latestPublicVersion)
  }, [changelogSeen, markChangelogSeen])

  /** Confirmar una postulación la suma al seguimiento y, si está pedido, abre
   * el modal para practicar. */
  const handleApplied = (job: Job) => {
    prefs.addApplication(job)
    if (!isOnboarded(prefs.profile)) setFeatureNudge(true)
    if (prefs.practiceAlways) {
      setPracticeJob({
        title: job.title,
        category: job.category,
        label: job.category_label,
      })
    }
  }

  /** Guardar sigue funcionando sin perfil; si es la primera vez, el
   * recordatorio de Ether queda visible al volver al tablero. */
  const toggleSaved = (id: string) => {
    const saving = !prefs.saved.has(id)
    prefs.toggleSaved(id)
    if (saving && !isOnboarded(prefs.profile)) setFeatureNudge(true)
  }

  const openMapJob = (id: string) => {
    const cached = readJob(id)
    if (cached) {
      setOpenJob(cached)
      return
    }
    loadJob(id)
      .then((job) => setOpenJob(job))
      .catch(() => {})
  }

  const openTracked = (application: Application) => {
    const cached = readJob(application.id)
    if (cached) {
      setOpenJob(cached)
      return
    }

    setOpeningId(application.id)
    loadJob(application.id)
      .then((job) => setOpenJob(job))
      .catch((cause: unknown) => {
        if (isAbortError(cause)) return
        setGoneIds((current) => new Set(current).add(application.id))
      })
      .finally(() => setOpeningId(null))
  }

  const beforeTest = useRef<{ view: View; hash: string }>({
    view: 'all',
    hash: '',
  })

  const changeView = (next: View) => {
    /* El test se abre desde varias vistas y "Pausar y seguir después" vuelve
       a la que se estaba mirando, con su ancla si era Configuración. */
    if (next === 'test' && view !== 'test')
      beforeTest.current = { view, hash: window.location.hash }
    /* Se anota lo visto al salir del changelog, no al entrar. */
    if (view === 'changelog' && next !== 'changelog')
      markChangelogSeen(latestPublicVersion)
    /* La selección para comparar vive en Guardadas: fuera de ahí (y de la
       comparación misma) se descarta. */
    if (next !== 'saved' && next !== 'salary') {
      setCompareMode(false)
      setCompareSelection([])
    }
    if (next !== 'salary') setCompareIds(null)
    setView(next)
    setSavedTab('saved')
    setSavedCategory('')
    setReviewingDiscarded(false)
    setMapMode(false)
  }

  /** Lo que pide la paleta Ctrl+K: una vista, una tarjeta de Configuración o
   * una búsqueda en el tablero. Las secciones se abren por su ancla, que es
   * la misma vía que usa el resto de la app. */
  const navigateFromPalette = (destination: PaletteDestination) => {
    if (destination.section) {
      const url = new URL(window.location.href)
      url.hash = destination.section
      window.history.replaceState(window.history.state, '', url)
      if (view === 'settings') window.dispatchEvent(new Event('hashchange'))
      else changeView('settings')
      return
    }
    changeView(destination.view)
    if (destination.view === 'saved' && destination.tab === 'tracking')
      setSavedTab('tracking')
    if (destination.view === 'all' && destination.query !== undefined)
      setFilters({ ...EMPTY_FILTERS, q: destination.query })
  }

  /* "Pausar y seguir después" del test: vuelve a la vista anterior y, si
     venía de una tarjeta de Configuración, la reabre en esa misma tarjeta. */
  const leaveTest = () => {
    const previous = beforeTest.current
    if (previous.view === 'test') {
      changeView('all')
      return
    }
    if (previous.view === 'settings' && previous.hash) {
      const url = new URL(window.location.href)
      url.hash = previous.hash
      window.history.replaceState(window.history.state, '', url)
    }
    changeView(previous.view)
  }

  const toggleCompare = (id: string) =>
    setCompareSelection((current) =>
      toggleCompareSelection(current, id, MAX_COLUMNS),
    )

  /* El texto del arte del pie: títulos de lo cargado y los rubros del tablero. */
  const footerTexts = useMemo(
    () => [
      ...jobs.map((job) => job.title),
      ...(meta?.categories.map((facet) => facet.label) ?? []),
    ],
    [jobs, meta],
  )

  /** Comparar: no abre un modal. Lleva a la calculadora en su área de comparar
   * con solo lo elegido; volver deja otra vez en Guardadas con la selección. */
  const openCompare = () => {
    setSalarySeed(null)
    setCompareIds(compareChosen)
    changeView('salary')
  }

  /** La ficha lleva a la calculadora con su sueldo: la oferta se cierra y la
   * página queda a la vista. */
  const openSalary = (nominal: number | null) => {
    setSalarySeed(nominal)
    setCompareIds(null)
    changeView('salary')
    closeJob()
  }

  /* Deliberately not animated as a whole. A transform here would make this
     div the containing block for every fixed child, which put the job sheet
     thousands of pixels down the page on a phone and shifted the island; and
     an entrance that never finished would leave the whole app invisible. The
     intro fades itself out onto this same background, and each section below
     brings its own entrance. */
  return (
    <div className="app-shell">
      <a
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-xl focus:bg-panel focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-onpanel focus:shadow-[var(--shadow-panel)]"
        href="#contenido"
      >
        {t('a11y.skip')}
      </a>
      <DynamicIsland
        display={prefs.display}
        offerCount={meta?.count}
        theme={prefs.theme}
        filters={
          boardFilters && !openJob
            ? {
                count: activeFilterCount(effectiveFilters),
                onOpen: () => setFiltersOpen(true),
              }
            : undefined
        }
        view={view}
        paletteTriggerRef={paletteTriggerRef}
        onChangeDisplay={prefs.setDisplay}
        onChangeTheme={prefs.setTheme}
        onOpenPalette={() => {
          void loadCommandPalette()
          setPaletteOpen(true)
        }}
        onPrefetchPalette={() => void loadCommandPalette()}
        onOpenBusiness={() => changeView('business')}
        onOpenHelp={() => changeView('help')}
        onOpenNews={() => changeView('news')}
        onOpenSettings={() => changeView('settings')}
        onOpenChangelog={() => {
          setChangelogSeenAtOpen(changelogSeen || latestPublicVersion)
          changeView('changelog')
        }}
        onOpenFeedback={() => setFeedbackOpen(true)}
        onPrefetchBusiness={() => prefetchView('business')}
        onPrefetchHelp={() => void loadHelp()}
        onPrefetchNews={() => prefetchView('news')}
        onPrefetchSettings={() => void loadSettings()}
        onPrefetchChangelog={() => void loadChangelog()}
        unseen={unseen.length > 0}
      />

      <main
        id="contenido"
        tabIndex={-1}
        /* Con viewport-fit=cover el contenido llega al borde: el padding de
            arriba suma el safe area para no quedar bajo la isla; los costados
            respetan el notch en landscape. Sin inset es lo de siempre. */
        className={`mx-auto w-full flex-1 pt-[calc(6rem+env(safe-area-inset-top))] pr-[max(1rem,env(safe-area-inset-right))] pl-[max(1rem,env(safe-area-inset-left))] sm:pt-[calc(7rem+env(safe-area-inset-top))] ${
          /* Configuración y Emprendedores llevan un índice a la izquierda y una
             columna de tarjetas al lado: necesitan más ancho que el resto. */
          isSettingsView || isBusinessView
            ? 'max-w-5xl pb-16'
            : isMapMode
              ? 'max-w-6xl pb-16'
              : 'max-w-3xl pb-16'
        } ${
          /* Debajo de md, la barra inferior va fija y su alto (4rem más el safe
              area) queda reservado siempre: esconderla no mueve el contenido. */
          isPageView
            ? ''
            : 'max-md:pb-[calc(5.5rem+env(safe-area-inset-bottom))]'
        }`}
      >
        {/* Perfil, novedades, ayuda y el test son páginas aparte, no pestañas
            más: cada una tiene su enlace, no lleva pestañas y salir (o el botón
            Atrás) lleva al listado. */}
        {isPageView ? null : (
          <>
            <h1 className="sr-only">JobIt: ofertas de trabajo en Uruguay</h1>
            {/* Debajo de md las listas van en la barra inferior (MobileTabBar). */}
            <div className="hidden md:block">
              <FadeUp>
                <ViewTabs
                  savedCount={prefs.saved.size + prefs.applications.length}
                  view={view}
                  onChange={changeView}
                  onPrefetch={prefetchView}
                />
              </FadeUp>
            </div>
          </>
        )}

        {isSavedView ? (
          <FadeUp delay={0.02}>
            <SavedTabs
              savedCount={prefs.saved.size}
              tab={savedTab}
              trackedCount={prefs.applications.length}
              onChange={(tab) => {
                setSavedTab(tab)
                setSavedCategory('')
                setCompareMode(false)
                setCompareSelection([])
              }}
              onPrefetchTracking={prefetchTracking}
            />
          </FadeUp>
        ) : null}

        {viewHint(view, savedTab, isStateView, t) ? (
          <FadeUp delay={0.03}>
            <p className="mt-3 px-1 text-xs leading-relaxed text-muted">
              {viewHint(view, savedTab, isStateView, t)}
            </p>
          </FadeUp>
        ) : null}

        <SectionTransition id={view}>
          {isSettingsView ? (
            <Suspense fallback={<JobListSkeleton className="mt-2" />}>
              <SettingsPage
                categories={meta?.categories ?? []}
                counts={{
                  saved: prefs.saved.size,
                  applications: prefs.applications.length,
                  dismissed: prefs.dismissed.size,
                }}
                departments={meta?.departments ?? []}
                apiLoading={apiSources.loading}
                apiResults={apiSources.results}
                apiSources={prefs.apiSources}
                feedResults={customFeeds.results}
                feeds={prefs.feeds}
                feedsLoading={customFeeds.loading}
                meta={meta}
                preferences={prefs.preferences}
                privacy={prefs.privacy}
                profile={prefs.profile}
                resume={prefs.resume}
                session={session}
                sources={prefs.sources}
                deviceSync={deviceSync}
                sync={accountSync}
                usage={usage}
                onChangePreferences={prefs.setPreferences}
                onChangePrivacy={prefs.setPrivacy}
                onChangeProfile={prefs.setProfile}
                onChangeResume={prefs.setResume}
                onChangeSources={prefs.setSources}
                onChangeApiSources={prefs.setApiSources}
                onChangeFeeds={prefs.setFeeds}
                onEraseEverything={() => {
                  prefs.eraseEverything()
                  followUp.erase()
                  void deviceSync.unlink()
                }}
                onImportCv={(nextProfile, nextPreferences, found) => {
                  prefs.setProfile(nextProfile)
                  prefs.setPreferences(nextPreferences)
                  prefs.setResume(mergeReading(prefs.resume, found))
                }}
                onOpenTest={() => changeView('test')}
                onPrefetchTest={() => void loadSelfTest()}
                onReplayOnboarding={() => {
                  setReplayingIntro(true)
                  changeView('all')
                }}
                onSearchBoard={() => {
                  changeView('all')
                  setFilters(filtersFromSearch(prefs.resume, prefs.preferences))
                }}
                display={prefs.display}
                theme={prefs.theme}
                onBack={() => changeView('all')}
                onChangeDisplay={prefs.setDisplay}
                onChangeTheme={prefs.setTheme}
              />
            </Suspense>
          ) : isChangelogView ? (
            <Suspense fallback={<JobListSkeleton className="mt-6" />}>
              <ChangelogPage
                onBack={() => changeView('all')}
                onTry={tryChangelogWhere}
                seenVersion={changelogSeenAtOpen ?? changelogSeen}
              />
            </Suspense>
          ) : isSalaryView ? (
            <Suspense fallback={<JobListSkeleton className="mt-6" />}>
              <SalaryPage
                initialArea={compareIds ? 'compare' : 'calc'}
                savedIds={compareIds ?? savedIds}
                seed={salarySeed}
                onBack={() => changeView(compareIds ? 'saved' : 'all')}
              />
            </Suspense>
          ) : isBusinessView ? (
            <Suspense fallback={<JobListSkeleton className="mt-6" />}>
              <BusinessPage
                market={market}
                onBack={() => changeView('all')}
                onExplore={(filters) => {
                  setView('all')
                  setFilters({ ...EMPTY_FILTERS, ...filters })
                }}
                onOpenSalary={() => openSalary(null)}
              />
            </Suspense>
          ) : isHelpView ? (
            <Suspense fallback={<JobListSkeleton className="mt-6" />}>
              <HelpPage onBack={() => changeView('all')} />
            </Suspense>
          ) : isApplicationsView ? (
            <Suspense fallback={<JobListSkeleton className="mt-6" />}>
              <MyApplicationsPage onBack={() => changeView('all')} />
            </Suspense>
          ) : isTrackingView ? (
            <div className="mt-6">
              <MyApplicationsLink onOpen={() => changeView('postulaciones')} />
              <FadeUp delay={0.05}>
                <Suspense fallback={<JobListSkeleton />}>
                  <Tracking
                    applications={prefs.applications}
                    followUp={followUp}
                    privacy={prefs.privacy}
                    goneIds={goneIds}
                    openingId={openingId}
                    onOpen={openTracked}
                    onPractice={(entry) =>
                      setPracticeJob({
                        title: entry.title,
                        category: entry.category,
                        label: entry.categoryLabel,
                      })
                    }
                    onRemove={(id) => {
                      prefs.removeApplication(id)
                      followUp.removeForApplication(id)
                    }}
                    onSetStatus={prefs.setApplicationStatus}
                  />
                </Suspense>
              </FadeUp>
            </div>
          ) : isTestView ? (
            <Suspense fallback={<JobListSkeleton className="mt-2" />}>
              <SelfTest
                categories={meta?.categories ?? []}
                onBack={leaveTest}
                onExploreCategory={(category) => {
                  changeView('all')
                  setFilters({ ...EMPTY_FILTERS, category })
                }}
              />
            </Suspense>
          ) : isServicesView ? (
            <Services active={!showIntro} onOpen={setOpenService} />
          ) : isMarketView ? (
            <div className="mt-6">
              {market.status === 'error' ? (
                <ErrorState
                  title={t('states.error.market')}
                  onRetry={market.retry}
                />
              ) : market.report ? (
                <Suspense fallback={<MarketSkeleton />}>
                  <Market
                    report={market.report}
                    onOpenAnalyst={() => changeView('analyst')}
                    onExploreCategory={(category) => {
                      setView('all')
                      setFilters({ ...EMPTY_FILTERS, category })
                    }}
                    onSearch={(q) => {
                      setView('all')
                      setFilters({ ...EMPTY_FILTERS, q })
                    }}
                  />
                </Suspense>
              ) : (
                <MarketSkeleton />
              )}
            </div>
          ) : isAnalystView ? (
            <div className="mt-6">
              <Suspense fallback={<JobListSkeleton />}>
                <Analyst
                  context={analyst.context}
                  history={analyst.history}
                  market={market.report}
                  status={analyst.status}
                  onBack={() => changeView('all')}
                />
              </Suspense>
            </div>
          ) : isNewsView ? (
            <div className="mt-6">
              <Suspense fallback={<JobListSkeleton />}>
                <News
                  followed={news.followed}
                  jobs={news.jobs}
                  market={market.report}
                  preferences={prefs.preferences}
                  profile={prefs.profile}
                  status={news.status}
                  onBack={() => changeView('all')}
                  onExplore={(category) => {
                    setView('all')
                    setFilters({ ...EMPTY_FILTERS, category })
                  }}
                  onOpen={setOpenJob}
                />
              </Suspense>
            </div>
          ) : (
            <>
              {showOnboardingReminder ? (
                <div className="mt-3">
                  <Suspense fallback={null}>
                    <OnboardingReminder
                      onStart={() => {
                        setFeatureNudge(false)
                        setIntroOpen(true)
                      }}
                      onSnooze={() => {
                        setFeatureNudge(false)
                        prefs.snoozeOnboarding()
                      }}
                    />
                  </Suspense>
                </div>
              ) : null}

              <div className="mt-3">
                <FilterBar
                  categories={meta?.categories ?? []}
                  departments={meta?.departments ?? []}
                  employers={employers}
                  myCompaniesCount={prefs.companies.length}
                  searchTokens={search.tokens}
                  onRemoveToken={(raw) =>
                    setFilters((current) => ({
                      ...current,
                      q: withoutToken(current.q, raw),
                    }))
                  }
                  canReviewDiscarded={canReviewDiscarded}
                  discardedCount={prefs.dismissed.size}
                  filters={filters}
                  hasPreferences={hasPreferences || !onboarded}
                  isDirty={isDirty}
                  matchCount={similarOnly ? total : matches.size}
                  noExperienceCount={meta?.no_experience_count ?? 0}
                  onlySimilar={similarOnly}
                  reviewingDiscarded={reviewing}
                  showCategory={!isSavedView}
                  showState={view === 'all'}
                  onChange={setFilters}
                  onReset={reset}
                  onSheetClose={() => setFiltersOpen(false)}
                  resultLabel={
                    status === 'ready' ? pluralOffers(total, locale) : undefined
                  }
                  sheetOpen={filtersOpen}
                  onToggleReviewDiscarded={() =>
                    setReviewingDiscarded((current) => !current)
                  }
                  onToggleSimilar={() => {
                    if (!hasPreferences) {
                      if (!onboarded) {
                        setFeatureNudge(false)
                        setIntroOpen(true)
                      }
                      return
                    }
                    setOnlySimilar((current) => !current)
                  }}
                />
              </div>

              {isSavedView && savedGroups.length > 1 ? (
                <div className="mt-3">
                  <CategoryChips
                    groups={savedGroups}
                    selected={savedCategory}
                    onSelect={setSavedCategory}
                  />
                </div>
              ) : null}

              {filters.category && meta ? (
                <div className="mt-3">
                  <FadeUp>
                    <RubroPrep
                      category={filters.category}
                      label={
                        meta.categories.find(
                          (entry) => entry.value === filters.category,
                        )?.label ?? filters.category
                      }
                    />
                  </FadeUp>
                </div>
              ) : null}

              {filters.category && meta ? (
                <div className="mt-2">
                  <FadeUp>
                    <RubroResources
                      category={filters.category}
                      label={
                        meta.categories.find(
                          (entry) => entry.value === filters.category,
                        )?.label ?? filters.category
                      }
                    />
                  </FadeUp>
                </div>
              ) : null}

              {view === 'all' && !reviewing ? (
                <div className="mt-6 flex items-center justify-between gap-3">
                  <Tabs
                    fill={false}
                    label={t('map.view')}
                    layoutId="board-map-mode"
                    options={[
                      { value: 'list', label: t('map.list'), icon: LayoutList },
                      { value: 'map', label: t('map.map'), icon: MapPin },
                    ]}
                    value={isMapMode ? 'map' : 'list'}
                    onChange={(value) => setMapMode(value === 'map')}
                  />
                </div>
              ) : null}

              {isMapMode ? (
                <Suspense fallback={<JobListSkeleton className="mt-4" />}>
                  <SearchPanel
                    applied={prefs.appliedIds}
                    dismissed={prefs.dismissed}
                    openJobId={openJob?.id ?? null}
                    query={query}
                    saved={prefs.saved}
                    onFilterCompany={(slug) =>
                      setFilters((current) => ({
                        ...current,
                        company: slug,
                        myCompanies: false,
                      }))
                    }
                    onOpenJob={openMapJob}
                    onToggleDismissed={prefs.toggleDismissed}
                    onToggleSaved={toggleSaved}
                  />
                </Suspense>
              ) : (
                <>
                  <div className="mt-6 mb-3 flex h-5 items-center px-1 text-xs text-muted">
                    {status === 'ready' || status === 'loadingMore' ? (
                      <m.span
                        key={`${total}-${visible.length}-${discardedHere}-${sort}`}
                        animate={{ opacity: 1 }}
                        initial={{ opacity: 0 }}
                        transition={fadeUpTransition}
                      >
                        {pluralOffers(total, locale)}
                        {visible.length < total
                          ? ` · ${t('board.count.showing', { n: visible.length })}`
                          : ''}
                        {discardedHere > 0
                          ? ` · ${t('board.count.discarded', { n: discardedHere })}`
                          : ''}
                        {sort === 'match' ? ` · ${t('board.count.match')}` : ''}
                        {sort === 'closing'
                          ? ` · ${t('board.count.closing')}`
                          : ''}
                      </m.span>
                    ) : null}
                  </div>

                  {isSavedView &&
                  savedTab === 'saved' &&
                  !compareMode &&
                  savedIds.length >= 2 ? (
                    <div className="mb-3 flex justify-end">
                      <button
                        className="inline-flex items-center gap-1.5 rounded-xl border border-sky/60 bg-surface px-3 py-1.5 text-xs font-medium text-muted transition-colors hover:border-brand hover:text-ink"
                        type="button"
                        onClick={() => setCompareMode(true)}
                      >
                        <GitCompareArrows aria-hidden className="size-3.5" />
                        {t('board.compare.start')}
                      </button>
                    </div>
                  ) : null}

                  {reviewing ? (
                    <FadeUp>
                      <div className="mb-4 flex flex-wrap items-center gap-x-3 gap-y-1.5 rounded-xl border border-sky/60 bg-mist px-3.5 py-2.5">
                        <p className="text-xs leading-relaxed text-soft">
                          {prefs.dismissed.size === 1
                            ? t('board.discarded.one')
                            : t('board.discarded.other', {
                                n: prefs.dismissed.size,
                              })}{' '}
                          {t('board.discarded.hint')}
                        </p>
                        <button
                          className="ml-auto shrink-0 rounded-lg px-2 py-1 text-xs font-medium text-muted transition-colors hover:bg-surface hover:text-ink"
                          type="button"
                          onClick={() => setReviewingDiscarded(false)}
                        >
                          {t('board.discarded.back')}
                        </button>
                      </div>
                    </FadeUp>
                  ) : null}

                  {feedJobs.length > 0 ? (
                    <FadeUp>
                      <section className="mb-6">
                        <h2 className="mb-3 flex items-baseline gap-2 px-1">
                          <span className="text-sm font-semibold tracking-tight text-ink">
                            {t('board.feed')}
                          </span>
                          <span className="text-xs text-muted tabular-nums">
                            {feedJobs.length}
                          </span>
                        </h2>
                        <div className="isolate space-y-3">
                          {feedJobs.map((job) => (
                            <JobCard
                              key={job.id}
                              isApplied={prefs.appliedIds.has(job.id)}
                              isDismissed={prefs.dismissed.has(job.id)}
                              isMatch={highlights.has(job.id)}
                              isSaved={prefs.saved.has(job.id)}
                              job={job}
                              reasons={cardReasons(recommend(job))}
                              tagActions={tagActions}
                              onApplied={handleApplied}
                              onCompose={openComposer}
                              onOpen={setOpenJob}
                              onOpenEmployer={() => openEmployerFor(job)}
                              onToggleDismissed={prefs.toggleDismissed}
                              onToggleSaved={toggleSaved}
                              worked={workedAt(job)}
                            />
                          ))}
                        </div>
                      </section>
                    </FadeUp>
                  ) : null}

                  {status === 'loading' ? <JobListSkeleton /> : null}
                  {status === 'error' ? (
                    <ErrorState onRetry={retryJobs} />
                  ) : null}

                  {status !== 'loading' && status !== 'error' ? (
                    visible.length === 0 && feedJobs.length === 0 ? (
                      <FadeUp>
                        <EmptyState
                          canReset={isDirty}
                          hidden={hiddenCount(prefs.preferences)}
                          similar={similarOnly}
                          stateOnly={isStateView}
                          view={view}
                          onReset={reset}
                        />
                      </FadeUp>
                    ) : (
                      <>
                        <JobList
                          key={listView}
                          byCategory={isSavedView && savedCategory === ''}
                          autoLoad={!moreFailed}
                          hasMore={hasMore}
                          jobs={visible}
                          loadingMore={status === 'loadingMore'}
                          loadingMoreLabel={t('board.loadingMore')}
                          moreLabel={t('board.more')}
                          onLoadMore={loadMore}
                          renderJob={(job) => (
                            <JobCard
                              isApplied={prefs.appliedIds.has(job.id)}
                              isDismissed={prefs.dismissed.has(job.id)}
                              isMatch={highlights.has(job.id)}
                              isSaved={prefs.saved.has(job.id)}
                              job={job}
                              reasons={cardReasons(recommend(job))}
                              tagActions={tagActions}
                              onApplied={handleApplied}
                              onCompose={openComposer}
                              onOpen={setOpenJob}
                              onOpenEmployer={() => openEmployerFor(job)}
                              onToggleDismissed={prefs.toggleDismissed}
                              onToggleSaved={toggleSaved}
                              compare={
                                comparing
                                  ? {
                                      selected: compareSelection.includes(
                                        job.id,
                                      ),
                                      disabled:
                                        !compareSelection.includes(job.id) &&
                                        isCompareLimitReached(compareSelection),
                                      onToggle: () => toggleCompare(job.id),
                                    }
                                  : undefined
                              }
                              worked={workedAt(job)}
                            />
                          )}
                        />

                        {comparing ? (
                          <CompareBar
                            limit={MAX_COLUMNS}
                            selected={compareChosen}
                            onCancel={() => {
                              setCompareMode(false)
                              setCompareSelection([])
                            }}
                            onCompare={openCompare}
                          />
                        ) : null}
                      </>
                    )
                  ) : null}
                </>
              )}
            </>
          )}
        </SectionTransition>
      </main>

      {/* Pie de la app, el mismo que el del panel y el de las páginas del
          servidor: en Configuración no va, porque esa página tiene alto
          fijo y no scrollea (DESIGN.md). Abajo de `md` la barra inferior va
          fija, así que el pie reserva su alto además del margen. */}
      {isSettingsView ? null : (
        <SiteFooter
          count={meta?.count}
          texts={footerTexts}
          className={
            isPageView
              ? ''
              : 'pb-[calc(5rem+env(safe-area-inset-bottom))] md:pb-0'
          }
        />
      )}

      {isPageView ? null : (
        <MobileTabBar
          savedCount={prefs.saved.size + prefs.applications.length}
          view={view}
          onChange={changeView}
          onPrefetch={prefetchView}
        />
      )}

      {!showIntro && (view === 'all' || view === 'saved') ? (
        <BackToTop />
      ) : null}

      {openJob ? (
        <Suspense fallback={null}>
          <JobModal
            key={openJob.id}
            applications={prefs.applications}
            isApplied={prefs.appliedIds.has(openJob.id)}
            isDismissed={prefs.dismissed.has(openJob.id)}
            isMatch={highlights.has(openJob.id)}
            isSaved={prefs.saved.has(openJob.id)}
            job={openJob}
            recommendation={recommend(openJob)}
            tagActions={tagActions}
            resume={prefs.resume}
            startComposing={composeId === openJob.id}
            onApplied={handleApplied}
            onChangeResume={prefs.setResume}
            onClose={closeJob}
            onOpenEmployer={() => openEmployerFor(openJob)}
            onOpenSalary={openSalary}
            onToggleDismissed={prefs.toggleDismissed}
            onToggleSaved={toggleSaved}
            worked={workedAt(openJob)}
          />
        </Suspense>
      ) : null}

      {openEmployer ? (
        <EmployerModal
          slug={openEmployer.slug}
          label={openEmployer.label}
          worked={prefs.companies.includes(openEmployer.slug)}
          onToggleWorked={() => {
            const { slug } = openEmployer
            prefs.setCompanies(
              prefs.companies.includes(slug)
                ? prefs.companies.filter((entry) => entry !== slug)
                : [...prefs.companies, slug],
            )
          }}
          onFilter={() => {
            setFilters({ ...EMPTY_FILTERS, company: openEmployer.slug })
            setOpenEmployer(null)
            closeJob()
          }}
          onClose={() => setOpenEmployer(null)}
        />
      ) : null}

      {practiceJob ? (
        <PracticeDialog
          title={practiceJob.title}
          category={practiceJob.category}
          label={practiceJob.label}
          practiceAlways={prefs.practiceAlways}
          onPracticeAlwaysChange={prefs.setPracticeAlways}
          onClose={() => setPracticeJob(null)}
        />
      ) : null}

      {/* La intro es una capa sobre la app, no una pantalla que la reemplace:
          así el tablero se pide y se dibuja igual, y un buscador que entra con
          el storage vacío ve ofertas y no solo "Bienvenido a JobIt". */}
      {showIntro ? (
        <Suspense fallback={null}>
          <Onboarding
            categories={meta?.categories ?? []}
            departments={meta?.departments ?? []}
            deviceSync={deviceSync}
            preferences={prefs.preferences}
            privacy={prefs.privacy}
            profile={prefs.profile}
            resume={prefs.resume}
            showWelcome={prefs.introSeenAt === '' || replayingIntro}
            onFinish={(profile, preferences, resume) => {
              setReplayingIntro(false)
              setIntroOpen(false)
              setFeatureNudge(false)
              prefs.completeOnboarding(profile, preferences, resume)
            }}
            onChangePrivacy={prefs.setPrivacy}
            onOpenTest={() => changeView('test')}
            onWelcomeSeen={prefs.markIntroSeen}
          />
        </Suspense>
      ) : null}

      {SERVICES_ENABLED && openService ? (
        <ServiceModal
          key={openService.id}
          service={openService}
          onClose={() => setOpenService(null)}
        />
      ) : null}

      {/* Feedback de quien usa la app: bug, idea u otra cosa, con el elemento
          señalado si lo marca. Viaja a la API y se lee en /admin. */}
      {feedbackOpen ? (
        <Suspense fallback={null}>
          <FeedbackTool onClose={() => setFeedbackOpen(false)} />
        </Suspense>
      ) : null}

      {/* La paleta Ctrl+K: búsqueda semántica, comandos y Ether en cuentas
          premium. Se desmonta al cerrar, así el chat y la consulta se borran. */}
      {paletteOpen && !showIntro ? (
        <Suspense fallback={null}>
          <CommandPalette
            returnFocusTo={paletteTriggerRef}
            onClose={() => setPaletteOpen(false)}
            onNavigate={navigateFromPalette}
            onOpenJob={(job) => setOpenJob(job)}
            onReplayOnboarding={() => {
              setReplayingIntro(true)
              changeView('all')
            }}
          />
        </Suspense>
      ) : null}
    </div>
  )
}
