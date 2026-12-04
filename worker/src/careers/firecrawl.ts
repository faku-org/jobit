import type { Ctx } from './http.ts'
import { isoDate, shortHash } from './text.ts'
import type { FoundOffer } from './types.ts'

const ENDPOINT = 'https://api.firecrawl.dev/v2/scrape'

/** Plan limit seen live: 12 requests/min. Calls are spaced to stay under it. */
const MIN_GAP_MS = 5500
const MAX_RATE_LIMIT_RETRIES = 3

const SCHEMA = {
  type: 'object',
  properties: {
    offers: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          title: { type: 'string' },
          company: { type: 'string' },
          location: { type: 'string' },
          apply_url: { type: 'string' },
          date_posted: { type: 'string' },
          description: { type: 'string' },
          area: { type: 'string' },
        },
        required: ['title'],
      },
    },
  },
  required: ['offers'],
}

const PROMPT =
  'List the job openings this company currently offers on this page: title, company, ' +
  'location, link to apply or read the posting, publication date, description and area. ' +
  'Only include openings that are literally on the page. Return an empty list if there are ' +
  'no open positions (institutional page, "no hay búsquedas abiertas", only a ' +
  'spontaneous-application form). Never invent offers or links.'

export interface FirecrawlBudget {
  apiKey: string
  /** USD per credit: the API reports credits, not dollars, and the plan sets the price. */
  usdPerCredit: number
  /** Fallback when a response does not report `creditsUsed` (a JSON extraction is 5). */
  creditsPerCall: number
  maxUsd: number
  spentUsd: number
  credits: number
  calls: number
  /** Set on 402 or a persistent 429: no more calls this run. */
  disabled: boolean
  /** Serializes calls so the rate limit holds whatever the page concurrency. */
  gate: Promise<void>
  lastCallAt: number
}

export function createBudget(
  apiKey: string | undefined,
  maxUsd: number,
  usdPerCredit: number,
  creditsPerCall = 5,
): FirecrawlBudget | null {
  const key = (apiKey ?? '').trim()
  if (!key || !(maxUsd > 0)) return null
  return {
    apiKey: key,
    usdPerCredit,
    creditsPerCall,
    maxUsd,
    spentUsd: 0,
    credits: 0,
    calls: 0,
    disabled: false,
    gate: Promise.resolve(),
    lastCallAt: 0,
  }
}

export const canSpend = (
  budget: FirecrawlBudget | null,
): budget is FirecrawlBudget =>
  budget !== null &&
  !budget.disabled &&
  budget.spentUsd + budget.creditsPerCall * budget.usdPerCredit <= budget.maxUsd

/** Runs `task` after every earlier call and at least MIN_GAP_MS after the last one. */
async function paced<T>(
  budget: FirecrawlBudget,
  ctx: Ctx,
  task: () => Promise<T>,
): Promise<T> {
  const turn = budget.gate.then(async () => {
    const wait = budget.lastCallAt + MIN_GAP_MS - Date.now()
    if (wait > 0 && budget.lastCallAt > 0) await ctx.sleep(wait)
    try {
      return await task()
    } finally {
      budget.lastCallAt = Date.now()
    }
  })
  budget.gate = turn.then(
    () => undefined,
    () => undefined,
  )
  return turn
}

type Row = Record<string, unknown>

/**
 * The link to apply, resolved against the page. Only http(s) links count: the
 * extractor sometimes returns `mailto:` or `tel:`, which the UI cannot open as a
 * posting; those fall back to the careers page itself.
 */
export function applyUrl(value: string, pageUrl: string): string {
  try {
    const url = new URL(value, pageUrl)
    return url.protocol === 'http:' || url.protocol === 'https:'
      ? url.toString()
      : pageUrl
  } catch {
    return pageUrl
  }
}
const text = (row: Row, key: string): string => {
  const value = row[key]
  return typeof value === 'string' ? value.trim() : ''
}

/** Maps Firecrawl's JSON extraction onto offers. Throws on HTTP errors (not on empty lists). */
export async function extractWithFirecrawl(
  budget: FirecrawlBudget,
  pageUrl: string,
  ctx: Ctx,
): Promise<FoundOffer[]> {
  const request = JSON.stringify({
    url: pageUrl,
    formats: [{ type: 'json', schema: SCHEMA, prompt: PROMPT }],
    onlyMainContent: true,
  })

  let response!: Response
  for (let attempt = 0; ; attempt++) {
    response = await paced(budget, ctx, () =>
      ctx.fetch(ENDPOINT, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${budget.apiKey}`,
          'Content-Type': 'application/json',
        },
        body: request,
        signal: AbortSignal.timeout(Math.max(ctx.timeoutMs, 90_000)),
      }),
    )
    if (response.status === 402) {
      budget.disabled = true
      throw new Error(
        'Firecrawl HTTP 402: sin créditos, se apaga en esta corrida',
      )
    }
    if (response.status === 429) {
      // A rate-limited request is not billed: wait what the API asks and retry.
      if (attempt >= MAX_RATE_LIMIT_RETRIES) {
        budget.disabled = true
        throw new Error(
          'Firecrawl HTTP 429 persistente: se apaga en esta corrida',
        )
      }
      const retryAfter = Number(response.headers.get('retry-after'))
      const seconds =
        Number.isFinite(retryAfter) && retryAfter > 0 ? retryAfter : 15
      await ctx.sleep(seconds * 1000)
      continue
    }
    if (response.status >= 500 && attempt < 1) {
      await ctx.sleep(3000)
      continue
    }
    break
  }

  budget.calls++
  if (!response.ok) {
    budget.credits += budget.creditsPerCall
    budget.spentUsd += budget.creditsPerCall * budget.usdPerCredit
    throw new Error(`Firecrawl HTTP ${response.status}`)
  }

  const body = (await response.json()) as {
    data?: { json?: { offers?: unknown }; metadata?: { creditsUsed?: number } }
  }
  const credits = body.data?.metadata?.creditsUsed ?? budget.creditsPerCall
  budget.credits += credits
  budget.spentUsd += credits * budget.usdPerCredit

  const list = body.data?.json?.offers
  if (!Array.isArray(list)) return []

  const offers: FoundOffer[] = []
  for (const row of list as Row[]) {
    if (typeof row !== 'object' || row === null) continue
    const title = text(row, 'title')
    if (!title) continue
    const url = applyUrl(text(row, 'apply_url'), pageUrl)
    const location = text(row, 'location')
    offers.push({
      id: shortHash(`${url}|${title}|${location}`),
      title,
      company: text(row, 'company') || null,
      location,
      url,
      date: isoDate(text(row, 'date_posted')),
      description: text(row, 'description'),
      area: text(row, 'area') || null,
      remote: /remot|teletrabajo/i.test(location) ? 'remote' : null,
    })
  }
  return offers
}
