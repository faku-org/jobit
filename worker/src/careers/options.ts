import { resolve } from 'node:path'
import { createRenderer } from './render.ts'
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
 *   JOBIT_LLM_URL                  OpenAI-compatible base URL (…/v1) that reads rendered pages
 *   JOBIT_LLM_MODEL                its model; without URL and model JS pages are only flagged
 *   JOBIT_LLM_TOKEN                its API key, if it needs one
 *   JOBIT_RENDER_MAX_PAGES         pages rendered per run (default 40)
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
    renderer: createRenderer({
      llmUrl: env.JOBIT_LLM_URL,
      model: env.JOBIT_LLM_MODEL,
      token: env.JOBIT_LLM_TOKEN,
      maxPages: num(flag(argv, 'max-render') ?? env.JOBIT_RENDER_MAX_PAGES, 40),
    }),
  }
}
