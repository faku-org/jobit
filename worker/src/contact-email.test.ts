import { afterEach, describe, expect, test } from 'bun:test'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import {
  attachContactEmail,
  companyHost,
  type ContactRunner,
} from './contact-email.ts'
import type { Job } from './types.ts'

const NOW = Date.parse('2026-12-14T12:00:00.000Z')
const DAY = 24 * 60 * 60 * 1000

const tmpDirs: string[] = []
const tmpCachePath = (): string => {
  const dir = mkdtempSync(join(tmpdir(), 'jobit-contact-'))
  tmpDirs.push(dir)
  return join(dir, 'contact-email.json')
}

afterEach(() => {
  for (const dir of tmpDirs.splice(0))
    rmSync(dir, { recursive: true, force: true })
})

const job = (overrides: Partial<Job>): Job =>
  ({
    id: overrides.source_id ?? 'x',
    source: 'buscojobs',
    source_id: '1',
    title: 'Vendedor/a',
    company: 'Acme',
    department: 'Montevideo',
    city: null,
    category: 'ventas',
    category_label: 'Ventas',
    category_raw: 'ventas',
    date_posted: '2026-12-03T00:00:00.000Z',
    level: null,
    remote: null,
    job_type: null,
    salary: null,
    experience_years_min: null,
    no_experience: false,
    education_level: null,
    schedule: null,
    vacancies: null,
    closes_at: null,
    opens_at: null,
    description: '',
    requirements: null,
    apply_url: 'https://x.test/1',
    duplicates: [],
    ...overrides,
  }) as Job

describe('companyHost', () => {
  test('normaliza esquema, mayúsculas y www', () => {
    expect(companyHost('https://www.Ejemplo.COM.uy/path')).toBe(
      'ejemplo.com.uy',
    )
    expect(companyHost('ejemplo.com.uy')).toBe('ejemplo.com.uy')
    expect(companyHost(null)).toBeNull()
    expect(companyHost('')).toBeNull()
    expect(companyHost('no-es-host')).toBeNull()
  })
})

describe('attachContactEmail', () => {
  test('consulta el sitio una vez y pone el correo a todas las ofertas del host', async () => {
    const calls: string[][] = []
    const runner: ContactRunner = async (targets) => {
      calls.push(targets.map((t) => t.id))
      return targets.map((t) => ({
        id: t.id,
        ok: true,
        email: {
          address: 'RRHH@ejemplo.com.uy',
          kind: 'rrhh',
          source_url: 'https://ejemplo.com.uy/trabaja',
          source: 'mailto',
        },
        candidates: [],
        pages: 2,
        error: null,
      }))
    }
    const jobs = [
      job({ source_id: '1', company_url: 'https://www.ejemplo.com.uy' }),
      job({ source_id: '2', company_url: 'https://EJEMPLO.com.uy/empleos' }),
      job({ source_id: '3', company_url: 'https://otra.com.uy' }),
    ]

    const stats = await attachContactEmail(jobs, {
      runner,
      cachePath: tmpCachePath(),
      now: () => NOW,
      budget: 80,
    })

    expect(calls).toEqual([['ejemplo.com.uy', 'otra.com.uy']])
    expect(jobs[0]?.contact_email).toBe('rrhh@ejemplo.com.uy')
    expect(jobs[0]?.contact_email_source).toBe('https://ejemplo.com.uy/trabaja')
    expect(jobs[1]?.contact_email).toBe('rrhh@ejemplo.com.uy')
    expect(stats.updated).toBe(3)
    expect(stats.requests).toBe(2)
  })

  test('no pisa el correo que ya trae la oferta ni consulta ese sitio por ella', async () => {
    let called = 0
    const runner: ContactRunner = async () => {
      called++
      return []
    }
    const jobs = [
      job({
        source_id: '1',
        company_url: 'https://ejemplo.com.uy',
        contact_email: 'directo@ejemplo.com.uy',
        contact_email_source: 'offer',
      }),
    ]

    const stats = await attachContactEmail(jobs, {
      runner,
      cachePath: tmpCachePath(),
      now: () => NOW,
    })

    expect(called).toBe(0)
    expect(jobs[0]?.contact_email).toBe('directo@ejemplo.com.uy')
    expect(jobs[0]?.contact_email_source).toBe('offer')
    expect(stats.updated).toBe(0)
    expect(stats.requests).toBe(0)
  })

  test('usa la caché vigente: acierto de 10 días y «sin correo» de 2 días no se repiten', async () => {
    const cachePath = tmpCachePath()
    writeFileSync(
      cachePath,
      JSON.stringify({
        'ejemplo.com.uy': {
          email: 'rrhh@ejemplo.com.uy',
          kind: 'rrhh',
          source_url: 'https://ejemplo.com.uy/contacto',
          checked_at: new Date(NOW - 10 * DAY).toISOString(),
        },
        'vacio.com.uy': {
          email: null,
          kind: null,
          source_url: null,
          checked_at: new Date(NOW - 2 * DAY).toISOString(),
        },
      }),
    )
    let called = 0
    const runner: ContactRunner = async () => {
      called++
      return []
    }
    const jobs = [
      job({ source_id: '1', company_url: 'https://ejemplo.com.uy' }),
      job({ source_id: '2', company_url: 'https://vacio.com.uy' }),
    ]

    const stats = await attachContactEmail(jobs, {
      runner,
      cachePath,
      now: () => NOW,
    })

    expect(called).toBe(0)
    expect(jobs[0]?.contact_email).toBe('rrhh@ejemplo.com.uy')
    expect(jobs[0]?.contact_email_source).toBe(
      'https://ejemplo.com.uy/contacto',
    )
    expect(jobs[1]?.contact_email).toBeUndefined()
    expect(stats.requests).toBe(0)
  })

  test('una caché vencida (acierto de 40 días) se vuelve a consultar', async () => {
    const cachePath = tmpCachePath()
    writeFileSync(
      cachePath,
      JSON.stringify({
        'ejemplo.com.uy': {
          email: 'viejo@ejemplo.com.uy',
          kind: 'otro',
          source_url: null,
          checked_at: new Date(NOW - 40 * DAY).toISOString(),
        },
      }),
    )
    const runner: ContactRunner = async (targets) =>
      targets.map((t) => ({
        id: t.id,
        ok: true,
        email: null,
        candidates: [],
        pages: 1,
        error: null,
      }))
    const jobs = [job({ company_url: 'https://ejemplo.com.uy' })]

    const stats = await attachContactEmail(jobs, {
      runner,
      cachePath,
      now: () => NOW,
    })

    expect(stats.requests).toBe(1)
    expect(jobs[0]?.contact_email).toBeUndefined()
  })

  test('el presupuesto reparte: consulta solo los primeros sitios y difiere el resto', async () => {
    const seen: string[] = []
    const runner: ContactRunner = async (targets) => {
      seen.push(...targets.map((t) => t.id))
      return targets.map((t) => ({
        id: t.id,
        ok: true,
        email: null,
        error: null,
      }))
    }
    const jobs = [
      job({ source_id: '1', company_url: 'https://a.com.uy' }),
      job({ source_id: '2', company_url: 'https://b.com.uy' }),
      job({ source_id: '3', company_url: 'https://c.com.uy' }),
    ]

    const stats = await attachContactEmail(jobs, {
      runner,
      cachePath: tmpCachePath(),
      now: () => NOW,
      budget: 1,
    })

    expect(seen).toEqual(['a.com.uy'])
    expect(stats.requests).toBe(1)
    expect(stats.deferred).toBe(2)
  })

  test('si el sidecar falla, no lanza y las ofertas quedan como estaban', async () => {
    const runner: ContactRunner = async () => {
      throw new Error('python no está')
    }
    const jobs = [job({ company_url: 'https://ejemplo.com.uy' })]

    const stats = await attachContactEmail(jobs, {
      runner,
      cachePath: tmpCachePath(),
      now: () => NOW,
    })

    expect(jobs[0]?.contact_email).toBeUndefined()
    expect(stats.updated).toBe(0)
    expect(stats.requests).toBe(1)
  })

  test('un correo inválido del sidecar no se aplica ni se cachea como acierto', async () => {
    const cachePath = tmpCachePath()
    const runner: ContactRunner = async (targets) =>
      targets.map((t) => ({
        id: t.id,
        ok: true,
        email: {
          address: 'noreply@ejemplo.com.uy',
          kind: 'otro',
          source_url: null,
        },
        error: null,
      }))
    const jobs = [job({ company_url: 'https://ejemplo.com.uy' })]

    await attachContactEmail(jobs, { runner, cachePath, now: () => NOW })

    expect(jobs[0]?.contact_email).toBeUndefined()
    const saved = JSON.parse(await Bun.file(cachePath).text()) as Record<
      string,
      { email: string | null }
    >
    expect(saved['ejemplo.com.uy']?.email).toBeNull()
  })

  test('sin sitio válido no consulta nada; sin source_url el origen es «site»', async () => {
    const runner: ContactRunner = async (targets) =>
      targets.map((t) => ({
        id: t.id,
        ok: true,
        email: {
          address: 'info@ejemplo.com.uy',
          kind: 'generico',
          source_url: null,
        },
        error: null,
      }))
    const jobs = [
      job({ source_id: '1', company_url: null }),
      job({ source_id: '2', company_url: 'https://ejemplo.com.uy' }),
    ]

    const stats = await attachContactEmail(jobs, {
      runner,
      cachePath: tmpCachePath(),
      now: () => NOW,
    })

    expect(stats.requests).toBe(1)
    expect(jobs[1]?.contact_email).toBe('info@ejemplo.com.uy')
    expect(jobs[1]?.contact_email_source).toBe('site')
  })
})
