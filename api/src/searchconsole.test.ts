import { afterEach, describe, expect, it } from 'bun:test'
import { createPublicKey, createVerify, generateKeyPairSync } from 'node:crypto'
import { resetCache } from './cache.ts'
import {
  parsePageRows,
  parseRows,
  rangeOf,
  searchConsoleConfigured,
  searchReport,
  signAssertion,
} from './searchconsole.ts'

const { privateKey, publicKey } = generateKeyPairSync('rsa', {
  modulusLength: 2048,
  privateKeyEncoding: { type: 'pkcs8', format: 'pem' },
  publicKeyEncoding: { type: 'spki', format: 'pem' },
})
const account = { client_email: 'lector@proyecto.iam', private_key: privateKey }

const names = [
  'GSC_SITE_URL',
  'GSC_SERVICE_ACCOUNT_FILE',
  'GSC_SERVICE_ACCOUNT_JSON',
] as const

afterEach(() => {
  for (const name of names) delete process.env[name]
  resetCache()
})

function configure(): void {
  process.env.GSC_SITE_URL = 'sc-domain:wefaber.net'
  process.env.GSC_SERVICE_ACCOUNT_JSON = JSON.stringify(account)
}

describe('apagado por defecto', () => {
  it('sin variables no está configurado ni llama a Google', async () => {
    expect(searchConsoleConfigured()).toBe(false)
    let calls = 0
    const fetcher = (async () => {
      calls += 1
      return new Response('{}')
    }) as unknown as typeof fetch
    expect(await searchReport(28, fetcher)).toBeNull()
    expect(calls).toBe(0)
  })

  it('el sitio solo no alcanza: hace falta la clave', () => {
    process.env.GSC_SITE_URL = 'sc-domain:wefaber.net'
    expect(searchConsoleConfigured()).toBe(false)
  })
})

describe('signAssertion', () => {
  it('firma un RS256 que se verifica con la clave pública', () => {
    const jwt = signAssertion(account, new Date('2026-11-28T12:00:00Z'))
    const [head, claims, signature] = jwt.split('.')
    expect(JSON.parse(Buffer.from(head ?? '', 'base64url').toString())).toEqual(
      { alg: 'RS256', typ: 'JWT' },
    )
    const body = JSON.parse(Buffer.from(claims ?? '', 'base64url').toString())
    expect(body.iss).toBe('lector@proyecto.iam')
    expect(body.scope).toBe(
      'https://www.googleapis.com/auth/webmasters.readonly',
    )
    expect(body.exp - body.iat).toBe(3600)

    const ok = createVerify('RSA-SHA256')
      .update(`${head}.${claims}`)
      .verify(
        createPublicKey(publicKey),
        Buffer.from(signature ?? '', 'base64url'),
      )
    expect(ok).toBe(true)
  })
})

describe('rangeOf y parseRows', () => {
  it('termina tres días antes y cubre el período pedido', () => {
    expect(rangeOf(28, new Date('2026-11-28T10:00:00Z'))).toEqual({
      from: '2026-10-29',
      to: '2026-11-25',
    })
  })

  it('descarta filas sin consulta y completa los números que faltan', () => {
    expect(
      parseRows({
        rows: [
          {
            keys: ['trabajo montevideo'],
            clicks: 3,
            impressions: 40,
            ctr: 0.075,
            position: 8.2,
          },
          { keys: [] },
          { keys: ['sin datos'] },
        ],
      }),
    ).toEqual([
      {
        query: 'trabajo montevideo',
        clicks: 3,
        impressions: 40,
        ctr: 0.075,
        position: 8.2,
      },
      { query: 'sin datos', clicks: 0, impressions: 0, ctr: 0, position: 0 },
    ])
    expect(parseRows(null)).toEqual([])
  })

  it('lee las páginas con el mismo formato que las consultas', () => {
    expect(
      parsePageRows({
        rows: [
          {
            keys: ['https://jobs.wefaber.net/departamento/Montevideo'],
            clicks: 4,
            impressions: 80,
            ctr: 0.05,
            position: 6.5,
          },
          { keys: [] },
        ],
      }),
    ).toEqual([
      {
        page: 'https://jobs.wefaber.net/departamento/Montevideo',
        clicks: 4,
        impressions: 80,
        ctr: 0.05,
        position: 6.5,
      },
    ])
    expect(parsePageRows(null)).toEqual([])
  })
})

describe('searchReport', () => {
  it('cambia la firma por un token, consulta y cachea el resultado', async () => {
    configure()
    const seen: string[] = []
    const fetcher = (async (url: string, init?: RequestInit) => {
      seen.push(url)
      if (new URL(url).origin === 'https://oauth2.googleapis.com') {
        expect(String(init?.body)).toContain('jwt-bearer')
        return Response.json({ access_token: 'tok' })
      }
      const headers = (init?.headers ?? {}) as Record<string, string>
      expect(headers.authorization).toBe('Bearer tok')
      const body = JSON.parse(String(init?.body)) as {
        dimensions: string[]
      }
      if (body.dimensions[0] === 'page') {
        return Response.json({
          rows: [
            {
              keys: ['https://jobs.wefaber.net/rubro/ventas'],
              clicks: 1,
              impressions: 30,
              ctr: 0.033,
              position: 9.1,
            },
          ],
        })
      }
      return Response.json({
        rows: [
          {
            keys: ['empleo'],
            clicks: 2,
            impressions: 10,
            ctr: 0.2,
            position: 5,
          },
        ],
      })
    }) as unknown as typeof fetch

    const first = await searchReport(28, fetcher)
    expect(first?.ok).toBe(true)
    if (first?.ok) {
      expect(first.value.totals).toEqual({ clicks: 2, impressions: 10 })
      expect(first.value.rows[0]?.query).toBe('empleo')
      expect(first.value.pages[0]?.page).toBe(
        'https://jobs.wefaber.net/rubro/ventas',
      )
    }
    expect(seen[1]).toContain(encodeURIComponent('sc-domain:wefaber.net'))
    expect(seen).toHaveLength(3)

    await searchReport(28, fetcher)
    expect(seen).toHaveLength(3)
  })

  it('un 403 de Search Console se explica sin filtrar detalles', async () => {
    configure()
    const fetcher = (async (url: string) =>
      new URL(url).origin === 'https://oauth2.googleapis.com'
        ? Response.json({ access_token: 'tok' })
        : new Response('no', { status: 403 })) as unknown as typeof fetch

    const result = await searchReport(7, fetcher)
    expect(result).toEqual({
      ok: false,
      error: 'la cuenta de servicio no tiene acceso a esa propiedad',
    })
  })

  it('una clave ilegible falla cerrado', async () => {
    process.env.GSC_SITE_URL = 'sc-domain:wefaber.net'
    process.env.GSC_SERVICE_ACCOUNT_JSON = '{"nada":true}'
    const result = await searchReport(
      7,
      (async () => new Response('{}')) as unknown as typeof fetch,
    )
    expect(result?.ok).toBe(false)
  })
})
