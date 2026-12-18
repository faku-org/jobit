import { afterEach, beforeEach, describe, expect, test } from 'bun:test'
import {
  existsSync,
  mkdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import { dirname, join } from 'node:path'

const EVENTS = join(import.meta.dir, '../../data/test-retention-events.jsonl')
const STATS = join(import.meta.dir, '../../data/test-retention-stats.jsonl')
process.env.DB_FILE = ':memory:'
process.env.EVENTS_FILE = EVENTS
process.env.STATS_FILE = STATS

const { closeDb, db } = await import('./db.ts')
const { pruneJsonl, pruneUsage, retentionCutoff } =
  await import('./retention.ts')
const companies = await import('./companies.ts')
const offers = await import('./offers.ts')
const services = await import('./services.ts')
const users = await import('./users.ts')

const NOW = new Date('2026-12-09T12:00:00Z')
const CUTOFF = retentionCutoff(NOW)
const OLD = '2020-01-01'

const line = (row: Record<string, unknown>): string => JSON.stringify(row)

beforeEach(async () => {
  mkdirSync(dirname(EVENTS), { recursive: true })
  closeDb()
  rmSync(EVENTS, { force: true })
  rmSync(STATS, { force: true })
})

afterEach(() => {
  rmSync(EVENTS, { force: true })
  rmSync(STATS, { force: true })
  rmSync(`${EVENTS}.tmp`, { force: true })
  rmSync(`${STATS}.tmp`, { force: true })
})

describe('pruneJsonl', () => {
  test('borra lo anterior al corte y conserva el día del corte y lo nuevo', async () => {
    writeFileSync(
      EVENTS,
      [
        line({ day: OLD, kind: 'search' }),
        line({ day: CUTOFF, kind: 'search' }),
        line({ day: '2026-12-09', kind: 'search' }),
        '',
      ].join('\n'),
      'utf8',
    )

    expect(await pruneJsonl(EVENTS, CUTOFF)).toBe(1)

    const days = readFileSync(EVENTS, 'utf8')
      .trim()
      .split('\n')
      .map((entry) => (JSON.parse(entry) as { day: string }).day)
    expect(days).toEqual([CUTOFF, '2026-12-09'])
  })

  test('un archivo que no existe no es un error', async () => {
    expect(await pruneJsonl(EVENTS, CUTOFF)).toBe(0)
    expect(existsSync(EVENTS)).toBe(false)
  })

  test('sin líneas viejas no toca el archivo', async () => {
    const text = `${line({ day: '2026-12-09', kind: 'search' })}\n`
    writeFileSync(EVENTS, text, 'utf8')

    expect(await pruneJsonl(EVENTS, CUTOFF)).toBe(0)
    expect(readFileSync(EVENTS, 'utf8')).toBe(text)
  })
})

describe('pruneUsage', () => {
  test('poda los dos jsonl y los contadores diarios, sin tocar ofertas ni servicios', async () => {
    writeFileSync(
      EVENTS,
      `${line({ day: OLD, kind: 'search' })}\n${line({ day: '2026-12-09', kind: 'search' })}\n`,
      'utf8',
    )
    writeFileSync(
      STATS,
      `${line({ day: OLD, saved: 1 })}\n${line({ day: '2026-12-09', saved: 1 })}\n`,
      'utf8',
    )

    const owner = await users.create({
      handle: 'juana',
      display_name: 'Juana Pérez',
      password: 'una clave larga',
    })
    if (!owner.ok) throw new Error(owner.error)
    const service = services.create(owner.value.user.id, {
      title: 'Electricista',
      category: 'oficios',
    } as Parameters<typeof services.create>[1])
    if (!service.ok) throw new Error(service.error)
    services.setStatus(service.value.id, 'published')

    const company = companies.create({ name: 'Acme' })
    if (!company.ok) throw new Error(company.error)
    const offer = offers.create({
      company_id: company.value.id,
      title: 'Cajero',
    })
    if (!offer.ok) throw new Error(offer.error)

    for (const day of [OLD, '2026-12-09']) {
      db().run(
        'INSERT INTO service_daily (service_id, day, views, contacts) VALUES (?, ?, 1, 0)',
        [service.value.id, day],
      )
      db().run(
        'INSERT INTO offer_daily (offer_id, day, views, applies) VALUES (?, ?, 1, 0)',
        [offer.value.id, day],
      )
    }

    const result = await pruneUsage(NOW)
    expect(result).toEqual({
      cutoff: CUTOFF,
      events: 1,
      stats: 1,
      offer_daily: 1,
      service_daily: 1,
    })

    expect(readFileSync(EVENTS, 'utf8')).not.toContain(OLD)
    expect(readFileSync(STATS, 'utf8')).not.toContain(OLD)

    const days = (table: string) =>
      db()
        .query<{ day: string }, []>(`SELECT day FROM ${table} ORDER BY day`)
        .all()
        .map((row) => row.day)
    expect(days('service_daily')).toEqual(['2026-12-09'])
    expect(days('offer_daily')).toEqual(['2026-12-09'])

    /* Lo que no es registro de uso no se toca. */
    expect(services.byId(service.value.id)?.title).toBe('Electricista')
    expect(offers.byId(offer.value.id)?.title).toBe('Cajero')

    /* Correrla de nuevo el mismo día no borra nada más. */
    expect(await pruneUsage(NOW)).toEqual({
      cutoff: CUTOFF,
      events: 0,
      stats: 0,
      offer_daily: 0,
      service_daily: 0,
    })
  })
})
