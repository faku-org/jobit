import { afterEach, describe, expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

process.env.DB_FILE = ':memory:'

const { app } = await import('./index.ts')
const { resetLimits } = await import('./limit.ts')
const { MAX_BYTES, MAX_REDIRECTS, extractSite, pinnedRequest, readPage } =
  await import('./link-reader.ts')
import type { Deps, Hop, RawResponse } from './link-reader.ts'
import type { Lookup } from './ssrf.ts'

afterEach(() => resetLimits())

const html = (body = '<title>Ana</title>'): RawResponse => ({
  status: 200,
  headers: { 'content-type': 'text/html; charset=utf-8' },
  body: new TextEncoder().encode(`<html><head>${body}</head></html>`),
})

const redirect = (location: string, status = 302): RawResponse => ({
  status,
  headers: { location },
  body: new Uint8Array(0),
})

/** Un DNS y una conexión de mentira que anotan a dónde se fue. */
function world(
  dns: Record<string, string[]>,
  pages: Record<string, RawResponse | (() => RawResponse)>,
) {
  const lookups: string[] = []
  const hops: Hop[] = []
  const lookup: Lookup = async (host) => {
    lookups.push(host)
    return (dns[host] ?? []).map((address) => ({
      address,
      family: address.includes(':') ? (6 as const) : (4 as const),
    }))
  }
  const deps: Deps = {
    lookup,
    request: async (hop) => {
      hops.push(hop)
      const page = pages[hop.url.toString()]
      if (page === undefined) throw new Error('ECONNREFUSED')
      return typeof page === 'function' ? page() : page
    },
  }
  return { deps, lookups, hops }
}

const reasonOf = async (raw: string, deps: Deps, budget?: number) => {
  const result = await readPage(raw, deps, budget)
  return result.ok ? 'ok' : result.reason
}

describe('readPage: el camino feliz', () => {
  test('lee una página pública y conecta a la IP ya revisada', async () => {
    const { deps, hops } = world(
      { 'ana.dev': ['93.184.216.34'] },
      { 'https://ana.dev/': html('<title>Ana Pérez</title>') },
    )
    const result = await readPage('https://ana.dev/', deps)
    expect(result.ok).toBe(true)
    expect(hops).toHaveLength(1)
    expect(hops[0]!.address).toEqual({ address: '93.184.216.34', family: 4 })
    expect(hops[0]!.url.hostname).toBe('ana.dev')
  })

  test('sigue una redirección pública y revisa el nuevo destino', async () => {
    const { deps, lookups } = world(
      { 'ana.dev': ['93.184.216.34'], 'www.ana.dev': ['93.184.216.35'] },
      {
        'https://ana.dev/': redirect('https://www.ana.dev/inicio'),
        'https://www.ana.dev/inicio': html(),
      },
    )
    const result = await readPage('https://ana.dev/', deps)
    expect(result.ok && result.page.url).toBe('https://www.ana.dev/inicio')
    expect(lookups).toEqual(['ana.dev', 'www.ana.dev'])
  })

  test('una redirección relativa se resuelve contra la URL del salto', async () => {
    const { deps } = world(
      { 'ana.dev': ['93.184.216.34'] },
      {
        'https://ana.dev/a': redirect('/b'),
        'https://ana.dev/b': html(),
      },
    )
    const result = await readPage('https://ana.dev/a', deps)
    expect(result.ok && result.page.url).toBe('https://ana.dev/b')
  })
})

describe('readPage: cada rechazo corta antes de conectar', () => {
  const cases: [string, string, string][] = [
    ['esquema file', 'file:///etc/passwd', 'scheme'],
    ['esquema ftp', 'ftp://ana.dev/', 'scheme'],
    ['no es una URL', 'ana.dev', 'url'],
    ['credenciales', 'https://u:p@ana.dev/', 'credentials'],
    ['puerto 22', 'http://ana.dev:22/', 'port'],
    ['puerto 8080', 'http://ana.dev:8080/', 'port'],
    ['localhost', 'http://localhost/', 'host'],
    ['nombre interno', 'http://metadata.google.internal/', 'host'],
    ['127.0.0.1', 'http://127.0.0.1/', 'private'],
    ['entero decimal', 'http://2130706433/', 'private'],
    ['10/8', 'http://10.0.0.1/', 'private'],
    ['172.16/12', 'http://172.16.5.5/', 'private'],
    ['192.168/16', 'http://192.168.0.1/', 'private'],
    ['metadata de la nube', 'http://169.254.169.254/latest/', 'private'],
    ['IPv6 loopback', 'http://[::1]/', 'private'],
    ['IPv6 mapeada', 'http://[::ffff:7f00:1]/', 'private'],
    ['IPv6 unique local', 'http://[fd00:ec2::254]/', 'private'],
  ]

  test.each(cases)('%s', async (_name, raw, reason) => {
    const { deps, hops, lookups } = world({}, {})
    expect(await reasonOf(raw, deps)).toBe(reason)
    expect(hops).toHaveLength(0)
    expect(lookups).toHaveLength(0)
  })

  test.each([
    ['loopback', '127.0.0.1'],
    ['red interna', '10.0.0.8'],
    ['metadata', '169.254.169.254'],
    ['IPv6 interna', 'fd00::5'],
  ])(
    'un nombre público que resuelve a una IP privada: %s',
    async (_name, ip) => {
      const { deps, hops } = world(
        { 'ana.dev': [ip] },
        { 'https://ana.dev/': html() },
      )
      expect(await reasonOf('https://ana.dev/', deps)).toBe('private')
      expect(hops).toHaveLength(0)
    },
  )

  test('un DNS con respuesta mezclada no conecta a ninguna', async () => {
    const { deps, hops } = world(
      { 'ana.dev': ['93.184.216.34', '10.0.0.1'] },
      { 'https://ana.dev/': html() },
    )
    expect(await reasonOf('https://ana.dev/', deps)).toBe('private')
    expect(hops).toHaveLength(0)
  })

  test('un nombre que no resuelve', async () => {
    const { deps, hops } = world({}, {})
    expect(await reasonOf('https://no-existe.dev/', deps)).toBe('host')
    expect(hops).toHaveLength(0)
  })
})

describe('readPage: las redirecciones no llevan a lo privado', () => {
  const to = async (location: string, dns: Record<string, string[]> = {}) => {
    const { deps, hops } = world(
      { 'ana.dev': ['93.184.216.34'], ...dns },
      { 'https://ana.dev/': redirect(location) },
    )
    const reason = await reasonOf('https://ana.dev/', deps)
    return { reason, hops }
  }

  test.each([
    ['IP de loopback', 'http://127.0.0.1/admin', 'private'],
    [
      'metadata de la nube',
      'http://169.254.169.254/latest/meta-data/',
      'private',
    ],
    ['red interna', 'http://10.0.0.1/', 'private'],
    ['IPv6 interna', 'http://[::1]/', 'private'],
    ['localhost', 'http://localhost:3000/', 'port'],
    ['nombre interno', 'http://db.internal/', 'host'],
    ['esquema file', 'file:///etc/passwd', 'scheme'],
    ['esquema ftp', 'ftp://ana.dev/', 'scheme'],
    ['puerto raro', 'http://ana.dev:6379/', 'port'],
    ['credenciales', 'https://u:p@ana.dev/', 'credentials'],
  ])('redirección a %s', async (_name, location, reason) => {
    const { reason: got, hops } = await to(location)
    expect(got).toBe(reason)
    expect(hops).toHaveLength(1)
  })

  test('redirección a un nombre público que resuelve a una IP privada', async () => {
    const { reason, hops } = await to('https://trampa.dev/', {
      'trampa.dev': ['192.168.1.10'],
    })
    expect(reason).toBe('private')
    expect(hops).toHaveLength(1)
  })

  test('una redirección sin Location no va a ningún lado', async () => {
    const { deps } = world(
      { 'ana.dev': ['93.184.216.34'] },
      {
        'https://ana.dev/': {
          status: 302,
          headers: {},
          body: new Uint8Array(0),
        },
      },
    )
    expect(await reasonOf('https://ana.dev/', deps)).toBe('status')
  })

  test('hay un tope de redirecciones y un ciclo lo alcanza', async () => {
    const { deps, hops } = world(
      { 'ana.dev': ['93.184.216.34'] },
      { 'https://ana.dev/': redirect('https://ana.dev/') },
    )
    expect(await reasonOf('https://ana.dev/', deps)).toBe('redirects')
    expect(hops).toHaveLength(MAX_REDIRECTS + 1)
  })
})

describe('readPage: rebinding', () => {
  test('conecta a la IP que se revisó, no a la que el DNS diga después', async () => {
    let answers = 0
    const hops: Hop[] = []
    const deps: Deps = {
      lookup: async () => {
        answers += 1
        return [
          { address: answers === 1 ? '93.184.216.34' : '127.0.0.1', family: 4 },
        ]
      },
      request: async (hop) => {
        hops.push(hop)
        return html()
      },
    }
    await readPage('https://rebind.dev/', deps)
    expect(answers).toBe(1)
    expect(hops[0]!.address.address).toBe('93.184.216.34')
  })
})

describe('readPage: respuestas que no sirven', () => {
  const read = (page: RawResponse) =>
    reasonOf(
      'https://ana.dev/',
      world({ 'ana.dev': ['93.184.216.34'] }, { 'https://ana.dev/': page })
        .deps,
    )

  test('un estado que no es 200', async () => {
    expect(
      await read({ status: 404, headers: {}, body: new Uint8Array(0) }),
    ).toBe('status')
    expect(
      await read({ status: 500, headers: {}, body: new Uint8Array(0) }),
    ).toBe('status')
  })

  test.each([
    'application/json',
    'application/pdf',
    'image/png',
    'text/plain',
    '',
  ])('un contenido que no es HTML: "%s"', async (type) => {
    expect(
      await read({
        status: 200,
        headers: { 'content-type': type },
        body: new Uint8Array(10),
      }),
    ).toBe('type')
  })

  test('una conexión que falla', async () => {
    const { deps } = world({ 'ana.dev': ['93.184.216.34'] }, {})
    expect(await reasonOf('https://ana.dev/', deps)).toBe('network')
  })

  test('un DNS colgado se corta', async () => {
    const deps: Deps = {
      lookup: () => new Promise(() => {}),
      request: async () => html(),
    }
    const started = Date.now()
    expect(await reasonOf('https://ana.dev/', deps, 200)).toBe('timeout')
    expect(Date.now() - started).toBeLessThan(2000)
  })

  test('una conexión colgada se corta con el tope total', async () => {
    const deps: Deps = {
      lookup: async () => [{ address: '93.184.216.34', family: 4 }],
      request: (hop) =>
        new Promise((_, reject) =>
          hop.signal.addEventListener('abort', () =>
            reject(new Error('abortado')),
          ),
        ),
    }
    const started = Date.now()
    expect(await reasonOf('https://ana.dev/', deps, 200)).toBe('timeout')
    expect(Date.now() - started).toBeLessThan(2000)
  })
})

describe('pinnedRequest: la conexión real', () => {
  const serve = (handler: (request: Request) => Response) =>
    Bun.serve({ port: 0, hostname: '127.0.0.1', fetch: handler })

  const hop = (port: number, name = 'sitio.invalid'): Hop => ({
    url: new URL(`http://${name}:${port}/`),
    address: { address: '127.0.0.1', family: 4 },
    wantBody: (status, headers) =>
      status === 200 && (headers['content-type'] ?? '').startsWith('text/html'),
    signal: new AbortController().signal,
  })

  test('va a la IP fijada y conserva el nombre en Host', async () => {
    const server = serve(
      (request) =>
        new Response(`<p>${request.headers.get('host')}</p>`, {
          headers: { 'content-type': 'text/html' },
        }),
    )
    try {
      const response = await pinnedRequest(hop(server.port!))
      expect(response.status).toBe(200)
      expect(new TextDecoder().decode(response.body)).toContain(
        `sitio.invalid:${server.port}`,
      )
    } finally {
      server.stop(true)
    }
  })

  test('no manda cookies, credenciales ni nada de quien pidió', async () => {
    let seen: Headers | null = null
    const server = serve((request) => {
      seen = request.headers
      return new Response('ok', { headers: { 'content-type': 'text/html' } })
    })
    try {
      await pinnedRequest(hop(server.port!))
      expect(seen!.get('cookie')).toBeNull()
      expect(seen!.get('authorization')).toBeNull()
      expect(seen!.get('x-forwarded-for')).toBeNull()
      expect(seen!.get('referer')).toBeNull()
      expect(seen!.get('user-agent')).toContain('JobItLinkReader')
    } finally {
      server.stop(true)
    }
  })

  test('corta la lectura en el tope de bytes', async () => {
    const huge = 'a'.repeat(MAX_BYTES * 4)
    const server = serve(
      () => new Response(huge, { headers: { 'content-type': 'text/html' } }),
    )
    try {
      const response = await pinnedRequest(hop(server.port!))
      expect(response.body.length).toBe(MAX_BYTES)
    } finally {
      server.stop(true)
    }
  })

  test('no lee el cuerpo de una redirección ni de un contenido que no es HTML', async () => {
    const server = serve((request) =>
      new URL(request.url).pathname === '/r'
        ? new Response('x'.repeat(1000), {
            status: 302,
            headers: { location: '/' },
          })
        : new Response('x'.repeat(1000), {
            headers: { 'content-type': 'image/png' },
          }),
    )
    try {
      const redirected = await pinnedRequest({
        ...hop(server.port!),
        url: new URL(`http://sitio.invalid:${server.port}/r`),
      })
      expect(redirected.status).toBe(302)
      expect(redirected.body.length).toBe(0)
      const image = await pinnedRequest(hop(server.port!))
      expect(image.body.length).toBe(0)
    } finally {
      server.stop(true)
    }
  })

  test('aborta si se vence el tiempo', async () => {
    const server = serve(
      () => new Promise<Response>(() => {}) as unknown as Response,
    )
    const controller = new AbortController()
    try {
      const pending = pinnedRequest({
        ...hop(server.port!),
        signal: controller.signal,
      })
      setTimeout(() => controller.abort(), 100)
      await expect(pending).rejects.toBeDefined()
    } finally {
      server.stop(true)
    }
  })
})

describe('extractSite', () => {
  test('lee JSON-LD de Person, metas y links', () => {
    const page = `
      <html><head>
        <title>Ana &amp; Co</title>
        <meta property="og:title" content="Ana Pérez — Portfolio">
        <meta name="description" content="Desarrolladora en Montevideo">
        <script type="application/ld+json">
          {"@context":"https://schema.org","@graph":[{"@type":"WebSite"},
          {"@type":"Person","name":"Ana Pérez","jobTitle":"Desarrolladora web",
           "address":{"addressLocality":"Montevideo"},
           "sameAs":["https://github.com/anap","javascript:alert(1)"]}]}
        </script>
      </head><body>
        <a href="https://www.linkedin.com/in/anap">LinkedIn</a>
        <a href="/contacto">Contacto</a>
        <a href="mailto:ana@ejemplo.com">Mail</a>
        <a href="javascript:void(0)">x</a>
        <a href="https://github.com/anap">repetido</a>
      </body></html>`
    const info = extractSite(page, 'https://ana.dev/')
    expect(info.name).toBe('Ana Pérez')
    expect(info.role).toBe('Desarrolladora web')
    expect(info.city).toBe('Montevideo')
    expect(info.title).toBe('Ana Pérez — Portfolio')
    expect(info.summary).toBe('Desarrolladora en Montevideo')
    expect(info.links).toEqual([
      'https://github.com/anap',
      'https://www.linkedin.com/in/anap',
      'https://ana.dev/contacto',
    ])
  })

  test('sin datos estructurados devuelve vacío en vez de inventar', () => {
    const info = extractSite(
      '<html><body>hola</body></html>',
      'https://ana.dev/',
    )
    expect(info).toEqual({
      title: '',
      name: '',
      role: '',
      summary: '',
      city: '',
      links: [],
    })
  })

  test('JSON-LD roto no frena la lectura', () => {
    const info = extractSite(
      '<title>Ana</title><script type="application/ld+json">{no es json</script>',
      'https://ana.dev/',
    )
    expect(info.title).toBe('Ana')
  })

  test('el HTML no sale tal cual: sin etiquetas y con tope de largo', () => {
    const info = extractSite(
      `<title>x</title><meta name="description" content="${'a'.repeat(1000)}<script>alert(1)</script>">`,
      'https://ana.dev/',
    )
    expect(info.summary.length).toBeLessThanOrEqual(300)
    expect(info.summary).not.toContain('<')
  })

  test('no devuelve correos ni teléfonos aunque estén en la página', () => {
    const info = extractSite(
      '<a href="mailto:ana@ejemplo.com">m</a><a href="tel:+59899123456">t</a>',
      'https://ana.dev/',
    )
    expect(info.links).toEqual([])
  })
})

describe('POST /api/link-read', () => {
  const post = (body: unknown) =>
    app.handle(
      new Request('http://localhost/api/link-read', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(body),
      }),
    )

  test.each([
    ['http://127.0.0.1/', 'blocked'],
    ['http://169.254.169.254/latest/meta-data/', 'blocked'],
    ['http://[::1]/', 'blocked'],
    ['http://localhost/', 'invalid_url'],
    ['file:///etc/passwd', 'invalid_url'],
    ['http://ana.dev:22/', 'invalid_url'],
    ['https://u:p@ana.dev/', 'invalid_url'],
  ])('rechaza %s', async (url, error) => {
    const response = await post({ url })
    expect(response.status).toBe(422)
    expect(await response.json()).toEqual({ error })
  })

  test('sin URL o con una URL enorme es un pedido mal hecho', async () => {
    expect((await post({})).status).toBe(422)
    expect(
      (await post({ url: 'https://ana.dev/' + 'a'.repeat(3000) })).status,
    ).toBe(422)
  })

  test('no deja nada en el navegador: sin cookie y sin caché', async () => {
    const response = await post({ url: 'http://127.0.0.1/' })
    expect(response.headers.get('set-cookie')).toBeNull()
    expect(response.headers.get('cache-control')).toBe('no-store')
  })

  test('tiene su propio tope de pedidos por hora', async () => {
    let last = 0
    for (let i = 0; i < 31; i++)
      last = (await post({ url: 'http://127.0.0.1/' })).status
    expect(last).toBe(429)
  })
})

describe('no se guarda nada', () => {
  const source = readFileSync(join(import.meta.dir, 'link-reader.ts'), 'utf8')

  test('el lector no toca la base, el disco ni el log', () => {
    expect(source).not.toMatch(/from '\.\/(db|store|events|stats|cache)\.ts'/)
    expect(source).not.toMatch(/node:fs|Bun\.write|Bun\.file|console\./)
  })
})
