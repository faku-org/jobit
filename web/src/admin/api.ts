import type { MessageKey } from '../lib/i18n.ts'

export const COMPANY_STATUSES = ['pending', 'approved', 'suspended'] as const
export type CompanyStatus = (typeof COMPANY_STATUSES)[number]

export const STATUS_LABEL: Record<CompanyStatus, MessageKey> = {
  pending: 'panel.company.pendingShort',
  approved: 'panel.company.approved',
  suspended: 'panel.company.suspended',
}

export interface Company {
  id: string
  name: string
  slug: string
  email: string
  website: string
  status: CompanyStatus
  notes: string
  created_at: string
  updated_at: string
}

export type Counts = Record<CompanyStatus, number>

export interface CompanyList {
  companies: Company[]
  counts: Counts
}

export interface CompanyInput {
  name: string
  email?: string
  website?: string
  status?: CompanyStatus
  notes?: string
}

/** La sesión vencida no es un error a mostrar, es volver a la pantalla de
 * entrada, así que se distingue del resto. */
export class Unauthorized extends Error {}

async function send<T>(path: string, init: RequestInit = {}): Promise<T> {
  const response = await fetch(`/api/admin${path}`, {
    credentials: 'same-origin',
    ...init,
    headers: { 'Content-Type': 'application/json', ...init.headers },
  })

  if (response.status === 401) throw new Unauthorized('sesión vencida')

  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as {
      error?: string
    } | null
    throw new Error(body?.error ?? `La API respondió ${response.status}`)
  }

  return (await response.json()) as T
}

export const checkSession = (): Promise<{ status: string }> => send('/session')

/**
 * Lo que va antes de tener sesión (ingreso, primera configuración, invitación):
 * un 401 acá es "usuario o código incorrecto", no una sesión vencida, así que
 * nunca se convierte en `Unauthorized` y el mensaje de la API llega tal cual.
 */
async function open<T>(path: string, body: unknown): Promise<T> {
  const response = await fetch(`/api/admin${path}`, {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  if (!response.ok) {
    const failure = (await response.json().catch(() => null)) as {
      error?: string
    } | null
    throw new Error(failure?.error ?? `La API respondió ${response.status}`)
  }
  return (await response.json()) as T
}

export interface PanelState {
  /** Falso si el servidor no tiene la clave de cifrado: el panel no abre. */
  ready: boolean
  setup_required: boolean
}

export async function panelState(): Promise<PanelState> {
  const response = await fetch('/api/admin/state', {
    credentials: 'same-origin',
  })
  if (!response.ok) throw new Error(`La API respondió ${response.status}`)
  return (await response.json()) as PanelState
}

export interface Enrolment {
  username: string
  secret: string
  otpauth: string
}

export const login = (
  username: string,
  password: string,
): Promise<{ status: 'totp_required' }> =>
  open('/login', { username, password })

export const loginCode = (code: string): Promise<{ username: string }> =>
  open('/login/totp', { code })

export const setupStart = (input: {
  proof: string
  username: string
  password: string
}): Promise<Enrolment> => open('/setup/start', input)

export const setupConfirm = (code: string): Promise<{ username: string }> =>
  open('/setup/confirm', { code })

export const inviteCheck = (token: string): Promise<{ status: string }> =>
  open('/invite/check', { token })

export const inviteStart = (input: {
  token: string
  username: string
  password: string
}): Promise<Enrolment> => open('/invite/start', input)

export const inviteConfirm = (code: string): Promise<{ username: string }> =>
  open('/invite/confirm', { code })

export interface AdminAccount {
  id: string
  username: string
  created_at: string
  invited_by: string | null
  revoked_at: string | null
  self: boolean
}

export interface AdminInvite {
  token: string
  expires_at: string
}

export const listAdmins = (): Promise<{ admins: AdminAccount[] }> =>
  send('/admins')

export const createInvite = (): Promise<AdminInvite> =>
  send('/admins/invites', { method: 'POST', body: '{}' })

export const revokeAdmin = (id: string): Promise<{ status: string }> =>
  send(`/admins/${encodeURIComponent(id)}`, { method: 'DELETE' })

export const logout = (): Promise<{ status: string }> =>
  send('/logout', { method: 'POST' })

export function listCompanies(
  status: CompanyStatus | '',
  q: string,
): Promise<CompanyList> {
  const params = new URLSearchParams()
  if (status) params.set('status', status)
  if (q.trim()) params.set('q', q.trim())
  const query = params.toString()
  return send(`/companies${query ? `?${query}` : ''}`)
}

export const createCompany = (input: CompanyInput): Promise<Company> =>
  send('/companies', { method: 'POST', body: JSON.stringify(input) })

export const updateCompany = (
  id: string,
  input: Partial<CompanyInput>,
): Promise<Company> =>
  send(`/companies/${id}`, { method: 'PATCH', body: JSON.stringify(input) })

export const deleteCompany = (id: string): Promise<{ status: string }> =>
  send(`/companies/${id}`, { method: 'DELETE' })

export const OFFER_STATUSES = ['draft', 'published', 'archived'] as const
export type OfferStatus = (typeof OFFER_STATUSES)[number]

export const OFFER_STATUS_LABEL: Record<OfferStatus, MessageKey> = {
  draft: 'panel.offer.draft',
  published: 'panel.offer.published',
  archived: 'panel.offer.archived',
}

export interface Offer {
  id: string
  company_id: string
  company_name: string
  company_status: CompanyStatus
  title: string
  description: string
  requirements: string
  category: string
  department: string
  city: string
  level: string
  remote: string
  job_type: string
  salary_min: number | null
  salary_max: number | null
  no_experience: boolean
  closes_at: string
  apply_url: string
  status: OfferStatus
  created_at: string
  updated_at: string
  published_at: string
}

export interface OfferList {
  offers: Offer[]
  counts: Record<OfferStatus, number>
}

export interface OfferInput {
  company_id: string
  title: string
  description?: string
  category?: string
  department?: string
  city?: string
  level?: string
  remote?: string
  job_type?: string
  salary_min?: number | null
  salary_max?: number | null
  no_experience?: boolean
  closes_at?: string
  apply_url?: string
  status?: OfferStatus
}

export function listOffers(status: OfferStatus | ''): Promise<OfferList> {
  const params = new URLSearchParams()
  if (status) params.set('status', status)
  const query = params.toString()
  return send(`/offers${query ? `?${query}` : ''}`)
}

export const createOffer = (input: OfferInput): Promise<Offer> =>
  send('/offers', { method: 'POST', body: JSON.stringify(input) })

export const updateOffer = (
  id: string,
  input: Partial<OfferInput>,
): Promise<Offer> =>
  send(`/offers/${id}`, { method: 'PATCH', body: JSON.stringify(input) })

export const deleteOffer = (id: string): Promise<{ status: string }> =>
  send(`/offers/${id}`, { method: 'DELETE' })

/** El uso que ya llegó a los .jsonl, sumado por la API. No hay nada por
 * persona acá: son filas contadas, igual que como se escribieron. */
export interface UsageCount {
  value: string
  count: number
}

export interface UsageLabelled extends UsageCount {
  label: string
}

export interface UsageJob {
  id: string
  title: string
  company: string
  source: string
  url: string
  count: number
}

export interface UsageDay {
  day: string
  summaries: number
  searches: number
  applies: number
}

export interface UsageService {
  id: string
  title: string
  views: number
  contacts: number
}

export interface UsageServices {
  published: number
  viewed: number
  contacted: number
  views: number
  contacts: number
  searches: number
  demand: UsageLabelled[]
  unmet: UsageLabelled[]
  channels: UsageCount[]
  top: UsageService[]
}

export interface UsageReport {
  days: number
  from: string
  to: string
  summaries: number
  searches: number
  applies: number
  saved: number
  applications: number
  interviews: number
  closed: number
  empty: number
  education: UsageCount[]
  sources: UsageCount[]
  roles: UsageLabelled[]
  emptyRoles: UsageLabelled[]
  filters: UsageCount[]
  sections: UsageCount[]
  categories: UsageLabelled[]
  jobs: UsageJob[]
  daily: UsageDay[]
  services: UsageServices
}

export const getUsage = (days: number): Promise<UsageReport> =>
  send(`/usage?days=${days}`)

export interface FeedbackAction {
  at: string
  kind: string
  label: string
  path?: string
}

export interface FeedbackContext {
  title?: string
  viewport?: { width: number; height: number }
  scroll?: { x: number; y: number }
  actions?: FeedbackAction[]
}

export interface FeedbackComment {
  id: string
  feedback_id: string
  author: string
  body: string
  created_at: string
}

export interface FeedbackDevice {
  label: string
  browser: string
  os: string
  country: string
  created_at: string
  last_seen: string
}

export interface FeedbackActivity {
  last_seen: string | null
  devices: FeedbackDevice[]
  services: { total: number; published: number }
  reviews: number
  applications: number
  feedback: number
  synced_at: string | null
}

export interface FeedbackUser {
  id: string
  handle: string
  display_name: string
  status: string
  created_at: string
  email_verified: boolean
  has_email: boolean
  totp_enabled: boolean
  activity: FeedbackActivity
}

export type FeedbackStatus = 'open' | 'in_progress' | 'resolved' | 'dismissed'

export const FEEDBACK_STATUSES: readonly FeedbackStatus[] = [
  'open',
  'in_progress',
  'resolved',
  'dismissed',
]

export interface AdminFeedback {
  id: string
  kind: 'bug' | 'idea' | 'other' | 'report'
  message: string
  contact: string
  url: string
  selector: string
  element: string
  role: string
  tag: string
  text: string
  rect: string
  status: FeedbackStatus
  created_at: string
  user_id: string | null
  context: FeedbackContext
  screenshot_url: string | null
  comments: FeedbackComment[]
  user: FeedbackUser | null
}

export const getFeedback = (): Promise<{ feedback: AdminFeedback[] }> =>
  send('/feedback')

export const addFeedbackComment = (
  id: string,
  body: string,
): Promise<{ comment: FeedbackComment }> =>
  send(`/feedback/${encodeURIComponent(id)}/comments`, {
    method: 'POST',
    body: JSON.stringify({ body }),
  })

export const setFeedbackStatus = (
  id: string,
  status: AdminFeedback['status'],
): Promise<{ status: string }> =>
  send(`/feedback/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  })

/** El corte de inversores: agregados de las fuentes que ya existen, sin
 * datos personales. Ver `docs/metricas-admin.md`. */
export interface AdminMetricCount {
  value: string
  label: string
  count: number
}

export interface AdminDayCount {
  day: string
  count: number
}

export interface AdminGrowth {
  week: { previous: number; delta: number; pct: number | null }
  month: { previous: number; delta: number; pct: number | null }
}

export interface AdminMetricsReport {
  days: number
  from: string
  to: string
  generated_at: string
  offers: {
    active: number
    newInWindow: number
    newPerDay: AdminDayCount[]
    bySource: AdminMetricCount[]
    byCategory: AdminMetricCount[]
    byDepartment: AdminMetricCount[]
    noExperience: number
    noExperienceShare: number
    withSalary: number
    withSalaryShare: number
    salaryMedians: { currency: string; count: number; median: number | null }[]
    growth: AdminGrowth
  }
  companies: {
    total: number
    withAccount: number
    withoutAccount: number
    verifiedDomain: number
    byStatus: AdminMetricCount[]
    publishedOffers: number
    publishedOffersByCompanies: number
    newInWindow: number
    growth: AdminGrowth
  }
  demand: {
    label: string
    summaries: number
    searches: number
    emptySearches: number
    applies: number
    saved: number
    applications: number
    interviews: number
    closed: number
    offerViews: number
    offerClicks: number
    confirmedApplies: number
    daily: UsageDay[]
    offerDaily: {
      day: string
      views: number
      clicks: number
      applies: number
    }[]
    topRoles: AdminMetricCount[]
    topCategories: AdminMetricCount[]
    growth: AdminGrowth & { views: AdminGrowth }
  }
  services: {
    total: number
    byStatus: AdminMetricCount[]
    published: number
    pending: number
    providers: number
    newInWindow: number
    viewed: number
    contacted: number
    views: number
    contacts: number
    searches: number
  }
  health: {
    scrapedAt: string
    sources: AdminMetricCount[]
    feedCount: number
    apiUptimeSeconds: number
  }
}

export const getAdminMetrics = (days: number): Promise<AdminMetricsReport> =>
  send(`/metrics?days=${days}`)

export interface AdminAssumptions {
  monthlyPriceUsd: number
  hiringSharePct: number
  reachSharePct: number
  grossMarginPct: number
  monthlyChurnPct: number
  acquisitionSpendUsd: number
  newPayingCompanies: number
}

export interface AdminMarketTier {
  companies: number
  annualUsd: number
}

export interface AdminEconomics {
  source: { companies: number; label: string; asOf: string; url: string }
  assumptions: AdminAssumptions
  /** Supuestos que hoy salen de la base y le ganan al valor guardado. */
  fromData: Partial<AdminAssumptions>
  measured: {
    registeredCompanies: number
    proCompanies: number
    premiumUsers: number
    hasPayments: boolean
    payingCustomers: number
    newPayingCustomers: number
    revenueUyu: number
    revenueUsd: number
    churnPct: number | null
  }
  tam: AdminMarketTier
  sam: AdminMarketTier
  som: AdminMarketTier
  ltvUsd: number | null
  cacUsd: number | null
  ltvToCac: number | null
  paybackMonths: number | null
}

export const getAdminEconomics = (): Promise<AdminEconomics> =>
  send('/economics')

export const saveAdminEconomics = (
  assumptions: AdminAssumptions,
): Promise<AdminEconomics> =>
  send('/economics', { method: 'PUT', body: JSON.stringify(assumptions) })

/** La URL del CSV del mismo corte; el navegador descarga con la cookie. */
export const adminMetricsCsvUrl = (days: number): string =>
  `/api/admin/metrics.csv?days=${days}`

export interface SearchConsoleRow {
  query: string
  clicks: number
  impressions: number
  ctr: number
  position: number
}

export interface SearchConsolePageRow {
  page: string
  clicks: number
  impressions: number
  ctr: number
  position: number
}

export type SearchConsoleReport =
  | { enabled: false }
  | {
      enabled: true
      site: string
      from: string
      to: string
      totals: { clicks: number; impressions: number }
      rows: SearchConsoleRow[]
      pages: SearchConsolePageRow[]
    }

export const getSearchConsole = (days: number): Promise<SearchConsoleReport> =>
  send(`/search-console?days=${days}`)

/** Las mismas del catálogo del worker, que es lo que la API acepta. */
export const CATEGORIES: { slug: string; label: string }[] = [
  { slug: 'ventas', label: 'Ventas y comercial' },
  { slug: 'atencion-cliente', label: 'Atención al cliente' },
  { slug: 'administracion', label: 'Administración y gestión' },
  { slug: 'oficios', label: 'Oficios y construcción' },
  { slug: 'produccion', label: 'Producción e industria' },
  { slug: 'logistica', label: 'Logística y distribución' },
  { slug: 'contabilidad-finanzas', label: 'Contabilidad y finanzas' },
  { slug: 'tecnologia', label: 'Tecnología' },
  { slug: 'datos-analisis', label: 'Análisis e investigación' },
  { slug: 'salud', label: 'Salud' },
  { slug: 'ingenieria', label: 'Ingeniería' },
  { slug: 'marketing', label: 'Marketing y publicidad' },
  { slug: 'rrhh', label: 'Recursos humanos' },
  { slug: 'educacion', label: 'Educación' },
  { slug: 'diseno', label: 'Diseño y creatividad' },
  { slug: 'otros', label: 'Otros' },
]

/** La cola de moderación de servicios. El puntaje y los motivos los escribe el
 * filtro local de la API: nada de esto sale de la caja. */
export const SERVICE_STATUSES = [
  'draft',
  'pending',
  'published',
  'suspended',
] as const
export type ServiceStatus = (typeof SERVICE_STATUSES)[number]

export const SERVICE_STATUS_LABEL: Record<ServiceStatus, MessageKey> = {
  draft: 'panel.service.draft',
  pending: 'panel.service.pending',
  published: 'panel.service.published',
  suspended: 'panel.service.suspended',
}

export interface ServicePrice {
  kind: 'base' | 'extra'
  label: string
  amount: number
  currency: 'UYU' | 'USD'
  unit: string
  notes: string
}

export interface Service {
  id: string
  title: string
  slug: string
  summary: string
  description: string
  category: string
  department: string
  city: string
  remote: string
  fixed_price: boolean
  work_style: string
  experience_years: number | null
  availability_note: string
  response_time: string
  status: ServiceStatus
  rating_avg: number
  rating_count: number
  created_at: string
  updated_at: string
  published_at: string
  skills: string[]
  prices: ServicePrice[]
  hours: { weekday: number; from: string; to: string }[]
  owner_handle: string
  owner_name: string
}

export interface ModerationReason {
  code: string
  weight: number
  detail: string
}

export interface ModerationReview {
  service_id: string
  score: number
  reasons: ModerationReason[]
  decision: string
  decided_by: string
  decided_at: string
}

/** Una calificación denunciada, que se mira de a una: el servicio sigue
 * publicado y lo que hay para decidir es la fila. */
export interface ServiceReview {
  id: string
  service_id: string
  rating: number
  comment: string
  reply: string
  status: ReviewStatus
  edited: boolean
  created_at: string
  author_handle: string
  author_name: string
}

export const REVIEW_STATUSES = ['visible', 'hidden'] as const
export type ReviewStatus = (typeof REVIEW_STATUSES)[number]

export interface QueueItem {
  service: Service
  review: ModerationReview | null
  reports: number
  reported_reviews: ServiceReview[]
}

export interface ServiceQueue {
  queue: QueueItem[]
  counts: { pending: number; reported: number; reported_reviews: number }
}

export const DECISIONS = ['approved', 'rejected', 'suspended'] as const
export type Decision = (typeof DECISIONS)[number]

export const listServiceQueue = (): Promise<ServiceQueue> => send('/services')

export const decideService = (
  id: string,
  decision: Decision,
): Promise<{ service: Service }> =>
  send(`/services/${id}/decision`, {
    method: 'POST',
    body: JSON.stringify({ decision }),
  })

/** Un destacado vigente: clase y hasta qué día (inclusive) aparece antes. */
export interface Boost {
  service_id: string
  kind: 'featured'
  until: string
}

/** Un servicio publicado al que se le puede otorgar un destacado. Es la fila
 * del panel, recortada a lo que esta pantalla necesita. */
export interface BoostableService {
  id: string
  title: string
  category: string
  status: ServiceStatus
  boost_until: string
  featured: boolean
  owner_handle: string
}

export interface BoostsReport {
  boosts: Boost[]
  services: BoostableService[]
}

export const listBoosts = (): Promise<BoostsReport> => send('/services/boosts')

export const grantBoost = (
  id: string,
  days: number,
): Promise<{ service_id: string; kind: string; until: string }> =>
  send(`/services/${id}/boost`, {
    method: 'POST',
    body: JSON.stringify({ kind: 'featured', days }),
  })

export const revokeBoost = (id: string): Promise<{ status: string }> =>
  send(`/services/${id}/boost`, { method: 'DELETE' })

/** Una oferta publicada, con lo que la pantalla de destacados necesita. */
export interface BoostableOffer {
  id: string
  title: string
  category: string
  company_name: string
  boost_until: string
  featured: boolean
}

export const listBoostableOffers = (): Promise<{ offers: BoostableOffer[] }> =>
  send('/offers?status=published')

export const grantOfferBoost = (
  id: string,
  days: number,
): Promise<{ offer_id: string; kind: string; until: string }> =>
  send(`/offers/${id}/boost`, {
    method: 'POST',
    body: JSON.stringify({ kind: 'featured', days }),
  })

export const revokeOfferBoost = (id: string): Promise<{ status: string }> =>
  send(`/offers/${id}/boost`, { method: 'DELETE' })

/** Plan premium de una cuenta de usuario (#265): cupo alto de la clave de
 * Treg compartida. Se otorga a mano hasta que exista cobro. */
export interface TregPlan {
  user_id: string
  handle: string
  display_name: string
  until: string
  active: boolean
}

export interface TregPlansReport {
  plans: TregPlan[]
  max_days: number
}

export const listTregPlans = (): Promise<TregPlansReport> => send('/user-plans')

export const grantTregPlan = (
  user: string,
  days: number,
): Promise<{ user_id: string; until: string }> =>
  send(`/users/${encodeURIComponent(user)}/plan`, {
    method: 'POST',
    body: JSON.stringify({ days }),
  })

export const revokeTregPlan = (user: string): Promise<{ status: string }> =>
  send(`/users/${encodeURIComponent(user)}/plan`, { method: 'DELETE' })

/** Bajar la calificación o dejarla: en las dos la denuncia queda atendida. */
export const decideReview = (
  id: string,
  status: ReviewStatus,
): Promise<{ review: ServiceReview }> =>
  send(`/services/reviews/${id}/decision`, {
    method: 'POST',
    body: JSON.stringify({ status }),
  })
