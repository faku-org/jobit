import { beforeEach, describe, expect, test } from 'bun:test'
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

/**
 * El recorrido entero de una empresa, de punta a punta y por la API, como lo
 * hace el panel: alta con segundo paso, aprobación del admin, publicar una
 * oferta, verla en el tablero, en su ficha y en el sitemap, contar una visita,
 * archivarla y cerrar la sesión. Cada parte tiene su prueba suelta; esta mira
 * que encajen.
 */

process.env.DB_FILE = ':memory:'
process.env.ADMIN_INSECURE_COOKIES = 'true'
process.env.PUBLIC_ORIGIN = 'https://jobs.test'
process.env.JOBIT_SECRET_KEY = 'b'.repeat(64)

const FIXTURES = join(import.meta.dir, '../../data/test-empresas-flow')
mkdirSync(FIXTURES, { recursive: true })
const JOBS_FILE = join(FIXTURES, 'jobs.json')
process.env.JOBS_FILE = JOBS_FILE
writeFileSync(
  JOBS_FILE,
  JSON.stringify({
    scraped_at: '2026-09-01T00:00:00.000Z',
    sources: ['buscojobs'],
    count: 0,
    jobs: [],
  }),
  'utf8',
)

const { closeDb } = await import('./db.ts')
const { resetLimits } = await import('./limit.ts')
const { resetSecretKey } = await import('./crypto.ts')
const { clearFeedCache } = await import('./feed.ts')
const { totp: codeAt, resetTotpReplay } = await import('./totp.ts')
/** Un código nuevo, como si la persona esperara al siguiente: cada código vale
 * una sola vez, y un test hace en segundos lo que lleva minutos. */
const totp = (...args: Parameters<typeof codeAt>) => {
  resetTotpReplay()
  return codeAt(...args)
}
const { seedAdmin } = await import('./test/admin.ts')
const { app } = await import('./index.ts')

beforeEach(() => {
  closeDb()
  resetLimits()
  resetSecretKey()
  clearFeedCache()
})

const call = (path: string, init: RequestInit = {}): Promise<Response> =>
  app.handle(new Request(`http://localhost${path}`, init))

const send = (
  path: string,
  body: unknown,
  cookie = '',
  method = 'POST',
): Promise<Response> =>
  call(path, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(cookie ? { cookie } : {}),
    },
    body: JSON.stringify(body),
  })

function cookieNamed(response: Response, name: string): string {
  const many = response.headers.getSetCookie()
  return (
    many
      .map((entry) => entry.split(';')[0] ?? '')
      .find(
        (pair) => pair.startsWith(`${name}=`) && pair.length > name.length + 1,
      ) ?? ''
  )
}

describe('recorrido de una empresa', () => {
  test('de la cuenta nueva a la oferta publicada, vista y archivada', async () => {
    // 1. Alta: la cuenta nace pendiente y el panel no abre sin el segundo paso.
    const registered = await send('/api/empresas/auth/register', {
      name: 'Panadería La Espiga',
      email: 'rrhh@laespiga.uy',
      password: 'una-clave-larga',
      accept_terms: true,
    })
    expect(registered.status).toBe(201)
    const { company } = (await registered.json()) as {
      company: { id: string; slug: string; status: string }
    }
    expect(company.status).toBe('pending')
    expect(cookieNamed(registered, 'jobit_company')).toBe('')
    const challenge = cookieNamed(registered, 'jobit_company_2fa')
    expect(challenge).not.toBe('')

    // 2. Activa el segundo paso con un código de verdad y queda adentro.
    const setup = await send('/api/empresas/auth/totp/setup', {}, challenge)
    const { secret } = (await setup.json()) as { secret: string }
    const activated = await send(
      '/api/empresas/auth/totp/setup',
      { code: await totp(secret) },
      challenge,
    )
    let session = cookieNamed(activated, 'jobit_company')
    expect(session).not.toBe('')
    expect(
      (await call('/api/empresas/session', { headers: { cookie: session } }))
        .status,
    ).toBe(200)

    // 3. Sale y vuelve a entrar con correo, clave y código.
    await send('/api/empresas/auth/logout', {}, session)
    expect(
      (await call('/api/empresas/session', { headers: { cookie: session } }))
        .status,
    ).toBe(401)
    const login = await send('/api/empresas/auth/login', {
      identifier: 'rrhh@laespiga.uy',
      password: 'una-clave-larga',
    })
    expect(((await login.json()) as { status: string }).status).toBe(
      'totp_required',
    )
    const second = await send(
      '/api/empresas/auth/totp',
      { code: await totp(secret) },
      cookieNamed(login, 'jobit_company_2fa'),
    )
    session = cookieNamed(second, 'jobit_company')
    expect(session).not.toBe('')

    // 4. Pendiente, guarda el borrador pero no lo puede publicar.
    const offer = {
      title: 'Panadero para turno de mañana',
      category: 'produccion',
      department: 'Montevideo',
      city: 'Montevideo',
      description: 'Elaborar pan y facturas desde las 5 de la mañana.',
      no_experience: true,
    }
    const drafted = await send('/api/empresas/offers', offer, session)
    expect(drafted.status).toBe(201)
    const { id: offerId } = (await drafted.json()) as { id: string }
    const early = await send(
      `/api/empresas/offers/${offerId}`,
      { status: 'published' },
      session,
      'PATCH',
    )
    expect(early.status).toBe(422)

    // 5. El admin la aprueba desde su panel.
    const admin = seedAdmin()
    const approved = await send(
      `/api/admin/companies/${company.id}`,
      { status: 'approved' },
      admin.cookie,
      'PATCH',
    )
    expect(approved.status).toBe(200)

    // 6. Ahora sí publica.
    const published = await send(
      `/api/empresas/offers/${offerId}`,
      { status: 'published' },
      session,
      'PATCH',
    )
    expect(published.status).toBe(200)

    // 7. La oferta sale en el tablero, en su ficha y en el sitemap. Como se
    // postula acá (sin enlace afuera), la ficha lleva su JobPosting.
    const board = (await (await call('/api/jobs')).json()) as {
      jobs: { id: string; company: string }[]
    }
    expect(board.jobs.map((job) => job.id)).toContain(offerId)
    expect(board.jobs.find((job) => job.id === offerId)?.company).toBe(
      'Panadería La Espiga',
    )

    const page = await call(`/empleo/${offerId}`)
    expect(page.status).toBe(200)
    const html = await page.text()
    expect(html).toContain('Panadero para turno de mañana')
    expect(html).toContain('"@type":"JobPosting"')
    expect(html).toContain(`https://jobs.test/empleo/${offerId}`)

    const sitemap = await (await call('/sitemap.xml')).text()
    expect(sitemap).toContain(`/empleo/${offerId}`)

    const profile = await call(`/api/empresas/${company.slug}`)
    expect(profile.status).toBe(200)

    // 8. Una visita desde el tablero llega a las métricas del panel.
    const events = await send('/api/events', {
      events: [{ kind: 'offer_view', id: offerId }],
    })
    expect(events.status).toBe(200)
    const metrics = (await (
      await call('/api/empresas/metrics?days=7', {
        headers: { cookie: session },
      })
    ).json()) as { views: number }
    expect(metrics.views).toBe(1)

    // 9. Archivada, sale del tablero y la ficha avisa que ya no está.
    const archived = await send(
      `/api/empresas/offers/${offerId}`,
      { status: 'archived' },
      session,
      'PATCH',
    )
    expect(archived.status).toBe(200)
    const after = (await (await call('/api/jobs')).json()) as {
      jobs: { id: string }[]
    }
    expect(after.jobs.map((job) => job.id)).not.toContain(offerId)
    expect((await call(`/empleo/${offerId}`)).status).toBe(410)

    // 10. Cierra la sesión y el panel vuelve a pedir entrar.
    await send('/api/empresas/auth/logout', {}, session)
    expect(
      (await call('/api/empresas/offers', { headers: { cookie: session } }))
        .status,
    ).toBe(401)
  })
})
