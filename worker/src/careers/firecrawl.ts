import { shortHash, isoDate } from './text.ts'
import type { Ctx } from './http.ts'
import type { FoundOffer } from './types.ts'

const ENDPOINT = 'https://api.firecrawl.dev/v2/scrape'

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
  'Return an empty list if there are no open positions (institutional page, "no hay ' +
  'búsquedas abiertas", only a spontaneous-application form). Never invent offers.'

export interface FirecrawlBudget {
  apiKey: string
  /** Estimated USD per extraction call; Firecrawl bills credits, not dollars. */
  costPerCallUsd: number
  maxUsd: number
  spentUsd: number
  calls: number
  /** Set on 402/429: no more calls this run. */
  disabled: boolean
}

export function createBudget(
  apiKey: string | undefined,
  maxUsd: number,
  costPerCallUsd: number,
): FirecrawlBudget | null {
  const key = (apiKey ?? '').trim()
  if (!key || !(maxUsd > 0)) return null
  return {
    apiKey: key,
    costPerCallUsd,
    maxUsd,
    spentUsd: 0,
    calls: 0,
    disabled: false,
  }
}

export const canSpend = (
  budget: FirecrawlBudget | null,
): budget is FirecrawlBudget =>
  budget !== null &&
  !budget.disabled &&
  budget.spentUsd + budget.costPerCallUsd <= budget.maxUsd

type Row = Record<string, unknown>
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
  budget.spentUsd += budget.costPerCallUsd
  budget.calls++
  const response = await ctx.fetch(ENDPOINT, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${budget.apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      url: pageUrl,
      formats: [{ type: 'json', schema: SCHEMA, prompt: PROMPT }],
      onlyMainContent: true,
    }),
    signal: AbortSignal.timeout(Math.max(ctx.timeoutMs, 60_000)),
  })
  if (response.status === 402 || response.status === 429) {
    budget.disabled = true
    throw new Error(`Firecrawl HTTP ${response.status}: disabled for this run`)
  }
  if (!response.ok) throw new Error(`Firecrawl HTTP ${response.status}`)

  const body = (await response.json()) as {
    data?: { json?: { offers?: unknown } }
  }
  const list = body.data?.json?.offers
  if (!Array.isArray(list)) return []

  const offers: FoundOffer[] = []
  for (const row of list as Row[]) {
    if (typeof row !== 'object' || row === null) continue
    const title = text(row, 'title')
    if (!title) continue
    const url = text(row, 'apply_url') || pageUrl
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
