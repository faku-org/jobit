import { beforeEach, describe, expect, spyOn, test } from 'bun:test'

process.env.DB_FILE = ':memory:'
process.env.ADMIN_INSECURE_COOKIES = 'true'
process.env.UPLOADS_DIR = `${process.env.TMPDIR ?? process.env.TEMP ?? '.'}/jobit-test-uploads`

const KEY = Buffer.from(crypto.getRandomValues(new Uint8Array(32))).toString(
  'base64url',
)

const { closeDb } = await import('./db.ts')
const { resetSecretKey } = await import('./crypto.ts')
const { resetLimits } = await import('./limit.ts')
const companies = await import('./companies.ts')
const accounts = await import('./company-accounts.ts')
const emails = await import('./company-emails.ts')
const members = await import('./company-members.ts')
const users = await import('./users.ts')
const { totp: codeAt, resetTotpReplay } = await import('./totp.ts')
/** Un código nuevo, como si la persona esperara al siguiente: cada código vale
 * una sola vez, y un test hace en segundos lo que lleva minutos. */
const totp = (...args: Parameters<typeof codeAt>) => {
  resetTotpReplay()
  return codeAt(...args)
}
const { appendEvents } = await import('./events.ts')
const { app } = await import('./index.ts')
const { default: sharp } = await import('sharp')
/** Un PNG de verdad (120×120): el pipeline lo decodifica, una cabecera suelta ya no alcanza. */
const logoPng = new Uint8Array(
  await sharp({
    create: {
      width: 120,
      height: 120,
      channels: 4,
      background: { r: 24, g: 90, b: 180, alpha: 1 },
    },
  })
    .png()
    .toBuffer(),
)

beforeEach(() => {
  closeDb()
  resetLimits()
  resetSecretKey()
  process.env.JOBIT_SECRET_KEY = KEY
  delete process.env.JOBIT_SECRET_KEY_FILE
})

const call = (path: string, init: RequestInit = {}): Promise<Response> =>
  app.handle(new Request(`http://localhost${path}`, init))

const json = (body: unknown, method = 'POST'): RequestInit => ({
  method,
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(body),
})

const withCookie = (init: RequestInit, cookie: string): RequestInit => ({
  ...init,
  headers: { ...(init.headers as Record<string, string>), cookie },
})

function cookieNamed(response: Response, name: string): string {
  const headers = response.headers as Headers & {
    getSetCookie?: () => string[]
  }
  const many = headers.getSetCookie?.() ?? []
  const raw =
    many.length > 0 ? many : [response.headers.get('set-cookie') ?? '']
  return (
    raw
      .map((entry) => entry.split(';')[0] ?? '')
      .find((pair) => pair.startsWith(`${name}=`)) ?? ''
  )
}

/** Completa la activación del segundo paso obligatorio y devuelve la cookie. */
async function completeTotp(challenge: string): Promise<string> {
  const start = await call(
    '/api/empresas/auth/totp/setup',
    withCookie(json({}), challenge),
  )
  const setup = (await start.json()) as { secret: string }
  const code = await totp(setup.secret)
  const done = await call(
    '/api/empresas/auth/totp/setup',
    withCookie(json({ code }), challenge),
  )
  return cookieNamed(done, 'jobit_company')
}

async function registerCompany(
  name: string,
  email: string,
  password = 'una-clave-larga',
): Promise<{
  response: Response
  cookie: string
  id: string
  slug: string
  codes: string[]
}> {
  const response = await call(
    '/api/empresas/auth/register',
    json({ name, email, password, accept_terms: true }),
  )
  const body = (await response.json()) as {
    company?: { id: string; slug: string }
  }
  const challenge = cookieNamed(response, 'jobit_company_2fa')
  const cookie = challenge ? await completeTotp(challenge) : ''
  return {
    response,
    cookie,
    id: body.company?.id ?? '',
    slug: body.company?.slug ?? '',
    codes: [],
  }
}

/** Entra con correo o slug, resolviendo el segundo paso. */
async function loginCompany(
  identifier: string,
  password = 'una-clave-larga',
): Promise<{ response: Response; cookie: string }> {
  const response = await call(
    '/api/empresas/auth/login',
    json({ identifier, password }),
  )
  const body = (await response.json()) as { status?: string }
  if (body.status === 'totp_required') {
    const challenge = cookieNamed(response, 'jobit_company_2fa')
    const company = companies.byEmailOrSlug(identifier)!
    const secret = await accounts.totpSecret(company.id)
    const code = secret ? await totp(secret) : ''
    const done = await call(
      '/api/empresas/auth/totp',
      withCookie(json({ code }), challenge),
    )
    return { response: done, cookie: cookieNamed(done, 'jobit_company') }
  }
  return { response, cookie: cookieNamed(response, 'jobit_company') }
}

describe('alta de empresa', () => {
  test('nace pendiente y pide el segundo paso antes de abrir sesión', async () => {
    const response = await call(
      '/api/empresas/auth/register',
      json({
        name: 'Acme',
        email: 'rrhh@acme.com',
        password: 'una-clave-larga',
        accept_terms: true,
      }),
    )
    const body = (await response.json()) as { status: string }
    expect(response.status).toBe(201)
    expect(body.status).toBe('totp_setup_required')
    expect(cookieNamed(response, 'jobit_company')).toBe('')
    expect(cookieNamed(response, 'jobit_company_2fa')).toContain(
      'jobit_company_2fa=',
    )

    const { cookie, id } = await registerCompany('Beta', 'rrhh@beta.com')
    expect(companies.byId(id)?.status).toBe('pending')
    expect(cookie).toContain('jobit_company=')
  })

  test('sin clave de cifrado la cuenta se crea sin publicar y sin guardar secreto en claro', async () => {
    resetSecretKey()
    delete process.env.JOBIT_SECRET_KEY
    const response = await call(
      '/api/empresas/auth/register',
      json({
        name: 'Acme',
        email: 'rrhh@acme.com',
        password: 'una-clave-larga',
        accept_terms: true,
      }),
    )
    expect(response.status).toBe(201)
    const body = (await response.json()) as {
      status: string
      company: {
        totp_enabled: boolean
        totp_available: boolean
        public_visible: boolean
      }
    }
    expect(body.status).toBe('totp_unavailable')
    expect(body.company.totp_enabled).toBe(false)
    expect(body.company.totp_available).toBe(false)
    expect(body.company.public_visible).toBe(false)
    /** La sesión del panel abre (con el aviso); el enrolamiento no: sin clave
     * el secreto jamás se guarda sin cifrar. */
    expect(cookieNamed(response, 'jobit_company')).toContain('jobit_company=')
    const setup = await call(
      '/api/empresas/auth/totp/setup',
      withCookie(json({}), cookieNamed(response, 'jobit_company_2fa')),
    )
    expect(setup.status).toBe(401)
  })

  test('no deja dos empresas con el mismo correo', async () => {
    await registerCompany('Acme', 'rrhh@acme.com')
    const second = await registerCompany('Beta', 'rrhh@acme.com')
    expect(second.response.status).toBe(422)
  })

  test('exige una contraseña con mínimos de seguridad', async () => {
    const weak = await call(
      '/api/empresas/auth/register',
      json({
        name: 'Acme',
        email: 'rrhh@acme.com',
        password: 'solominusculas',
        accept_terms: true,
      }),
    )
    expect(weak.status).toBe(422)

    const short = await call(
      '/api/empresas/auth/register',
      json({
        name: 'Acme',
        email: 'rrhh@acme.com',
        password: 'corta',
        accept_terms: true,
      }),
    )
    expect(short.status).toBe(422)
  })

  test('sin correo no hay cuenta, porque es con lo que se entra', async () => {
    const response = await call(
      '/api/empresas/auth/register',
      json({
        name: 'Acme',
        email: '',
        password: 'una-clave-larga',
        accept_terms: true,
      }),
    )
    expect(response.status).toBe(422)
  })
})

describe('entrar y salir', () => {
  test('entra con el correo y con el slug, con el segundo paso', async () => {
    const { slug } = await registerCompany('Acme', 'rrhh@acme.com')

    const byEmail = await loginCompany('rrhh@acme.com')
    const bySlug = await loginCompany(slug)
    expect(byEmail.response.status).toBe(200)
    expect(bySlug.response.status).toBe(200)
    expect(byEmail.cookie).toContain('jobit_company=')
  })

  test('el login no abre sesión hasta el código', async () => {
    await registerCompany('Acme', 'rrhh@acme.com')
    const response = await call(
      '/api/empresas/auth/login',
      json({ identifier: 'rrhh@acme.com', password: 'una-clave-larga' }),
    )
    const body = (await response.json()) as { status: string }
    expect(body.status).toBe('totp_required')
    expect(cookieNamed(response, 'jobit_company')).toBe('')
  })

  test('la clave que no es no entra', async () => {
    await registerCompany('Acme', 'rrhh@acme.com')
    const response = await call(
      '/api/empresas/auth/login',
      json({ identifier: 'rrhh@acme.com', password: 'otra-clave' }),
    )
    expect(response.status).toBe(401)
  })

  test('una empresa suspendida no entra aunque la clave esté bien', async () => {
    const { id } = await registerCompany('Acme', 'rrhh@acme.com')
    companies.update(id, { status: 'suspended' })

    const response = await call(
      '/api/empresas/auth/login',
      json({ identifier: 'rrhh@acme.com', password: 'una-clave-larga' }),
    )
    expect(response.status).toBe(403)
  })

  test('suspender corta la sesión que ya estaba abierta', async () => {
    const { cookie, id } = await registerCompany('Acme', 'rrhh@acme.com')
    expect(
      (await call('/api/empresas/session', withCookie({}, cookie))).status,
    ).toBe(200)

    companies.update(id, { status: 'suspended' })
    expect(
      (await call('/api/empresas/session', withCookie({}, cookie))).status,
    ).toBe(401)
  })

  test('sin sesión no se ve nada del panel', async () => {
    expect((await call('/api/empresas/offers')).status).toBe(401)
    expect((await call('/api/empresas/metrics')).status).toBe(401)
  })
})

describe('perfil de la empresa', () => {
  test('guarda teléfono, redes y sitio', async () => {
    const { cookie, id } = await registerCompany('Acme', 'rrhh@acme.com')

    const updated = await call(
      '/api/empresas/me',
      withCookie(
        json(
          {
            phone: '+598 99 123 456',
            socials: { linkedin: 'https://linkedin.com/company/acme' },
          },
          'PATCH',
        ),
        cookie,
      ),
    )
    const body = (await updated.json()) as {
      company: { phone: string; socials: Record<string, string> }
    }
    expect(updated.status).toBe(200)
    expect(body.company.phone).toBe('+598 99 123 456')
    expect(body.company.socials.linkedin).toBe(
      'https://linkedin.com/company/acme',
    )
    expect(companies.byId(id)?.socials.linkedin).toContain('linkedin.com')
  })

  test('guarda bajada, tamaño, color y destacados del directorio', async () => {
    const { cookie, id } = await registerCompany('Acme', 'rrhh@acme.com')

    const updated = await call(
      '/api/empresas/me',
      withCookie(
        json(
          {
            tagline: '  Bajada de Acme ',
            size: '2-10',
            brand_color: '#A4DD00',
            highlights: [' JobIt', 'Cortex '],
          },
          'PATCH',
        ),
        cookie,
      ),
    )
    const body = (await updated.json()) as {
      company: {
        tagline: string
        size: string
        brand_color: string
        highlights: string[]
      }
    }
    expect(updated.status).toBe(200)
    expect(body.company.tagline).toBe('Bajada de Acme')
    expect(body.company.size).toBe('2-10')
    expect(body.company.brand_color).toBe('#a4dd00')
    expect(body.company.highlights).toEqual(['JobIt', 'Cortex'])
    expect(companies.byId(id)?.brand_color).toBe('#a4dd00')
  })

  test('rechaza campos del directorio inválidos con 422', async () => {
    const { cookie } = await registerCompany('Acme', 'rrhh@acme.com')
    const invalid: Record<string, unknown>[] = [
      { tagline: 'x'.repeat(61) },
      { size: 'gigante' },
      { brand_color: 'rojo' },
      { brand_color: '#12345' },
      { highlights: ['a', 'b', 'c', 'd'] },
      { highlights: ['x'.repeat(25)] },
    ]
    for (const payload of invalid) {
      const response = await call(
        '/api/empresas/me',
        withCookie(json(payload, 'PATCH'), cookie),
      )
      expect(response.status).toBe(422)
    }
  })

  test('rechaza una red que no sea http(s)', async () => {
    const { cookie } = await registerCompany('Acme', 'rrhh@acme.com')
    const updated = await call(
      '/api/empresas/me',
      withCookie(
        json({ socials: { x: 'javascript:alert(1)' } }, 'PATCH'),
        cookie,
      ),
    )
    expect(updated.status).toBe(422)
  })
})

describe('privacidad, redes y dominio', () => {
  test('un usuario suelto en una red se guarda como URL', async () => {
    const { cookie } = await registerCompany('Acme', 'rrhh@acme.com')
    const updated = await call(
      '/api/empresas/me',
      withCookie(
        json(
          { socials: { instagram: '@acme', whatsapp: '+598 99 123 456' } },
          'PATCH',
        ),
        cookie,
      ),
    )
    const body = (await updated.json()) as {
      company: { socials: Record<string, string> }
    }
    expect(body.company.socials.instagram).toBe(
      'https://www.instagram.com/acme',
    )
    expect(body.company.socials.whatsapp).toBe('https://wa.me/59899123456')
  })

  test('guarda la privacidad del perfil', async () => {
    const { cookie } = await registerCompany('Acme', 'rrhh@acme.com')
    const updated = await call(
      '/api/empresas/me',
      withCookie(
        json({ privacy: { phone: false, email: false } }, 'PATCH'),
        cookie,
      ),
    )
    const body = (await updated.json()) as {
      company: { privacy: Record<string, boolean> }
    }
    expect(body.company.privacy).toEqual({
      phone: false,
      email: false,
      website: true,
      members: true,
    })
  })

  test('cargar el sitio devuelve el TXT a registrar', async () => {
    const { cookie } = await registerCompany('Acme', 'rrhh@acme.com')
    const updated = await call(
      '/api/empresas/me',
      withCookie(json({ website: 'https://acme.com' }, 'PATCH'), cookie),
    )
    const body = (await updated.json()) as {
      company: {
        website_verification: {
          record_name: string
          record_value: string
          verified: boolean
        }
      }
    }
    expect(body.company.website_verification.record_name).toBe(
      '_jobit.acme.com',
    )
    expect(body.company.website_verification.record_value).toContain(
      'jobit-verify=',
    )
    expect(body.company.website_verification.verified).toBe(false)
  })
})

describe('cambio de contraseña', () => {
  test('pide el segundo paso y un código por correo', async () => {
    const { cookie, id } = await registerCompany('Acme', 'rrhh@acme.com')
    const secret = await accounts.totpSecret(id)
    const totpCode = secret ? await totp(secret) : ''

    const bare = await call(
      '/api/empresas/me',
      withCookie(
        json(
          {
            current_password: 'una-clave-larga',
            new_password: 'otra-clave-larga',
          },
          'PATCH',
        ),
        cookie,
      ),
    )
    expect(bare.status).toBe(401)

    const noEmail = await call(
      '/api/empresas/me',
      withCookie(
        json(
          {
            current_password: 'una-clave-larga',
            new_password: 'otra-clave-larga',
            totp_code: totpCode,
          },
          'PATCH',
        ),
        cookie,
      ),
    )
    expect(noEmail.status).toBe(401)

    const emailCode = accounts.startPasswordCode(id)
    const changed = await call(
      '/api/empresas/me',
      withCookie(
        json(
          {
            current_password: 'una-clave-larga',
            new_password: 'otra-clave-larga',
            // El intento sin correo ya usó el código de antes: vale una vez.
            totp_code: secret ? await totp(secret) : '',
            email_code: emailCode,
          },
          'PATCH',
        ),
        cookie,
      ),
    )
    expect(changed.status).toBe(200)

    const again = await loginCompany('rrhh@acme.com', 'otra-clave-larga')
    expect(again.response.status).toBe(200)
  })

  test('sin correo verificado no se puede pedir el código', async () => {
    const { cookie } = await registerCompany('Acme', 'rrhh@acme.com')
    const response = await call(
      '/api/empresas/me/password/email',
      withCookie(json({}), cookie),
    )
    expect(response.status).toBe(422)
  })
})

describe('correos verificados', () => {
  test('cargar un correo lo deja sin verificar y mandar el token lo confirma', async () => {
    const { cookie, id } = await registerCompany('Acme', 'rrhh@acme.com')

    const saved = await call(
      '/api/empresas/emails/contact',
      withCookie(json({ email: 'hola@acme.com' }, 'PUT'), cookie),
    )
    const body = (await saved.json()) as {
      emails: { kind: string; verified: boolean }[]
    }
    expect(
      body.emails.find((entry) => entry.kind === 'contact')?.verified,
    ).toBe(false)

    const again = emails.set(id, 'contact', 'hola@acme.com')
    const token = again.ok ? again.value.token : null
    expect(token).toBeTruthy()

    const verified = await call(
      `/api/empresas/verify?c=${id}&k=contact&t=${token}`,
    )
    expect(verified.status).toBe(302)
    expect(emails.get(id, 'contact')?.verified).toBe(true)
  })

  test('un token que no es no verifica nada', async () => {
    const { id } = await registerCompany('Acme', 'rrhh@acme.com')
    emails.set(id, 'support', 'soporte@acme.com')
    expect(emails.verify(id, 'support', 'token-inventado')).toBe(false)
    expect(emails.get(id, 'support')?.verified).toBe(false)
  })
})

describe('imágenes', () => {
  const png = logoPng

  test('sube un logo y lo sirve público', async () => {
    const { cookie, id } = await registerCompany('Acme', 'rrhh@acme.com')

    const form = new FormData()
    form.append('file', new Blob([png], { type: 'image/png' }), 'logo.png')
    const uploaded = await call(
      '/api/empresas/media/logo',
      withCookie({ method: 'POST', body: form }, cookie),
    )
    const body = (await uploaded.json()) as { company: { logo: string } }
    expect(uploaded.status).toBe(200)
    expect(body.company.logo).toMatch(
      new RegExp(`/api/empresas/media/${id}/logo-[0-9a-f]{12}\\.webp$`),
    )

    // Se sirve recodificado (WebP, no los bytes subidos), con caché inmutable
    // por llevar hash en la URL, y ETag para la segunda vuelta.
    const served = await call(body.company.logo)
    expect(served.status).toBe(200)
    expect(served.headers.get('content-type')).toBe('image/webp')
    expect(served.headers.get('cache-control')).toBe(
      'public, max-age=31536000, immutable',
    )
    const etag = served.headers.get('etag')
    expect(etag).toMatch(/^W\/"/)
    const revalidated = await call(body.company.logo, {
      headers: { 'if-none-match': etag ?? '' },
    })
    expect(revalidated.status).toBe(304)

    // La URL vieja, sin hash, sigue resolviendo al mismo archivo, con caché corta.
    const legacy = await call(`/api/empresas/media/${id}/logo`)
    expect(legacy.status).toBe(200)
    expect(legacy.headers.get('content-type')).toBe('image/webp')
    expect(legacy.headers.get('cache-control')).toBe('public, max-age=3600')
  })

  test('rechaza algo que no es una imagen', async () => {
    const { cookie } = await registerCompany('Acme', 'rrhh@acme.com')
    const form = new FormData()
    form.append(
      'file',
      new Blob([new TextEncoder().encode('no soy una imagen')], {
        type: 'image/png',
      }),
      'x.png',
    )
    const uploaded = await call(
      '/api/empresas/media/logo',
      withCookie({ method: 'POST', body: form }, cookie),
    )
    expect(uploaded.status).toBe(422)
  })
})

describe('miembros', () => {
  test('designa a un usuario de JobIt y lo saca', async () => {
    const { cookie, id } = await registerCompany('Acme', 'rrhh@acme.com')
    const person = await users.create({
      handle: 'faku',
      display_name: 'Facu',
      password: 'una-clave-larga',
    })
    if (!person.ok) throw new Error('no se creó el usuario')

    const added = await call(
      '/api/empresas/members',
      withCookie(json({ handle: 'faku' }), cookie),
    )
    const body = (await added.json()) as { members: { handle: string }[] }
    expect(added.status).toBe(201)
    expect(body.members.map((entry) => entry.handle)).toEqual(['faku'])

    const removed = await call(
      `/api/empresas/members/${person.value.user.id}`,
      withCookie({ method: 'DELETE' }, cookie),
    )
    const after = (await removed.json()) as { members: unknown[] }
    expect(after.members).toHaveLength(0)
    expect(members.list(id)).toHaveLength(0)
  })

  test('un handle que no existe no entra', async () => {
    const { cookie } = await registerCompany('Acme', 'rrhh@acme.com')
    const added = await call(
      '/api/empresas/members',
      withCookie(json({ handle: 'nadie' }), cookie),
    )
    expect(added.status).toBe(422)
  })
})

describe('ofertas propias', () => {
  const draft = (title: string, status?: string) => ({
    title,
    category: 'tecnologia',
    status,
  })

  test('una empresa pendiente guarda borradores pero no publica', async () => {
    const { cookie } = await registerCompany('Acme', 'rrhh@acme.com')

    const saved = await call(
      '/api/empresas/offers',
      withCookie(json(draft('Backend', 'draft')), cookie),
    )
    expect(saved.status).toBe(201)

    const published = await call(
      '/api/empresas/offers',
      withCookie(json(draft('Backend', 'published')), cookie),
    )
    expect(published.status).toBe(422)
  })

  test('aprobada, publica', async () => {
    const { cookie, id } = await registerCompany('Acme', 'rrhh@acme.com')
    companies.update(id, { status: 'approved' })

    const published = await call(
      '/api/empresas/offers',
      withCookie(json(draft('Backend', 'published')), cookie),
    )
    expect(published.status).toBe(201)
  })

  test('no se puede tocar la oferta de otra empresa', async () => {
    const first = await registerCompany('Acme', 'rrhh@acme.com')
    const second = await registerCompany('Beta', 'rrhh@beta.com')
    companies.update(first.id, { status: 'approved' })

    const created = await call(
      '/api/empresas/offers',
      withCookie(json(draft('Backend')), first.cookie),
    )
    const offer = (await created.json()) as { id: string }

    const patched = await call(
      `/api/empresas/offers/${offer.id}`,
      withCookie(json({ title: 'Otra cosa' }, 'PATCH'), second.cookie),
    )
    const removed = await call(
      `/api/empresas/offers/${offer.id}`,
      withCookie({ method: 'DELETE' }, second.cookie),
    )
    expect(patched.status).toBe(404)
    expect(removed.status).toBe(404)
  })

  test('edita todos los campos de una oferta ya creada sin tocar su estado', async () => {
    const { cookie, id } = await registerCompany('Acme', 'rrhh@acme.com')
    companies.update(id, { status: 'approved' })

    const created = await call(
      '/api/empresas/offers',
      withCookie(json(draft('Backend', 'published')), cookie),
    )
    const offer = (await created.json()) as { id: string }

    const patched = await call(
      `/api/empresas/offers/${offer.id}`,
      withCookie(
        json(
          {
            title: 'Backend senior',
            description: 'Servicios en Bun',
            salary_min: 90000,
            city: 'Pocitos',
          },
          'PATCH',
        ),
        cookie,
      ),
    )
    const body = (await patched.json()) as {
      title: string
      description: string
      salary_min: number
      city: string
      status: string
    }
    expect(patched.status).toBe(200)
    expect(body).toMatchObject({
      title: 'Backend senior',
      description: 'Servicios en Bun',
      salary_min: 90000,
      city: 'Pocitos',
      status: 'published',
    })
  })

  test('avisa al admin del alta y de la primera publicación, y solo si hay correo', async () => {
    const lines: string[] = []
    const log = spyOn(console, 'log').mockImplementation((line: unknown) => {
      lines.push(String(line))
    })
    delete process.env.RESEND_API_KEY

    delete process.env.ADMIN_NOTIFY_EMAIL
    await registerCompany('Muda', 'rrhh@muda.com')
    expect(lines.filter((line) => line.includes('[JobIt]'))).toEqual([])

    process.env.ADMIN_NOTIFY_EMAIL = 'admin@example.com'
    const { cookie, id } = await registerCompany('Acme', 'rrhh@acme.com')
    expect(
      lines.some((line) => line.includes('Empresa nueva para aprobar: Acme')),
    ).toBe(true)

    companies.update(id, { status: 'approved' })
    const created = await call(
      '/api/empresas/offers',
      withCookie(json(draft('Backend', 'draft')), cookie),
    )
    const offer = (await created.json()) as { id: string }
    expect(lines.some((line) => line.includes('Oferta publicada'))).toBe(false)

    await call(
      `/api/empresas/offers/${offer.id}`,
      withCookie(json({ status: 'published' }, 'PATCH'), cookie),
    )
    /* Editar una ya publicada no vuelve a avisar. */
    await call(
      `/api/empresas/offers/${offer.id}`,
      withCookie(json({ title: 'Backend II' }, 'PATCH'), cookie),
    )
    log.mockRestore()
    delete process.env.ADMIN_NOTIFY_EMAIL

    expect(
      lines.filter((line) => line.includes('Oferta publicada: Backend')),
    ).toHaveLength(1)
  })

  test('el listado trae solo las de la empresa', async () => {
    const first = await registerCompany('Acme', 'rrhh@acme.com')
    await registerCompany('Beta', 'rrhh@beta.com')

    await call(
      '/api/empresas/offers',
      withCookie(json(draft('Backend')), first.cookie),
    )

    const listed = await call(
      '/api/empresas/offers',
      withCookie({}, first.cookie),
    )
    const body = (await listed.json()) as { offers: { title: string }[] }
    expect(body.offers.map((offer) => offer.title)).toEqual(['Backend'])
  })
})

describe('métricas', () => {
  test('cuenta vistas, clics y postulaciones sin guardar una fila por visita', async () => {
    const { cookie, id } = await registerCompany('Acme', 'rrhh@acme.com')
    companies.update(id, { status: 'approved' })

    const created = await call(
      '/api/empresas/offers',
      withCookie(json({ title: 'Backend', status: 'draft' }), cookie),
    )
    const offer = (await created.json()) as { id: string }

    await appendEvents([
      { kind: 'offer_view', id: offer.id },
      { kind: 'offer_view', id: offer.id },
      { kind: 'offer_view', id: offer.id },
      { kind: 'offer_click', id: offer.id },
      { kind: 'offer_click', id: offer.id },
      { kind: 'offer_apply', id: offer.id },
    ])

    const response = await call(
      '/api/empresas/metrics?days=7',
      withCookie({}, cookie),
    )
    const report = (await response.json()) as {
      views: number
      clicks: number
      applies: number
      most_viewed: { id: string; views: number }[]
    }
    expect(report.views).toBe(3)
    expect(report.clicks).toBe(2)
    expect(report.applies).toBe(1)
    expect(report.most_viewed[0]?.id).toBe(offer.id)
  })

  test('un id que no es una oferta propia no rompe el lote', async () => {
    expect(await appendEvents([{ kind: 'offer_view', id: 'no-existe' }])).toBe(
      0,
    )
  })

  test('el resumen trae la serie diaria completa y las palabras clave', async () => {
    const { cookie, id } = await registerCompany('Acme', 'rrhh@acme.com')
    companies.update(id, { status: 'approved' })

    const created = await call(
      '/api/empresas/offers',
      withCookie(
        json({
          title: 'Backend',
          description: 'Manejo de Excel y SQL',
          status: 'draft',
        }),
        cookie,
      ),
    )
    const offer = (await created.json()) as { id: string }
    await appendEvents([{ kind: 'offer_view', id: offer.id }])

    const response = await call(
      '/api/empresas/metrics?days=7',
      withCookie({}, cookie),
    )
    const report = (await response.json()) as {
      daily: { day: string }[]
      keywords: { slug: string }[]
      search_roles: unknown[]
    }
    expect(report.daily).toHaveLength(7)
    expect(report.keywords.map((entry) => entry.slug)).toContain('excel')
    expect(Array.isArray(report.search_roles)).toBe(true)
  })

  test('compara con el período anterior y dice cuando no hay con qué', async () => {
    const { cookie, id } = await registerCompany('Acme', 'rrhh@acme.com')
    companies.update(id, { status: 'approved' })
    const created = await call(
      '/api/empresas/offers',
      withCookie(json({ title: 'Backend', status: 'draft' }), cookie),
    )
    const offer = (await created.json()) as { id: string }
    await appendEvents([{ kind: 'offer_view', id: offer.id }])

    const response = await call(
      '/api/empresas/metrics?days=7',
      withCookie({}, cookie),
    )
    const report = (await response.json()) as {
      previous: { has_data: boolean; daily: unknown[] }
      change: { views: { pct: number | null; delta: number } }
    }
    expect(report.previous.has_data).toBe(false)
    expect(report.previous.daily).toHaveLength(7)
    expect(report.change.views.pct).toBeNull()
    expect(report.change.views.delta).toBe(1)
  })

  test('exporta la ventana en CSV y XLSX, y exige la sesión de la empresa', async () => {
    const { cookie, id } = await registerCompany('Acme', 'rrhh@acme.com')
    companies.update(id, { status: 'approved' })
    const created = await call(
      '/api/empresas/offers',
      withCookie(json({ title: 'Backend', status: 'draft' }), cookie),
    )
    const offer = (await created.json()) as { id: string }
    await appendEvents([
      { kind: 'offer_view', id: offer.id },
      { kind: 'offer_click', id: offer.id },
    ])

    expect((await call('/api/empresas/metrics.csv?days=7')).status).toBe(401)
    expect((await call('/api/empresas/metrics.xlsx?days=7')).status).toBe(401)

    const csv = await call(
      '/api/empresas/metrics.csv?days=7',
      withCookie({}, cookie),
    )
    expect(csv.status).toBe(200)
    expect(csv.headers.get('content-type')).toContain('text/csv')
    expect(csv.headers.get('content-disposition')).toContain(
      'jobit-metricas-7d-',
    )
    /** `text()` descarta el BOM, así que se mira en los bytes: Excel lo pide. */
    const raw = new Uint8Array(await csv.clone().arrayBuffer())
    expect([...raw.slice(0, 3)]).toEqual([0xef, 0xbb, 0xbf])
    const text = await csv.text()
    expect(text).toContain('tabla,clave,etiqueta,estado,vistas,clics')
    expect(text).toContain('Backend')

    const xlsx = await call(
      '/api/empresas/metrics.xlsx?days=7',
      withCookie({}, cookie),
    )
    expect(xlsx.status).toBe(200)
    const bytes = new Uint8Array(await xlsx.arrayBuffer())
    /** Un XLSX es un zip: arranca con "PK". */
    expect(bytes[0]).toBe(0x50)
    expect(bytes[1]).toBe(0x4b)
  })

  test('las alertas vienen prendidas y la empresa las apaga desde el panel', async () => {
    const { cookie } = await registerCompany('Acme', 'rrhh@acme.com')

    expect((await call('/api/empresas/alerts')).status).toBe(401)
    expect(
      (await call('/api/empresas/alerts', json({ enabled: false }, 'PUT')))
        .status,
    ).toBe(401)

    const before = await call('/api/empresas/alerts', withCookie({}, cookie))
    const initial = (await before.json()) as {
      enabled: boolean
      recipients: number
    }
    expect(initial.enabled).toBe(true)
    expect(typeof initial.recipients).toBe('number')

    const off = await call(
      '/api/empresas/alerts',
      withCookie(json({ enabled: false }, 'PUT'), cookie),
    )
    expect(off.status).toBe(200)
    const after = await call('/api/empresas/alerts', withCookie({}, cookie))
    expect(((await after.json()) as { enabled: boolean }).enabled).toBe(false)
  })
})

describe('cambiar el segundo paso', () => {
  test('pide la contraseña, confirma con el código y renueva los códigos', async () => {
    const { cookie, id } = await registerCompany('Acme', 'rrhh@acme.com')
    const oldSecret = await accounts.totpSecret(id)

    const bad = await call(
      '/api/empresas/me/totp/setup',
      withCookie(json({ password: 'no-es-esta' }), cookie),
    )
    expect(bad.status).toBe(401)

    const start = await call(
      '/api/empresas/me/totp/setup',
      withCookie(json({ password: 'una-clave-larga' }), cookie),
    )
    const setup = (await start.json()) as { status: string; secret: string }
    expect(setup.status).toBe('setup')
    expect(setup.secret).not.toBe(oldSecret)

    /** El secreto nuevo espera: el de siempre sigue valiendo hasta confirmar. */
    const stillOld = await loginCompany('rrhh@acme.com')
    expect(stillOld.response.status).toBe(200)

    const code = await totp(setup.secret)
    const done = await call(
      '/api/empresas/me/totp/setup',
      withCookie(json({ password: 'una-clave-larga', code }), cookie),
    )
    const body = (await done.json()) as {
      status: string
      recovery_codes?: string[]
    }
    expect(body.status).toBe('ok')
    expect(body.recovery_codes).toHaveLength(8)
  })
})

describe('lockdown', () => {
  test('cierra todas las sesiones y renueva los códigos de respaldo', async () => {
    const { cookie, id } = await registerCompany('Acme', 'rrhh@acme.com')
    const other = await loginCompany('rrhh@acme.com')
    expect(
      (await call('/api/empresas/session', withCookie({}, other.cookie)))
        .status,
    ).toBe(200)

    const secret = await accounts.totpSecret(id)
    const code = secret ? await totp(secret) : ''
    const response = await call(
      '/api/empresas/me/lockdown',
      withCookie(
        json({ password: 'una-clave-larga', totp_code: code }),
        cookie,
      ),
    )
    const body = (await response.json()) as { recovery_codes: string[] }
    expect(response.status).toBe(200)
    expect(body.recovery_codes).toHaveLength(8)

    expect(
      (await call('/api/empresas/session', withCookie({}, other.cookie)))
        .status,
    ).toBe(401)
    expect(
      (await call('/api/empresas/session', withCookie({}, cookie))).status,
    ).toBe(401)
  })
})

describe('desactivar la cuenta', () => {
  test('sin correo de recuperación verificado no se puede apagar', async () => {
    const { cookie, id } = await registerCompany('Acme', 'rrhh@acme.com')
    const secret = await accounts.totpSecret(id)
    const code = secret ? await totp(secret) : ''
    const response = await call(
      '/api/empresas/me/deactivate',
      withCookie(
        json({ password: 'una-clave-larga', totp_code: code }),
        cookie,
      ),
    )
    expect(response.status).toBe(422)
  })

  test('bloquea el ingreso y se recupera con el enlace del correo', async () => {
    const { cookie, id } = await registerCompany('Acme', 'rrhh@acme.com')
    const saved = emails.set(id, 'recovery', 'recuperar@acme.com')
    const token = saved.ok ? saved.value.token : null
    if (token) await call(`/api/empresas/verify?c=${id}&k=recovery&t=${token}`)
    expect(emails.get(id, 'recovery')?.verified).toBe(true)

    const secret = await accounts.totpSecret(id)
    const code = secret ? await totp(secret) : ''
    const response = await call(
      '/api/empresas/me/deactivate',
      withCookie(
        json({ password: 'una-clave-larga', totp_code: code }),
        cookie,
      ),
    )
    expect(response.status).toBe(200)

    const login = await call(
      '/api/empresas/auth/login',
      json({ identifier: 'rrhh@acme.com', password: 'una-clave-larga' }),
    )
    expect(login.status).toBe(403)
    expect(
      (await call('/api/empresas/session', withCookie({}, cookie))).status,
    ).toBe(401)

    const reset = accounts.startReset(id)
    const changed = await call(
      '/api/empresas/auth/recover/reset',
      json({ company_id: id, token: reset, new_password: 'otra-clave-larga' }),
    )
    expect(changed.status).toBe(200)

    const again = await loginCompany('rrhh@acme.com', 'otra-clave-larga')
    expect(again.response.status).toBe(200)
  })
})

describe('límite de cambios', () => {
  test('frena los cambios seguidos de una empresa, pero no la lectura ni a otra', async () => {
    const { PANEL_CHANGE_LIMIT } = await import('./empresas.ts')
    const acme = await registerCompany('Acme', 'rrhh@acme.com')
    const beta = await registerCompany('Beta', 'rrhh@beta.com')
    resetLimits()

    for (let index = 0; index < PANEL_CHANGE_LIMIT.max; index++) {
      const ok = await call(
        '/api/empresas/me',
        withCookie(
          json({ phone: `09${index}000000`.slice(0, 9) }, 'PATCH'),
          acme.cookie,
        ),
      )
      expect(ok.status).toBe(200)
    }

    const refused = await call(
      '/api/empresas/me',
      withCookie(json({ name: 'Acme SA' }, 'PATCH'), acme.cookie),
    )
    expect(refused.status).toBe(429)
    expect(Number(refused.headers.get('retry-after'))).toBeGreaterThan(0)
    expect(((await refused.json()) as { error: string }).error).toContain(
      'demasiados cambios',
    )

    const read = await call(
      '/api/empresas/session',
      withCookie({}, acme.cookie),
    )
    expect(read.status).toBe(200)

    const other = await call(
      '/api/empresas/me',
      withCookie(json({ name: 'Beta SA' }, 'PATCH'), beta.cookie),
    )
    expect(other.status).toBe(200)
  })

  test('los cambios que mandan correo tienen su propio tope, más chico', async () => {
    const { PANEL_MAIL_LIMIT } = await import('./empresas.ts')
    const { cookie } = await registerCompany('Acme', 'rrhh@acme.com')
    resetLimits()

    for (let index = 0; index < PANEL_MAIL_LIMIT.max; index++) {
      const ok = await call(
        '/api/empresas/emails/contact',
        withCookie(json({ email: `hola${index}@acme.com` }, 'PUT'), cookie),
      )
      expect(ok.status).toBe(200)
    }

    const refused = await call(
      '/api/empresas/emails/contact',
      withCookie(json({ email: 'otra@acme.com' }, 'PUT'), cookie),
    )
    expect(refused.status).toBe(429)
    expect(((await refused.json()) as { error: string }).error).toContain(
      'correos',
    )

    const unrelated = await call(
      '/api/empresas/me',
      withCookie(json({ name: 'Acme SA' }, 'PATCH'), cookie),
    )
    expect(unrelated.status).toBe(200)
  })
})
