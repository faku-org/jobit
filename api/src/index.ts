import { cors } from '@elysiajs/cors'
import { Elysia, t } from 'elysia'
import { account } from './account.ts'
import { admin } from './admin.ts'
import { aiAdmin } from './ai/admin-routes.ts'
import { aiFaq } from './ai/faq-routes.ts'
import { aiCompany } from './ai/routes.ts'
import { aiVideo } from './ai/video-routes.ts'
import { bootAdmins } from './admins.ts'
import { cfAccessStartupLine } from './cf-access.ts'
import { catalog } from './catalog.ts'
import { ingest, ingestEnabled } from './ingest.ts'
import { statsSourceRoutes } from './stats-source.ts'
import { scheduleEmbeddingSync } from './embed-sync.ts'
import { mailEnabled, mailProvider } from './mail.ts'
import { linkReader } from './link-reader.ts'
import { publish } from './publish.ts'
import { postulaciones } from './postulaciones.ts'
import { ratings } from './ratings.ts'
import { EmbedderError } from './embeddings.ts'
import { empresas } from './empresas.ts'
import { ether } from './ether.ts'
import { CryptoError, clavesSocket, encryptionEnabled } from './crypto.ts'
import { db } from './db.ts'
import {
  checkWithClaves,
  ensureSecretKeyOnStart,
  secretKeyReady,
} from './secret-key.ts'
import {
  contentFilePath,
  isContentKind,
  loadContent,
  queryContent,
} from './content.ts'
import { marketCsv, marketSheets } from './export.ts'
import { categoryFacets, departmentFacets, filterJobs } from './filter.ts'
import { mapJobs, parseBounds } from './map.ts'
import { type Limit, clientKey, take } from './limit.ts'
import { link } from './link.ts'
import {
  type MarketReport,
  buildMarketReport,
  type MarketScope,
  jobsInScope,
} from './market.ts'
import { exchangeRates } from './bcu.ts'
import { marketHistory } from './market-history.ts'
import { type ApiKeyPlan, presentedApiKey, resolveApiKey } from './api-keys.ts'
import {
  boardView,
  formatMarket,
  localViewMessage,
  withBoardView,
} from './cli.ts'
import { formatJob, formatJobs } from './raw.ts'
import { XLSX_MIME, toXlsx } from './xlsx.ts'
import { type Ranking, isEmptyRanking, isMix } from './rank.ts'
import { appendEvents, eventsFilePath, eventsSchema } from './events.ts'
import { pruneUsage } from './retention.ts'
import { testDuration } from './selftest.ts'
import { appendStats, statsFilePath, statsSchema } from './stats.ts'
import { loadFeed, lookupJob } from './feed.ts'
import { searchBoard, similarBoard } from './search.ts'
import { employerFacets, employerProfile } from './employers.ts'
import { site } from './site.ts'
import { withEtag } from './http-cache.ts'
import { fuentes } from './fuentes.ts'
import { support } from './support.ts'
import { feedback } from './feedback.ts'
import {
  boostCheckout,
  dlocalWebhook,
  paymentsRoutes,
  registerEnvPayments,
} from './payments-routes.ts'
import { jobsFilePath } from './store.ts'
import type {
  JobType,
  JobsQuery,
  Level,
  Result,
  SalaryRange,
  WorkMode,
} from './types.ts'
import type { ContentKind } from '@jobit/worker/content/types'
import { readCountryConfig } from '@jobit/worker/countries'

const PORT = Number(process.env.PORT ?? 3000)
/**
 * Localhost by default: in production this sits behind nginx, and binding the
 * world would both expose it directly and make the forwarded header spoofable.
 * Set HOST to 0.0.0.0 to serve it straight, knowingly.
 */
const HOST = process.env.HOST ?? '127.0.0.1'
const CORS_ORIGINS = (process.env.CORS_ORIGIN ?? 'http://localhost:5173')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean)

const MINUTE = 60_000
const HOUR = 60 * MINUTE

/** Generous for somebody reading the board, which paginates fifty at a time. */
const READ_LIMIT: Limit = { windowMs: MINUTE, max: 120 }
/**
 * Un buscador recorre el sitemap de corrido: cientos de avisos en un par de
 * minutos y desde unas pocas direcciones. Con el presupuesto de una persona se
 * corta a la mitad y el resto del tablero queda sin indexar, así que el
 * rastreador declarado tiene su propio balde. Los de los asistentes de IA
 * entran igual: un 429 los deja sin leer la página que iban a citar (#332).
 * Es más ancho, no infinito: el
 * user-agent lo escribe cualquiera.
 */
const CRAWLER_LIMIT: Limit = { windowMs: MINUTE, max: 1200 }
const CRAWLER_UA =
  /(googlebot|bingbot|yandexbot|duckduckbot|applebot|baiduspider|petalbot|gptbot|oai-searchbot|chatgpt-user|claudebot|claude-user|claude-searchbot|perplexitybot|perplexity-user|ccbot|meta-externalagent|amazonbot|duckassistbot|mistralai-user)\/|\bgoogleother\b|\bgemini-deep-research\b/i
/**
 * The browser sends this once a day. The ceiling is for the whole carrier NAT
 * behind one address, not for one person, and a refused row costs nothing:
 * the client swallows the failure rather than showing it to somebody job
 * hunting.
 */
const WRITE_LIMIT: Limit = { windowMs: HOUR, max: 20 }
/**
 * El feedback lo manda cualquiera sin cuenta y cada envío escribe una fila:
 * balde propio, más chico que el de escritura general, para que no llene la
 * tabla ni se coma el presupuesto de escritura del resto de la app.
 */
const FEEDBACK_LIMIT: Limit = { windowMs: HOUR, max: 5 }
/**
 * Los eventos se mandan en lote cada vez que la pestaña se esconde, y cambiar
 * de aplicación esconde la pestaña: son bastantes más envíos que el resumen
 * diario, cada uno de a veinte filas como mucho.
 */
const EVENTS_LIMIT: Limit = { windowMs: HOUR, max: 60 }
/**
 * Probar contraseñas es lo único que se puede atacar sin estar adentro, así que
 * las rutas de cuentas tienen su propio presupuesto, chico y por dirección,
 * igual que el login del panel.
 */
const AUTH_LIMIT: Limit = { windowMs: 15 * MINUTE, max: 10 }
/**
 * Sincronizar dispositivos sin cuenta. Un código de 8 caracteres solo aguanta si
 * adivinarlo es lento: reclamar tiene su propio balde, chico y por dirección, y
 * crear códigos otro, para que la PC y el celular en el mismo wifi no se pisen.
 * Escribir el blob cuesta una fila y se limita aparte de las lecturas.
 */
const PAIR_LIMIT: Limit = { windowMs: HOUR, max: 10 }
const CLAIM_LIMIT: Limit = { windowMs: 15 * MINUTE, max: 10 }
const LINK_WRITE_LIMIT: Limit = { windowMs: HOUR, max: 120 }
/**
 * Cada lectura de un sitio enlazado sale del servidor hacia afuera (`link-reader.ts`),
 * así que tiene su propio balde: no se comparte con las escrituras ni se agota
 * con ellas, y es lo bastante corto para que no sirva de martillo contra un
 * tercero.
 */
const LINK_READ_LIMIT: Limit = { windowMs: HOUR, max: 30 }
/**
 * El proxy de fuentes (treg) llama a un gateway que cobra por llamada: el
 * presupuesto es chico y por dirección, para que una pestaña no vacíe el saldo
 * de la persona ni el proxy sirva de puerta abierta hacia el gateway.
 */
const FUENTES_LIMIT: Limit = { windowMs: MINUTE, max: 6 }
/**
 * Claves de API pública (#9, ver api-keys.ts): con una clave válida el
 * presupuesto de lectura y de escritura es por clave y por plan, no por
 * dirección. Son las mismas proporciones que el anónimo (lectura x5 / x50
 * sobre 120; escritura x5 / x50 sobre 20). El resto de los baldes (eventos,
 * auth, links, fuentes, rastreador) sigue por dirección: son defensas contra
 * abuso y costo, no el presupuesto de lectura de quien consume la API.
 */
const FREE_KEY_READ_LIMIT: Limit = { windowMs: MINUTE, max: 600 }
const PAID_KEY_READ_LIMIT: Limit = { windowMs: MINUTE, max: 6000 }
const FREE_KEY_WRITE_LIMIT: Limit = { windowMs: HOUR, max: 100 }
const PAID_KEY_WRITE_LIMIT: Limit = { windowMs: HOUR, max: 1000 }

const keyReadLimit = (plan: ApiKeyPlan): Limit =>
  plan === 'paid' ? PAID_KEY_READ_LIMIT : FREE_KEY_READ_LIMIT
const keyWriteLimit = (plan: ApiKeyPlan): Limit =>
  plan === 'paid' ? PAID_KEY_WRITE_LIMIT : FREE_KEY_WRITE_LIMIT

/**
 * A failed read names a path on the box. That is nothing the browser can act
 * on and something an attacker would like, so it goes to the log and the
 * answer stays vague.
 */
function unavailable(error: string): string {
  console.error(`[jobit] ${error}`)
  return 'las ofertas no están disponibles en este momento'
}

const DEFAULT_LIMIT = 50
const MAX_LIMIT = 200
const MAX_EDUCATION_RANK = 6
const MAX_EXPERIENCE_YEARS = 60

const clamp = (value: number, min: number, max: number): number =>
  Math.min(Math.max(value, min), max)

const LEVELS: readonly Level[] = ['entry', 'mid', 'senior']
const WORK_MODES: readonly WorkMode[] = ['onsite', 'remote', 'hybrid']
const JOB_TYPES: readonly JobType[] = ['full_time', 'part_time', 'internship']

const splitList = (raw: string | undefined): string[] =>
  raw
    ?.split(',')
    .map((value) => value.trim())
    .filter(Boolean) ?? []

const asSet = (values: string[]): Set<string> | undefined =>
  values.length > 0 ? new Set(values) : undefined

/** The enum dimensions take a comma-separated list; a job matches any member. */
function parseSet<T extends string>(
  name: string,
  raw: string | undefined,
  allowed: readonly T[],
): Result<Set<T> | undefined> {
  const values = splitList(raw)
  if (values.length === 0) return { ok: true, value: undefined }

  const unknown = values.filter(
    (value) => !(allowed as readonly string[]).includes(value),
  )
  if (unknown.length > 0) {
    return { ok: false, error: `${name} inválido: ${unknown.join(', ')}` }
  }
  return { ok: true, value: new Set(values as T[]) }
}

/** Order carries the preference, so the ranking lists keep duplicates out
 * without going through a Set, which would say nothing about position. */
const parseOrdered = <T extends string>(
  raw: string | undefined,
  allowed: readonly T[],
): T[] => {
  const values = splitList(raw).filter((value): value is T =>
    (allowed as readonly string[]).includes(value),
  )
  return [...new Set(values)]
}

const parseSalary = (
  min: number | undefined,
  max: number | undefined,
  includeUnknown: boolean | undefined,
): SalaryRange | undefined =>
  min === undefined && max === undefined
    ? undefined
    : {
        min: min ?? null,
        max: max ?? null,
        includeUnknown: includeUnknown !== false,
      }

const jobsQuerySchema = t.Object({
  ids: t.Optional(t.String()),
  q: t.Optional(t.String()),
  level: t.Optional(t.String()),
  remote: t.Optional(t.String()),
  category: t.Optional(t.String()),
  source: t.Optional(t.String()),
  department: t.Optional(t.String()),
  company: t.Optional(t.String()),
  title: t.Optional(t.String()),
  place: t.Optional(t.String()),
  /** Rectángulo del mapa: `west,south,east,north`. */
  bbox: t.Optional(t.String()),
  job_type: t.Optional(t.String()),
  hide_category: t.Optional(t.String()),
  hide_department: t.Optional(t.String()),
  salary_min: t.Optional(t.Numeric({ minimum: 0 })),
  salary_max: t.Optional(t.Numeric({ minimum: 0 })),
  salary_unknown: t.Optional(t.BooleanString()),
  no_experience: t.Optional(t.BooleanString()),
  days: t.Optional(t.Numeric({ minimum: 1 })),
  sort: t.Optional(
    t.Union([
      t.Literal('recent'),
      t.Literal('closing'),
      t.Literal('match'),
      t.Literal('first-job'),
    ]),
  ),
  rank_category: t.Optional(t.String()),
  rank_department: t.Optional(t.String()),
  rank_mode: t.Optional(t.String()),
  rank_level: t.Optional(t.String()),
  rank_job_type: t.Optional(t.String()),
  rank_salary: t.Optional(t.Numeric({ minimum: 0 })),
  rank_no_experience: t.Optional(t.BooleanString()),
  rank_education: t.Optional(t.Numeric({ minimum: 0 })),
  rank_experience: t.Optional(t.Numeric({ minimum: 0 })),
  rank_mix: t.Optional(t.String()),
  limit: t.Optional(t.Numeric()),
  offset: t.Optional(t.Numeric()),
  format: t.Optional(t.Union([t.Literal('json'), t.Literal('txt')])),
  /** Del tablero, no de la consulta: los entiende `/api/cli`. */
  view: t.Optional(t.String()),
  job: t.Optional(t.String()),
  embed: t.Optional(t.String()),
})

type JobsQueryParams = typeof jobsQuerySchema.static

/** The soft half of the query: everything that reorders instead of removing. */
function readRanking(query: JobsQueryParams): Ranking | undefined {
  const ranking: Ranking = {
    categories: splitList(query.rank_category),
    departments: splitList(query.rank_department),
    modes: parseOrdered(query.rank_mode, WORK_MODES),
    levels: parseOrdered(query.rank_level, LEVELS),
    jobTypes: parseOrdered(query.rank_job_type, JOB_TYPES),
    salaryTarget: query.rank_salary ?? null,
    noExperience: query.rank_no_experience === true,
    education:
      query.rank_education === undefined
        ? null
        : clamp(Math.round(query.rank_education), 0, MAX_EDUCATION_RANK),
    experienceYears:
      query.rank_experience === undefined
        ? null
        : clamp(Math.round(query.rank_experience), 0, MAX_EXPERIENCE_YEARS),
    mix: isMix(query.rank_mix) ? query.rank_mix : 'balanced',
  }

  return isEmptyRanking(ranking) ? undefined : ranking
}

function jobsQueryFrom(query: JobsQueryParams): Result<JobsQuery> {
  const levels = parseSet('level', query.level, LEVELS)
  const workModes = parseSet('remote', query.remote, WORK_MODES)
  const jobTypes = parseSet('job_type', query.job_type, JOB_TYPES)
  const bounds = parseBounds(query.bbox)
  const invalid = [levels, workModes, jobTypes, bounds].find(
    (result) => !result.ok,
  )
  if (invalid && !invalid.ok) return invalid

  return {
    ok: true,
    value: {
      ids: asSet(splitList(query.ids)),
      q: query.q?.trim() || undefined,
      levels: levels.ok ? levels.value : undefined,
      workModes: workModes.ok ? workModes.value : undefined,
      categories: asSet(splitList(query.category)),
      sources: asSet(splitList(query.source)),
      departments: asSet(splitList(query.department)),
      employers: asSet(splitList(query.company)),
      title: query.title?.trim() || undefined,
      place: query.place?.trim() || undefined,
      hiddenCategories: asSet(splitList(query.hide_category)),
      hiddenDepartments: asSet(splitList(query.hide_department)),
      jobTypes: jobTypes.ok ? jobTypes.value : undefined,
      salary: parseSalary(
        query.salary_min,
        query.salary_max,
        query.salary_unknown,
      ),
      bbox: bounds.ok ? bounds.value : undefined,
      noExperience: query.no_experience || undefined,
      days: query.days,
      sort: query.sort,
      ranking: query.sort === 'match' ? readRanking(query) : undefined,
      audience: readRanking(query),
      limit: clamp(Math.floor(query.limit ?? DEFAULT_LIMIT), 1, MAX_LIMIT),
      offset: Math.max(Math.floor(query.offset ?? 0), 0),
    },
  }
}

/** Sin Accept, curl sigue recibiendo JSON. Texto solo si se pidió. */
function wantsText(request: Request, format: string | undefined): boolean {
  if (format === 'txt') return true
  const accept = request.headers.get('accept') ?? ''
  return accept.includes('text/plain') && !accept.includes('application/json')
}

const TEXT_TYPE = 'text/plain; charset=utf-8'

const asText = (body: string): Response =>
  new Response(body, { headers: { 'content-type': TEXT_TYPE } })

/** El recorte del informe: por rubro, por departamento o los dos. */
const MARKET_QUERY = t.Object({
  category: t.Optional(t.String()),
  department: t.Optional(t.String()),
})

/** El informe del mercado, o el motivo por el que no se pudo armar. Lo piden
 * tres rutas: la que lo sirve como JSON y las dos que lo bajan como archivo. */
async function marketReport({
  category,
  department,
}: MarketScope): Promise<Result<MarketReport>> {
  const file = await loadFeed()
  if (!file.ok) return { ok: false, error: unavailable(file.error) }
  return {
    ok: true,
    value: buildMarketReport(
      jobsInScope(file.value.jobs, { category, department }),
      file.value.scraped_at,
    ),
  }
}

/** El BOM que Excel necesita para leer un CSV como UTF-8; el resto de los
 * lectores lo ignora. */
const BOM = '\uFEFF'

/**
 * Un archivo con nombre, y el nombre lleva la fecha de scrape: dos descargas de
 * distintos días quedan una al lado de la otra en la carpeta de descargas en
 * vez de pisarse.
 */
function download(
  body: string | Uint8Array,
  extension: string,
  type: string,
  report: MarketReport,
): Response {
  const day = (report.scraped_at || new Date().toISOString()).slice(0, 10)
  return new Response(body, {
    headers: {
      'content-type': type,
      'content-disposition': `attachment; filename="jobit-mercado-${day}.${extension}"`,
    },
  })
}

/** dLocal Go solo con credenciales, precio y URL pública en el entorno; sin
 * eso el registro queda vacío y los pagos contestan "no configurado". */
registerEnvPayments()

export const app = new Elysia()
  .use(cors({ origin: CORS_ORIGINS }))
  /** Writing costs a line on disk, reading costs a scan of the board: the two
   * get their own budget, and their own bucket per client. El panel queda con
   * el presupuesto de lectura: escribe seguido y ya se defiende solo, con la
   * sesión y con su propio límite en el login. */
  .onBeforeHandle(({ request, server, path, set, status }) => {
    const key = clientKey(request, server?.requestIP(request)?.address ?? null)
    /**
     * Clave de API (#9): si la petición presentó una, manda ella — válida,
     * presupuesto por clave y plan; inválida o revocada, 401 sin caer en
     * silencio al presupuesto por dirección. Sin clave, el comportamiento es
     * el de siempre. La ingesta, la fuente de estadísticas y el webhook de
     * dLocal quedan afuera porque su `Authorization` es otro sistema (token de
     * ingesta o de estadísticas, firma del proveedor), no una clave de API.
     */
    const presented =
      path.startsWith('/api/ingest/') ||
      path === '/api/webhooks/dlocalgo' ||
      path === '/api/stats-source'
        ? undefined
        : presentedApiKey(request)
    let keyedPlan: ApiKeyPlan | undefined
    let keyedId: string | undefined
    if (presented !== undefined) {
      const resolved = resolveApiKey(presented)
      if (!resolved) return status(401, { error: 'clave de API inválida' })
      keyedPlan = resolved.plan
      keyedId = resolved.id
    }
    const crawler =
      request.method === 'GET' &&
      CRAWLER_UA.test(request.headers.get('user-agent') ?? '')
    const isAuth =
      path.startsWith('/api/auth/') || path.startsWith('/api/empresas/auth/')
    const [bucket, limit] =
      path === '/api/events'
        ? (['e', EVENTS_LIMIT] as const)
        : path === '/api/link-read'
          ? (['l', LINK_READ_LIMIT] as const)
          : path === '/api/link/pair'
            ? (['lp', PAIR_LIMIT] as const)
            : path === '/api/link/claim'
              ? (['lc', CLAIM_LIMIT] as const)
              : path === '/api/link/blob' && request.method !== 'GET'
                ? (['lw', LINK_WRITE_LIMIT] as const)
                : path === '/api/fuentes/treg'
                  ? (['f', FUENTES_LIMIT] as const)
                  : path === '/api/feedback' && request.method === 'POST'
                    ? (['fb', FEEDBACK_LIMIT] as const)
                    : isAuth
                      ? (['a', AUTH_LIMIT] as const)
                      : crawler
                        ? (['c', CRAWLER_LIMIT] as const)
                        : request.method === 'POST' &&
                            !path.startsWith('/api/admin') &&
                            !path.startsWith('/api/empresas')
                          ? (['w', WRITE_LIMIT] as const)
                          : (['r', READ_LIMIT] as const)

    /**
     * Con clave, solo lectura (`r`) y escritura (`w`) cambian de dueño y de
     * techo: pasan a la clave y al plan. Los demás baldes quedan por dirección.
     */
    const [effectiveKey, effectiveLimit]: [string, Limit] =
      keyedPlan && keyedId && bucket === 'r'
        ? [`key:${keyedId}`, keyReadLimit(keyedPlan)]
        : keyedPlan && keyedId && bucket === 'w'
          ? [`key:${keyedId}`, keyWriteLimit(keyedPlan)]
          : [key, limit]

    const allowance = take(`${bucket}:${effectiveKey}`, effectiveLimit)
    if (allowance.ok) return

    set.headers['retry-after'] = String(allowance.retryAfter)
    return status(429, { error: 'demasiadas peticiones' })
  })
  .onAfterHandle(({ set }) => {
    set.headers['x-content-type-options'] = 'nosniff'
    set.headers['referrer-policy'] = 'no-referrer'
  })
  /** ETag y 304 en las lecturas públicas (ver http-cache.ts). Se desarma el
   * contexto a propósito: pasarlo entero hace que Elysia lea el cuerpo de
   * todos los pedidos, y las rutas que lo leen crudo (fuentes) fallan. */
  .mapResponse(({ request, path, response, set }) =>
    withEtag({ request, path, response, set }),
  )
  /** Un dato cifrado que no se pudo leer se dice, con su motivo. */
  .onError(({ error, status }) => {
    if (error instanceof CryptoError)
      return status(503, { error: error.message })
  })
  .get('/health', () => ({ status: 'ok' }))
  /** Lista de verdad, para el healthcheck del deploy: la base responde y la
   * clave de cifrado está presente y descifra lo que ya hay cifrado. */
  .get('/ready', async ({ status }) => {
    const checks = { database: false, secretKey: false }
    try {
      db().query<{ ok: number }, []>('SELECT 1 AS ok').get()
      checks.database = true
    } catch {
      /** Abajo contesta 503 con el detalle por chequeo. */
    }
    try {
      checks.secretKey = clavesSocket()
        ? (await checkWithClaves()).ok
        : secretKeyReady()
    } catch {
      /** Ídem: sin clave válida no está lista. */
    }
    return checks.database && checks.secretKey
      ? { status: 'ready', checks }
      : status(503, { status: 'not-ready', checks })
  })
  .use(site)
  .use(admin)
  .use(account)
  .use(link)
  .use(publish)
  .use(ratings)
  .use(catalog)
  .use(support)
  .use(feedback)
  .use(linkReader)
  .use(paymentsRoutes)
  .use(boostCheckout)
  .use(dlocalWebhook)
  .use(fuentes)
  .use(empresas)
  .use(postulaciones)
  .use(ingest)
  .use(statsSourceRoutes)
  .use(aiCompany)
  .use(aiAdmin)
  .use(aiFaq)
  .use(aiVideo)
  .use(ether)
  .get(
    '/api/jobs',
    async ({ query, request, status }) => {
      const file = await loadFeed()
      if (!file.ok) return status(503, { error: unavailable(file.error) })

      const params = jobsQueryFrom(query)
      if (!params.ok) return status(422, { error: params.error })

      const found = filterJobs(file.value.jobs, params.value)
      return wantsText(request, query.format)
        ? asText(formatJobs(found))
        : found
    },
    { query: jobsQuerySchema },
  )
  /**
   * Búsqueda por significado. `q` se embebe y se ordena por coseno; los demás
   * parámetros son los filtros del feed y, si vienen los `rank_*`, se mezclan
   * los dos scores (ver search.ts). Sin embedder responde 503 y el resto de la
   * API sigue igual.
   */
  .get(
    '/api/search',
    async ({ query, status }) => {
      const file = await loadFeed()
      if (!file.ok) return status(503, { error: unavailable(file.error) })

      if (!query.q?.trim()) {
        return status(422, { error: 'falta el texto de búsqueda' })
      }

      const params = jobsQueryFrom(query)
      if (!params.ok) return status(422, { error: params.error })

      const ranking = readRanking(query)
      try {
        return await searchBoard(file.value.jobs, {
          query: { ...params.value, ranking },
          ranking,
          limit: params.value.limit,
          offset: params.value.offset,
        })
      } catch (cause) {
        if (cause instanceof EmbedderError) {
          console.error(
            `[jobit] búsqueda semántica no disponible: ${cause.message}`,
          )
          return status(503, {
            error: 'la búsqueda semántica no está disponible en este momento',
          })
        }
        throw cause
      }
    },
    { query: jobsQuerySchema },
  )
  /**
   * Puntos del mapa de búsqueda: las ofertas filtradas que tienen coordenadas,
   * en formato compacto. El cliente arma el GeoJSON (heat map y clusters) y
   * filtra por cercanía y sueldo sin mandar su ubicación. `bbox` recorta a la
   * zona visible del mapa.
   */
  .get(
    '/api/jobs/map',
    async ({ query, status }) => {
      const file = await loadFeed()
      if (!file.ok) return status(503, { error: unavailable(file.error) })

      const params = jobsQueryFrom(query)
      if (!params.ok) return status(422, { error: params.error })

      return mapJobs(file.value.jobs, params.value)
    },
    { query: jobsQuerySchema },
  )
  /** Las más parecidas a una oferta, por el vector que ya tiene guardado. */
  .get(
    '/api/offers/:id/similar',
    async ({ params, query, status }) => {
      const file = await loadFeed()
      if (!file.ok) return status(503, { error: unavailable(file.error) })

      const result = similarBoard(
        file.value.jobs,
        params.id,
        clamp(Math.floor(query.limit ?? DEFAULT_LIMIT), 1, MAX_LIMIT),
        Math.max(Math.floor(query.offset ?? 0), 0),
      )
      if (!result.ok) {
        return status(404, {
          error:
            result.error === 'not-found'
              ? 'oferta no encontrada'
              : 'esa oferta todavía no está indexada',
        })
      }
      return result.value
    },
    {
      query: t.Object({
        limit: t.Optional(t.Numeric()),
        offset: t.Optional(t.Numeric()),
      }),
    },
  )
  .get(
    '/api/jobs.txt',
    async ({ query, status }) => {
      const file = await loadFeed()
      if (!file.ok) return status(503, { error: unavailable(file.error) })

      const params = jobsQueryFrom(query)
      if (!params.ok) return status(422, { error: params.error })

      return asText(formatJobs(filterJobs(file.value.jobs, params.value)))
    },
    { query: jobsQuerySchema },
  )
  /**
   * La URL del tablero, en texto. `view` y `job` son los de la barra de
   * direcciones; el resto son los de `/api/jobs`. nginx y el dev server
   * reescriben `/` acá cuando el cliente es curl.
   */
  .get(
    '/api/cli',
    async ({ query, status }) => {
      const file = await loadFeed()
      if (!file.ok) return status(503, { error: unavailable(file.error) })

      const id = query.job?.trim() || query.embed?.trim()
      if (id) {
        const found = lookupJob(file.value, id)
        if (!found) return status(404, { error: 'oferta no encontrada' })
        return asText(`${formatJob(found, true)}\n`)
      }

      const view = boardView(query.view)
      const local = localViewMessage(view)
      if (local) return asText(local)

      if (view === 'market') {
        return asText(
          formatMarket(
            buildMarketReport(file.value.jobs, file.value.scraped_at),
          ),
        )
      }

      const params = jobsQueryFrom(withBoardView(query, view))
      if (!params.ok) return status(422, { error: params.error })
      return asText(formatJobs(filterJobs(file.value.jobs, params.value)))
    },
    { query: jobsQuerySchema },
  )
  .get(
    '/api/jobs/:id',
    async ({ params, request, query, status }) => {
      const file = await loadFeed()
      if (!file.ok) return status(503, { error: unavailable(file.error) })

      const job = lookupJob(file.value, params.id)
      if (!job) return status(404, { error: 'oferta no encontrada' })
      return wantsText(request, query.format)
        ? asText(formatJob(job, true))
        : job
    },
    {
      query: t.Object({
        format: t.Optional(t.Union([t.Literal('json'), t.Literal('txt')])),
      }),
    },
  )
  .get('/api/meta', async ({ status }) => {
    const file = await loadFeed()
    if (!file.ok) return status(503, { error: unavailable(file.error) })

    const { count, scraped_at, sources, jobs } = file.value

    return {
      count,
      scraped_at,
      country: readCountryConfig().country,
      sources,
      categories: categoryFacets(jobs),
      departments: departmentFacets(jobs),
      no_experience_count: jobs.filter((job) => job.no_experience).length,
    }
  })
  /**
   * Las empresas del tablero, para el filtro. Con `rubro` devuelve solo las
   * que publicaron en ese rubro; sin él, las primeras de todo el tablero.
   */
  .get(
    '/api/empresas',
    async ({ query, status }) => {
      const feed = await loadFeed()
      if (!feed.ok) return status(503, { error: unavailable(feed.error) })

      const employers = employerFacets(
        feed.value.jobs,
        query.rubro?.trim() || undefined,
        clamp(Math.floor(query.limit ?? 100), 1, 300),
        query.q?.trim() ?? '',
      )
      return { employers }
    },
    {
      query: t.Object({
        rubro: t.Optional(t.String()),
        q: t.Optional(t.String()),
        limit: t.Optional(t.Numeric()),
      }),
    },
  )
  /** La ficha de una empresa: su foto y sus últimas ofertas. */
  .get('/api/empresas/:slug', async ({ params, status }) => {
    const feed = await loadFeed()
    if (!feed.ok) return status(503, { error: unavailable(feed.error) })

    const profile = employerProfile(feed.value.jobs, params.slug)
    return profile ?? status(404, { error: 'empresa no encontrada' })
  })
  /**
   * El contenido curado por rubro y puesto: preguntas, ejercicios y recursos.
   * Es público y no lleva nada de nadie; la web lo pide al abrir una oferta con
   * seguimiento. `kind` acepta varios separados por coma.
   */
  .get(
    '/api/content',
    async ({ query, status }) => {
      const content = await loadContent()
      if (!content.ok) return status(503, { error: content.error })

      const kinds = splitList(query.kind)
      const unknown = kinds.filter((kind) => !isContentKind(kind))
      if (unknown.length > 0)
        return status(422, { error: `kind inválido: ${unknown.join(', ')}` })

      return queryContent(content.value, {
        kinds: kinds.length > 0 ? new Set(kinds as ContentKind[]) : undefined,
        category: query.category?.trim() || undefined,
        role: query.role?.trim() || undefined,
        rubroOnly: query.scope === 'rubro',
        q: query.q?.trim() || undefined,
        limit: clamp(Math.floor(query.limit ?? 20), 1, 60),
        offset: Math.max(Math.floor(query.offset ?? 0), 0),
      })
    },
    {
      query: t.Object({
        kind: t.Optional(t.String()),
        category: t.Optional(t.String()),
        role: t.Optional(t.String()),
        scope: t.Optional(t.Literal('rubro')),
        q: t.Optional(t.String()),
        limit: t.Optional(t.Numeric()),
        offset: t.Optional(t.Numeric()),
      }),
    },
  )
  /** The board as a whole, with nothing in it about the person asking. */
  .get(
    '/api/market',
    async ({ query, status }) => {
      const report = await marketReport(query)
      return report.ok ? report.value : status(503, { error: report.error })
    },
    { query: MARKET_QUERY },
  )
  /** La serie diaria del tablero (agregados, nunca una oferta ni una persona):
   * lo que mira la vista del analista para ver tendencia. Sin histórico es
   * una serie vacía, no un error. */
  .get(
    '/api/market/history',
    async ({ query }) =>
      marketHistory(clamp(Math.floor(query.days ?? 180), 1, 180)),
    { query: t.Object({ days: t.Optional(t.Numeric()) }) },
  )
  /** Dólar, euro, real, peso argentino y UI, del BCU: ver `bcu.ts`. */
  .get('/api/indicators/rates', async ({ status }) => {
    const rates = await exchangeRates()
    return rates.ok ? rates.value : status(503, { error: rates.error })
  })
  /** El mismo informe para bajar: CSV para procesarlo, XLSX para abrirlo. */
  .get(
    '/api/market.csv',
    async ({ query, status }) => {
      const report = await marketReport(query)
      if (!report.ok) return status(503, { error: report.error })
      const body = `${BOM}${marketCsv(report.value)}`
      return download(body, 'csv', 'text/csv; charset=utf-8', report.value)
    },
    { query: MARKET_QUERY },
  )
  .get(
    '/api/market.xlsx',
    async ({ query, status }) => {
      const report = await marketReport(query)
      if (!report.ok) return status(503, { error: report.error })
      return download(
        toXlsx(marketSheets(report.value)),
        'xlsx',
        XLSX_MIME,
        report.value,
      )
    },
    { query: MARKET_QUERY },
  )
  .post(
    '/api/stats',
    async ({ body, status }) => {
      try {
        await appendStats(body)
        return { status: 'ok' }
      } catch (cause) {
        console.error(
          `[jobit] no se pudo escribir la estadística: ${String(cause)}`,
        )
        return status(503, { error: 'no se pudo registrar la estadística' })
      }
    },
    { body: statsSchema },
  )
  /** Un lote de eventos de uso. events.ts recorta cada uno contra vocabularios
   * conocidos, así que el archivo nunca guarda texto libre. */
  .post(
    '/api/events',
    async ({ body, status }) => {
      try {
        const written = await appendEvents(body.events)
        return { status: 'ok', written }
      } catch (cause) {
        console.error(
          `[jobit] no se pudieron escribir los eventos: ${String(cause)}`,
        )
        return status(503, { error: 'no se pudieron registrar los eventos' })
      }
    },
    { body: eventsSchema },
  )
  /** Cuánto tarda la gente en el test de autoconocimiento: mediana de los últimos
   * 90 días, solo con muestra suficiente. Agregado y cacheado; nada por persona. */
  .get('/api/selftest/duration', () => testDuration())

if (import.meta.main) {
  /** Clave de cifrado antes de escuchar nada: se genera sola solo con la base
   * vacía de ciphertext; con datos cifrados y clave ausente o errónea, no se
   * arranca (ver secret-key.ts). */
  try {
    if (clavesSocket()) {
      const found = await checkWithClaves()
      if (!found.ok) {
        throw new Error(
          `el servicio de claves no descifra: ${found.failed.join(', ')}`,
        )
      }
    } else {
      ensureSecretKeyOnStart((line) => console.log(line))
    }
  } catch (cause) {
    console.error(
      `[jobit] no arranca: ${cause instanceof Error ? cause.message : String(cause)}`,
    )
    process.exit(1)
  }
  /** Retención del registro de uso (ver retention.ts): al arrancar y después
   * una vez por día. Idempotente, así que un reinicio no borra de más. Solo
   * acá, con el servidor levantado de verdad: importar la app en un test no
   * agenda nada. */
  const prune = () =>
    void pruneUsage().catch((cause: unknown) =>
      console.error(`[jobit] retención de uso: ${String(cause)}`),
    )
  prune()
  const retentionTimer = setInterval(prune, 24 * 60 * 60_000)
  retentionTimer.unref?.()

  /** El timer del scrapeo del VPS escribe jobs.json directo en disco, sin
   * pasar por /api/ingest: revisar el tablero cada tanto es lo que hace que
   * esos scrapeos también queden con sus vectores al día. */
  const embeddingTimer = setInterval(
    () => void scheduleEmbeddingSync(),
    15 * 60_000,
  )
  embeddingTimer.unref?.()

  /** Ctrl+C / SIGTERM: parar el servidor y salir. Sin handler, el proceso
   * queda vivo si quien lo spawneó (el runner de dev, systemd) solo le
   * reenvía la señal al padre. El segundo aviso fuerza la salida. */
  let stopping = false
  const stop = (): void => {
    if (stopping) process.exit(130)
    stopping = true
    clearInterval(retentionTimer)
    clearInterval(embeddingTimer)
    try {
      app.stop()
    } catch {
      /** Ya estaba parado. */
    }
    process.exit(0)
  }
  process.on('SIGINT', stop)
  process.on('SIGTERM', stop)

  app.listen({ port: PORT, hostname: HOST })
  console.log(`jobit api on http://${HOST}:${PORT}`)
  /** Las cuentas del panel se preparan siempre (deja el token de la primera
   * configuración y avisa dónde quedó, o que sobra la clave heredada): eso no
   * depende del nivel de log, porque sin la ruta del token nadie entra. */
  bootAdmins((line) => console.log(line))
  /** Access se anuncia siempre, también en `warn`/`error`: si quedó mal
   * configurado, `/api/admin` está cerrado y eso se tiene que ver. Nunca
   * lleva la audiencia, solo el dominio del equipo cuando verifica. */
  console.log(cfAccessStartupLine())
  /** El detalle del arranque es para `LOG_LEVEL=info`; en `warn`/`error`
   * queda la URL de arriba y los errores siguen saliendo siempre. */
  const showInfo =
    (process.env.LOG_LEVEL ?? 'info').toLowerCase() === 'info' ||
    (process.env.LOG_LEVEL ?? '').toLowerCase() === 'debug'
  if (showInfo) {
    console.log(`reading ${jobsFilePath()}`)
    console.log(`contenido -> ${contentFilePath()}`)
    console.log(`stats -> ${statsFilePath()}`)
    console.log(`eventos -> ${eventsFilePath()}`)
    console.log(`cors origins: ${CORS_ORIGINS.join(', ')}`)
    console.log(
      ingestEnabled()
        ? 'ingesta: habilitada'
        : 'ingesta: apagada (falta INGEST_TOKEN), /api/ingest responde 404',
    )
    console.log(
      mailEnabled()
        ? `correo: habilitado (${mailProvider()})`
        : 'correo: apagado (falta un proveedor configurado o MAIL_FROM)',
    )
  }
  /** Sin clave de cifrado no hay alta de empresas: es un aviso, no detalle,
   * así que sale siempre, también en `warn`/`error`. El aviso positivo queda
   * como detalle del arranque, igual que ingesta y correo. */
  void encryptionEnabled().then((enabled) => {
    if (!enabled) {
      console.warn(
        'empresas: sin alta (falta JOBIT_SECRET_KEY o JOBIT_SECRET_KEY_FILE), el segundo paso responde 503',
      )
    } else if (showInfo) {
      console.log('empresas: habilitadas')
    }
  })

  /** Al arrancar se pone al día lo que haya quedado sin vector: un deploy
   * reinicia el proceso y una corrida grande puede haberse cortado. */
  void scheduleEmbeddingSync()
}
