import { Elysia, t } from 'elysia'
import * as admins from './admins.ts'
import {
  SESSION_COOKIE,
  createSession,
  destroySession,
  destroySessionsOf,
  sessionAdminId,
  sessionValid,
  sha256,
} from './auth.ts'
import {
  API_KEY_PLANS,
  createApiKey,
  listApiKeys,
  revokeApiKey,
} from './api-keys.ts'
import * as boosts from './boosts.ts'
import { verifyCfAccess } from './cf-access.ts'
import * as companies from './companies.ts'
import {
  ASSUMPTION_LIMITS,
  economicsReport,
  saveAssumptions,
} from './economics.ts'
import * as feedback from './feedback.ts'
import { COMPANY_STATUSES } from './companies.ts'
import { keyConfigured, sign, verifySignature } from './crypto.ts'
import { type Limit, clientKey, take } from './limit.ts'
import { jobUrl, notifyIndexNow } from './indexnow.ts'
import * as offers from './offers.ts'
import { OFFER_STATUSES } from './offers.ts'
import * as queue from './queue.ts'
import { DECISIONS } from './queue.ts'
import { REVIEW_STATUSES, byId as reviewsById } from './reviews.ts'
import { searchReport } from './searchconsole.ts'
import { loadAnalyticsDigest } from './analytics-digest.ts'
import { byId as servicesById, list as servicesList } from './services.ts'
import { generateSecret, otpauthUrl, verifyTotp } from './totp.ts'
import { loadAdminMetrics, metricsToCsv } from './admin-metrics.ts'
import { loadAnalyticsExport, loadUsage } from './usage.ts'
import * as userPlans from './user-plan.ts'
import * as users from './users.ts'

/**
 * Probar claves es lo único que se puede atacar sin estar adentro, así que
 * tiene su propio presupuesto y es mucho más chico que el del resto. El código
 * del segundo paso y el alta (primera configuración e invitaciones) tienen el
 * suyo: son lo otro que se puede probar desde afuera.
 */
const LOGIN_LIMIT: Limit = { windowMs: 15 * 60_000, max: 10 }
const CODE_LIMIT: Limit = { windowMs: 15 * 60_000, max: 10 }
const ENROL_LIMIT: Limit = { windowMs: 15 * 60_000, max: 20 }
/** Crear enlaces es de quien ya está adentro, pero igual no se hace a ráfagas. */
const INVITE_LIMIT: Limit = { windowMs: 60 * 60_000, max: 20 }

const SECURE_COOKIES = process.env.ADMIN_INSECURE_COOKIES !== 'true'
const CHALLENGE_COOKIE = 'jobit_admin_2fa'
const ENROL_COOKIE = 'jobit_admin_enrol'
const CHALLENGE_MS = 10 * 60_000
const ISSUER = 'JobIt'
const COOKIE_PATH = '/api/admin'

const NOT_READY =
  'el panel necesita JOBIT_SECRET_KEY_FILE: sin la clave de cifrado no se puede entrar ni configurar'

interface CookieJar {
  [key: string]:
    | { set: (options: Record<string, unknown>) => void; remove: () => void }
    | undefined
}

/** Las tres cookies viajan solo a /api/admin, httpOnly y strict: ningún sitio
 * ajeno puede disparar una acción del panel con la cookie puesta. */
const cookieOptions = (value: string, extra: Record<string, unknown>) => ({
  value,
  httpOnly: true,
  secure: SECURE_COOKIES,
  sameSite: 'strict' as const,
  path: COOKIE_PATH,
  ...extra,
})

/** El segundo paso del ingreso no crea sesión: el desafío viaja firmado y vence. */
async function signChallenge(adminId: string): Promise<string | null> {
  const payload = `${adminId}.${Date.now() + CHALLENGE_MS}`
  const signature = await sign(payload)
  return signature.ok ? `${payload}.${signature.value}` : null
}

async function readChallenge(token: string): Promise<string | null> {
  const parts = token.split('.')
  if (parts.length !== 3) return null
  const [adminId, expiresAt, signature] = parts
  if (!adminId || !expiresAt || !signature) return null

  const expires = Number(expiresAt)
  if (!Number.isFinite(expires) || expires < Date.now()) return null
  return (await verifySignature(`${adminId}.${expiresAt}`, signature))
    ? adminId
    : null
}

const keyOf = (
  request: Request,
  server: {
    requestIP: (request: Request) => { address: string } | null
  } | null,
): string => clientKey(request, server?.requestIP(request)?.address ?? null)

const statusSchema = t.Union(COMPANY_STATUSES.map((value) => t.Literal(value)))

const apiKeyPlanSchema = t.Union(API_KEY_PLANS.map((value) => t.Literal(value)))

/** Elysia entrega el valor de la cookie como unknown mientras no se le declare
 * un esquema; acá alcanza con quedarse solo con lo que sea texto. */
const tokenOf = (value: unknown): string | undefined =>
  typeof value === 'string' && value.length > 0 ? value : undefined

const offerStatusSchema = t.Union(
  OFFER_STATUSES.map((value) => t.Literal(value)),
)

/** Los enums viajan como texto libre y offers.ts descarta lo que no reconoce:
 * un valor raro deja el campo vacío en vez de rechazar la oferta entera. */
const offerBody = t.Object({
  company_id: t.String({ maxLength: 64 }),
  title: t.String({ maxLength: 200 }),
  description: t.Optional(t.String({ maxLength: 20_000 })),
  requirements: t.Optional(t.String({ maxLength: 20_000 })),
  category: t.Optional(t.String({ maxLength: 60 })),
  department: t.Optional(t.String({ maxLength: 120 })),
  city: t.Optional(t.String({ maxLength: 120 })),
  level: t.Optional(t.String({ maxLength: 20 })),
  remote: t.Optional(t.String({ maxLength: 20 })),
  job_type: t.Optional(t.String({ maxLength: 20 })),
  salary_min: t.Optional(t.Union([t.Number(), t.Null()])),
  salary_max: t.Optional(t.Union([t.Number(), t.Null()])),
  no_experience: t.Optional(t.Boolean()),
  closes_at: t.Optional(t.String({ maxLength: 10 })),
  apply_url: t.Optional(t.String({ maxLength: 500 })),
  status: t.Optional(offerStatusSchema),
})

const companyBody = t.Object({
  name: t.String({ maxLength: 200 }),
  email: t.Optional(t.String({ maxLength: 300 })),
  website: t.Optional(t.String({ maxLength: 300 })),
  status: t.Optional(statusSchema),
  notes: t.Optional(t.String({ maxLength: 4000 })),
})

/** Abre la sesión y deja la cookie. strict: ningún sitio ajeno puede disparar
 * una acción del panel llevando la cookie puesta, que es el vector de CSRF acá. */
function openSession(cookie: CookieJar, adminId: string): void {
  const session = createSession(adminId)
  cookie[SESSION_COOKIE]?.set(
    cookieOptions(session.token, { expires: new Date(session.expiresAt) }),
  )
}

type Status = (code: number, body: unknown) => unknown

/**
 * Comparte la primera configuración y las invitaciones: valida usuario y
 * contraseña, genera el secreto del segundo paso y deja todo en una cookie
 * cifrada que vence a los diez minutos. La cuenta todavía no existe.
 */
async function startEnrolment(
  cookie: unknown,
  status: Status,
  input: {
    kind: 'setup' | 'invite'
    ref: string
    username: string
    password: string
  },
) {
  const username = admins.cleanUsername(input.username)
  if (!username.ok) return status(422, { error: username.error })
  const password = admins.cleanPassword(input.password)
  if (!password.ok) return status(422, { error: password.error })
  if (!admins.usernameFree(username.value)) {
    return status(409, { error: admins.ERR.usernameTaken })
  }

  const secret = generateSecret()
  const sealed = await admins.seal({
    kind: input.kind,
    ref: input.ref,
    username: username.value,
    passwordHash: await admins.hashPassword(password.value),
    secret,
    exp: admins.pendingExpiry(),
  })
  if (!sealed) return status(503, { error: NOT_READY })

  const jar = cookie as CookieJar
  jar[ENROL_COOKIE]?.set(
    cookieOptions(sealed, { maxAge: admins.ENROL_MINUTES * 60 }),
  )
  return {
    status: 'setup',
    username: username.value,
    secret,
    otpauth: otpauthUrl({ secret, account: username.value, issuer: ISSUER }),
  }
}

/** Confirma el código, crea la cuenta y abre la sesión. */
async function confirmEnrolment(
  cookie: unknown,
  status: Status,
  kind: 'setup' | 'invite',
  code: string,
) {
  const jar = cookie as CookieJar & Record<string, { value?: unknown }>
  const pending = await admins.unseal(tokenOf(jar[ENROL_COOKIE]?.value) ?? '')
  if (!pending || pending.kind !== kind) {
    return status(401, { error: 'el paso venció, volvé a empezar' })
  }

  if (!(await verifyTotp(pending.secret, code)).ok) {
    return status(401, { error: 'código incorrecto' })
  }

  const created = await admins.finishEnrolment(pending)
  if (!created.ok) {
    if (created.error === admins.ERR.setupClosed) {
      return status(404, { error: 'no encontrado' })
    }
    if (created.error === admins.ERR.inviteInvalid) {
      return status(404, { error: created.error })
    }
    if (created.error === admins.ERR.usernameTaken) {
      return status(409, { error: created.error })
    }
    return status(503, { error: created.error })
  }

  openSession(jar, created.value.id)
  jar[ENROL_COOKIE]?.remove()
  return status(201, { status: 'ok', username: created.value.username })
}

const loginBody = t.Object({
  username: t.String({ maxLength: 64 }),
  password: t.String({ maxLength: 200 }),
})
const codeBody = t.Object({ code: t.String({ maxLength: 16 }) })
const enrolBody = t.Object({
  username: t.String({ maxLength: 64 }),
  password: t.String({ maxLength: 200 }),
})
const setupStartBody = t.Composite([
  enrolBody,
  t.Object({ proof: t.String({ maxLength: 400 }) }),
])
const inviteTokenBody = t.Object({ token: t.String({ maxLength: 200 }) })
const inviteStartBody = t.Composite([enrolBody, inviteTokenBody])

/**
 * Todo cuelga de /api/admin. Lo que no necesita sesión (estado, primera
 * configuración, invitaciones, ingreso) falla cerrado si falta la clave de
 * cifrado: contesta 503 y dice por qué, porque sin ella no hay cómo guardar ni
 * comprobar el segundo paso. Lo demás pide una sesión de una cuenta activa.
 */
const adminRoutes = new Elysia({ prefix: '/api/admin' })
  /** Lo único que la pantalla necesita saber antes de pintar nada. */
  .get('/state', () => ({
    ready: keyConfigured(),
    setup_required: admins.setupOpen(),
  }))
  /* --- Primera configuración -------------------------------------------- */
  /**
   * Paso 1: prueba de acceso al servidor + usuario y contraseña. No crea nada:
   * devuelve el secreto del segundo paso y deja lo elegido en una cookie
   * cifrada. Con un admin ya creado deja de existir (404).
   */
  .post(
    '/setup/start',
    async ({ body, cookie, request, server, status }) => {
      if (!admins.setupOpen()) return status(404, { error: 'no encontrado' })
      if (!keyConfigured()) return status(503, { error: NOT_READY })
      if (!take(`enrol:${keyOf(request, server)}`, ENROL_LIMIT).ok) {
        return status(429, { error: 'demasiados intentos, probá más tarde' })
      }

      if (!(await admins.setupProofValid(body.proof))) {
        return status(401, {
          error: 'esa prueba de acceso al servidor no es válida',
        })
      }
      return startEnrolment(cookie, status, {
        kind: 'setup',
        ref: '',
        username: body.username,
        password: body.password,
      })
    },
    { body: setupStartBody },
  )
  /** Paso 2: el código confirma el secreto y recién ahí existe la cuenta. */
  .post(
    '/setup/confirm',
    async ({ body, cookie, request, server, status }) => {
      if (!admins.setupOpen()) return status(404, { error: 'no encontrado' })
      if (!keyConfigured()) return status(503, { error: NOT_READY })
      if (!take(`enrol-code:${keyOf(request, server)}`, CODE_LIMIT).ok) {
        return status(429, { error: 'demasiados intentos, probá más tarde' })
      }
      return confirmEnrolment(cookie, status, 'setup', body.code)
    },
    { body: codeBody },
  )
  /* --- Invitaciones: el lado de quien recibe el enlace ------------------- */
  .post(
    '/invite/check',
    ({ body, request, server, status }) => {
      if (!keyConfigured()) return status(503, { error: NOT_READY })
      if (!take(`enrol:${keyOf(request, server)}`, ENROL_LIMIT).ok) {
        return status(429, { error: 'demasiados intentos, probá más tarde' })
      }
      return admins.inviteValid(body.token)
        ? { status: 'ok' }
        : status(404, { error: admins.ERR.inviteInvalid })
    },
    { body: inviteTokenBody },
  )
  .post(
    '/invite/start',
    async ({ body, cookie, request, server, status }) => {
      if (!keyConfigured()) return status(503, { error: NOT_READY })
      if (!take(`enrol:${keyOf(request, server)}`, ENROL_LIMIT).ok) {
        return status(429, { error: 'demasiados intentos, probá más tarde' })
      }
      if (!admins.inviteValid(body.token)) {
        return status(404, { error: admins.ERR.inviteInvalid })
      }
      return startEnrolment(cookie, status, {
        kind: 'invite',
        ref: sha256(body.token),
        username: body.username,
        password: body.password,
      })
    },
    { body: inviteStartBody },
  )
  .post(
    '/invite/confirm',
    async ({ body, cookie, request, server, status }) => {
      if (!keyConfigured()) return status(503, { error: NOT_READY })
      if (!take(`enrol-code:${keyOf(request, server)}`, CODE_LIMIT).ok) {
        return status(429, { error: 'demasiados intentos, probá más tarde' })
      }
      return confirmEnrolment(cookie, status, 'invite', body.code)
    },
    { body: codeBody },
  )
  /* --- Ingreso: usuario y contraseña, después el código ------------------ */
  .post(
    '/login',
    async ({ body, cookie, request, server, status }) => {
      if (!keyConfigured()) return status(503, { error: NOT_READY })
      if (!take(`login:${keyOf(request, server)}`, LOGIN_LIMIT).ok) {
        return status(429, { error: 'demasiados intentos, probá más tarde' })
      }
      if (admins.setupOpen()) {
        return status(409, {
          error:
            'todavía no hay administradores: falta la primera configuración',
        })
      }

      const checked = await admins.checkCredentials(
        body.username,
        body.password,
      )
      if (!checked.ok) {
        return checked.reason === 'revoked'
          ? status(403, { error: 'esa cuenta fue revocada' })
          : status(401, { error: 'usuario o contraseña incorrectos' })
      }

      const challenge = await signChallenge(checked.admin.id)
      if (!challenge) return status(503, { error: NOT_READY })
      const jar = cookie as CookieJar
      jar[CHALLENGE_COOKIE]?.set(
        cookieOptions(challenge, { maxAge: CHALLENGE_MS / 1000 }),
      )
      return { status: 'totp_required' }
    },
    { body: loginBody },
  )
  .post(
    '/login/totp',
    async ({ body, cookie, request, server, status }) => {
      if (!keyConfigured()) return status(503, { error: NOT_READY })
      if (!take(`login-code:${keyOf(request, server)}`, CODE_LIMIT).ok) {
        return status(429, { error: 'demasiados intentos, probá más tarde' })
      }

      const expired = () =>
        status(401, { error: 'el segundo paso venció, volvé a entrar' })

      const adminId = await readChallenge(
        tokenOf(cookie[CHALLENGE_COOKIE]?.value) ?? '',
      )
      if (!adminId) return expired()

      const account = admins.byId(adminId)
      if (!account || account.revoked_at) return expired()

      const secret = await admins.totpSecret(adminId)
      if (!secret) return status(503, { error: NOT_READY })

      if (!(await verifyTotp(secret, body.code)).ok) {
        return status(401, { error: 'código incorrecto' })
      }

      const jar = cookie as CookieJar
      openSession(jar, account.id)
      jar[CHALLENGE_COOKIE]?.remove()
      return { status: 'ok', username: account.username }
    },
    { body: codeBody },
  )
  .post('/logout', ({ cookie }) => {
    destroySession(tokenOf(cookie[SESSION_COOKIE]?.value))
    cookie[SESSION_COOKIE]?.remove()
    return { status: 'ok' }
  })
  /** De acá para abajo hay que estar adentro, con una cuenta que no esté revocada. */
  .guard({
    beforeHandle({ cookie, status }) {
      if (!sessionValid(tokenOf(cookie[SESSION_COOKIE]?.value))) {
        return status(401, { error: 'sesión vencida' })
      }
    },
  })
  /** Quién es, para lo que depende de la cuenta (la lista, invitar, revocar). */
  .derive(({ cookie }) => ({
    adminId: sessionAdminId(tokenOf(cookie[SESSION_COOKIE]?.value)),
  }))
  .get('/session', ({ adminId }) => {
    const account = adminId ? admins.byId(adminId) : null
    return { status: 'ok', username: account?.username ?? '' }
  })
  /* --- Feedback de quien usa la app --------------------------------------- */
  .get('/feedback', () => ({ feedback: feedback.list() }))
  .post(
    '/feedback/:id/comments',
    ({ params, body, adminId, status }) => {
      if (!feedback.findById(params.id)) {
        return status(404, { error: 'ese feedback no existe' })
      }
      const author = adminId
        ? (admins.byId(adminId)?.username ?? 'admin')
        : 'admin'
      const comment = feedback.addComment(params.id, author, body.body)
      if (!comment)
        return status(422, { error: 'el comentario no puede estar vacío' })
      return status(201, { comment })
    },
    {
      params: t.Object({ id: t.String({ maxLength: 64 }) }),
      body: t.Object({ body: t.String({ minLength: 1, maxLength: 2000 }) }),
    },
  )
  .get(
    '/feedback/:id/screenshot',
    ({ params, status }) => {
      const bytes = feedback.screenshotFor(params.id)
      if (!bytes) return status(404, { error: 'ese feedback no tiene captura' })
      return new Response(bytes, {
        headers: {
          'content-type': 'image/webp',
          'cache-control': 'private, no-store',
        },
      })
    },
    {
      params: t.Object({ id: t.String({ maxLength: 64 }) }),
    },
  )
  .patch(
    '/feedback/:id',
    ({ params, body, status }) =>
      feedback.setStatus(params.id, body.status)
        ? { status: 'ok' }
        : status(404, { error: 'ese feedback no existe' }),
    {
      params: t.Object({ id: t.String({ maxLength: 64 }) }),
      body: t.Object({
        status: t.Union(
          feedback.FEEDBACK_STATUSES.map((value) => t.Literal(value)),
        ),
      }),
    },
  )
  /* --- Admins: la lista, las invitaciones y la revocación ---------------- */
  .get('/admins', ({ adminId }) => ({
    admins: admins.list().map((entry) => ({
      ...entry,
      self: entry.id === adminId,
    })),
  }))
  /** El enlace se muestra una sola vez: en la base queda el sha256. */
  .post('/admins/invites', ({ adminId, status }) => {
    if (!adminId) return status(401, { error: 'sesión vencida' })
    if (!take(`invite-new:${adminId}`, INVITE_LIMIT).ok) {
      return status(429, { error: 'demasiadas invitaciones, probá más tarde' })
    }
    return status(201, admins.createInvite(adminId))
  })
  .delete(
    '/admins/:id',
    ({ adminId, params, status }) => {
      if (!adminId) return status(401, { error: 'sesión vencida' })
      const revoked = admins.revoke(params.id, adminId)
      if (revoked.ok) {
        destroySessionsOf(params.id)
        return { status: 'ok' }
      }
      return revoked.error === admins.ERR.notFound
        ? status(404, { error: revoked.error })
        : status(422, { error: revoked.error })
    },
    { params: t.Object({ id: t.String({ maxLength: 64 }) }) },
  )
  /** Lo que ya llegó a stats.jsonl y events.jsonl, sumado. Vive acá y no en
   * /api porque es lo único del sistema que mira el uso de todos juntos. */
  .get('/usage', ({ query }) => loadUsage(query.days ?? 30), {
    query: t.Object({
      days: t.Optional(t.Numeric({ minimum: 1, maximum: 365 })),
    }),
  })
  /** El panel de métricas para inversores (ver `docs/metricas-admin.md`).
   * Agregados de las fuentes que ya existen, sin datos personales; va tras
   * el guard de sesión y, si está encendido, el de Cloudflare Access. */
  .get('/metrics', ({ query }) => loadAdminMetrics(query.days ?? 30), {
    query: t.Object({
      days: t.Optional(t.Numeric({ minimum: 0, maximum: 395 })),
    }),
  })
  /** Mercado y economía unitaria (`economics.ts`). El PUT es el autoguardado
   * de los supuestos y devuelve el cálculo ya rehecho. */
  .get('/economics', () => economicsReport())
  .put('/economics', ({ body }) => economicsReport(saveAssumptions(body)), {
    body: t.Object(
      Object.fromEntries(
        Object.entries(ASSUMPTION_LIMITS).map(([key, { min, max }]) => [
          key,
          t.Number({ minimum: min, maximum: max }),
        ]),
      ),
    ),
  })
  /** El mismo corte en CSV, una fila por dato con su sección. */
  .get(
    '/metrics.csv',
    async ({ query, set }) => {
      const report = await loadAdminMetrics(query.days ?? 30)
      set.headers['content-type'] = 'text/csv; charset=utf-8'
      set.headers['content-disposition'] =
        `attachment; filename="jobit-metricas-${report.from}-${report.to}.csv"`
      return metricsToCsv(report)
    },
    {
      query: t.Object({
        days: t.Optional(t.Numeric({ minimum: 0, maximum: 395 })),
      }),
    },
  )
  /** El mismo corte del panel, en un solo JSON para llevarse a otro sistema
   * (ver `docs/analytics.md`). Trae `schema_version` y solo agregados ya
   * recortados: ningún evento crudo ni ningún dato de una persona. */
  .get(
    '/analytics/export',
    async ({ query, set }) => {
      const report = await loadAnalyticsExport(query.days ?? 30)
      set.headers['content-disposition'] =
        `attachment; filename="jobit-analytics-${report.from}-${report.to}.json"`
      return report
    },
    {
      query: t.Object({
        days: t.Optional(t.Numeric({ minimum: 1, maximum: 395 })),
      }),
    },
  )
  /** El corte anterior + Search Console en un solo JSON para agentes o
   * herramientas externas. Mismos datos agregados, sin eventos crudos. */
  .get(
    '/analytics/digest',
    ({ query }) => loadAnalyticsDigest(query.days ?? 30),
    {
      query: t.Object({
        days: t.Optional(t.Numeric({ minimum: 1, maximum: 395 })),
      }),
    },
  )
  /** Las consultas de Google que llevaron a JobIt. Sin configurar contesta
   * `enabled: false` y no sale ninguna llamada: es opcional. */
  .get(
    '/search-console',
    async ({ query, status }) => {
      const report = await searchReport(query.days ?? 28)
      if (report === null) return { enabled: false as const }
      return report.ok ? report.value : status(502, { error: report.error })
    },
    {
      query: t.Object({
        days: t.Optional(t.Numeric({ minimum: 7, maximum: 90 })),
      }),
    },
  )
  .get(
    '/companies',
    ({ query }) => ({
      companies: companies.list({ status: query.status, q: query.q }),
      counts: companies.counts(),
    }),
    {
      query: t.Object({
        status: t.Optional(statusSchema),
        q: t.Optional(t.String()),
      }),
    },
  )
  .post(
    '/companies',
    ({ body, status }) => {
      const created = companies.create(body)
      return created.ok
        ? status(201, created.value)
        : status(422, { error: created.error })
    },
    { body: companyBody },
  )
  .patch(
    '/companies/:id',
    ({ params, body, status }) => {
      const updated = companies.update(params.id, body)
      if (updated.ok) return updated.value
      return updated.error === 'esa empresa no existe'
        ? status(404, { error: updated.error })
        : status(422, { error: updated.error })
    },
    { body: t.Partial(companyBody) },
  )
  .delete('/companies/:id', ({ params, status }) =>
    companies.remove(params.id)
      ? { status: 'ok' }
      : status(404, { error: 'esa empresa no existe' }),
  )
  .get(
    '/offers',
    ({ query }) => ({
      offers: offers.list({
        company_id: query.company_id,
        status: query.status,
      }),
      counts: offers.counts(),
    }),
    {
      query: t.Object({
        company_id: t.Optional(t.String()),
        status: t.Optional(offerStatusSchema),
      }),
    },
  )
  .post(
    '/offers',
    ({ body, status }) => {
      const created = offers.create(body)
      if (created.ok && created.value.status === 'published') {
        notifyIndexNow([jobUrl(created.value.id)])
      }
      return created.ok
        ? status(201, created.value)
        : status(422, { error: created.error })
    },
    { body: offerBody },
  )
  .patch(
    '/offers/:id',
    ({ params, body, status }) => {
      const current = offers.byId(params.id)
      const updated = offers.update(params.id, body)
      if (updated.ok) {
        if (
          current?.status === 'published' ||
          updated.value.status === 'published'
        ) {
          notifyIndexNow([jobUrl(updated.value.id)])
        }
        return updated.value
      }
      return updated.error === 'esa oferta no existe'
        ? status(404, { error: updated.error })
        : status(422, { error: updated.error })
    },
    { body: t.Partial(offerBody) },
  )
  .delete('/offers/:id', ({ params, status }) => {
    const current = offers.byId(params.id)
    if (!offers.remove(params.id)) {
      return status(404, { error: 'esa oferta no existe' })
    }
    if (current?.status === 'published') notifyIndexNow([jobUrl(current.id)])
    return { status: 'ok' }
  })
  /** La cola de moderación, ordenada por lo denunciado y por el puntaje del
   * filtro: el motivo viaja al lado para que la decisión no sea a ciegas. */
  .get('/services', () => ({ queue: queue.pending(), counts: queue.counts() }))
  .post(
    '/services/:id/decision',
    ({ body, params, status }) =>
      queue.decide(params.id, body.decision)
        ? { status: 'ok', service: servicesById(params.id) }
        : status(404, { error: 'ese servicio no existe' }),
    {
      body: t.Object({
        decision: t.Union(DECISIONS.map((value) => t.Literal(value))),
      }),
    },
  )
  /** Lo denunciado adentro de un servicio: la calificación se baja o se deja,
   * y en las dos la denuncia queda atendida. */
  .post(
    '/services/reviews/:id/decision',
    ({ body, params, status }) =>
      queue.decideReview(params.id, body.status)
        ? { status: 'ok', review: reviewsById(params.id) }
        : status(404, { error: 'esa calificación no existe' }),
    {
      body: t.Object({
        status: t.Union(REVIEW_STATUSES.map((value) => t.Literal(value))),
      }),
    },
  )
  /** Destacados (#33). Todavía no hay cobro: los otorga el admin a mano. Un
   * servicio ajeno o inexistente contesta lo mismo. La pantalla de destacados
   * necesita algo más que los vigentes: los publicados a los que se les puede
   * otorgar (con su `boost_until` y si hoy está destacado, que ya calculó
   * `hydrate`). */
  .get('/services/boosts', () => ({
    boosts: boosts.active(),
    services: servicesList({ status: 'published' }),
  }))
  .post(
    '/services/:id/boost',
    ({ body, params, status }) => {
      const granted = boosts.grant(params.id, body.kind, body.days)
      if (granted.ok) return granted.value
      return granted.error === 'ese servicio no existe'
        ? status(404, { error: granted.error })
        : status(422, { error: granted.error })
    },
    {
      body: t.Object({
        kind: t.Union(boosts.BOOST_KINDS.map((value) => t.Literal(value))),
        days: t.Integer({ minimum: 1, maximum: boosts.MAX_GRANT_DAYS }),
      }),
    },
  )
  .delete('/services/:id/boost', ({ params, status }) =>
    boosts.revoke(params.id)
      ? { status: 'ok' }
      : status(404, { error: 'ese servicio no existe' }),
  )
  /** El mismo destacado, sobre una oferta de empleo (#399). La pantalla lista
   * las publicadas con `GET /offers?status=published`. */
  .post(
    '/offers/:id/boost',
    ({ body, params, status }) => {
      const granted = boosts.grantOffer(params.id, body.kind, body.days)
      if (granted.ok) return granted.value
      return granted.error === 'esa oferta no existe'
        ? status(404, { error: granted.error })
        : status(422, { error: granted.error })
    },
    {
      body: t.Object({
        kind: t.Union(boosts.BOOST_KINDS.map((value) => t.Literal(value))),
        days: t.Integer({ minimum: 1, maximum: boosts.MAX_GRANT_DAYS }),
      }),
    },
  )
  .delete('/offers/:id/boost', ({ params, status }) =>
    boosts.revokeOffer(params.id)
      ? { status: 'ok' }
      : status(404, { error: 'esa oferta no existe' }),
  )
  /** Claves de API pública (#9). El plan `paid` se otorga a mano desde acá,
   * igual que el plan de IA: el cobro todavía no existe (docs/pricing.md). La
   * clave en claro sale una sola vez, en la respuesta del alta. */
  .get('/api-keys', () => ({ api_keys: listApiKeys() }))
  .post(
    '/api-keys',
    ({ body, status }) => {
      const created = createApiKey(body)
      return created.ok
        ? status(201, created.value)
        : status(422, { error: created.error })
    },
    {
      body: t.Object({
        label: t.String({ minLength: 1, maxLength: 200 }),
        plan: t.Optional(apiKeyPlanSchema),
      }),
    },
  )
  .delete(
    '/api-keys/:id',
    ({ params, status }) =>
      revokeApiKey(params.id)
        ? { status: 'ok' }
        : status(404, { error: 'esa clave no existe' }),
    { params: t.Object({ id: t.String({ maxLength: 64 }) }) },
  )
  /** Plan premium de cuentas de usuario (#265): cupo alto de la clave de Treg
   * compartida. Hasta que exista cobro lo otorga el admin a mano, igual que el
   * plan de IA de empresa (`ai/admin-routes.ts`). El `:id` puede ser el id o
   * el handle de la cuenta. */
  .get('/user-plans', () => ({
    plans: userPlans.listUserPlans(),
    max_days: userPlans.MAX_GRANT_DAYS,
  }))
  .post(
    '/users/:id/plan',
    ({ params, body, status }) => {
      const user = users.byId(params.id) ?? users.byHandle(params.id)
      if (!user) return status(404, { error: 'esa cuenta no existe' })
      const granted = userPlans.grantUserPlan(user.id, body.days)
      if (granted.ok) return granted.value
      return status(422, { error: granted.error })
    },
    {
      params: t.Object({ id: t.String({ maxLength: 64 }) }),
      body: t.Object({
        days: t.Integer({ minimum: 1, maximum: userPlans.MAX_GRANT_DAYS }),
      }),
    },
  )
  .delete(
    '/users/:id/plan',
    ({ params, status }) => {
      const user = users.byId(params.id) ?? users.byHandle(params.id)
      if (!user) return status(404, { error: 'esa cuenta no existe' })
      return userPlans.revokeUserPlan(user.id)
        ? { status: 'ok' }
        : status(404, { error: 'esa cuenta no tiene plan premium' })
    },
    { params: t.Object({ id: t.String({ maxLength: 64 }) }) },
  )

/**
 * Cloudflare Access va por fuera de `adminRoutes`, como un `.guard` con
 * callback que envuelve todo el panel: corre antes que cualquier ruta (las
 * que no piden sesión y las que sí) y antes que el chequeo de sesión de
 * adentro. Un `onBeforeHandle` suelto al principio de la cadena de
 * `adminRoutes` rompería el alcance del `.guard` de sesión que esa cadena
 * ya usa más abajo (todas las rutas quedarían pidiendo sesión). Con la
 * verificación apagada (sin `CF_ACCESS_*`) no hace nada; encendida, sin JWT
 * válido de la aplicación contesta 403 genérico. No toca ninguna otra ruta:
 * el guard envuelve solo a este plugin.
 */
export const admin = new Elysia().guard(
  {
    async beforeHandle({ request, status }) {
      const access = await verifyCfAccess(request)
      if (!access.ok) return status(403, { error: 'acceso restringido' })
    },
  },
  (app) => app.use(adminRoutes),
)
