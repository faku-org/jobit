import { afterAll, beforeEach, describe, expect, test } from 'bun:test'

/**
 * Cloudflare Access en el origen: par RSA generado acá, JWKS servido por un
 * `fetch` stub y JWT firmados a mano. Sin red: el stub es la única fuente.
 */

const TEAM = 'jobit-test.cloudflareaccess.com'
const AUD = 'test-audience-tag'
const KID = 'test-key-1'
const KID_2 = 'test-key-2'

process.env.DB_FILE = ':memory:'
process.env.ADMIN_INSECURE_COOKIES = 'true'
delete process.env.CF_ACCESS_TEAM_DOMAIN
delete process.env.CF_ACCESS_AUD

const {
  cfAccessConfig,
  cfAccessStartupLine,
  resetCfAccessCache,
  verifyCfAccessToken,
} = await import('./cf-access.ts')
const { resetLimits } = await import('./limit.ts')
const { app } = await import('./index.ts')

const realFetch = globalThis.fetch

async function makeKeyPair(kid: string) {
  const pair = await crypto.subtle.generateKey(
    {
      name: 'RSASSA-PKCS1-v1_5',
      modulusLength: 2048,
      publicExponent: new Uint8Array([1, 0, 1]),
      hash: 'SHA-256',
    },
    true,
    ['sign', 'verify'],
  )
  const jwk = await crypto.subtle.exportKey('jwk', pair.publicKey)
  return {
    kid,
    privateKey: pair.privateKey,
    jwk: { ...jwk, kid, alg: 'RS256', use: 'sig' },
  }
}

const main = await makeKeyPair(KID)
const rotated = await makeKeyPair(KID_2)

const b64url = (value: string | Uint8Array): string =>
  Buffer.from(
    typeof value === 'string' ? new TextEncoder().encode(value) : value,
  ).toString('base64url')

type Claims = Record<string, unknown>

const nowSeconds = (): number => Math.floor(Date.now() / 1000)

const baseClaims = (overrides: Claims = {}): Claims => ({
  iss: `https://${TEAM}`,
  aud: AUD,
  exp: nowSeconds() + 3600,
  iat: nowSeconds() - 10,
  nbf: nowSeconds() - 10,
  sub: '1234',
  email: 'nadie@example.com',
  ...overrides,
})

async function signJwt(
  claims: Claims = baseClaims(),
  options: {
    key?: CryptoKey
    kid?: string
    alg?: string
  } = {},
): Promise<string> {
  const header = {
    alg: options.alg ?? 'RS256',
    typ: 'JWT',
    kid: options.kid ?? KID,
  }
  const signingInput = `${b64url(JSON.stringify(header))}.${b64url(JSON.stringify(claims))}`
  const signature = await crypto.subtle.sign(
    { name: 'RSASSA-PKCS1-v1_5' },
    options.key ?? main.privateKey,
    new TextEncoder().encode(signingInput),
  )
  return `${signingInput}.${b64url(new Uint8Array(signature))}`
}

/* --- Stub del JWKS --------------------------------------------------------- */

let fetchCalls = 0
let certsResponder: () => Response = () =>
  new Response(JSON.stringify({ keys: [main.jwk] }), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  })

const stubCerts = (responder: typeof certsResponder): void => {
  certsResponder = responder
}

const jwksResponse = (keys: unknown[]): Response =>
  new Response(JSON.stringify({ keys }), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  })

globalThis.fetch = (async (input: string | URL | Request) => {
  const url =
    typeof input === 'string'
      ? input
      : input instanceof URL
        ? input.href
        : input.url
  if (url !== `https://${TEAM}/cdn-cgi/access/certs`) {
    throw new Error(`fetch inesperado en el test: ${url}`)
  }
  fetchCalls += 1
  return certsResponder()
}) as typeof fetch

function enforcementOn(): void {
  process.env.CF_ACCESS_TEAM_DOMAIN = TEAM
  process.env.CF_ACCESS_AUD = AUD
}

function enforcementOff(): void {
  delete process.env.CF_ACCESS_TEAM_DOMAIN
  delete process.env.CF_ACCESS_AUD
}

beforeEach(() => {
  resetCfAccessCache()
  resetLimits()
  fetchCalls = 0
  stubCerts(() => jwksResponse([main.jwk]))
  enforcementOn()
})

afterAll(() => {
  globalThis.fetch = realFetch
  enforcementOff()
  resetCfAccessCache()
})

const call = (path: string, init: RequestInit = {}): Promise<Response> =>
  app.handle(new Request(`http://localhost${path}`, init))

describe('configuración', () => {
  test('las dos vacías apagan; el https:// del dominio se acepta', () => {
    enforcementOff()
    expect(cfAccessConfig()).toEqual({ mode: 'off' })
    process.env.CF_ACCESS_TEAM_DOMAIN = `https://${TEAM}/`
    process.env.CF_ACCESS_AUD = ` ${AUD} , otra-audiencia `
    expect(cfAccessConfig()).toEqual({
      mode: 'on',
      teamDomain: TEAM,
      audiences: [AUD, 'otra-audiencia'],
    })
  })

  test('media configuración es misconfigured', () => {
    delete process.env.CF_ACCESS_AUD
    expect(cfAccessConfig()).toEqual({ mode: 'misconfigured' })
    enforcementOff()
    process.env.CF_ACCESS_AUD = AUD
    expect(cfAccessConfig()).toEqual({ mode: 'misconfigured' })
  })

  test('la línea de arranque nunca lleva la audiencia', () => {
    enforcementOn()
    expect(cfAccessStartupLine()).toBe(
      `admin: Cloudflare Access verificado (${TEAM})`,
    )
    expect(cfAccessStartupLine()).not.toContain(AUD)
    enforcementOff()
    expect(cfAccessStartupLine()).toBe(
      'admin: sin Cloudflare Access (CF_ACCESS_* vacías)',
    )
    process.env.CF_ACCESS_TEAM_DOMAIN = TEAM
    expect(cfAccessStartupLine()).toBe(
      'admin: Cloudflare Access mal configurado, /api/admin cerrado',
    )
  })
})

describe('verificación del JWT', () => {
  test('válido: pasa, con aud como texto o como lista', async () => {
    const token = await signJwt()
    expect((await verifyCfAccessToken(token)).ok).toBe(true)
    const asList = await signJwt(baseClaims({ aud: ['otra', AUD] }))
    expect((await verifyCfAccessToken(asList)).ok).toBe(true)
  })

  test('audiencia equivocada: rechaza', async () => {
    const token = await signJwt(baseClaims({ aud: 'no-es' }))
    expect((await verifyCfAccessToken(token)).ok).toBe(false)
  })

  test('emisor equivocado: rechaza', async () => {
    const token = await signJwt(
      baseClaims({ iss: 'https://otro.cloudflareaccess.com' }),
    )
    expect((await verifyCfAccessToken(token)).ok).toBe(false)
  })

  test('vencido: rechaza', async () => {
    const token = await signJwt(
      baseClaims({ exp: nowSeconds() - 3600, iat: nowSeconds() - 7200 }),
    )
    expect((await verifyCfAccessToken(token)).ok).toBe(false)
  })

  test('nbf en el futuro: rechaza', async () => {
    const token = await signJwt(baseClaims({ nbf: nowSeconds() + 3600 }))
    expect((await verifyCfAccessToken(token)).ok).toBe(false)
  })

  test('iat en el futuro: rechaza', async () => {
    const token = await signJwt(baseClaims({ iat: nowSeconds() + 3600 }))
    expect((await verifyCfAccessToken(token)).ok).toBe(false)
  })

  test('firma de otra clave: rechaza', async () => {
    const token = await signJwt(baseClaims(), { key: rotated.privateKey })
    expect((await verifyCfAccessToken(token)).ok).toBe(false)
  })

  test('payload cambiado tras firmar: rechaza', async () => {
    const original = await signJwt(baseClaims())
    const [head, , signature] = original.split('.') as [string, string, string]
    const changed = `${head}.${b64url(JSON.stringify(baseClaims({ email: 'otro@example.com' })))}.${signature}`
    expect((await verifyCfAccessToken(changed)).ok).toBe(false)
  })

  test('alg distinto de RS256 (HS256 y none): rechaza', async () => {
    const hs256 = await signJwt(baseClaims(), { alg: 'HS256' })
    expect((await verifyCfAccessToken(hs256)).ok).toBe(false)
    const header = b64url(JSON.stringify({ alg: 'none', typ: 'JWT', kid: KID }))
    const none = `${header}.${b64url(JSON.stringify(baseClaims()))}.${b64url('x')}`
    expect((await verifyCfAccessToken(none)).ok).toBe(false)
  })

  test('sin tres partes: rechaza', async () => {
    expect((await verifyCfAccessToken('no-es-un-jwt')).ok).toBe(false)
    expect((await verifyCfAccessToken('a.b')).ok).toBe(false)
  })

  test('kid desconocido dispara un refetch y encuentra la clave rotada', async () => {
    const warm = await signJwt()
    expect((await verifyCfAccessToken(warm)).ok).toBe(true)
    expect(fetchCalls).toBe(1)

    stubCerts(() => jwksResponse([main.jwk, rotated.jwk]))
    const second = await signJwt(baseClaims(), {
      key: rotated.privateKey,
      kid: KID_2,
    })
    expect((await verifyCfAccessToken(second)).ok).toBe(true)
    expect(fetchCalls).toBe(2)
  })

  test('kid que no aparece: rechaza, y el refetch va como mucho uno por minuto', async () => {
    const ghost = await signJwt(baseClaims(), {
      key: rotated.privateKey,
      kid: 'kid-inexistente',
    })
    // Primera vez: carga inicial del JWKS (fetch 1), sin la clave.
    expect((await verifyCfAccessToken(ghost)).ok).toBe(false)
    expect(fetchCalls).toBe(1)
    // Con la caché fresca, un `kid` desconocido tiene derecho a un refetch.
    expect((await verifyCfAccessToken(ghost)).ok).toBe(false)
    expect(fetchCalls).toBe(2)
    // Inmediato otra vez: el refetch del minuto ya se gastó, no hay fetch.
    expect((await verifyCfAccessToken(ghost)).ok).toBe(false)
    expect(fetchCalls).toBe(2)
  })

  test('fetch del JWKS caído (excepción o 500): rechaza', async () => {
    stubCerts(() => {
      throw new Error('red caída')
    })
    const token = await signJwt()
    expect((await verifyCfAccessToken(token)).ok).toBe(false)

    resetCfAccessCache()
    stubCerts(() => new Response('no', { status: 500 }))
    expect((await verifyCfAccessToken(token)).ok).toBe(false)
  })
})

describe('la puerta de /api/admin', () => {
  test('sin cabecera: 403 acceso restringido, también en rutas sin sesión', async () => {
    const state = await call('/api/admin/state')
    expect(state.status).toBe(403)
    expect(await state.json()).toEqual({ error: 'acceso restringido' })

    const login = await call('/api/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: 'x', password: 'y' }),
    })
    expect(login.status).toBe(403)
    expect(await login.json()).toEqual({ error: 'acceso restringido' })
  })

  test('Access va antes de la sesión del panel', async () => {
    const response = await call('/api/admin/session')
    expect(response.status).toBe(403)
  })

  test('con JWT válido en la cabecera: pasa', async () => {
    const token = await signJwt()
    const response = await call('/api/admin/state', {
      headers: { 'cf-access-jwt-assertion': token },
    })
    expect(response.status).toBe(200)
  })

  test('sin JWT pero con la cookie CF_Authorization: pasa', async () => {
    const token = await signJwt()
    const response = await call('/api/admin/state', {
      headers: { cookie: `CF_Authorization=${token}` },
    })
    expect(response.status).toBe(200)
  })

  test('JWT inválido en la cabecera: 403', async () => {
    const token = await signJwt(baseClaims({ aud: 'no-es' }))
    const response = await call('/api/admin/state', {
      headers: { 'cf-access-jwt-assertion': token },
    })
    expect(response.status).toBe(403)
  })

  test('/api/admin/ai también queda detrás de Access', async () => {
    const response = await call('/api/admin/ai/plans')
    expect(response.status).toBe(403)
    expect(await response.json()).toEqual({ error: 'acceso restringido' })

    // Con JWT válido pero sin sesión del panel, manda la sesión: 401.
    const token = await signJwt()
    const withAccess = await call('/api/admin/ai/plans', {
      headers: { 'cf-access-jwt-assertion': token },
    })
    expect(withAccess.status).toBe(401)
  })

  test('sin CF_ACCESS_* no se verifica nada: el panel responde como siempre', async () => {
    enforcementOff()
    const response = await call('/api/admin/state')
    expect(response.status).toBe(200)
  })

  test('media configuración cierra todo, hasta con JWT válido', async () => {
    process.env.CF_ACCESS_TEAM_DOMAIN = TEAM
    delete process.env.CF_ACCESS_AUD
    const token = await signJwt()
    const withToken = await call('/api/admin/state', {
      headers: { 'cf-access-jwt-assertion': token },
    })
    expect(withToken.status).toBe(403)
    const without = await call('/api/admin/state')
    expect(without.status).toBe(403)
  })

  test('las rutas que no son de admin no se tocan', async () => {
    const empresas = await call('/api/empresas')
    expect(empresas.status).not.toBe(403)
    const body = (await empresas.json()) as { error?: string }
    expect(body.error).not.toBe('acceso restringido')

    const me = await call('/api/me')
    expect(me.status).not.toBe(403)
  })
})
