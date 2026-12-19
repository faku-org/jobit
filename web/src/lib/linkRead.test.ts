import { describe, expect, test } from 'bun:test'
import {
  type Found,
  type ReadError,
  applyProposal,
  foundFromGithub,
  foundFromSite,
  languagesOf,
  placeOf,
  proposalsFor,
  readLink,
  readSource,
} from './linkRead.ts'
import {
  DEFAULT_PRIVACY,
  type Privacy,
  privacyOf,
  withCategory,
  withZdr,
} from './privacy.ts'
import { EMPTY_PROFILE } from './profile.ts'
import { EMPTY_RESUME, type ResumeLink, sanitizeResume } from './resume.ts'
import { ownedSkills } from './skills.ts'

const open: Privacy = privacyOf(DEFAULT_PRIVACY, EMPTY_PROFILE)
const github: ResumeLink = {
  kind: 'github',
  url: 'https://github.com/anap',
  read: true,
}
const site: ResumeLink = {
  kind: 'portfolio',
  url: 'https://ana.dev',
  read: true,
}

/** Un fetch de mentira que anota cada pedido y contesta según la URL. */
function fakeFetch(routes: Record<string, unknown | number>) {
  const calls: { url: string; init?: RequestInit }[] = []
  const fetcher = (async (
    input: string | URL | Request,
    init?: RequestInit,
  ) => {
    const url = String(input)
    calls.push({ url, init })
    const key = Object.keys(routes).find((route) => url.includes(route))
    const answer = key === undefined ? 404 : routes[key]
    if (typeof answer === 'number') {
      return new Response('{}', { status: answer })
    }
    return new Response(JSON.stringify(answer), { status: 200 })
  }) as typeof fetch
  return { fetcher, calls }
}

describe('readSource', () => {
  test('GitHub con perfil, y los sitios propios', () => {
    expect(readSource(github)).toBe('github')
    expect(readSource({ kind: 'github', url: 'https://github.com' })).toBeNull()
    expect(readSource(site)).toBe('site')
    expect(readSource({ kind: 'other', url: 'https://ana.dev' })).toBe('site')
  })

  test('LinkedIn y el resto de las redes no se leen', () => {
    for (const kind of [
      'linkedin',
      'instagram',
      'x',
      'youtube',
      'medium',
    ] as const) {
      expect(
        readSource({
          kind,
          url: 'https://www.linkedin.com/in/ana',
          read: true,
        }),
      ).toBeNull()
    }
  })
})

describe('readLink: sin permiso no hay consulta', () => {
  test('sin la marca del link no se pide nada', async () => {
    const { fetcher, calls } = fakeFetch({})
    const result = await readLink({ ...github, read: undefined }, open, fetcher)
    expect(result).toEqual({ ok: false, error: 'off' })
    expect(calls).toHaveLength(0)
  })

  test('con la categoría apagada no se pide nada', async () => {
    const { fetcher, calls } = fakeFetch({})
    const off = withCategory(open, 'links', false)
    expect(await readLink(github, off, fetcher)).toEqual({
      ok: false,
      error: 'off',
    })
    expect(await readLink(site, off, fetcher)).toEqual({
      ok: false,
      error: 'off',
    })
    expect(calls).toHaveLength(0)
  })

  test('con ZDR no se pide nada, aunque todo esté prendido', async () => {
    const { fetcher, calls } = fakeFetch({})
    const zdr = withZdr(open, true)
    expect(await readLink(github, zdr, fetcher)).toEqual({
      ok: false,
      error: 'off',
    })
    expect(await readLink(site, zdr, fetcher)).toEqual({
      ok: false,
      error: 'off',
    })
    expect(calls).toHaveLength(0)
  })

  test('LinkedIn no se lee ni con todo prendido', async () => {
    const { fetcher, calls } = fakeFetch({})
    const result = await readLink(
      { kind: 'linkedin', url: 'https://www.linkedin.com/in/ana', read: true },
      open,
      fetcher,
    )
    expect(result).toEqual({ ok: false, error: 'unreadable' })
    expect(calls).toHaveLength(0)
  })

  test('un link bloqueado no consulta nada', async () => {
    const { fetcher, calls } = fakeFetch({})
    const result = await readLink(
      {
        kind: 'portfolio',
        url: 'https://www.pornhub.com/ana',
        read: true,
      },
      open,
      fetcher,
    )
    expect(result).toEqual({ ok: false, error: 'blocked' })
    expect(calls).toHaveLength(0)
  })
})

describe('readLink: GitHub', () => {
  const routes = {
    '/users/anap/repos': [
      { language: 'TypeScript', fork: false },
      { language: 'TypeScript', fork: false },
      { language: 'Go', fork: false },
      { language: 'Rust', fork: true },
      { language: null, fork: false },
    ],
    '/users/anap': {
      name: 'Ana Pérez',
      bio: 'Desarrolladora full-stack',
      location: 'Pocitos, Montevideo, Uruguay',
      blog: 'https://ana.dev',
    },
  }

  test('pide la API pública, sin credenciales ni identificadores', async () => {
    const { fetcher, calls } = fakeFetch(routes)
    const result = await readLink(github, open, fetcher)
    expect(result.ok).toBe(true)
    expect(calls.map((call) => new URL(call.url).hostname)).toEqual([
      'api.github.com',
      'api.github.com',
    ])
    for (const { init } of calls) {
      expect(init?.credentials).toBe('omit')
      expect(init?.referrerPolicy).toBe('no-referrer')
      const headers = init?.headers as Record<string, string>
      expect(Object.keys(headers)).toEqual(['accept'])
    }
  })

  test('arma lo leído: nombre, puesto, lugar, web y lenguajes sin forks', async () => {
    const { fetcher } = fakeFetch(routes)
    const result = await readLink(github, open, fetcher)
    expect(result).toEqual({
      ok: true,
      source: 'github',
      found: {
        name: 'Ana Pérez',
        role: 'Desarrolladora full-stack',
        location: 'Pocitos, Montevideo, Uruguay',
        links: ['https://ana.dev'],
        skillText: ['TypeScript', 'Go'],
      },
    })
  })

  test('un usuario que no existe, o el límite de la API', async () => {
    expect(await readLink(github, open, fakeFetch({}).fetcher)).toEqual({
      ok: false,
      error: 'notfound',
    })
    expect(
      await readLink(github, open, fakeFetch({ '/users/anap': 403 }).fetcher),
    ).toEqual({
      ok: false,
      error: 'rate',
    })
  })

  test('si fallan los repos igual propone el perfil', async () => {
    const { fetcher } = fakeFetch({
      '/users/anap/repos': 500,
      '/users/anap': { name: 'Ana' },
    })
    const result = await readLink(github, open, fetcher)
    expect(result.ok && result.found.name).toBe('Ana')
    expect(result.ok && result.found.skillText).toEqual([])
  })

  test('una red caída no rompe', async () => {
    const fetcher = (async () => {
      throw new TypeError('network')
    }) as unknown as typeof fetch
    expect(await readLink(github, open, fetcher)).toEqual({
      ok: false,
      error: 'network',
    })
  })

  test('un usuario raro se codifica en la ruta', async () => {
    const { fetcher, calls } = fakeFetch({})
    await readLink(
      { kind: 'github', url: 'https://github.com/a..b', read: true },
      open,
      fetcher,
    )
    expect(calls[0]!.url).toBe('https://api.github.com/users/a..b')
  })

  test('foundFromGithub: una bio larga no es el puesto y lo raro se descarta', () => {
    const found = foundFromGithub(
      { name: 42, bio: 'x'.repeat(150), location: null, blog: '' },
      'no es una lista',
    )
    expect(found).toEqual({
      name: '',
      role: '',
      location: '',
      links: [],
      skillText: [],
    })
    expect(languagesOf([{ language: 'Go' }, null, 3])).toEqual(['Go'])
  })
})

describe('readLink: un sitio propio, por el proxy de la API', () => {
  const payload = {
    site: {
      title: 'Ana',
      name: 'Ana Pérez',
      role: 'Desarrolladora web',
      summary: 'Hago sitios con React y Node',
      city: 'Montevideo',
      links: ['https://github.com/anap', 'https://www.linkedin.com/in/anap'],
    },
  }

  test('le habla a la API de JobIt con POST, sin cookies y sin la URL en la ruta', async () => {
    const { fetcher, calls } = fakeFetch({ '/api/link-read': payload })
    const result = await readLink(site, open, fetcher)
    expect(result.ok).toBe(true)
    expect(calls).toHaveLength(1)
    expect(calls[0]!.url).toBe('/api/link-read')
    expect(calls[0]!.init?.method).toBe('POST')
    expect(calls[0]!.init?.credentials).toBe('omit')
    expect(JSON.parse(String(calls[0]!.init?.body))).toEqual({
      url: 'https://ana.dev',
    })
  })

  test('lo que devuelve se lee como lo encontrado', async () => {
    const { fetcher } = fakeFetch({ '/api/link-read': payload })
    const result = await readLink(site, open, fetcher)
    expect(result.ok && result.found).toEqual({
      name: 'Ana Pérez',
      role: 'Desarrolladora web',
      location: 'Montevideo',
      links: ['https://github.com/anap', 'https://www.linkedin.com/in/anap'],
      skillText: ['Desarrolladora web', 'Hago sitios con React y Node'],
    })
  })

  test.each([
    [422, { error: 'blocked' }, 'blocked'],
    [422, { error: 'invalid_url' }, 'invalid'],
    [502, { error: 'not_html' }, 'not_html'],
    [504, { error: 'timeout' }, 'timeout'],
    [502, { error: 'unreachable' }, 'unreachable'],
    [500, { error: 'raro' }, 'network'],
    [429, {}, 'network'],
  ])('un %i con %j es %s', async (status, body, error) => {
    const fetcher = (async () =>
      new Response(JSON.stringify(body), { status })) as unknown as typeof fetch
    expect(await readLink(site, open, fetcher)).toEqual({
      ok: false,
      error: error as ReadError,
    })
  })

  test('una respuesta con otra forma no se acepta', () => {
    expect(foundFromSite(null)).toBeNull()
    expect(foundFromSite({})).toBeNull()
    expect(foundFromSite({ site: 'x' })).toBeNull()
  })
})

describe('placeOf', () => {
  test('separa departamento y barrio', () => {
    expect(placeOf('Pocitos, Montevideo, Uruguay')).toEqual({
      department: 'Montevideo',
      city: 'Pocitos',
    })
    expect(placeOf('Montevideo')).toEqual({
      department: 'Montevideo',
      city: '',
    })
    expect(placeOf('paysandu, Uruguay')).toEqual({
      department: 'Paysandú',
      city: '',
    })
  })

  test('un lugar fuera de la lista queda como ciudad', () => {
    expect(placeOf('Buenos Aires, Argentina')).toEqual({
      department: '',
      city: 'Buenos Aires, Argentina',
    })
  })

  test('vacío o solo el país no propone nada', () => {
    expect(placeOf('')).toBeNull()
    expect(placeOf('Uruguay')).toBeNull()
  })
})

describe('proposalsFor', () => {
  const found: Found = {
    name: 'Ana Pérez',
    role: 'Desarrolladora web',
    location: 'Pocitos, Montevideo',
    links: [
      'https://github.com/anap',
      'https://www.linkedin.com/in/anap',
      'https://github.com/features',
      'https://x.com/intent/tweet',
      'https://ana.dev/contacto',
    ],
    skillText: ['TypeScript', 'Hago sitios con React'],
  }

  test('propone cada dato por separado, con id propio', () => {
    const proposals = proposalsFor(
      found,
      'site',
      site,
      EMPTY_RESUME,
      EMPTY_PROFILE,
    )
    const kinds = proposals.map((proposal) => proposal.kind)
    expect(kinds).toContain('name')
    expect(kinds).toContain('role')
    expect(kinds).toContain('place')
    expect(kinds).toContain('link')
    expect(kinds).toContain('skill')
    expect(new Set(proposals.map((proposal) => proposal.id)).size).toBe(
      proposals.length,
    )
  })

  test('solo propone links que parecen perfiles de una red conocida', () => {
    const links = proposalsFor(
      found,
      'site',
      site,
      EMPTY_RESUME,
      EMPTY_PROFILE,
    ).flatMap((proposal) =>
      proposal.kind === 'link' ? [proposal.link.url] : [],
    )
    expect(links).toEqual([
      'https://github.com/anap',
      'https://linkedin.com/in/anap',
    ])
  })

  test('no propone lo que ya está cargado ni el link del que leyó', () => {
    const resume = sanitizeResume({
      ...EMPTY_RESUME,
      name: 'Ana Pérez',
      role: 'Desarrolladora web',
      department: 'Montevideo',
      city: 'Pocitos',
      links: [{ kind: 'github', url: 'https://github.com/anap' }],
    })
    const proposals = proposalsFor(found, 'site', site, resume, EMPTY_PROFILE)
    expect(proposals.map((proposal) => proposal.kind)).not.toContain('name')
    expect(proposals.map((proposal) => proposal.kind)).not.toContain('role')
    expect(proposals.map((proposal) => proposal.kind)).not.toContain('place')
    const links = proposals.flatMap((proposal) =>
      proposal.kind === 'link' ? [proposal.link.url] : [],
    )
    expect(links).toEqual(['https://linkedin.com/in/anap'])
  })

  test('el sitio que GitHub declara se propone como portfolio', () => {
    const proposals = proposalsFor(
      { ...found, links: ['https://ana.dev'], skillText: [] },
      'github',
      github,
      EMPTY_RESUME,
      EMPTY_PROFILE,
    )
    expect(
      proposals.find((proposal) => proposal.kind === 'link'),
    ).toMatchObject({ link: { kind: 'portfolio', url: 'https://ana.dev' } })
  })

  test('no propone links bloqueados, ni del sitio ni del blog de GitHub', () => {
    const fromSite = proposalsFor(
      { ...found, links: ['https://pornhub.com/ana', 'http://localhost/x'] },
      'site',
      site,
      EMPTY_RESUME,
      EMPTY_PROFILE,
    )
    expect(fromSite.map((proposal) => proposal.kind)).not.toContain('link')
    const fromGithub = proposalsFor(
      { ...found, links: ['https://pornhub.com/ana'], skillText: [] },
      'github',
      github,
      EMPTY_RESUME,
      EMPTY_PROFILE,
    )
    expect(fromGithub.map((proposal) => proposal.kind)).not.toContain('link')
  })

  test('sin lugar para más links no propone ninguno', () => {
    const links = Array.from({ length: 6 }, (_, i) => ({
      kind: 'other' as const,
      url: `https://sitio${i}.dev`,
    }))
    const resume = sanitizeResume({ ...EMPTY_RESUME, links })
    const proposals = proposalsFor(found, 'site', site, resume, EMPTY_PROFILE)
    expect(proposals.map((proposal) => proposal.kind)).not.toContain('link')
  })
})

describe('applyProposal: de a una y sin pisar el resto', () => {
  const resume = sanitizeResume({
    ...EMPTY_RESUME,
    name: 'Ana',
    role: 'Cajera',
    department: 'Salto',
    city: 'Centro',
    languages: [{ name: 'Inglés', level: 'basic' }],
  })

  test('nombre: cambia solo el nombre', () => {
    const next = applyProposal(
      { id: 'a', kind: 'name', value: 'Ana Pérez' },
      resume,
      EMPTY_PROFILE,
    )
    expect(next.resume).toEqual({ ...resume, name: 'Ana Pérez' })
    expect(next.profile).toBe(EMPTY_PROFILE)
  })

  test('puesto y lugar: cada uno por su lado', () => {
    const role = applyProposal(
      { id: 'a', kind: 'role', value: 'Dev' },
      resume,
      EMPTY_PROFILE,
    )
    expect(role.resume).toEqual({ ...resume, role: 'Dev' })
    const place = applyProposal(
      { id: 'b', kind: 'place', department: 'Montevideo', city: 'Pocitos' },
      resume,
      EMPTY_PROFILE,
    )
    expect(place.resume).toEqual({
      ...resume,
      department: 'Montevideo',
      city: 'Pocitos',
    })
  })

  test('link: se suma sin repetir y respeta el tope', () => {
    const link: ResumeLink = { kind: 'github', url: 'https://github.com/anap' }
    const once = applyProposal(
      { id: 'a', kind: 'link', link },
      resume,
      EMPTY_PROFILE,
    )
    expect(once.resume.links).toEqual([link])
    const twice = applyProposal(
      { id: 'a', kind: 'link', link },
      once.resume,
      EMPTY_PROFILE,
    )
    expect(twice.resume.links).toEqual([link])
  })

  test('habilidad: va al perfil y no repite', () => {
    const next = applyProposal(
      { id: 'a', kind: 'skill', slug: 'react' },
      resume,
      EMPTY_PROFILE,
    )
    expect(next.resume).toBe(resume)
    expect(
      ownedSkills(next.profile, resume).map((skill) => skill.slug),
    ).toContain('react')
    const again = applyProposal(
      { id: 'a', kind: 'skill', slug: 'react' },
      resume,
      next.profile,
    )
    expect(again.profile).toBe(next.profile)
  })

  test('nada de lo leído marca un link como leído sin que la persona lo pida', () => {
    const link: ResumeLink = { kind: 'github', url: 'https://github.com/anap' }
    const next = applyProposal(
      { id: 'a', kind: 'link', link },
      resume,
      EMPTY_PROFILE,
    )
    expect(next.resume.links[0]).not.toHaveProperty('read')
  })
})

describe('resume: la marca de lectura', () => {
  test('solo se guarda cuando es true y sobrevive a sanitizeResume', () => {
    const resume = sanitizeResume({
      links: [
        { kind: 'github', url: 'https://github.com/a', read: true },
        { kind: 'github', url: 'https://github.com/b', read: 'sí' },
        { kind: 'github', url: 'https://github.com/c' },
      ],
    })
    expect(resume.links.map((link) => link.read)).toEqual([
      true,
      undefined,
      undefined,
    ])
    expect(resume.links[1]).not.toHaveProperty('read')
  })
})
