import { mkdir } from 'node:fs/promises'
import { dirname } from 'node:path'
import type { CareersFile, CareersPage } from '../discovery/exa-careers.ts'
import { isUruguay } from '../sources/treg.ts'
import { adapterFor, fetchAtsOffers } from './ats.ts'
import {
  canSpend,
  extractWithFirecrawl,
  type FirecrawlBudget,
} from './firecrawl.ts'
import { extractJsonLd, looksJsRendered } from './generic.ts'
import { createCtx, getText, robotsAllows, type Ctx } from './http.ts'
import type {
  FoundOffer,
  PageOutcome,
  PageState,
  PageStatus,
  RawOffer,
  StateFile,
} from './types.ts'

export interface ScrapeOptions {
  pagesPath: string
  statePath: string
  /** Pages fetched per run; the rest wait for the next one. */
  maxPages: number
  concurrency: number
  /** Hours before a page that gave offers is read again. */
  recheckOkHours: number
  /** Hours before a page that had none (or failed) is read again. */
  recheckEmptyHours: number
  /** Consecutive failed runs before a page's offers expire. */
  maxFailures: number
  /** Ignore the recheck windows. */
  force: boolean
  /** Only keys containing this text (debugging). */
  only: string | null
  /** Only pages whose last state has this status (e.g. unstructured). */
  status: PageStatus | null
  firecrawl: FirecrawlBudget | null
}

export interface ScrapeReport {
  checked: number
  skipped: number
  byStatus: Partial<Record<PageStatus, number>>
  byStrategy: Record<string, number>
  offers: number
  firecrawlCalls: number
  firecrawlUsd: number
  rows: {
    key: string
    status: PageStatus
    strategy: string | null
    offers: number
    error: string | null
  }[]
}

const HOUR = 3_600_000

/** Offers kept from a page: Uruguay by location, or no location on a .uy site. */
export function inUruguay(offer: FoundOffer, key: string): boolean {
  if (offer.location.trim()) return isUruguay(offer.location)
  return /\.uy(\/|$)/.test(key)
}

/** One page, one strategy cascade: ATS API, then plain HTML, then Firecrawl. */
export async function scrapePage(
  page: Pick<CareersPage, 'domain' | 'url'>,
  ctx: Ctx,
  firecrawl: FirecrawlBudget | null,
): Promise<PageOutcome> {
  const key = page.domain
  const fail = (error: unknown): PageOutcome => ({
    status: 'error',
    strategy: null,
    offers: [],
    error: error instanceof Error ? error.message : String(error),
  })

  if (adapterFor(key)) {
    try {
      const result = await fetchAtsOffers(key, ctx)
      if (result) {
        return {
          status: result.offers.length > 0 ? 'ok' : 'no-offers',
          strategy: result.strategy,
          offers: result.offers,
          error: null,
        }
      }
    } catch (error) {
      return fail(error)
    }
  }

  // Own site: plain HTML first, honoring robots.txt.
  let html: string
  try {
    if (!(await robotsAllows(ctx, page.url))) {
      return {
        status: 'blocked-robots',
        strategy: null,
        offers: [],
        error: null,
      }
    }
    html = await getText(ctx, page.url)
  } catch (error) {
    return fail(error)
  }

  const structured = extractJsonLd(html, page.url, ctx.now()).filter((offer) =>
    inUruguay(offer, key),
  )
  if (structured.length > 0) {
    return { status: 'ok', strategy: 'jsonld', offers: structured, error: null }
  }

  // The HTML carries no offers. Only Firecrawl can tell "empty" from "hidden".
  const rendered = looksJsRendered(html)
  if (!canSpend(firecrawl)) {
    return {
      status: rendered ? 'needs-render' : 'unstructured',
      strategy: null,
      offers: [],
      error: null,
    }
  }
  try {
    const found = (await extractWithFirecrawl(firecrawl, page.url, ctx)).filter(
      (offer) => inUruguay(offer, key),
    )
    return {
      status: found.length > 0 ? 'ok' : 'no-offers',
      strategy: 'firecrawl',
      offers: found,
      error: null,
    }
  } catch (error) {
    return fail(error)
  }
}

/** Folds a fresh outcome into the page's previous state (expiry lives here). */
export function applyOutcome(
  previous: PageState | undefined,
  page: Pick<CareersPage, 'domain' | 'url' | 'company'>,
  outcome: PageOutcome,
  nowIso: string,
  maxFailures: number,
): PageState {
  const base = {
    key: page.domain,
    url: page.url,
    company: page.company,
    checked_at: nowIso,
    strategy: outcome.strategy,
    error: outcome.error,
  }

  // A page that could not be read is not a page without offers: keep what we
  // had for a few runs so one bad night does not wipe the board.
  const unread =
    outcome.status === 'error' ||
    outcome.status === 'blocked-robots' ||
    // without Firecrawl these pages cannot be read, which is not the same as empty
    outcome.status === 'unstructured' ||
    outcome.status === 'needs-render'
  if (unread) {
    const failures = (previous?.failures ?? 0) + 1
    return {
      ...base,
      status: outcome.status,
      strategy: previous?.strategy ?? null,
      failures,
      offers: failures < maxFailures ? (previous?.offers ?? []) : [],
    }
  }

  const seen = new Map(
    (previous?.offers ?? []).map((o) => [o.id, o.first_seen]),
  )
  const offers: RawOffer[] = outcome.offers.map((offer) => ({
    ...offer,
    first_seen: seen.get(offer.id) ?? nowIso,
  }))
  return { ...base, status: outcome.status, failures: 0, offers }
}

/** Pages worth reading now: never read first, then the stalest. */
export function selectDue(
  pages: CareersPage[],
  state: Record<string, PageState>,
  options: Pick<
    ScrapeOptions,
    | 'recheckOkHours'
    | 'recheckEmptyHours'
    | 'maxPages'
    | 'force'
    | 'only'
    | 'status'
  >,
  now: Date,
): CareersPage[] {
  const due = pages.filter((page) => {
    if (options.only && !page.domain.includes(options.only)) return false
    if (options.status && state[page.domain]?.status !== options.status)
      return false
    const known = state[page.domain]
    if (!known || options.force) return true
    const hours =
      known.status === 'ok' ? options.recheckOkHours : options.recheckEmptyHours
    return now.getTime() - new Date(known.checked_at).getTime() >= hours * HOUR
  })
  const age = (page: CareersPage): number =>
    state[page.domain] ? new Date(state[page.domain]!.checked_at).getTime() : 0
  return due.sort((a, b) => age(a) - age(b)).slice(0, options.maxPages)
}

export async function readState(path: string): Promise<StateFile> {
  const file = Bun.file(path)
  if (await file.exists()) {
    try {
      const data = (await file.json()) as StateFile
      if (data && typeof data.pages === 'object') return data
    } catch {
      // unreadable state: start over, the pages file is the source of truth
    }
  }
  return { updated_at: new Date(0).toISOString(), pages: {} }
}

export async function writeState(
  path: string,
  state: StateFile,
): Promise<void> {
  await mkdir(dirname(path), { recursive: true })
  await Bun.write(path, `${JSON.stringify(state, null, 2)}\n`)
}

async function readPages(path: string): Promise<CareersPage[]> {
  const file = Bun.file(path)
  if (!(await file.exists())) return []
  const data = (await file.json()) as CareersFile
  return Array.isArray(data.pages) ? data.pages : []
}

/**
 * Reads the due pages, updates the per-domain state and returns it. A page that
 * is no longer in careers-pages.json drops out of the state, and so do its offers.
 */
export async function scrapeCareers(
  options: ScrapeOptions,
  ctx: Ctx = createCtx(),
): Promise<{ state: StateFile; report: ScrapeReport }> {
  const pages = await readPages(options.pagesPath)
  const stored = await readState(options.statePath)
  const state: StateFile = {
    updated_at: ctx.now().toISOString(),
    pages: Object.fromEntries(
      Object.entries(stored.pages).filter(([key]) =>
        pages.some((p) => p.domain === key),
      ),
    ),
  }

  const due = selectDue(pages, state.pages, options, ctx.now())
  const report: ScrapeReport = {
    checked: due.length,
    skipped: pages.length - due.length,
    byStatus: {},
    byStrategy: {},
    offers: 0,
    firecrawlCalls: 0,
    firecrawlUsd: 0,
    rows: [],
  }
  ctx.log(`careers: ${due.length} páginas a leer, ${report.skipped} al día`)

  let next = 0
  const worker = async (): Promise<void> => {
    while (next < due.length) {
      const page = due[next++]
      if (!page) break
      let outcome: PageOutcome
      try {
        outcome = await scrapePage(page, ctx, options.firecrawl)
      } catch (error) {
        // scrapePage should not throw; an unexpected bug must not stop the run
        outcome = {
          status: 'error',
          strategy: null,
          offers: [],
          error: error instanceof Error ? error.message : String(error),
        }
      }
      const updated = applyOutcome(
        state.pages[page.domain],
        page,
        outcome,
        ctx.now().toISOString(),
        options.maxFailures,
      )
      state.pages[page.domain] = updated
      report.rows.push({
        key: page.domain,
        status: outcome.status,
        strategy: outcome.strategy,
        offers: outcome.offers.length,
        error: outcome.error,
      })
      ctx.log(
        `  ${page.domain}: ${outcome.status}${outcome.strategy ? ` (${outcome.strategy})` : ''}` +
          `, ${outcome.offers.length} ofertas${outcome.error ? `, ${outcome.error}` : ''}`,
      )
    }
  }
  await Promise.all(
    Array.from({ length: Math.max(1, options.concurrency) }, worker),
  )

  for (const row of report.rows) {
    report.byStatus[row.status] = (report.byStatus[row.status] ?? 0) + 1
    if (row.strategy)
      report.byStrategy[row.strategy] =
        (report.byStrategy[row.strategy] ?? 0) + 1
  }
  report.offers = Object.values(state.pages).reduce(
    (n, p) => n + p.offers.length,
    0,
  )
  report.firecrawlCalls = options.firecrawl?.calls ?? 0
  report.firecrawlUsd = options.firecrawl?.spentUsd ?? 0

  await writeState(options.statePath, state)
  return { state, report }
}
