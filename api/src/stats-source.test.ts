import { afterAll, beforeEach, describe, expect, test } from 'bun:test'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const DIR = mkdtempSync(join(tmpdir(), 'jobit-stats-source-'))
const TOKEN = 'token-de-estadisticas-largo-y-aleatorio'

process.env.DB_FILE = ':memory:'
process.env.JOBS_FILE = join(DIR, 'jobs.json')
writeFileSync(
  process.env.JOBS_FILE,
  JSON.stringify({
    scraped_at: '2026-12-13T06:00:00Z',
    sources: [],
    count: 0,
    jobs: [],
  }),
)
process.env.STATS_SOURCE_TOKEN = TOKEN

const { closeDb, db } = await import('./db.ts')
const { resetLimits } = await import('./limit.ts')
const { app } = await import('./index.ts')
const { publicReleases } = await import('./stats-source.ts')

afterAll(() => {
  closeDb()
  rmSync(DIR, { recursive: true, force: true })
})

beforeEach(() => {
  resetLimits()
  db().run('DELETE FROM feedback')
  db().run('DELETE FROM company_accounts')
  db().run('DELETE FROM companies')
  db().run('DELETE FROM users')
})

const call = (query: string, token: string | null = TOKEN) =>
  app.handle(
    new Request(`http://localhost/api/stats-source${query}`, {
      headers: token ? { authorization: `Bearer ${token}` } : {},
    }),
  )

function seed() {
  const user = (id: string, at: string) =>
    db().run(
      `INSERT INTO users (id, handle, display_name, password_hash, created_at, updated_at)
       VALUES (?, ?, 'Nombre Privado', 'x', ?, ?)`,
      [id, id, at, at],
    )
  user('u1', '2026-12-01T10:00:00.000Z')
  user('u2', '2026-12-01T23:59:00.000Z')
  user('u3', '2026-12-03T08:00:00.000Z')
  user('u4', '2026-11-20T08:00:00.000Z')
  db().run(
    `INSERT INTO companies (id, name, slug, created_at, updated_at)
     VALUES ('co1', 'Secreta SA', 'secreta-sa', '2026-12-02T00:00:00.000Z', '2026-12-02T00:00:00.000Z')`,
  )
  db().run(
    `INSERT INTO company_accounts (company_id, password_hash, created_at, updated_at)
     VALUES ('co1', 'x', '2026-12-02T09:00:00.000Z', '2026-12-02T09:00:00.000Z')`,
  )
  const fb = (id: string, status: string, at: string) =>
    db().run(
      `INSERT INTO feedback (id, kind, message, contact, status, created_at)
       VALUES (?, 'bug', 'mensaje privado', 'privado@example.test', ?, ?)`,
      [id, status, at],
    )
  fb('f1', 'open', '2026-12-01T12:00:00.000Z')
  fb('f2', 'in_progress', '2026-12-03T12:00:00.000Z')
  fb('f3', 'resolved', '2026-12-03T13:00:00.000Z')
}

describe('GET /api/stats-source', () => {
  test('sin token o con otro, no contesta', async () => {
    expect((await call('?from=2026-12-01&to=2026-12-03', null)).status).toBe(
      401,
    )
    expect((await call('?from=2026-12-01&to=2026-12-03', 'otro')).status).toBe(
      401,
    )
  })

  test('valida el rango', async () => {
    expect((await call('?from=2026-12-03&to=2026-12-01')).status).toBe(422)
    expect((await call('?from=2026-02-30&to=2026-03-01')).status).toBe(422)
    expect((await call('?from=2020-01-01&to=2026-12-01')).status).toBe(422)
  })

  test('solo totales por día, sin datos personales', async () => {
    seed()
    const res = await call('?from=2026-12-01&to=2026-12-03')
    expect(res.status).toBe(200)
    const text = await res.text()
    for (const secret of [
      'Nombre Privado',
      'mensaje privado',
      'privado@example.test',
      'Secreta',
      'u1',
      'co1',
    ])
      expect(text).not.toContain(secret)
    const body = JSON.parse(text)
    expect(body.daily).toEqual([
      { date: '2026-12-01', accounts: 2, feedback: 1 },
      { date: '2026-12-02', accounts: 1, feedback: 0 },
      { date: '2026-12-03', accounts: 1, feedback: 2 },
    ])
    expect(body.accounts).toEqual({ total: 5 })
    expect(body.feedback).toEqual({ open: 2, total: 3 })
    expect(typeof body.version).toBe('string')
    expect(Array.isArray(body.releases)).toBe(true)
  })
})

describe('publicReleases', () => {
  test('una versión por fila, la fecha más temprana, sin las internas', async () => {
    const dir = mkdtempSync(join(DIR, 'entries-'))
    const write = (
      name: string,
      version: string,
      date: string,
      audience: string,
      title: string,
    ) =>
      writeFileSync(
        join(dir, name),
        `export const entry = ${JSON.stringify({ version, date, audience, title: { es: title } })}\n`,
      )
    write('0.92.0--a.ts', '0.92.0', '2026-12-10', 'public', 'Feedback')
    write('0.92.0--b.ts', '0.92.0', '2026-12-09', 'public', 'Otra')
    write('0.93.0--a.ts', '0.93.0', '2026-12-18', 'internal', 'Solo ops')
    write('0.93.0--b.ts', '0.93.0', '2026-12-19', 'public', 'Mapa')
    expect(await publicReleases(dir)).toEqual([
      { version: '0.93.0', date: '2026-12-19', title: 'Mapa' },
      { version: '0.92.0', date: '2026-12-09', title: 'Feedback' },
    ])
  })

  test('lee las entradas reales del repo', async () => {
    const list = await publicReleases()
    expect(list.length).toBeGreaterThan(10)
    expect(list[0]!.date >= list[list.length - 1]!.date).toBe(true)
  })
})
