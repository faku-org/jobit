#!/usr/bin/env bun
/**
 * Benchmark de toda la API pública de lectura, con un presupuesto de p95 por
 * ruta. Corre en el mismo proceso: importa la app de Elysia y la llama con
 * `app.handle(new Request(...))`, sin abrir puertos ni pasar por nginx.
 *
 * Uso (desde la raíz o desde api/):
 *   bun run bench
 *   bun run bench -- --json
 *   bun run bench -- --iterations 50 --warmup 10 --budget-scale 1.5
 *   bun run bench -- --feed /ruta/a/jobs.json
 *
 * Por defecto usa `worker/output/jobs.json` si existe (el tablero real); si no,
 * arma un fixture sintético en el directorio temporal y lo avisa. La base es
 * siempre `:memory:`: el benchmark no toca SQLite ni los archivos de uso.
 *
 * Sale con código 1 si alguna ruta supera su presupuesto o responde un estado
 * distinto del esperado.
 */
import { existsSync, mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'

/**
 * Presupuestos de p95 en milisegundos, en un solo lugar. Se comparan contra el
 * p95 de cada ruta, en caliente y de forma secuencial.
 * - `html`: páginas HTML normales.
 * - `heavy`: las pesadas (/empresas, /sitemap.xml).
 * - `mercado`: las cuatro rutas que arman el informe de mercado completo
 *   (`/mercado`, `/api/market`, `/api/market.csv`, `/api/market.xlsx`). Con
 *   el feed real de ~4.500 ofertas miden ~480–540 ms de p95 en la máquina de
 *   desarrollo porque `buildMarketReport` recorre todas las descripciones con
 *   `skillsOf`; el límite de 800 ms es para que el benchmark marque solo
 *   regresiones sobre esa base medida, no para dar el costo por aceptable.
 *   Optimizar o sacar ese cálculo del event loop es trabajo aparte.
 * - `api`: rutas JSON, texto y salud.
 * - `quick`: 404, 410 y redirecciones; también respuestas estáticas chicas.
 * `--budget-scale` multiplica todos por igual (por ejemplo, en una máquina
 * más lenta o para una corrida en CI).
 */
export const BUDGETS = {
  html: 150,
  heavy: 300,
  mercado: 800,
  api: 150,
  quick: 50,
} as const

export type BudgetClass = keyof typeof BUDGETS

interface RouteSpec {
  /** Patrón que se muestra en la tabla, con los parámetros como `:param`. */
  pattern: string
  /** Ruta concreta que se pide. */
  path: string
  budget: BudgetClass
  /** Estados HTTP aceptados; si no coincide, la fila falla. */
  expect: number[]
}

interface Options {
  json: boolean
  warmup: number
  iterations: number
  budgetScale: number
  feed: string | null
}

function parseArgs(argv: string[]): Options {
  const options: Options = {
    json: false,
    warmup: 5,
    iterations: 20,
    budgetScale: 1,
    feed: null,
  }
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i]
    const value = (): string => {
      const next = argv[++i]
      if (next === undefined) throw new Error(`falta el valor de ${arg}`)
      return next
    }
    if (arg === '--json') options.json = true
    else if (arg === '--warmup') options.warmup = positiveInt(value(), arg)
    else if (arg === '--iterations')
      options.iterations = positiveInt(value(), arg)
    else if (arg === '--budget-scale') {
      options.budgetScale = Number(value())
      if (!Number.isFinite(options.budgetScale) || options.budgetScale <= 0)
        throw new Error('--budget-scale tiene que ser un número positivo')
    } else if (arg === '--feed') options.feed = value()
    else if (arg === '--help' || arg === '-h') {
      console.log(
        'Uso: bun run bench [--json] [--warmup N] [--iterations N] [--budget-scale F] [--feed ARCHIVO]',
      )
      process.exit(0)
    } else throw new Error(`opción desconocida: ${arg}`)
  }
  return options
}

function positiveInt(raw: string, name: string): number {
  const value = Number.parseInt(raw, 10)
  if (!Number.isFinite(value) || value < 1)
    throw new Error(`${name} tiene que ser un entero positivo`)
  return value
}

const API_DIR = resolve(import.meta.dir, '..')
const REPO_ROOT = resolve(API_DIR, '..')
const REAL_FEED = join(REPO_ROOT, 'worker', 'output', 'jobs.json')

interface FixtureJob {
  id: string
  source: string
  source_id: string
  title: string
  company: string
  department: string
  city: string
  category: string
  category_label: string
  category_raw: string
  date_posted: string
  level: string
  remote: string | null
  job_type: string
  salary: number | null
  experience_years_min: number | null
  no_experience: boolean
  education_level: string | null
  schedule: string | null
  vacancies: number | null
  closes_at: string | null
  description: string
  requirements: null
  apply_url: string
  duplicates: string[]
}

/** Fixture chico pero con forma real: 900 ofertas, 90 empresas, varios rubros,
 * departamentos y puestos, para que el sitemap tenga todas las variantes. */
function writeFixture(path: string): number {
  const categories: [string, string][] = [
    ['ventas', 'Ventas y comercial'],
    ['atencion-cliente', 'Atención al cliente'],
    ['tecnologia', 'Tecnología'],
    ['administracion', 'Administración y gestión'],
    ['logistica', 'Logística y distribución'],
  ]
  const departments: [string, string][] = [
    ['Montevideo', 'Montevideo'],
    ['Canelones', 'Las Piedras'],
    ['Maldonado', 'Maldonado'],
    ['Salto', 'Salto'],
  ]
  const titles = [
    'Vendedor de mostrador',
    'Cajero',
    'Programador',
    'Administrativo',
    'Chofer repartidor',
  ]
  const companies = Array.from(
    { length: 90 },
    (_, i) =>
      `Empresa ${String.fromCharCode(65 + (i % 26))}${Math.floor(i / 26)} S.A.`,
  )
  let seed = 20261221
  const next = (): number => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
  const jobs: FixtureJob[] = Array.from({ length: 900 }, (_, i) => {
    const [category, category_label] =
      categories[Math.floor(next() * categories.length)]!
    const [department, city] =
      departments[Math.floor(next() * departments.length)]!
    const title = titles[Math.floor(next() * titles.length)]!
    const company = companies[Math.floor(next() * companies.length)]!
    return {
      id: `bench-${i}`,
      source: 'fixture',
      source_id: `bench-${i}`,
      title,
      company: i % 7 === 0 ? company.toUpperCase() : company,
      department,
      city,
      category,
      category_label,
      category_raw: category,
      date_posted: new Date(Date.UTC(2026, 8, 1) + i * 60000).toISOString(),
      level: i % 2 === 0 ? 'entry' : null,
      remote: i % 5 === 0 ? 'remote' : null,
      job_type: 'full_time',
      salary: i % 3 === 0 ? 25000 + (i % 10) * 1000 : null,
      experience_years_min: null,
      no_experience: i % 3 === 0,
      education_level: null,
      schedule: null,
      vacancies: null,
      closes_at: null,
      description: 'Oferta sintética para el benchmark de la API.',
      requirements: null,
      apply_url: `https://ejemplo.com/bench/${i}`,
      duplicates: [],
    }
  })
  writeFileSync(
    path,
    JSON.stringify({
      scraped_at: '2026-09-05T06:00:00.000Z',
      sources: ['fixture'],
      count: jobs.length,
      jobs,
    }),
    'utf8',
  )
  return jobs.length
}

function percentile(sorted: number[], fraction: number): number {
  const index = Math.min(
    sorted.length - 1,
    Math.max(0, Math.ceil(fraction * sorted.length) - 1),
  )
  return sorted[index] ?? 0
}

interface RouteResult {
  pattern: string
  path: string
  status: number
  budgetMs: number
  p50: number
  p95: number
  max: number
  pass: boolean
  reason: string | null
}

async function main(): Promise<void> {
  const options = parseArgs(process.argv.slice(2))

  /** La importación de la app lee el entorno: base en memoria y origen de
   * prueba, nunca los archivos reales de datos. */
  process.env.DB_FILE = ':memory:'
  process.env.PUBLIC_ORIGIN ??= 'https://jobs.test'

  let feedPath: string
  let feedSource: 'real' | 'fixture'
  let feedJobs: number
  const explicitFeed =
    options.feed ??
    (process.env.JOBS_FILE ? resolve(process.env.JOBS_FILE) : null)
  if (explicitFeed) {
    if (!existsSync(explicitFeed))
      throw new Error(`no existe el feed: ${explicitFeed}`)
    feedPath = explicitFeed
    feedSource = 'real'
    const parsed = (await Bun.file(feedPath).json()) as { jobs?: unknown[] }
    feedJobs = Array.isArray(parsed.jobs) ? parsed.jobs.length : 0
  } else if (existsSync(REAL_FEED)) {
    feedPath = REAL_FEED
    feedSource = 'real'
    const parsed = (await Bun.file(feedPath).json()) as { jobs?: unknown[] }
    feedJobs = Array.isArray(parsed.jobs) ? parsed.jobs.length : 0
  } else {
    const dir = mkdtempSync(join(tmpdir(), 'jobit-bench-'))
    feedPath = join(dir, 'jobs.json')
    feedJobs = writeFixture(feedPath)
    feedSource = 'fixture'
  }
  process.env.JOBS_FILE = feedPath

  const { app } = await import('../src/index.ts')
  const { resetLimits } = await import('../src/limit.ts')

  /** En proceso todas las llamadas salen del mismo cliente: se limpia el
   * limitador de tasa antes de cada una para medir la ruta y no el 429. */
  const call = (path: string): Promise<Response> => {
    resetLimits()
    return app.handle(new Request(`http://localhost${path}`))
  }

  /** Una lectura completa: consume el cuerpo para medir también su generación. */
  const read = async (path: string): Promise<{ status: number }> => {
    const response = await call(path)
    await response.arrayBuffer()
    return { status: response.status }
  }

  const sitemap = await call('/sitemap.xml')
  if (sitemap.status !== 200)
    throw new Error(`el sitemap respondió ${sitemap.status}`)
  const paths = [
    ...(await sitemap.text()).matchAll(/<loc>([^<]+)<\/loc>/g),
  ].map((match) => new URL(match[1]!).pathname)
  const pick = (predicate: (path: string) => boolean): string | undefined =>
    paths.find(predicate)
  const after = (prefix: string): string | undefined =>
    pick((path) => path.startsWith(prefix))

  const oneSegment = (prefix: string): string | undefined =>
    pick(
      (path) =>
        path.startsWith(prefix) &&
        path.slice(prefix.length).split('/').length === 1,
    )
  const twoSegments = (prefix: string): string | undefined =>
    pick(
      (path) =>
        path.startsWith(prefix) &&
        path.slice(prefix.length).split('/').length === 2,
    )

  const jobPath = after('/empleo/')
  const rubroPath = after('/rubro/')
  const departmentPath =
    after('/departamento/Montevideo') ?? after('/departamento/')
  const puestoPath = after('/puesto/')
  const companyPath = after('/empresas/')
  const comparativaPath = after('/comparativas/')
  const entrevistaPath = oneSegment('/entrevista/')
  const entrevistaRolePath = twoSegments('/entrevista/')
  const recursoPath = after('/recursos/')
  const servicioPath = oneSegment('/servicios/')
  if (
    !jobPath ||
    !rubroPath ||
    !departmentPath ||
    !puestoPath ||
    !companyPath ||
    !comparativaPath ||
    !entrevistaPath ||
    !recursoPath
  )
    throw new Error(
      'el sitemap no trajo rutas representativas para armar el benchmark',
    )

  const routes: RouteSpec[] = [
    // Directorio, mercado y sitemap: las páginas pesadas.
    { pattern: '/empresas', path: '/empresas', budget: 'heavy', expect: [200] },
    { pattern: '/mercado', path: '/mercado', budget: 'mercado', expect: [200] },
    {
      pattern: '/emprender',
      path: '/emprender',
      budget: 'html',
      expect: [200],
    },
    {
      pattern: '/emprender/:slug',
      path: '/emprender/comercio',
      budget: 'html',
      expect: [200],
    },
    {
      pattern: '/servicios',
      path: '/servicios',
      budget: 'html',
      expect: [200],
    },
    {
      pattern: '/sitemap.xml',
      path: '/sitemap.xml',
      budget: 'heavy',
      expect: [200],
    },
    // Ofertas y listados.
    {
      pattern: '/empleo/:id',
      path: jobPath,
      budget: 'html',
      expect: [200],
    },
    { pattern: '/rubro/:slug', path: rubroPath, budget: 'html', expect: [200] },
    {
      pattern: '/departamento/:slug',
      path: departmentPath,
      budget: 'html',
      expect: [200],
    },
    {
      pattern: '/puesto/:slug',
      path: puestoPath,
      budget: 'html',
      expect: [200],
    },
    {
      pattern: '/empresas/:slug',
      path: companyPath,
      budget: 'html',
      expect: [200],
    },
    // Páginas fijas y de marca.
    { pattern: '/publicar', path: '/publicar', budget: 'html', expect: [200] },
    { pattern: '/design', path: '/design', budget: 'html', expect: [200] },
    { pattern: '/press', path: '/press', budget: 'html', expect: [200] },
    {
      pattern: '/investors',
      path: '/investors',
      budget: 'html',
      expect: [200],
    },
    { pattern: '/contacto', path: '/contacto', budget: 'html', expect: [200] },
    {
      pattern: '/que-es-jobit',
      path: '/que-es-jobit',
      budget: 'html',
      expect: [200],
    },
    { pattern: '/precios', path: '/precios', budget: 'html', expect: [200] },
    {
      pattern: '/donde-buscar-trabajo-en-uruguay',
      path: '/donde-buscar-trabajo-en-uruguay',
      budget: 'html',
      expect: [200],
    },
    {
      pattern: '/comparativas',
      path: '/comparativas',
      budget: 'html',
      expect: [200],
    },
    {
      pattern: '/comparativas/:slug',
      path: comparativaPath,
      budget: 'html',
      expect: [200],
    },
    // Guías para quien busca.
    {
      pattern: '/trabajo-sin-experiencia',
      path: '/trabajo-sin-experiencia',
      budget: 'html',
      expect: [200],
    },
    {
      pattern: '/primer-empleo',
      path: '/primer-empleo',
      budget: 'html',
      expect: [200],
    },
    {
      pattern: '/trabajo-para-estudiantes',
      path: '/trabajo-para-estudiantes',
      budget: 'html',
      expect: [200],
    },
    {
      pattern: '/trabajo-part-time',
      path: '/trabajo-part-time',
      budget: 'html',
      expect: [200],
    },
    {
      pattern: '/llamados-publicos',
      path: '/llamados-publicos',
      budget: 'html',
      expect: [200],
    },
    // Contenido curado.
    {
      pattern: '/entrevista/:slug',
      path: entrevistaPath,
      budget: 'html',
      expect: [200],
    },
    ...(entrevistaRolePath
      ? [
          {
            pattern: '/entrevista/:slug/:role',
            path: entrevistaRolePath,
            budget: 'html' as const,
            expect: [200],
          },
        ]
      : []),
    { pattern: '/recursos', path: '/recursos', budget: 'html', expect: [200] },
    {
      pattern: '/recursos/:slug',
      path: recursoPath,
      budget: 'html',
      expect: [200],
    },
    // Servicios: si no hay ninguno publicado en la base en memoria, se mide el
    // 404 de la ruta (misma ruta, sin dato).
    servicioPath
      ? {
          pattern: '/servicios/:slug',
          path: servicioPath,
          budget: 'html',
          expect: [200],
        }
      : {
          pattern: '/servicios/:slug',
          path: '/servicios/sin-servicios-publicados',
          budget: 'quick',
          expect: [404],
        },
    {
      pattern: '/pages.css',
      path: '/pages.css',
      budget: 'quick',
      expect: [200],
    },
    // 404, 410 y redirecciones.
    { pattern: '/pricing', path: '/pricing', budget: 'quick', expect: [301] },
    {
      pattern: '/empresa/:slug',
      path: companyPath.replace(/^\/empresas\//, '/empresa/'),
      budget: 'quick',
      expect: [301],
    },
    {
      pattern: '/empresas?recuperar=…',
      path: '/empresas?recuperar=bench',
      budget: 'quick',
      expect: [302],
    },
    {
      pattern: '/empleo/:id (vencida)',
      path: '/empleo/no-existe-bench',
      budget: 'quick',
      expect: [410],
    },
    {
      pattern: '/empresas/entrar',
      path: '/empresas/entrar',
      budget: 'quick',
      expect: [404],
    },
    {
      pattern: '404',
      path: '/ruta-que-no-existe',
      budget: 'quick',
      expect: [404],
    },
    // API pública de lectura (los POST de estadística y eventos no se miden:
    // escriben y no son lecturas del tablero).
    { pattern: '/health', path: '/health', budget: 'api', expect: [200] },
    { pattern: '/ready', path: '/ready', budget: 'api', expect: [200, 503] },
    { pattern: '/api/jobs', path: '/api/jobs', budget: 'api', expect: [200] },
    {
      pattern: '/api/jobs/:id',
      path: jobPath.replace(/^\/empleo\//, '/api/jobs/'),
      budget: 'api',
      expect: [200],
    },
    {
      pattern: '/api/jobs/map',
      path: '/api/jobs/map',
      budget: 'api',
      expect: [200],
    },
    {
      pattern: '/api/jobs.txt',
      path: '/api/jobs.txt',
      budget: 'api',
      expect: [200],
    },
    {
      pattern: '/api/search?q=…',
      path: '/api/search?q=ventas',
      budget: 'api',
      expect: [200, 503],
    },
    {
      pattern: '/api/offers/:id/similar',
      path: `${jobPath.replace(/^\/empleo\//, '/api/offers/')}/similar`,
      budget: 'api',
      expect: [200, 404],
    },
    { pattern: '/api/cli', path: '/api/cli', budget: 'api', expect: [200] },
    { pattern: '/api/meta', path: '/api/meta', budget: 'api', expect: [200] },
    {
      pattern: '/api/empresas',
      path: '/api/empresas',
      budget: 'api',
      expect: [200],
    },
    {
      pattern: '/api/empresas/:slug',
      path: companyPath.replace(/^\/empresas\//, '/api/empresas/'),
      budget: 'api',
      expect: [200],
    },
    {
      pattern: '/api/content',
      path: '/api/content',
      budget: 'api',
      expect: [200],
    },
    {
      pattern: '/api/market',
      path: '/api/market',
      budget: 'mercado',
      expect: [200],
    },
    {
      pattern: '/api/market/history',
      path: '/api/market/history',
      budget: 'api',
      expect: [200],
    },
    {
      pattern: '/api/market.csv',
      path: '/api/market.csv',
      budget: 'mercado',
      expect: [200],
    },
    {
      pattern: '/api/market.xlsx',
      path: '/api/market.xlsx',
      budget: 'mercado',
      expect: [200],
    },
    {
      pattern: '/api/selftest/duration',
      path: '/api/selftest/duration',
      budget: 'api',
      expect: [200],
    },
  ]

  const results: RouteResult[] = []
  for (const route of routes) {
    for (let i = 0; i < options.warmup; i++) await read(route.path)
    const times: number[] = []
    let status = 0
    for (let i = 0; i < options.iterations; i++) {
      const started = performance.now()
      const response = await read(route.path)
      times.push(performance.now() - started)
      status = response.status
    }
    times.sort((a, b) => a - b)
    const budgetMs = Math.round(BUDGETS[route.budget] * options.budgetScale)
    const p50 = percentile(times, 0.5)
    const p95 = percentile(times, 0.95)
    const max = times[times.length - 1] ?? 0
    const statusOk = route.expect.includes(status)
    const timeOk = p95 <= budgetMs
    const reason = !statusOk
      ? `estado ${status}, esperaba ${route.expect.join('/')}`
      : !timeOk
        ? `p95 ${p95.toFixed(1)} ms > ${budgetMs} ms`
        : null
    results.push({
      pattern: route.pattern,
      path: route.path,
      status,
      budgetMs,
      p50: Math.round(p50 * 100) / 100,
      p95: Math.round(p95 * 100) / 100,
      max: Math.round(max * 100) / 100,
      pass: statusOk && timeOk,
      reason,
    })
  }

  const failures = results.filter((result) => !result.pass)
  const pass = failures.length === 0

  if (options.json) {
    console.log(
      JSON.stringify(
        {
          feed: { source: feedSource, path: feedPath, jobs: feedJobs },
          warmup: options.warmup,
          iterations: options.iterations,
          budgetScale: options.budgetScale,
          budgets: BUDGETS,
          pass,
          results,
        },
        null,
        2,
      ),
    )
  } else {
    console.log(
      `Feed: ${feedSource === 'real' ? feedPath : `fixture sintético (${feedJobs} ofertas; no hay worker/output/jobs.json)`}`,
    )
    console.log(
      `Muestras: ${options.iterations} por ruta, ${options.warmup} de calentamiento, secuenciales. Presupuesto = p95; escala x${options.budgetScale}.`,
    )
    console.log('')
    const headers = ['RUTA', 'p50', 'p95', 'máx', 'LÍMITE', 'ESTADO']
    const rows = results.map((result) => [
      result.pattern,
      `${result.p50.toFixed(1)} ms`,
      `${result.p95.toFixed(1)} ms`,
      `${result.max.toFixed(1)} ms`,
      `${result.budgetMs} ms`,
      result.pass ? 'OK' : 'FALLA',
    ])
    const widths = headers.map((header, column) =>
      Math.max(header.length, ...rows.map((row) => row[column]!.length)),
    )
    const line = (cells: string[]): string =>
      cells
        .map((cell, column) =>
          column === 0
            ? cell.padEnd(widths[column]!)
            : cell.padStart(widths[column]!),
        )
        .join('  ')
        .trimEnd()
    console.log(line(headers))
    console.log(widths.map((width) => '-'.repeat(width)).join('  '))
    for (const row of rows) console.log(line(row))
    console.log('')
    console.log(
      `${results.length - failures.length}/${results.length} rutas dentro del presupuesto.`,
    )
    for (const failure of failures)
      console.log(
        `FALLA ${failure.pattern} (${failure.path}): ${failure.reason ?? 'fuera de presupuesto'}`,
      )
  }
  if (!pass) process.exitCode = 1
}

if (import.meta.main) {
  try {
    await main()
  } catch (cause) {
    console.error(
      `[bench] ${cause instanceof Error ? cause.message : String(cause)}`,
    )
    process.exit(1)
  }
}
