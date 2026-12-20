import { resolve } from 'node:path'
import { createBudget } from './firecrawl.ts'
import type { ScrapeOptions } from './scrape.ts'

type Env = Record<string, string | undefined>

const OUTPUT = resolve(import.meta.dir, '../../output')

const num = (value: string | undefined, fallback: number): number => {
  const n = Number((value ?? '').trim())
  return value !== undefined &&
    value.trim() !== '' &&
    Number.isFinite(n) &&
    n >= 0
    ? n
    : fallback
}

/** `--name value` from argv, else the env var, else undefined. */
const flag = (argv: string[], name: string): string | undefined => {
  const index = argv.indexOf(`--${name}`)
  return index >= 0 ? argv[index + 1] : undefined
}

/**
 * Settings from flags and env:
 *   JOBIT_CAREERS_MAX_PAGES        pages read per run (default 60)
 *   JOBIT_FIRECRAWL_TOKEN          enables Firecrawl (FIRECRAWL_API_KEY still works); without it JS pages are only flagged
 *   JOBIT_FIRECRAWL_MAX_USD        USD cap per run (default 0.5)
 *   JOBIT_FIRECRAWL_USD_PER_CREDIT USD per Firecrawl credit (default 0.005; a JSON extraction is 5 credits)
 */
export function readOptions(
  env: Env = process.env,
  argv: string[] = [],
): ScrapeOptions {
  return {
    pagesPath: resolve(flag(argv, 'pages') ?? `${OUTPUT}/careers-pages.json`),
    statePath: resolve(flag(argv, 'state') ?? `${OUTPUT}/careers-state.json`),
    maxPages: num(flag(argv, 'max-pages') ?? env.JOBIT_CAREERS_MAX_PAGES, 60),
    concurrency: 3,
    recheckOkHours: 12,
    recheckEmptyHours: 72,
    maxFailures: 3,
    force: argv.includes('--force'),
    only: flag(argv, 'only') ?? null,
    status: (flag(argv, 'status') as ScrapeOptions['status']) ?? null,
    firecrawl: createBudget(
      env.JOBIT_FIRECRAWL_TOKEN ?? env.FIRECRAWL_API_KEY,
      num(flag(argv, 'max-firecrawl-usd') ?? env.JOBIT_FIRECRAWL_MAX_USD, 0.5),
      num(env.JOBIT_FIRECRAWL_USD_PER_CREDIT, 0.005),
    ),
  }
}
