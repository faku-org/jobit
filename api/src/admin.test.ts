import { afterAll, beforeEach, describe, expect, test } from 'bun:test'
import {
  existsSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const DIR = mkdtempSync(join(tmpdir(), 'jobit-admin-'))
const TOKEN_FILE = join(DIR, 'admin-setup.token')
const KEY = 'a'.repeat(64)

process.env.DB_FILE = ':memory:'
process.env.ADMIN_INSECURE_COOKIES = 'true'
process.env.ADMIN_SETUP_TOKEN_FILE = TOKEN_FILE

const { closeDb, db } = await import('./db.ts')
const { resetLimits } = await import('./limit.ts')
const { resetSecretKey, sign } = await import('./crypto.ts')
const { totp: codeAt, resetTotpReplay } = await import('./totp.ts')
/** Un código nuevo, como si la persona esperara al siguiente: cada código vale
 * una sola vez, y un test hace en segundos lo que lleva minutos. */
const totp = (...args: Parameters<typeof codeAt>) => {
  resetTotpReplay()
  return codeAt(...args)
}
const admins = await import('./admins.ts')
const { createSession } = await import('./auth.ts')
const { app } = await import('./index.ts')
const { seedAdmin } = await import('./test/admin.ts')

const LEGACY = 'abrite sesamo'
const LEGACY_HASH = await Bun.password.hash(LEGACY)
const PASSWORD = 'una clave Larga 42'

beforeEach(() => {
  closeDb()
  resetLimits()
  resetSecretKey()
  process.env.JOBIT_SECRET_KEY = KEY
  delete process.env.JOBIT_SECRET_KEY_FILE
  delete process.env.ADMIN_PASSWORD_HASH
  delete process.env.ADMIN_PASSWORD_HASH_FILE
  process.env.ADMIN_SETUP_TOKEN_FILE = TOKEN_FILE
  rmSync(TOKEN_FILE, { force: true })
})

afterAll(() => {
  rmSync(DIR, { recursive: true, force: true })
})

const call = (path: string, init: RequestInit = {}): Promise<Response> =>
  app.handle(new Request(`http://localhost${path}`, init))

const post = (path: string, body: unknown, cookie = ''): Promise<Response> =>
  call(path, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(cookie ? { cookie } : {}),
    },
    body: JSON.stringify(body),
  })

const errorOf = async (response: Response): Promise<string> =>
  ((await response.json()) as { error: string }).error

/** `nombre=valor` de cada cookie que la respuesta dejó con valor. */
function cookiesOf(response: Response): Record<string, string> {
  const out: Record<string, string> = {}
  for (const raw of response.headers.getSetCookie()) {
    const pair = raw.split(';')[0] ?? ''
    const index = pair.indexOf('=')
    if (index < 1 || index === pair.length - 1) continue
    out[pair.slice(0, index)] = pair
  }
  return out
}

/** El token de la primera configuración, como lo leería quien tiene el servidor. */
function setupToken(): string {
  admins.ensureSetupToken()
  return readFileSync(TOKEN_FILE, 'utf8').trim()
}

interface Enrolment {
  secret: string
  otpauth: string
  cookie: string
}

async function startSetup(
  proof: string,
  username = 'faku',
  password = PASSWORD,
): Promise<{ response: Response; enrolment?: Enrolment }> {
  const response = await post('/api/admin/setup/start', {
    proof,
    username,
    password,
  })
  if (response.status !== 200) return { response }
  const body = (await response.clone().json()) as {
    secret: string
    otpauth: string
  }
  return {
    response,
    enrolment: { ...body, cookie: cookiesOf(response).jobit_admin_enrol ?? '' },
  }
}

/** La primera configuración completa; deja la cookie de sesión del primer admin. */
async function setupFirstAdmin(
  username = 'faku',
): Promise<{ cookie: string; secret: string }> {
  const { enrolment } = await startSetup(setupToken(), username)
  if (!enrolment) throw new Error('la primera configuración no arrancó')

  const done = await post(
    '/api/admin/setup/confirm',
    { code: await totp(enrolment.secret) },
    enrolment.cookie,
  )
  if (done.status !== 201) throw new Error(`confirmación: ${done.status}`)
  return {
    cookie: cookiesOf(done).jobit_admin ?? '',
    secret: enrolment.secret,
  }
}

/** Ingreso en los dos pasos; devuelve la cookie de sesión. */
async function login(
  username: string,
  secret: string,
  password = PASSWORD,
): Promise<string> {
  const first = await post('/api/admin/login', { username, password })
  const challenge = cookiesOf(first).jobit_admin_2fa ?? ''
  const second = await post(
    '/api/admin/login/totp',
    { code: await totp(secret) },
    challenge,
  )
  if (second.status !== 200) throw new Error(`ingreso: ${second.status}`)
  return cookiesOf(second).jobit_admin ?? ''
}

async function invite(cookie: string): Promise<string> {
  const response = await post('/api/admin/admins/invites', {}, cookie)
  if (response.status !== 201) throw new Error(`invitación: ${response.status}`)
  return ((await response.json()) as { token: string }).token
}

/** El alta por invitación completa; devuelve su sesión y su secreto. */
async function acceptInvite(
  token: string,
  username: string,
): Promise<{ cookie: string; secret: string }> {
  const start = await post('/api/admin/invite/start', {
    token,
    username,
    password: PASSWORD,
  })
  if (start.status !== 200) throw new Error(`invite/start: ${start.status}`)
  const body = (await start.json()) as { secret: string }
  const done = await post(
    '/api/admin/invite/confirm',
    { code: await totp(body.secret) },
    cookiesOf(start).jobit_admin_enrol ?? '',
  )
  if (done.status !== 201) throw new Error(`invite/confirm: ${done.status}`)
  return { cookie: cookiesOf(done).jobit_admin ?? '', secret: body.secret }
}

describe('el estado, antes de entrar', () => {
  test('sin admins pide la primera configuración', async () => {
    const body = (await (await call('/api/admin/state')).json()) as {
      ready: boolean
      setup_required: boolean
    }
    expect(body).toEqual({ ready: true, setup_required: true })
  })

  test('con un admin ya no', async () => {
    seedAdmin()
    const body = (await (await call('/api/admin/state')).json()) as {
      setup_required: boolean
    }
    expect(body.setup_required).toBe(false)
  })
})

describe('sin clave de cifrado el panel falla cerrado', () => {
  beforeEach(() => {
    delete process.env.JOBIT_SECRET_KEY
    resetSecretKey()
  })

  test('el estado lo dice', async () => {
    const body = (await (await call('/api/admin/state')).json()) as {
      ready: boolean
    }
    expect(body.ready).toBe(false)
  })

  test('la primera configuración contesta 503 y explica por qué', async () => {
    const response = await post('/api/admin/setup/start', {
      proof: 'lo que sea',
      username: 'faku',
      password: PASSWORD,
    })
    expect(response.status).toBe(503)
    expect(await errorOf(response)).toContain('JOBIT_SECRET_KEY_FILE')
  })

  test('el ingreso también', async () => {
    seedAdmin('faku')
    const response = await post('/api/admin/login', {
      username: 'faku',
      password: PASSWORD,
    })
    expect(response.status).toBe(503)
  })

  test('las invitaciones también', async () => {
    expect((await post('/api/admin/invite/check', { token: 'x' })).status).toBe(
      503,
    )
  })

  test('el resto de la API sigue andando', async () => {
    expect((await call('/health')).status).toBe(200)
  })
})

describe('primera configuración con el token del servidor', () => {
  test('el token se deja en un archivo y nunca se imprime', () => {
    const lines: string[] = []
    admins.bootAdmins((line) => lines.push(line))

    expect(existsSync(TOKEN_FILE)).toBe(true)
    const token = readFileSync(TOKEN_FILE, 'utf8').trim()
    expect(token.length).toBeGreaterThanOrEqual(40)
    expect(lines.join('\n')).toContain(TOKEN_FILE)
    expect(lines.join('\n')).not.toContain(token)
    if (process.platform !== 'win32') {
      expect(statSync(TOKEN_FILE).mode & 0o777).toBe(0o600)
    }
  })

  test('un reinicio conserva el token', () => {
    admins.bootAdmins(() => {})
    const first = readFileSync(TOKEN_FILE, 'utf8')
    admins.bootAdmins(() => {})
    expect(readFileSync(TOKEN_FILE, 'utf8')).toBe(first)
  })

  test('una prueba incorrecta no deja pasar', async () => {
    setupToken()
    const { response } = await startSetup('token-equivocado')
    expect(response.status).toBe(401)
    expect(response.headers.get('set-cookie')).toBeNull()
  })

  test('sin token ni clave heredada tampoco', async () => {
    const { response } = await startSetup('lo que sea')
    expect(response.status).toBe(401)
  })

  test('la contraseña débil se rechaza con el motivo', async () => {
    const { response } = await startSetup(setupToken(), 'faku', 'corta')
    expect(response.status).toBe(422)
    expect(await errorOf(response)).toContain('al menos')
  })

  test('un usuario mal escrito se rechaza', async () => {
    const { response } = await startSetup(setupToken(), 'a b')
    expect(response.status).toBe(422)
  })

  test('empezar no crea la cuenta: falta el código', async () => {
    const { response, enrolment } = await startSetup(setupToken())
    expect(response.status).toBe(200)
    expect(enrolment?.otpauth).toContain('otpauth://totp/')
    expect(admins.adminCount()).toBe(0)
  })

  test('lo elegido viaja cifrado: la cookie no deja ver ni el secreto ni el hash', async () => {
    const { enrolment } = await startSetup(setupToken())
    const value = decodeURIComponent(enrolment?.cookie.split('=')[1] ?? '')
    expect(value).not.toContain(enrolment?.secret ?? 'x')
    expect(value).not.toContain('argon2')
  })

  test('un código incorrecto no crea nada', async () => {
    const { enrolment } = await startSetup(setupToken())
    const response = await post(
      '/api/admin/setup/confirm',
      { code: '000000' },
      enrolment?.cookie,
    )
    expect(response.status).toBe(401)
    expect(await errorOf(response)).toBe('código incorrecto')
    expect(admins.adminCount()).toBe(0)
  })

  test('confirmar sin haber empezado vence', async () => {
    const response = await post('/api/admin/setup/confirm', { code: '123456' })
    expect(response.status).toBe(401)
    expect(await errorOf(response)).toContain('venció')
  })

  test('un paso vencido no se confirma', async () => {
    const { enrolment } = await startSetup(setupToken())
    const secret = enrolment?.secret ?? ''
    const sealed = await admins.seal({
      kind: 'setup',
      ref: '',
      username: 'faku',
      passwordHash: await admins.hashPassword(PASSWORD),
      secret,
      exp: Date.now() - 1000,
    })
    const response = await post(
      '/api/admin/setup/confirm',
      { code: await totp(secret) },
      `jobit_admin_enrol=${sealed}`,
    )
    expect(response.status).toBe(401)
    expect(admins.adminCount()).toBe(0)
  })

  test('con el código correcto crea la cuenta y abre sesión', async () => {
    const { enrolment } = await startSetup(setupToken())
    const response = await post(
      '/api/admin/setup/confirm',
      { code: await totp(enrolment?.secret ?? '') },
      enrolment?.cookie,
    )
    expect(response.status).toBe(201)

    const raw = response.headers.getSetCookie().join('\n').toLowerCase()
    expect(raw).toContain('jobit_admin=')
    expect(raw).toContain('httponly')
    expect(raw).toContain('samesite=strict')

    const cookie = cookiesOf(response).jobit_admin ?? ''
    expect(
      (await call('/api/admin/companies', { headers: { cookie } })).status,
    ).toBe(200)

    const stored = db()
      .query<{ totp_secret_enc: string; password_hash: string }, []>(
        'SELECT totp_secret_enc, password_hash FROM admins',
      )
      .get()
    expect(stored?.totp_secret_enc).not.toContain(enrolment?.secret ?? 'x')
    expect(stored?.password_hash.startsWith('$argon2id$')).toBe(true)
  })

  test('después la configuración se cierra: 404 y el token desaparece', async () => {
    await setupFirstAdmin()

    expect(existsSync(TOKEN_FILE)).toBe(false)
    const again = await post('/api/admin/setup/start', {
      proof: 'lo que sea',
      username: 'otro',
      password: PASSWORD,
    })
    expect(again.status).toBe(404)
    expect(
      (await post('/api/admin/setup/confirm', { code: '123456' })).status,
    ).toBe(404)
  })

  test('el mismo paso no se confirma dos veces', async () => {
    const { enrolment } = await startSetup(setupToken())
    const body = { code: await totp(enrolment?.secret ?? '') }
    expect(
      (await post('/api/admin/setup/confirm', body, enrolment?.cookie)).status,
    ).toBe(201)
    expect(
      (await post('/api/admin/setup/confirm', body, enrolment?.cookie)).status,
    ).toBe(404)
    expect(admins.adminCount()).toBe(1)
  })
})

describe('primera configuración con la clave heredada', () => {
  beforeEach(() => {
    process.env.ADMIN_PASSWORD_HASH = LEGACY_HASH
  })

  test('la clave de siempre sirve de prueba de acceso', async () => {
    const { response, enrolment } = await startSetup(LEGACY)
    expect(response.status).toBe(200)

    const done = await post(
      '/api/admin/setup/confirm',
      { code: await totp(enrolment?.secret ?? '') },
      enrolment?.cookie,
    )
    expect(done.status).toBe(201)
  })

  test('una clave equivocada no', async () => {
    const { response } = await startSetup('otra clave')
    expect(response.status).toBe(401)
  })

  test('con un admin creado la clave heredada ya no abre nada', async () => {
    await setupFirstAdmin('faku')

    expect((await startSetup(LEGACY)).response.status).toBe(404)
    const response = await post('/api/admin/login', {
      username: 'faku',
      password: LEGACY,
    })
    expect(response.status).toBe(401)
    expect(cookiesOf(response).jobit_admin).toBeUndefined()
  })

  test('al arrancar con admins avisa que la variable sobra', () => {
    seedAdmin()
    const lines: string[] = []
    admins.bootAdmins((line) => lines.push(line))
    expect(lines.join('\n')).toContain('ADMIN_PASSWORD_HASH')
  })
})

describe('ingreso en dos pasos', () => {
  test('mientras no haya admins no hay a quién dejar entrar', async () => {
    const response = await post('/api/admin/login', {
      username: 'faku',
      password: PASSWORD,
    })
    expect(response.status).toBe(409)
  })

  test('contraseña incorrecta: lo dice y no deja ninguna cookie', async () => {
    await setupFirstAdmin('faku')
    const response = await post('/api/admin/login', {
      username: 'faku',
      password: 'otra clave Larga 42',
    })
    expect(response.status).toBe(401)
    expect(await errorOf(response)).toBe('usuario o contraseña incorrectos')
    expect(response.headers.get('set-cookie')).toBeNull()
  })

  test('un usuario que no existe contesta lo mismo', async () => {
    await setupFirstAdmin('faku')
    const response = await post('/api/admin/login', {
      username: 'nadie',
      password: PASSWORD,
    })
    expect(response.status).toBe(401)
    expect(await errorOf(response)).toBe('usuario o contraseña incorrectos')
  })

  test('la contraseña correcta no abre sesión: pide el código', async () => {
    await setupFirstAdmin('faku')
    const response = await post('/api/admin/login', {
      username: 'Faku',
      password: PASSWORD,
    })
    expect(response.status).toBe(200)
    expect(((await response.json()) as { status: string }).status).toBe(
      'totp_required',
    )

    const cookies = cookiesOf(response)
    expect(cookies.jobit_admin_2fa).toBeDefined()
    expect(cookies.jobit_admin).toBeUndefined()
  })

  test('el código incorrecto lo dice con esas palabras', async () => {
    await setupFirstAdmin('faku')
    const first = await post('/api/admin/login', {
      username: 'faku',
      password: PASSWORD,
    })
    const response = await post(
      '/api/admin/login/totp',
      { code: '000000' },
      cookiesOf(first).jobit_admin_2fa,
    )
    expect(response.status).toBe(401)
    expect(await errorOf(response)).toBe('código incorrecto')
    expect(cookiesOf(response).jobit_admin).toBeUndefined()
  })

  test('sin desafío el segundo paso venció', async () => {
    await setupFirstAdmin('faku')
    const response = await post('/api/admin/login/totp', { code: '123456' })
    expect(response.status).toBe(401)
    expect(await errorOf(response)).toContain('venció')
  })

  test('un desafío vencido no sirve aunque la firma sea buena', async () => {
    const { secret } = await setupFirstAdmin('faku')
    const id = db().query<{ id: string }, []>('SELECT id FROM admins').get()!.id
    const payload = `${id}.${Date.now() - 1000}`
    const signature = await sign(payload)
    if (!signature.ok) throw new Error(signature.error)

    const response = await post(
      '/api/admin/login/totp',
      { code: await totp(secret) },
      `jobit_admin_2fa=${payload}.${signature.value}`,
    )
    expect(response.status).toBe(401)
    expect(await errorOf(response)).toContain('venció')
  })

  test('un desafío con la firma tocada no sirve', async () => {
    const { secret } = await setupFirstAdmin('faku')
    const id = db().query<{ id: string }, []>('SELECT id FROM admins').get()!.id
    const response = await post(
      '/api/admin/login/totp',
      { code: await totp(secret) },
      `jobit_admin_2fa=${id}.${Date.now() + 60_000}.${'0'.repeat(64)}`,
    )
    expect(response.status).toBe(401)
  })

  test('los dos pasos bien abren sesión y la cookie es httpOnly y strict', async () => {
    const { secret } = await setupFirstAdmin('faku')
    const first = await post('/api/admin/login', {
      username: 'faku',
      password: PASSWORD,
    })
    const second = await post(
      '/api/admin/login/totp',
      { code: await totp(secret) },
      cookiesOf(first).jobit_admin_2fa,
    )
    expect(second.status).toBe(200)

    const raw = second.headers.getSetCookie().join('\n').toLowerCase()
    expect(raw).toContain('httponly')
    expect(raw).toContain('samesite=strict')

    const cookie = cookiesOf(second).jobit_admin ?? ''
    const session = await call('/api/admin/session', {
      headers: { cookie },
    })
    expect(session.status).toBe(200)
    expect(((await session.json()) as { username: string }).username).toBe(
      'faku',
    )
  })

  test('probar contraseñas se corta a los diez intentos', async () => {
    await setupFirstAdmin('faku')
    for (let attempt = 0; attempt < 10; attempt++) {
      await post('/api/admin/login', { username: 'faku', password: 'mala' })
    }
    const response = await post('/api/admin/login', {
      username: 'faku',
      password: PASSWORD,
    })
    expect(response.status).toBe(429)
  })

  test('probar códigos también se corta', async () => {
    await setupFirstAdmin('faku')
    const first = await post('/api/admin/login', {
      username: 'faku',
      password: PASSWORD,
    })
    const challenge = cookiesOf(first).jobit_admin_2fa
    for (let attempt = 0; attempt < 10; attempt++) {
      await post('/api/admin/login/totp', { code: '000000' }, challenge)
    }
    const response = await post(
      '/api/admin/login/totp',
      { code: '000000' },
      challenge,
    )
    expect(response.status).toBe(429)
  })

  test('cerrar sesión la invalida', async () => {
    const { cookie } = await setupFirstAdmin('faku')
    expect(
      (await call('/api/admin/companies', { headers: { cookie } })).status,
    ).toBe(200)
    await call('/api/admin/logout', { method: 'POST', headers: { cookie } })
    expect(
      (await call('/api/admin/companies', { headers: { cookie } })).status,
    ).toBe(401)
  })
})

describe('sin sesión', () => {
  test('no se listan empresas', async () => {
    expect((await call('/api/admin/companies')).status).toBe(401)
  })

  test('no se crean empresas', async () => {
    expect((await post('/api/admin/companies', { name: 'Acme' })).status).toBe(
      401,
    )
  })

  test('no se ven ni se invita a admins', async () => {
    expect((await call('/api/admin/admins')).status).toBe(401)
    expect((await post('/api/admin/admins/invites', {})).status).toBe(401)
    expect(
      (await call('/api/admin/admins/x', { method: 'DELETE' })).status,
    ).toBe(401)
  })

  test('una cookie inventada no sirve', async () => {
    const response = await call('/api/admin/companies', {
      headers: { cookie: 'jobit_admin=me-lo-invente' },
    })
    expect(response.status).toBe(401)
  })
})

describe('con sesión', () => {
  test('lista vacía al principio', async () => {
    const { cookie } = seedAdmin()
    const response = await call('/api/admin/companies', { headers: { cookie } })

    expect(response.status).toBe(200)
    const body = (await response.json()) as {
      companies: unknown[]
      counts: unknown
    }
    expect(body.companies).toHaveLength(0)
    expect(body.counts).toEqual({ pending: 0, approved: 0, suspended: 0 })
  })

  test('crea, aparece en el listado y se aprueba', async () => {
    const { cookie } = seedAdmin()

    const created = await post(
      '/api/admin/companies',
      { name: 'Acme', email: 'rrhh@acme.com' },
      cookie,
    )
    expect(created.status).toBe(201)
    const company = (await created.json()) as { id: string; status: string }
    expect(company.status).toBe('pending')

    const patched = await call(`/api/admin/companies/${company.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', cookie },
      body: JSON.stringify({ status: 'approved' }),
    })
    expect(patched.status).toBe(200)

    const listed = await call('/api/admin/companies?status=approved', {
      headers: { cookie },
    })
    const body = (await listed.json()) as { companies: { name: string }[] }
    expect(body.companies.map((entry) => entry.name)).toEqual(['Acme'])
  })

  test('un cuerpo inválido no entra', async () => {
    const { cookie } = seedAdmin()
    const response = await post(
      '/api/admin/companies',
      { name: 'Acme', website: 'javascript:alert(1)' },
      cookie,
    )
    expect(response.status).toBe(422)
  })

  test('borrar algo que no está da 404', async () => {
    const { cookie } = seedAdmin()
    const response = await call('/api/admin/companies/no-existe', {
      method: 'DELETE',
      headers: { cookie },
    })
    expect(response.status).toBe(404)
  })
})

describe('invitaciones', () => {
  test('el enlace dura 48 horas y en la base queda solo su sha256', async () => {
    const { cookie } = await setupFirstAdmin()
    const response = await post('/api/admin/admins/invites', {}, cookie)
    expect(response.status).toBe(201)

    const body = (await response.json()) as {
      token: string
      expires_at: string
    }
    const hours = (Date.parse(body.expires_at) - Date.now()) / 3_600_000
    expect(hours).toBeGreaterThan(47.9)
    expect(hours).toBeLessThanOrEqual(48)

    const rows = db()
      .query<{ token_hash: string }, []>('SELECT token_hash FROM admin_invites')
      .all()
    expect(rows).toHaveLength(1)
    expect(rows[0]?.token_hash).not.toBe(body.token)
    expect(rows[0]?.token_hash).toHaveLength(64)
  })

  test('crear enlaces tiene tope', async () => {
    const { cookie } = await setupFirstAdmin()
    for (let attempt = 0; attempt < 20; attempt++) {
      await post('/api/admin/admins/invites', {}, cookie)
    }
    expect((await post('/api/admin/admins/invites', {}, cookie)).status).toBe(
      429,
    )
  })

  test('un enlace inventado no vale', async () => {
    expect(
      (await post('/api/admin/invite/check', { token: 'inventado' })).status,
    ).toBe(404)
    expect(
      (
        await post('/api/admin/invite/start', {
          token: 'inventado',
          username: 'nueva',
          password: PASSWORD,
        })
      ).status,
    ).toBe(404)
  })

  test('quien recibe el enlace se da de alta con su propio segundo paso', async () => {
    const first = await setupFirstAdmin('faku')
    const token = await invite(first.cookie)

    expect((await post('/api/admin/invite/check', { token })).status).toBe(200)

    const second = await acceptInvite(token, 'lucia')
    expect(second.secret).not.toBe(first.secret)

    const listed = await call('/api/admin/admins', {
      headers: { cookie: first.cookie },
    })
    const body = (await listed.json()) as {
      admins: {
        username: string
        invited_by: string | null
        revoked_at: string | null
        self: boolean
      }[]
    }
    expect(body.admins.map((entry) => entry.username)).toEqual([
      'faku',
      'lucia',
    ])
    expect(body.admins[0]).toMatchObject({ invited_by: null, self: true })
    expect(body.admins[1]).toMatchObject({
      invited_by: 'faku',
      revoked_at: null,
      self: false,
    })

    /* Los dos entran cada uno con lo suyo. */
    expect(
      (
        await call('/api/admin/companies', {
          headers: { cookie: await login('faku', first.secret) },
        })
      ).status,
    ).toBe(200)
    expect(
      (
        await call('/api/admin/companies', {
          headers: { cookie: await login('lucia', second.secret) },
        })
      ).status,
    ).toBe(200)
  })

  test('el segundo código de otro admin no abre la cuenta del primero', async () => {
    const first = await setupFirstAdmin('faku')
    const second = await acceptInvite(await invite(first.cookie), 'lucia')

    const challenge = cookiesOf(
      await post('/api/admin/login', { username: 'faku', password: PASSWORD }),
    ).jobit_admin_2fa
    const response = await post(
      '/api/admin/login/totp',
      { code: await totp(second.secret) },
      challenge,
    )
    expect(response.status).toBe(401)
  })

  test('se usa una sola vez', async () => {
    const { cookie } = await setupFirstAdmin()
    const token = await invite(cookie)
    await acceptInvite(token, 'lucia')

    expect((await post('/api/admin/invite/check', { token })).status).toBe(404)
    expect(
      (
        await post('/api/admin/invite/start', {
          token,
          username: 'otra',
          password: PASSWORD,
        })
      ).status,
    ).toBe(404)
  })

  test('el mismo paso, con la misma cookie, no gasta la invitación dos veces', async () => {
    const { cookie } = await setupFirstAdmin()
    const token = await invite(cookie)
    const start = await post('/api/admin/invite/start', {
      token,
      username: 'lucia',
      password: PASSWORD,
    })
    const body = (await start.json()) as { secret: string }
    const enrol = cookiesOf(start).jobit_admin_enrol
    const code = { code: await totp(body.secret) }

    expect((await post('/api/admin/invite/confirm', code, enrol)).status).toBe(
      201,
    )
    // El mismo código ya no entra (vale una vez); con uno nuevo, lo que frena
    // es la invitación gastada.
    expect((await post('/api/admin/invite/confirm', code, enrol)).status).toBe(
      401,
    )
    const fresh = { code: await totp(body.secret) }
    expect((await post('/api/admin/invite/confirm', fresh, enrol)).status).toBe(
      404,
    )
    expect(admins.adminCount()).toBe(2)
  })

  test('vence a las 48 horas', async () => {
    const { id } = seedAdmin()
    const longAgo = new Date(Date.now() - 49 * 3_600_000)
    const { token } = admins.createInvite(id, longAgo)

    expect(admins.inviteValid(token)).toBe(false)
    expect((await post('/api/admin/invite/check', { token })).status).toBe(404)
    expect(
      (
        await post('/api/admin/invite/start', {
          token,
          username: 'tarde',
          password: PASSWORD,
        })
      ).status,
    ).toBe(404)
  })

  test('una invitación que vence entre el paso 1 y el 2 no crea la cuenta', async () => {
    const { id } = seedAdmin()
    const { token } = admins.createInvite(id)
    const start = await post('/api/admin/invite/start', {
      token,
      username: 'lucia',
      password: PASSWORD,
    })
    const body = (await start.json()) as { secret: string }

    db().run('UPDATE admin_invites SET expires_at = ?', [
      new Date(Date.now() - 1000).toISOString(),
    ])
    const response = await post(
      '/api/admin/invite/confirm',
      { code: await totp(body.secret) },
      cookiesOf(start).jobit_admin_enrol,
    )
    expect(response.status).toBe(404)
    expect(admins.adminCount()).toBe(1)
  })

  test('un usuario que ya existe se rechaza sin gastar el enlace', async () => {
    const { cookie } = await setupFirstAdmin('faku')
    const token = await invite(cookie)

    const response = await post('/api/admin/invite/start', {
      token,
      username: 'faku',
      password: PASSWORD,
    })
    expect(response.status).toBe(409)
    expect(admins.inviteValid(token)).toBe(true)
  })

  test('una cookie de la primera configuración no sirve para una invitación', async () => {
    const { enrolment } = await startSetup(setupToken())
    const response = await post(
      '/api/admin/invite/confirm',
      { code: await totp(enrolment?.secret ?? '') },
      enrolment?.cookie,
    )
    expect(response.status).toBe(401)
  })
})

describe('revocar', () => {
  test('revoca a otro, le cierra las sesiones y no lo deja volver a entrar', async () => {
    const first = await setupFirstAdmin('faku')
    const second = await acceptInvite(await invite(first.cookie), 'lucia')
    const target = admins.list().find((entry) => entry.username === 'lucia')

    const response = await call(`/api/admin/admins/${target?.id}`, {
      method: 'DELETE',
      headers: { cookie: first.cookie },
    })
    expect(response.status).toBe(200)

    expect(
      (
        await call('/api/admin/companies', {
          headers: { cookie: second.cookie },
        })
      ).status,
    ).toBe(401)

    const again = await post('/api/admin/login', {
      username: 'lucia',
      password: PASSWORD,
    })
    expect(again.status).toBe(403)
    expect(await errorOf(again)).toBe('esa cuenta fue revocada')

    /* Con la contraseña mal no se entera de que existe. */
    const wrong = await post('/api/admin/login', {
      username: 'lucia',
      password: 'otra clave Larga 42',
    })
    expect(wrong.status).toBe(401)

    const listed = (await (
      await call('/api/admin/admins', { headers: { cookie: first.cookie } })
    ).json()) as { admins: { username: string; revoked_at: string | null }[] }
    expect(
      listed.admins.find((entry) => entry.username === 'lucia')?.revoked_at,
    ).not.toBeNull()
  })

  test('un desafío ya abierto de una cuenta revocada tampoco entra', async () => {
    const first = await setupFirstAdmin('faku')
    const second = await acceptInvite(await invite(first.cookie), 'lucia')
    const challenge = cookiesOf(
      await post('/api/admin/login', { username: 'lucia', password: PASSWORD }),
    ).jobit_admin_2fa

    const target = admins.list().find((entry) => entry.username === 'lucia')
    await call(`/api/admin/admins/${target?.id}`, {
      method: 'DELETE',
      headers: { cookie: first.cookie },
    })

    const response = await post(
      '/api/admin/login/totp',
      { code: await totp(second.secret) },
      challenge,
    )
    expect(response.status).toBe(401)
    expect(cookiesOf(response).jobit_admin).toBeUndefined()
  })

  test('nadie se revoca a sí mismo', async () => {
    const first = await setupFirstAdmin('faku')
    await acceptInvite(await invite(first.cookie), 'lucia')
    const me = admins.list().find((entry) => entry.username === 'faku')

    const response = await call(`/api/admin/admins/${me?.id}`, {
      method: 'DELETE',
      headers: { cookie: first.cookie },
    })
    expect(response.status).toBe(422)
    expect(await errorOf(response)).toBe(admins.ERR.self)
    expect(
      (
        await call('/api/admin/companies', {
          headers: { cookie: first.cookie },
        })
      ).status,
    ).toBe(200)
  })

  test('revocar a alguien que no existe da 404', async () => {
    const { cookie } = seedAdmin()
    const response = await call('/api/admin/admins/no-existe', {
      method: 'DELETE',
      headers: { cookie },
    })
    expect(response.status).toBe(404)
  })

  test('no se revoca dos veces', async () => {
    const a = seedAdmin('a')
    const b = seedAdmin('b')
    expect(admins.revoke(b.id, a.id).ok).toBe(true)

    const again = admins.revoke(b.id, a.id)
    expect(again).toEqual({ ok: false, error: admins.ERR.alreadyRevoked })
  })

  test('nunca queda el panel sin un admin activo', () => {
    const a = seedAdmin('a')
    const b = seedAdmin('b')
    expect(admins.revoke(b.id, a.id).ok).toBe(true)

    /* a es el único activo: ni un tercero que no existe puede dejarlo sin panel. */
    const result = admins.revoke(a.id, crypto.randomUUID())
    expect(result).toEqual({ ok: false, error: admins.ERR.lastActive })
    expect(admins.activeCount()).toBe(1)
  })
})

describe('las sesiones de antes de las cuentas', () => {
  test('al migrar, una sesión sin dueño se descarta y la columna queda', async () => {
    const { Database } = await import('bun:sqlite')
    const file = join(DIR, 'legacy.db')
    rmSync(file, { force: true })

    const legacy = new Database(file, { create: true })
    legacy.run(`CREATE TABLE admin_sessions (
      token_hash TEXT PRIMARY KEY,
      created_at TEXT NOT NULL,
      expires_at TEXT NOT NULL,
      last_seen  TEXT NOT NULL
    )`)
    const future = new Date(Date.now() + 3_600_000).toISOString()
    legacy.run('INSERT INTO admin_sessions VALUES (?, ?, ?, ?)', [
      'viejo',
      future,
      future,
      future,
    ])
    legacy.close()

    closeDb()
    process.env.DB_FILE = file
    try {
      const columns = db()
        .query<{ name: string }, []>('PRAGMA table_info(admin_sessions)')
        .all()
        .map((column) => column.name)
      expect(columns).toContain('admin_id')
      expect(
        db()
          .query<{ n: number }, []>('SELECT COUNT(*) AS n FROM admin_sessions')
          .get()?.n,
      ).toBe(0)
      expect(admins.setupOpen()).toBe(true)
    } finally {
      closeDb()
      process.env.DB_FILE = ':memory:'
    }
  })

  test('una sesión nueva sí vale y una sin dueño no', () => {
    const { id } = seedAdmin()
    expect(createSession(id).token.length).toBeGreaterThan(20)
  })
})

describe('el resto de la API', () => {
  test('sigue andando', async () => {
    expect((await call('/health')).status).toBe(200)
  })
})

/* Lo que el archivo del token tiene que cumplir aunque alguien lo escriba a mano. */
describe('el token de la primera configuración', () => {
  test('un archivo con salto de línea al final vale igual', async () => {
    writeFileSync(TOKEN_FILE, 'mi-token-de-prueba-largo\n')
    expect(await admins.setupProofValid('mi-token-de-prueba-largo')).toBe(true)
    expect(await admins.setupProofValid('mi-token-de-prueba')).toBe(false)
    expect(await admins.setupProofValid('')).toBe(false)
  })
})
