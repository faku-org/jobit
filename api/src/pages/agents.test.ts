import { describe, expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { agentsPageHtml } from './agents.ts'

process.env.PUBLIC_ORIGIN = 'https://jobs.test'

describe('/agentes', () => {
  test('publica el endpoint oficial del MCP, sus herramientas y cómo conectarse', () => {
    const html = agentsPageHtml()
    expect(html).toContain('<h1>Servidor MCP de JobIt</h1>')
    expect(html).toContain('https://jobs.test/mcp')
    expect(html).toContain('https://jobs.wefaber.net/mcp')
    expect(html).toContain('Streamable HTTP')
    expect(html).toContain('search_jobs')
    expect(html).toContain('get_job')
    expect(html).toContain('market_overview')
    expect(html).toContain('list_filters')
    expect(html).toContain('claude mcp add --transport http jobit')
    expect(html).toContain('"@type":"FAQPage"')
    expect(html).toContain('rel="canonical" href="https://jobs.test/agentes"')
  })

  test('desambigua Findjobit del MCP oficial de JobIt', () => {
    const html = agentsPageHtml()
    expect(html).toContain('findjobit.com')
    expect(html).toContain('Findjobit')
  })

  test('llms.txt y llms-full.txt mencionan el MCP, las herramientas y findjobit', () => {
    for (const file of ['llms.txt', 'llms-full.txt']) {
      const text = readFileSync(
        join(import.meta.dir, '../../../web/public', file),
        'utf8',
      )
      expect(text).toContain('https://jobs.wefaber.net/mcp')
      expect(text).toContain('search_jobs')
      expect(text).toContain('https://jobs.wefaber.net/agentes')
      expect(text).toContain('findjobit.com')
      expect(text).toContain('?view=salary')
      expect(text).toContain('?view=business')
    }
  })
})
