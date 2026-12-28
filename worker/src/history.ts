import { mkdir, rename } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import { roleOf } from './roles.ts'
import { type SalarySummary, monthlyPayOf, summarize } from './salary.ts'
import type { Job } from './types.ts'

/**
 * El histórico del mercado: una fila por día con el estado del tablero. El
 * informe de mercado es una foto, y sin serie no hay tendencia que calcular;
 * esto es el insumo.
 *
 * Solo agregados. Una fila trae conteos y cuartiles por puesto, rubro y
 * departamento, y nunca una oferta, una empresa ni nada de una persona.
 *
 * La serie que se publica es la del servidor, y se escribe por dos caminos. El
 * worker anota el día en la máquina donde corre (`recordDay`). Cuando esa
 * máquina no es el servidor, `push` manda su serie junto con las ofertas y la
 * ingesta la une a la que ya está (`mergeDays`), sin borrar ni atrasar un día.
 */
export interface GroupDay {
  count: number
  salary: SalarySummary | null
}

export interface MarketDay {
  /** Día UTC (YYYY-MM-DD) de la corrida: la clave de idempotencia de la fila. */
  day: string
  scraped_at: string
  total: number
  /** Ofertas con un sueldo creíble, de `total`. */
  withSalary: number
  salary: SalarySummary | null
  roles: Record<string, GroupDay>
  categories: Record<string, GroupDay>
  departments: Record<string, GroupDay>
}

const DEFAULT_PATH = resolve(import.meta.dir, '../../data/market-history.jsonl')

export const historyFilePath = (): string =>
  process.env.MARKET_HISTORY_FILE
    ? resolve(process.env.MARKET_HISTORY_FILE)
    : DEFAULT_PATH

const DAY = /^\d{4}-\d{2}-\d{2}$/

/** Días que viajan en cada subida: los mismos seis meses que muestra la web. */
export const UPLOAD_DAYS = 180

/** Lo único de una oferta que entra en la cuenta. */
export type CountedJob = Pick<
  Job,
  'title' | 'category' | 'department' | 'salary'
>

function salaryOf(jobs: CountedJob[]): SalarySummary | null {
  const values: number[] = []
  for (const job of jobs) {
    const pay = monthlyPayOf(job)
    if (pay !== null) values.push(pay)
  }
  return summarize(values)
}

function group(
  jobs: CountedJob[],
  key: (job: CountedJob) => string | null,
): Record<string, GroupDay> {
  const buckets = new Map<string, CountedJob[]>()
  for (const job of jobs) {
    const value = key(job)
    if (!value) continue
    const bucket = buckets.get(value)
    if (bucket) bucket.push(job)
    else buckets.set(value, [job])
  }

  const out: Record<string, GroupDay> = {}
  for (const [value, bucket] of [...buckets.entries()].sort(
    (a, b) => b[1].length - a[1].length,
  )) {
    out[value] = { count: bucket.length, salary: salaryOf(bucket) }
  }
  return out
}

/** La foto del día, sin ninguna referencia a una oferta en particular. */
export function buildMarketDay(
  jobs: CountedJob[],
  scrapedAt: string,
): MarketDay {
  return {
    day: scrapedAt.slice(0, 10),
    scraped_at: scrapedAt,
    total: jobs.length,
    withSalary: jobs.filter((job) => monthlyPayOf(job) !== null).length,
    salary: salaryOf(jobs),
    roles: group(jobs, (job) => roleOf(job.title)?.slug ?? null),
    categories: group(jobs, (job) => job.category || null),
    departments: group(jobs, (job) => job.department),
  }
}

export const serializeDay = (row: MarketDay): string => JSON.stringify(row)

function parseDay(line: string): MarketDay | null {
  try {
    const row = JSON.parse(line) as Partial<MarketDay>
    return typeof row.day === 'string' && DAY.test(row.day)
      ? (row as MarketDay)
      : null
  } catch {
    return null
  }
}

/** La serie en orden cronológico. Sin archivo, o vacío, es una serie vacía. */
export async function readHistory(
  path: string = historyFilePath(),
): Promise<MarketDay[]> {
  const file = Bun.file(path)
  if (!(await file.exists())) return []

  const rows = (await file.text())
    .split('\n')
    .filter((line) => line.trim().length > 0)
    .map(parseDay)
    .filter((row) => row !== null)
  return rows.sort((a, b) => a.day.localeCompare(b.day))
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

const isCount = (value: unknown): value is number =>
  typeof value === 'number' && Number.isInteger(value) && value >= 0

const isAmount = (value: unknown): value is number =>
  typeof value === 'number' && Number.isFinite(value)

/** `undefined` es "no sirve"; `null` es un día sin sueldos, que es válido. */
function salaryFrom(value: unknown): SalarySummary | null | undefined {
  if (value === null) return null
  if (!isRecord(value)) return undefined
  const { count, min, p25, median, p75, max } = value
  if (
    !isCount(count) ||
    !isAmount(min) ||
    !isAmount(p25) ||
    !isAmount(median) ||
    !isAmount(p75) ||
    !isAmount(max)
  ) {
    return undefined
  }
  return { count, min, p25, median, p75, max }
}

function groupsFrom(value: unknown): Record<string, GroupDay> | undefined {
  if (!isRecord(value)) return undefined
  const entries: [string, GroupDay][] = []
  for (const [key, group] of Object.entries(value)) {
    if (!isRecord(group) || !isCount(group.count)) return undefined
    const salary = salaryFrom(group.salary)
    if (salary === undefined) return undefined
    entries.push([key, { count: group.count, salary }])
  }
  return Object.fromEntries(entries)
}

const isInstant = (value: unknown): value is string => {
  if (typeof value !== 'string') return false
  const time = Date.parse(value)
  return !Number.isNaN(time) && new Date(time).toISOString() === value
}

/** Una fila que llega de afuera, o `null` si no tiene la forma de una. Se arma
 * de nuevo campo por campo: lo que no sea un agregado conocido no se guarda. */
export function marketDayFrom(value: unknown): MarketDay | null {
  if (!isRecord(value)) return null
  const { day, scraped_at, total, withSalary } = value
  if (!isInstant(scraped_at) || day !== scraped_at.slice(0, 10)) return null
  if (!isCount(total) || !isCount(withSalary)) return null

  const salary = salaryFrom(value.salary)
  const roles = groupsFrom(value.roles)
  const categories = groupsFrom(value.categories)
  const departments = groupsFrom(value.departments)
  if (salary === undefined || !roles || !categories || !departments) return null

  return {
    day: scraped_at.slice(0, 10),
    scraped_at,
    total,
    withSalary,
    salary,
    roles,
    categories,
    departments,
  }
}

/**
 * Reescribe el archivo entero al lado y renombra, igual que la ingesta: un
 * lector que cae en el medio ve el archivo viejo o el nuevo, nunca uno cortado.
 */
async function writeHistory(rows: MarketDay[], path: string): Promise<void> {
  const sorted = [...rows].sort((a, b) => a.day.localeCompare(b.day))
  await mkdir(dirname(path), { recursive: true })
  const temp = `${path}.tmp`
  await Bun.write(temp, `${sorted.map(serializeDay).join('\n')}\n`)
  await rename(temp, path)
}

/**
 * Guarda la fila del día. Si ya había una para ese día la reemplaza: dos
 * scrapeos el mismo día (el timer corre cada seis horas) dejan una sola fila, y
 * la que queda es la última, la que mejor dice cómo cerró el día.
 */
export async function recordDay(
  row: MarketDay,
  path: string = historyFilePath(),
): Promise<void> {
  const rows = (await readHistory(path)).filter(
    (existing) => existing.day !== row.day,
  )
  await writeHistory([...rows, row], path)
}

/**
 * Une una serie de otra máquina a la que ya está, y devuelve cuántos días
 * cambiaron. Un día que falta se agrega; uno que está solo se reemplaza por una
 * corrida posterior de ese mismo día. Lo que la otra serie no trae se queda como
 * estaba, así que una copia vieja o incompleta no puede recortar la historia.
 */
export async function mergeDays(
  incoming: MarketDay[],
  path: string = historyFilePath(),
): Promise<number> {
  const days = new Map((await readHistory(path)).map((row) => [row.day, row]))
  const changed = new Set<string>()
  for (const row of incoming) {
    const existing = days.get(row.day)
    if (existing && existing.scraped_at >= row.scraped_at) continue
    days.set(row.day, row)
    changed.add(row.day)
  }
  if (changed.size > 0) await writeHistory([...days.values()], path)
  return changed.size
}
