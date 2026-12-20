import { resolve } from 'node:path'
import { DetailCache } from './cache.ts'
import {
  dropClosed,
  ExternalCache,
  externalCheckEnabled,
  httpChecker,
} from './closed.ts'
import { attachContactEmail } from './contact-email.ts'
import { dedupe } from './dedupe.ts'
import {
  attachGeo,
  chooseProvider,
  DEFAULT_GEO_BUDGET,
  GeoCache,
} from './geo.ts'
import { proxyDescription } from './http.ts'
import { buildMarketDay, historyFilePath, recordDay } from './history.ts'
import { keepIfEmpty } from './keep.ts'
import { toJob } from './normalize.ts'
import { buscojobs } from './sources/buscojobs.ts'
import { computrabajo } from './sources/computrabajo.ts'
import { empleo } from './sources/empleo.ts'
import { jsearch, jsearchEnabled } from './sources/jsearch.ts'
import { sitioPropio, sitioPropioEnabled } from './sources/sitio-propio.ts'
import { treg, tregEnabled } from './sources/treg.ts'
import { uruguayconcursa } from './sources/uruguayconcursa.ts'
import type { Job, JobStub, JobsFile, Source } from './types.ts'

const OUTPUT_PATH = resolve(import.meta.dir, '../output/jobs.json')
/** treg.to solo entra si hay config en el entorno (JOBIT_TREG_*): apagada por defecto. */
const SOURCES: Source[] = [
  buscojobs,
  uruguayconcursa,
  empleo,
  computrabajo,
  ...(tregEnabled() ? [treg] : []),
  /** JSearch (RapidAPI): solo con `JOBIT_RAPID_TOKEN` en el entorno. */
  ...(jsearchEnabled() ? [jsearch] : []),
  /** Páginas de empleo propias de las empresas: solo con JOBIT_CAREERS=1. */
  ...(sitioPropioEnabled() ? [sitioPropio] : []),
]

const DETAIL_CONCURRENCY = 3

interface Options {
  /** Skip detail requests entirely and rely on whatever is cached. */
  listOnly: boolean
  /** Cap on detail requests per run, so a first run can be split in chunks. */
  maxDetails: number
}

function parseArgs(argv: string[]): Options {
  const maxArg = argv.find((arg) => arg.startsWith('--max-details='))
  return {
    listOnly: argv.includes('--list-only'),
    maxDetails: maxArg ? Number(maxArg.split('=')[1]) : Infinity,
  }
}

const log = (message: string): void => console.log(message)

async function enrich(
  source: Source,
  stubs: JobStub[],
  cache: DetailCache,
  options: Options,
): Promise<Job[]> {
  const pending = stubs.filter((stub) => !cache.get(source.id, stub.source_id))
  const budget = Math.min(
    pending.length,
    options.listOnly ? 0 : options.maxDetails,
  )

  if (budget > 0) {
    log(`  ${pending.length} ofertas nuevas, se piden ${budget} detalles`)

    const queue = pending.slice(0, budget)
    let index = 0
    let done = 0

    const workers = Array.from({ length: DETAIL_CONCURRENCY }, async () => {
      while (index < queue.length) {
        const stub = queue[index++]
        if (!stub) break
        const raw = await source.fetchDetail(stub)
        if (raw) cache.set(source.id, stub.source_id, raw)
        done++
        if (done % 50 === 0) {
          log(`    ${done}/${queue.length} detalles`)
          await cache.save()
        }
      }
    })

    await Promise.all(workers)
    await cache.save()
  } else if (pending.length > 0) {
    log(
      `  ${pending.length} ofertas sin detalle (se usan los datos del listado)`,
    )
  }

  return stubs.map((stub) => {
    const raw = cache.get(source.id, stub.source_id)
    return toJob(stub, raw === undefined ? null : source.parseDetail(raw))
  })
}

async function readPrevious(): Promise<Job[] | undefined> {
  try {
    const file = (await Bun.file(OUTPUT_PATH).json()) as JobsFile
    return Array.isArray(file.jobs) ? file.jobs : undefined
  } catch {
    return undefined
  }
}

/** El worker solo avisa por acá cuando BuscoJobs vino fresco: es el canario de
 * que la salida (el egress de la PC o el proxy) sigue viva. Si deja de llegar,
 * un monitor externo avisa. Uruguay Concursa no lo dispara a propósito, porque
 * esa fuente no bloquea y no dice nada de la otra. */
const HEARTBEAT_URL = (process.env.JOBIT_HEARTBEAT_URL ?? '').trim()

async function heartbeat(total: number): Promise<void> {
  if (!HEARTBEAT_URL) return

  const separator = HEARTBEAT_URL.includes('?') ? '&' : '?'
  try {
    await fetch(`${HEARTBEAT_URL}${separator}total=${total}`)
    log('heartbeat enviado (BuscoJobs fresco)')
  } catch (cause) {
    console.warn(`no se pudo mandar el heartbeat: ${String(cause)}`)
  }
}

/** El histórico es un extra: si no se puede escribir (el sandbox del servicio
 * no deja, el disco está lleno) el scrapeo igual terminó, y no se rompe por eso. */
async function saveHistory(jobs: Job[], scrapedAt: string): Promise<void> {
  if (jobs.length === 0) return
  try {
    await recordDay(buildMarketDay(jobs, scrapedAt))
    log(`histórico de mercado actualizado: ${historyFilePath()}`)
  } catch (cause) {
    console.warn(`no se pudo guardar el histórico de mercado: ${String(cause)}`)
  }
}

/** Saca las ofertas que la empresa ya cerró en su página de postulación. */
async function withoutClosed(jobs: Job[], cache: DetailCache): Promise<Job[]> {
  if (!externalCheckEnabled()) return jobs
  const bySource = new Map(SOURCES.map((source) => [source.id, source]))
  const external = await ExternalCache.load()
  const { kept, closed, checked } = await dropClosed(
    jobs,
    (job) =>
      bySource
        .get(job.source)
        ?.externalApplyUrl?.(cache.get(job.source, job.source_id)) ?? null,
    external,
    httpChecker(),
  )
  await external.save()
  log(
    `
enlaces externos: ${checked} revisados, ${closed.length} ofertas cerradas en la empresa`,
  )
  for (const job of closed) log(`  - ${job.title} (${job.apply_url})`)
  return kept
}

/** Ubicación de cada oferta (Google Places). Es un extra: si falla, el feed sale igual. */
async function withGeo(jobs: Job[]): Promise<void> {
  const budget = Number(process.env.JOBIT_GEO_MAX ?? DEFAULT_GEO_BUDGET)
  try {
    const provider = chooseProvider(process.env)
    const { resolved, requests, deferred } = await attachGeo(jobs, {
      provider,
      // Las coordenadas de prueba son inventadas: no se guardan en la caché
      // que después leería una corrida real.
      cache: provider?.name === 'fixture' ? GeoCache.memory() : undefined,
      budget: Number.isFinite(budget) ? budget : DEFAULT_GEO_BUDGET,
    })
    const who = provider?.name === 'fixture' ? 'de prueba' : 'a Google'
    log(
      `
ubicaciones: ${resolved}/${jobs.length} ofertas, ${requests} consultas ${who}` +
        (deferred > 0 ? `, ${deferred} quedan para la próxima corrida` : ''),
    )
  } catch (cause) {
    console.warn(`no se pudo resolver la ubicación: ${String(cause)}`)
  }
}

/** Correo de contacto desde el sitio de la empresa. Extra fail-soft, como la geo. */
async function withContact(jobs: Job[]): Promise<void> {
  try {
    const { updated, requests, deferred } = await attachContactEmail(jobs)
    log(
      `
correos de contacto: ${updated} ofertas con correo nuevo, ${requests} sitios consultados` +
        (deferred > 0 ? `, ${deferred} quedan para la próxima corrida` : ''),
    )
  } catch (cause) {
    console.warn(`no se pudieron buscar correos de contacto: ${String(cause)}`)
  }
}

async function run(): Promise<void> {
  const options = parseArgs(Bun.argv.slice(2))
  const startedAt = Date.now()
  const cache = await DetailCache.load()
  const previous = await readPrevious()
  log(`cache: ${cache.size} detalles`)
  log(`salida: ${proxyDescription()}`)

  const jobs: Job[] = []
  const liveKeys = new Set<string>()
  /** Las fuentes que trajeron algo en esta corrida, en vez de conservarse. */
  const fresh = new Set<string>()

  for (const source of SOURCES) {
    log(`\n[${source.id}] recolectando listados`)
    let stubs: JobStub[] = []
    try {
      stubs = await source.collect(log)
    } catch (cause) {
      log(`[${source.id}] falló la recolección: ${String(cause)}`)
    }
    log(`[${source.id}] ${stubs.length} ofertas listadas`)

    const kept = keepIfEmpty(source.id, stubs.length, previous)
    if (kept) {
      log(`[${source.id}] se conservan ${kept.length} de la corrida anterior`)
      for (const job of kept) liveKeys.add(`${job.source}:${job.source_id}`)
      jobs.push(...kept)
      continue
    }

    fresh.add(source.id)
    for (const stub of stubs) liveKeys.add(`${source.id}:${stub.source_id}`)
    jobs.push(...(await enrich(source, stubs, cache, options)))
  }

  const open = await withoutClosed(jobs, cache)

  const removed = cache.prune(liveKeys)
  if (removed > 0) log(`\ncache: ${removed} entradas vencidas eliminadas`)
  await cache.save()

  const merged = dedupe(open).sort((a, b) =>
    b.date_posted.localeCompare(a.date_posted),
  )

  await withGeo(merged)
  await withContact(merged)

  const payload: JobsFile = {
    scraped_at: new Date().toISOString(),
    sources: SOURCES.map((source) => source.id),
    count: merged.length,
    jobs: merged,
  }

  await Bun.write(OUTPUT_PATH, `${JSON.stringify(payload, null, 2)}\n`)
  await saveHistory(merged, payload.scraped_at)

  if (fresh.has('buscojobs')) await heartbeat(merged.length)
  else log('\nBuscoJobs no vino fresco: no se manda heartbeat')

  const withDescription = merged.filter(
    (job) => job.description.length > 0,
  ).length
  const firstJob = merged.filter((job) => job.no_experience).length
  const seconds = Math.round((Date.now() - startedAt) / 1000)

  log(
    `\n${merged.length} ofertas escritas en ${OUTPUT_PATH}` +
      `\n  ${withDescription} con descripción, ${firstJob} sin experiencia requerida` +
      `\n  ${open.length - merged.length} duplicadas fusionadas, ${seconds}s`,
  )
}

await run()
