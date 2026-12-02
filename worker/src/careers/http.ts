import { isAllowed, parseRobots } from './robots.ts'

export const USER_AGENT = 'JobItBot/1.0'

export interface Ctx {
  fetch: typeof fetch
  log: (message: string) => void
  now: () => Date
  sleep: (ms: number) => Promise<void>
  timeoutMs: number
  /** Minimum gap between two requests to the same host. */
  hostDelayMs: number
  lastHit: Map<string, number>
  robots: Map<string, ReturnType<typeof parseRobots>>
}

export function createCtx(overrides: Partial<Ctx> = {}): Ctx {
  return {
    fetch,
    log: () => {},
    now: () => new Date(),
    sleep: (ms) => new Promise((resolve) => setTimeout(resolve, ms)),
    timeoutMs: 15_000,
    hostDelayMs: 1000,
    lastHit: new Map(),
    robots: new Map(),
    ...overrides,
  }
}

/** Polite request: honest UA, per-host spacing, timeout. Throws on network errors. */
export async function http(
  ctx: Ctx,
  url: string,
  init: {
    headers?: Record<string, string>
    method?: string
    body?: string
  } = {},
): Promise<Response> {
  const host = new URL(url).host
  const wait = (ctx.lastHit.get(host) ?? 0) + ctx.hostDelayMs - Date.now()
  // Reserve the slot before sleeping so concurrent callers queue behind it.
  ctx.lastHit.set(host, Date.now() + Math.max(wait, 0))
  if (wait > 0) await ctx.sleep(wait)
  return ctx.fetch(url, {
    method: init.method ?? 'GET',
    headers: {
      'User-Agent': USER_AGENT,
      'Accept-Language': 'es-UY,es;q=0.9,en;q=0.5',
      ...init.headers,
    },
    body: init.body,
    signal: AbortSignal.timeout(ctx.timeoutMs),
  })
}

export async function getJson(ctx: Ctx, url: string): Promise<unknown> {
  const response = await http(ctx, url, {
    headers: { Accept: 'application/json' },
  })
  if (!response.ok)
    throw new Error(`HTTP ${response.status} ${new URL(url).host}`)
  return response.json()
}

export async function getText(ctx: Ctx, url: string): Promise<string> {
  const response = await http(ctx, url, {
    headers: { Accept: 'text/html,*/*' },
  })
  if (!response.ok)
    throw new Error(`HTTP ${response.status} ${new URL(url).host}`)
  return response.text()
}

/** robots.txt per origin, cached for the run. Missing or unreadable means allowed. */
export async function robotsAllows(ctx: Ctx, url: string): Promise<boolean> {
  const target = new URL(url)
  let rules = ctx.robots.get(target.origin)
  if (!rules) {
    rules = []
    try {
      const response = await http(ctx, `${target.origin}/robots.txt`)
      if (response.ok) {
        rules = parseRobots(
          (await response.text()).slice(0, 500_000),
          USER_AGENT,
        )
      }
    } catch {
      // unreachable robots.txt: treat as no restrictions
    }
    ctx.robots.set(target.origin, rules)
  }
  return isAllowed(rules, target.pathname + target.search)
}
