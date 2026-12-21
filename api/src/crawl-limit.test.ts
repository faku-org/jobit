import { describe, expect, test } from 'bun:test'
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

process.env.DB_FILE = ':memory:'
process.env.PUBLIC_ORIGIN = 'https://jobs.test'

const FIXTURES = join(import.meta.dir, '../../data/test-crawl')
mkdirSync(FIXTURES, { recursive: true })
const JOBS_FILE = join(FIXTURES, 'jobs.json')
process.env.JOBS_FILE = JOBS_FILE
writeFileSync(
  JOBS_FILE,
  JSON.stringify({
    scraped_at: '2026-09-01T00:00:00.000Z',
    sources: [],
    count: 0,
    jobs: [],
  }),
)

const { app } = await import('./index.ts')

const GOOGLEBOT =
  'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)'
const BROWSER = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Safari/605.1'

/** Cuenta los 429 de una tanda: el resto es lo que la página haya contestado. */
async function refused(userAgent: string, ip: string, times: number) {
  let count = 0
  for (let i = 0; i < times; i += 1) {
    const response = await app.handle(
      new Request('http://localhost/mercado', {
        headers: { 'user-agent': userAgent, 'x-forwarded-for': ip },
      }),
    )
    if (response.status === 429) count += 1
  }
  return count
}

describe('presupuesto de lectura', () => {
  test('un navegador se corta a las 120 del minuto', async () => {
    expect(await refused(BROWSER, '10.0.0.1', 125)).toBe(5)
  })

  test('el rastreador declarado recorre el tablero sin que lo corten', async () => {
    expect(await refused(GOOGLEBOT, '10.0.0.2', 300)).toBe(0)
  })

  test('los rastreadores de asistentes de IA tampoco se cortan', async () => {
    const agents = [
      'Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; GPTBot/1.2; +https://openai.com/gptbot)',
      'Mozilla/5.0 (compatible; OAI-SearchBot/1.0; +https://openai.com/searchbot)',
      'Mozilla/5.0 (compatible; ChatGPT-User/1.0; +https://openai.com/bot)',
      'Mozilla/5.0 (compatible; ClaudeBot/1.0; +claudebot@anthropic.com)',
      'Mozilla/5.0 (compatible; PerplexityBot/1.0; +https://perplexity.ai/perplexitybot)',
      'Mozilla/5.0 (compatible; GoogleOther)',
      'CCBot/2.0 (https://commoncrawl.org/faq/)',
    ]
    for (const [index, agent] of agents.entries())
      expect(await refused(agent, `10.0.1.${index}`, 130)).toBe(0)
  })

  test('el balde del rastreador también tiene techo', async () => {
    expect(await refused(GOOGLEBOT, '10.0.0.3', 1300)).toBe(100)
  })
})
