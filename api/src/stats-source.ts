import { timingSafeEqual } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { Elysia } from 'elysia'
import { db } from './db.ts'

/**
 * Fuente de estadísticas para el producto `stats` de mcp.wefaber.net: cuentas
 * creadas y feedback recibido por día, más las versiones publicadas. Es el
 * contrato "Product source" de `apps/stats` en wefaber/codemode.
 *
 * Solo cuenta (Zero Data Policy): ningún correo, nombre, mensaje ni
 * identificador sale de acá. Las cuentas son las de usuario más las de
 * empresa, por el día en que se crearon. El feedback va por el día en que
 * llegó; abierto es `open` o `in_progress`.
 *
 * La credencial es un token propio, como la ingesta: quien pregunta es una
 * máquina y lo único que tiene que poder hacer es leer estos totales. Sin
 * token configurado la ruta contesta 404.
 */
export function statsSourceToken(): string {
  const path = process.env.STATS_SOURCE_TOKEN_FILE
  if (path) {
    try {
      return readFileSync(path, 'utf8').trim()
    } catch {
      return ''
    }
  }
  return (process.env.STATS_SOURCE_TOKEN ?? '').trim()
}

const digest = (value: string): Buffer =>
  Buffer.from(new Bun.CryptoHasher('sha256').update(value).digest())

function tokenMatches(presented: string): boolean {
  const expected = statsSourceToken()
  if (!expected || !presented) return false
  return timingSafeEqual(digest(presented), digest(expected))
}

const bearer = (header: string | null): string => {
  if (!header) return ''
  const space = header.indexOf(' ')
  if (space < 0) return ''
  return header.slice(0, space).toLowerCase() === 'bearer'
    ? header.slice(space + 1).trim()
    : ''
}

const DAY_RE = /^\d{4}-\d{2}-\d{2}$/
const MAX_SPAN_DAYS = 400
const DAY_MS = 86_400_000

const isDay = (value: unknown): value is string =>
  typeof value === 'string' &&
  DAY_RE.test(value) &&
  new Date(`${value}T00:00:00Z`).toISOString().slice(0, 10) === value

export interface StatsRelease {
  version: string
  date: string
  title: string
}

export interface StatsSource {
  version: string
  releases: StatsRelease[]
  daily: { date: string; accounts: number; feedback: number }[]
  feedback: { open: number; total: number }
  accounts: { total: number }
}

const ROOT = join(import.meta.dir, '../..')
const ENTRIES = join(ROOT, 'web/src/lib/changelog/entries')

let releasesCache: StatsRelease[] | null = null

/**
 * Las versiones públicas del changelog, la más nueva primero. Una versión
 * tiene varias entradas: vale la fecha más temprana y el título de la
 * primera. Solo cambian con un deploy, así que se leen una vez por proceso.
 */
export async function publicReleases(dir = ENTRIES): Promise<StatsRelease[]> {
  if (releasesCache && dir === ENTRIES) return releasesCache
  const byVersion = new Map<string, StatsRelease>()
  const glob = new Bun.Glob('*.ts')
  const files = [...glob.scanSync(dir)].sort()
  for (const file of files) {
    const mod = (await import(join(dir, file))) as {
      entry?: {
        version?: unknown
        date?: unknown
        audience?: unknown
        title?: { es?: unknown }
      }
    }
    const e = mod.entry
    if (!e || e.audience !== 'public') continue
    if (typeof e.version !== 'string' || !isDay(e.date)) continue
    const title = typeof e.title?.es === 'string' ? e.title.es : ''
    const seen = byVersion.get(e.version)
    if (!seen)
      byVersion.set(e.version, { version: e.version, date: e.date, title })
    else if (e.date < seen.date) seen.date = e.date
  }
  const list = [...byVersion.values()].sort((a, b) =>
    a.date === b.date
      ? b.version.localeCompare(a.version, 'en', { numeric: true })
      : a.date < b.date
        ? 1
        : -1,
  )
  if (dir === ENTRIES) releasesCache = list
  return list
}

function currentVersion(): string {
  try {
    const pkg = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8'))
    return typeof pkg.version === 'string' ? pkg.version : ''
  } catch {
    return ''
  }
}

type DayRow = { day: string; n: number }

/** Totales por día entre `from` y `to` (incluidos). Los días sin nada no vienen. */
export async function statsSource(
  from: string,
  to: string,
): Promise<StatsSource> {
  const daily = new Map<string, { accounts: number; feedback: number }>()
  const add = (rows: DayRow[], key: 'accounts' | 'feedback') => {
    for (const r of rows) {
      const d = daily.get(r.day) ?? { accounts: 0, feedback: 0 }
      d[key] += r.n
      daily.set(r.day, d)
    }
  }
  const perDay = (table: string) =>
    db()
      .query<DayRow, [string, string]>(
        `SELECT substr(created_at, 1, 10) AS day, COUNT(*) AS n FROM ${table}
          WHERE substr(created_at, 1, 10) BETWEEN ? AND ?
          GROUP BY day`,
      )
      .all(from, to)
  add(perDay('users'), 'accounts')
  add(perDay('company_accounts'), 'accounts')
  add(perDay('feedback'), 'feedback')

  const count = (sql: string) =>
    db().query<{ n: number }, []>(sql).get()?.n ?? 0
  const users = count('SELECT COUNT(*) AS n FROM users')
  const companies = count('SELECT COUNT(*) AS n FROM company_accounts')
  const feedbackTotal = count('SELECT COUNT(*) AS n FROM feedback')
  const feedbackOpen = count(
    "SELECT COUNT(*) AS n FROM feedback WHERE status IN ('open', 'in_progress')",
  )

  return {
    version: currentVersion(),
    releases: await publicReleases(),
    daily: [...daily.entries()]
      .sort(([a], [b]) => (a < b ? -1 : 1))
      .map(([date, d]) => ({ date, ...d })),
    feedback: { open: feedbackOpen, total: feedbackTotal },
    accounts: { total: users + companies },
  }
}

export const statsSourceRoutes = new Elysia().get(
  '/api/stats-source',
  async ({ request, query, status, set }) => {
    if (!statsSourceToken()) return status(404, { error: 'no encontrado' })
    if (!tokenMatches(bearer(request.headers.get('authorization'))))
      return status(401, { error: 'token inválido' })
    const { from, to } = query as { from?: unknown; to?: unknown }
    if (!isDay(from) || !isDay(to) || from > to)
      return status(422, { error: 'from y to: AAAA-MM-DD, from antes que to' })
    const span =
      (Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) /
        DAY_MS +
      1
    if (span > MAX_SPAN_DAYS)
      return status(422, { error: `como mucho ${MAX_SPAN_DAYS} días` })
    set.headers['cache-control'] = 'no-store'
    return statsSource(from, to)
  },
)
