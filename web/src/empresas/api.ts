import type { MessageKey } from '../lib/i18n.ts'
import type { Question } from '../lib/questions.ts'

export const COMPANY_STATUSES = ['pending', 'approved', 'suspended'] as const
export type CompanyStatus = (typeof COMPANY_STATUSES)[number]

export const COMPANY_STATUS_LABEL: Record<CompanyStatus, MessageKey> = {
  pending: 'panel.company.pending',
  approved: 'panel.company.approved',
  suspended: 'panel.company.suspended',
}

export const SOCIAL_NETWORKS = [
  'linkedin',
  'instagram',
  'facebook',
  'x',
  'youtube',
  'tiktok',
  'whatsapp',
] as const
export type SocialNetwork = (typeof SOCIAL_NETWORKS)[number]

export const SOCIAL_LABEL: Record<SocialNetwork, string> = {
  linkedin: 'LinkedIn',
  instagram: 'Instagram',
  facebook: 'Facebook',
  x: 'X',
  youtube: 'YouTube',
  tiktok: 'TikTok',
  whatsapp: 'WhatsApp',
}

export const EMAIL_KINDS = [
  'billing',
  'contact',
  'support',
  'recovery',
] as const
export type CompanyEmailKind = (typeof EMAIL_KINDS)[number]

export const EMAIL_KIND_LABEL: Record<CompanyEmailKind, MessageKey> = {
  billing: 'panel.email.billing',
  contact: 'panel.email.contact',
  support: 'panel.email.support',
  recovery: 'panel.email.recovery',
}

export const EMAIL_KIND_HINT: Record<CompanyEmailKind, MessageKey> = {
  billing: 'panel.email.billingHint',
  contact: 'panel.email.contactHint',
  support: 'panel.email.supportHint',
  recovery: 'panel.email.recoveryHint',
}

export interface CompanyEmail {
  kind: CompanyEmailKind
  email: string
  verified: boolean
  updated_at: string
}

export interface CompanyMember {
  user_id: string
  handle: string
  display_name: string
  created_at: string
}

export interface Privacy {
  phone: boolean
  email: boolean
  website: boolean
  members: boolean
}

export const PRIVACY_LABEL: Record<
  keyof Privacy,
  { label: MessageKey; hint: MessageKey }
> = {
  phone: { label: 'panel.privacy.phone', hint: 'panel.privacy.phoneHint' },
  email: { label: 'panel.privacy.email', hint: 'panel.privacy.emailHint' },
  website: {
    label: 'panel.privacy.website',
    hint: 'panel.privacy.websiteHint',
  },
  members: {
    label: 'panel.privacy.members',
    hint: 'panel.privacy.membersHint',
  },
}

export interface WebsiteVerification {
  host: string
  record_name: string
  record_value: string
  verified: boolean
  checked_at: string
}

export interface Company {
  id: string
  name: string
  slug: string
  email: string
  website: string
  phone: string
  phone_country: string
  logo: string
  banner: string
  tagline: string
  size: string
  brand_color: string
  highlights: string[]
  socials: Partial<Record<SocialNetwork, string>>
  privacy: Privacy
  website_verification: WebsiteVerification | null
  status: CompanyStatus
  created_at: string
  updated_at: string
  totp_enabled: boolean
  totp_available?: boolean
  public_visible?: boolean
  recovery_codes_left: number
  emails: CompanyEmail[]
  members: CompanyMember[]
}

export const OFFER_STATUSES = ['draft', 'published', 'archived'] as const
export type OfferStatus = (typeof OFFER_STATUSES)[number]

/** El de la oferta es el mismo en los dos paneles: mismas palabras. */
export const OFFER_STATUS_LABEL: Record<OfferStatus, MessageKey> = {
  draft: 'panel.offer.draft',
  published: 'panel.offer.published',
  archived: 'panel.offer.archived',
}

export interface Offer {
  id: string
  company_id: string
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
  /** El destacado pago: hasta qué día (inclusive) y si hoy está vigente. */
  boost_until: string
  featured: boolean
}

export interface OfferInput {
  title: string
  description?: string
  requirements?: string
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

/** El embudo: vio la ficha, salió al aviso original, confirmó que postuló. */
export interface Counts {
  views: number
  clicks: number
  applies: number
}

export interface OfferMetrics extends Counts {
  id: string
  title: string
  status: OfferStatus
  category: string
  published_at: string
}

export interface OfferFunnel extends OfferMetrics {
  previous: Counts
}

export interface CategoryFunnel extends Counts {
  key: string
  label: string
  offers: number
  previous: Counts
}

/** `pct` es null cuando antes no había nada: no hay con qué comparar. */
export interface Change {
  previous: number
  delta: number
  pct: number | null
}

export interface Metrics extends Counts {
  days: number
  from: string
  to: string
  offers: Record<OfferStatus, number>
  daily: ({ day: string } & Counts)[]
  previous: Counts & {
    from: string
    to: string
    has_data: boolean
    daily: ({ day: string } & Counts)[]
  }
  change: Record<keyof Counts, Change>
  by_offer: OfferFunnel[]
  by_category: CategoryFunnel[]
  most_viewed: OfferMetrics[]
  most_applied: OfferMetrics[]
  /** Habilidades que nombran las publicaciones de la empresa. */
  keywords: { slug: string; label: string; count: number }[]
  /** Los puestos más buscados en JobIt en la ventana, agregados y anónimos. */
  search_roles: { value: string; label: string; count: number }[]
}

/** La sesión vencida no es un error a mostrar, es volver a la pantalla de
 * entrada, así que se distingue del resto. */
export class Unauthorized extends Error {}

/** Lo que la API manda cuando la cookie de sesión falta o venció. */
export const SESSION_EXPIRED = 'sesión vencida'

export interface Failure {
  message: string
  /** Solo cuando hay que volver al login. */
  expired: boolean
  /** Código estable del servidor (p. ej. `duplicate_email`), si lo mandó. */
  code?: string
}

/**
 * Un 401 no siempre es la sesión: la contraseña mal, el código del segundo
 * paso mal o el paso vencido también vuelven 401, cada uno con su mensaje.
 * Antes todos se convertían en "sesión vencida" y el mensaje real se perdía.
 * Solo es la sesión cuando la API lo dice, o cuando el 401 llega sin cuerpo.
 */
export async function readFailure(response: Response): Promise<Failure> {
  const body = (await response.json().catch(() => null)) as {
    error?: unknown
    code?: unknown
  } | null
  const said = typeof body?.error === 'string' && body.error ? body.error : ''
  return {
    message: said || `La API respondió ${response.status}`,
    expired: response.status === 401 && (!said || said === SESSION_EXPIRED),
    code: typeof body?.code === 'string' ? body.code : undefined,
  }
}

async function send<T>(path: string, init: RequestInit = {}): Promise<T> {
  /** El multipart lo arma el navegador: si le ponemos el content-type, deja de
   * llevar el boundary y el archivo no llega. */
  const isForm = init.body instanceof FormData
  const response = await fetch(`/api/empresas${path}`, {
    credentials: 'same-origin',
    ...init,
    headers: {
      ...(isForm ? {} : { 'Content-Type': 'application/json' }),
      ...init.headers,
    },
  })

  if (!response.ok) {
    const failure = await readFailure(response)
    if (failure.expired) throw new Unauthorized(SESSION_EXPIRED)
    const error = new Error(failure.message) as Error & { code?: string }
    if (failure.code) error.code = failure.code
    throw error
  }

  return (await response.json()) as T
}

export interface SessionInfo {
  status: string
  company: Company
}

/** El desafío del segundo paso: todavía no hay sesión, hay que poner el código. */
export interface Challenge {
  status: 'totp_required' | 'totp_setup_required' | 'totp_unavailable'
  company: Company
}

export interface TotpSetup {
  status: 'setup'
  account: string
  secret: string
  otpauth: string
}

export interface TotpDone {
  status: 'ok'
  company: Company
  recovery_codes?: string[]
}

export const checkSession = (): Promise<SessionInfo> => send('/session')

export const register = (input: {
  name: string
  email: string
  website?: string
  phone?: string
  phone_country?: string
  password: string
  recovery_email?: string
  idempotency_key?: string
  /** Los Términos y la Política: sin esto la API no crea la cuenta. */
  accept_terms: boolean
}): Promise<Challenge> =>
  send('/auth/register', { method: 'POST', body: JSON.stringify(input) })

/** ¿El correo o el dominio ya son de otra empresa? Solo sí/no, para avisar
 * mientras se escribe. El registro vuelve a mirar: esto no decide nada. */
export const checkDuplicate = (input: {
  email?: string
  website?: string
}): Promise<{ email_taken: boolean; website_taken: boolean }> => {
  const params = new URLSearchParams()
  if (input.email?.trim()) params.set('email', input.email.trim())
  if (input.website?.trim()) params.set('website', input.website.trim())
  return send(`/auth/check?${params.toString()}`, { method: 'GET' })
}

export const login = (
  identifier: string,
  password: string,
): Promise<Challenge> =>
  send('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ identifier, password }),
  })

/** Arranca la activación del segundo paso: devuelve el secreto para el QR. */
export const startTotpSetup = (): Promise<TotpSetup> =>
  send('/auth/totp/setup', { method: 'POST', body: JSON.stringify({}) })

export const confirmTotpSetup = (code: string): Promise<TotpDone> =>
  send('/auth/totp/setup', { method: 'POST', body: JSON.stringify({ code }) })

export const submitTotp = (code: string): Promise<TotpDone> =>
  send('/auth/totp', { method: 'POST', body: JSON.stringify({ code }) })

export const recover = (identifier: string, code: string): Promise<TotpDone> =>
  send('/auth/recover', {
    method: 'POST',
    body: JSON.stringify({ identifier, code }),
  })

export const recoverByEmail = (
  identifier: string,
): Promise<{ status: string }> =>
  send('/auth/recover/email', {
    method: 'POST',
    body: JSON.stringify({ identifier }),
  })

export const resetPassword = (
  companyId: string,
  token: string,
  newPassword: string,
): Promise<{ status: string }> =>
  send('/auth/recover/reset', {
    method: 'POST',
    body: JSON.stringify({
      company_id: companyId,
      token,
      new_password: newPassword,
    }),
  })

export const logout = (): Promise<{ status: string }> =>
  send('/auth/logout', { method: 'POST' })

export const getMetrics = (days: number): Promise<Metrics> =>
  send(`/metrics?days=${days}`)

/** Los archivos del mismo corte, para un enlace de descarga directo. */
export const metricsFileUrl = (days: number, format: 'csv' | 'xlsx'): string =>
  `/api/empresas/metrics.${format}?days=${days}`

export interface AlertSettings {
  enabled: boolean
  /** A cuántas direcciones verificadas llegaría el correo. */
  recipients: number
}

export const getAlerts = (): Promise<AlertSettings> => send('/alerts')

export const setAlerts = (enabled: boolean): Promise<AlertSettings> =>
  send('/alerts', { method: 'PUT', body: JSON.stringify({ enabled }) })

export const listOffers = (): Promise<{
  offers: Offer[]
  counts: Record<OfferStatus, number>
}> => send('/offers')

export const createOffer = (input: OfferInput): Promise<Offer> =>
  send('/offers', { method: 'POST', body: JSON.stringify(input) })

export const updateOffer = (
  id: string,
  input: Partial<OfferInput>,
): Promise<Offer> =>
  send(`/offers/${id}`, { method: 'PATCH', body: JSON.stringify(input) })

/** Crea la orden y devuelve la URL de la pasarela. El destacado lo otorga el
 * webhook, recién con el pago confirmado. */
export const startOfferBoost = (
  id: string,
  days: number,
): Promise<{ url: string; order_id: string }> =>
  send(`/offers/${id}/boost/checkout`, {
    method: 'POST',
    body: JSON.stringify({ days }),
  })

export const deleteOffer = (id: string): Promise<{ status: string }> =>
  send(`/offers/${id}`, { method: 'DELETE' })

export const updateCompany = (input: {
  name?: string
  email?: string
  website?: string
  phone?: string
  phone_country?: string
  tagline?: string
  size?: string
  brand_color?: string
  highlights?: string[]
  socials?: Partial<Record<SocialNetwork, string>>
  privacy?: Partial<Privacy>
  current_password?: string
  new_password?: string
  totp_code?: string
  email_code?: string
}): Promise<{ company: Company }> =>
  send('/me', { method: 'PATCH', body: JSON.stringify(input) })

/** Consulta el TXT del dominio. Sin registro, la URL deja de estar vigente. */
export const verifyWebsite = (): Promise<{
  verified: boolean
  error?: string
  company: Company
}> => send('/me/website/verify', { method: 'POST' })

/** Manda el código de seis dígitos para un cambio de contraseña. */
export const requestPasswordEmail = (): Promise<{
  sent: boolean
  to: string
  kind: CompanyEmailKind
}> => send('/me/password/email', { method: 'POST' })

/** Sin `code` arranca el cambio de segundo paso; con `code` lo confirma. */
export const changeTotp = (
  password: string,
  code?: string,
): Promise<TotpSetup | TotpDone> =>
  send('/me/totp/setup', {
    method: 'POST',
    body: JSON.stringify(
      code === undefined ? { password } : { password, code },
    ),
  })

/** Cierra la sesión en todos los dispositivos y renueva los códigos. */
export const lockdown = (
  password: string,
  totpCode: string,
): Promise<{ status: string; recovery_codes: string[] }> =>
  send('/me/lockdown', {
    method: 'POST',
    body: JSON.stringify({ password, totp_code: totpCode }),
  })

/** Apaga la cuenta hasta recuperarla por el correo alterno verificado. */
export const deactivateAccount = (
  password: string,
  totpCode: string,
): Promise<{ status: string; email: string }> =>
  send('/me/deactivate', {
    method: 'POST',
    body: JSON.stringify({ password, totp_code: totpCode }),
  })

export const setEmail = (
  kind: CompanyEmailKind,
  email: string,
): Promise<{ emails: CompanyEmail[] }> =>
  send(`/emails/${kind}`, { method: 'PUT', body: JSON.stringify({ email }) })

export const resendEmail = (
  kind: CompanyEmailKind,
): Promise<{ status: string }> =>
  send(`/emails/${kind}/resend`, { method: 'POST' })

export const removeEmail = (
  kind: CompanyEmailKind,
): Promise<{ emails: CompanyEmail[] }> =>
  send(`/emails/${kind}`, { method: 'DELETE' })

export const uploadMedia = (
  kind: 'logo' | 'banner',
  file: File,
): Promise<{ company: Company }> => {
  const form = new FormData()
  form.append('file', file)
  return send(`/media/${kind}`, { method: 'POST', body: form })
}

export const removeMedia = (
  kind: 'logo' | 'banner',
): Promise<{ company: Company }> => send(`/media/${kind}`, { method: 'DELETE' })

export const addMember = (
  handle: string,
): Promise<{ members: CompanyMember[] }> =>
  send('/members', { method: 'POST', body: JSON.stringify({ handle }) })

export const removeMember = (
  userId: string,
): Promise<{ members: CompanyMember[] }> =>
  send(`/members/${userId}`, { method: 'DELETE' })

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

/* --- Preguntas de la oferta ---------------------------------------------- */

export const getQuestions = (
  offerId: string,
): Promise<{ questions: Question[] }> => send(`/offers/${offerId}/questions`)

export const saveQuestions = (
  offerId: string,
  questions: Question[],
): Promise<{ questions: Question[] }> =>
  send(`/offers/${offerId}/questions`, {
    method: 'PUT',
    body: JSON.stringify({ questions }),
  })

/* --- Postulaciones de la oferta ------------------------------------------ */

export interface OfferApplication {
  id: string
  applicant: { handle: string; display_name: string }
  answers: Record<string, string>
  message: string
  created_on: string
  unmet: string[]
  kept: boolean
}

export const listApplications = (
  offerId: string,
  filter: Record<string, string> = {},
): Promise<{ questions: Question[]; applications: OfferApplication[] }> =>
  send(
    `/offers/${offerId}/applications${
      Object.keys(filter).length > 0
        ? `?filter=${encodeURIComponent(JSON.stringify(filter))}`
        : ''
    }`,
  )

export const discardApplications = (
  offerId: string,
  input: { ids?: string[]; unmet?: boolean },
): Promise<{ discarded: number }> =>
  send(`/offers/${offerId}/applications/discard`, {
    method: 'POST',
    body: JSON.stringify(input),
  })

/* --- Conversación con quien se postuló ------------------------------------- */

export type { ChatMessage, ConversationThread } from '../lib/postulaciones.ts'
import type {
  ChatMessage,
  ConversationAction,
  ConversationThread,
} from '../lib/postulaciones.ts'

export const fetchApplicationConversation = (
  applicationId: string,
): Promise<ConversationThread> =>
  send(`/applications/${applicationId}/conversation`)

export const sendApplicationConversationMessage = (
  applicationId: string,
  body: string,
): Promise<ChatMessage> =>
  send(`/applications/${applicationId}/conversation/messages`, {
    method: 'POST',
    body: JSON.stringify({ body }),
  })

export const applicationConversationAction = (
  applicationId: string,
  action: ConversationAction,
): Promise<ConversationThread> =>
  send(`/applications/${applicationId}/conversation/${action}`, {
    method: 'POST',
    body: JSON.stringify({}),
  })
