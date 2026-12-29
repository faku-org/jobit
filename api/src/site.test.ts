import { beforeEach, describe, expect, test } from 'bun:test'
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

process.env.DB_FILE = ':memory:'
process.env.PUBLIC_ORIGIN = 'https://jobs.test'

const FIXTURES = join(import.meta.dir, '../../data/test-site')
mkdirSync(FIXTURES, { recursive: true })

const JOBS_FILE = join(FIXTURES, 'jobs.json')
process.env.JOBS_FILE = JOBS_FILE

writeFileSync(
  JOBS_FILE,
  JSON.stringify({
    scraped_at: '2026-09-01T00:00:00.000Z',
    sources: ['buscojobs'],
    count: 1,
    jobs: [
      {
        id: 's1',
        source: 'buscojobs',
        source_id: 's1',
        title: 'Cajero para supermercado',
        company: 'Super',
        department: 'Montevideo',
        city: 'Montevideo',
        category: 'ventas',
        category_label: 'Ventas y comercial',
        category_raw: 'ventas',
        date_posted: '2026-09-01T00:00:00.000Z',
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
        description: 'Atender la caja.',
        requirements: null,
        apply_url: 'https://ejemplo.com/aviso',
        duplicates: [],
      },
    ],
  }),
  'utf8',
)

const { closeDb } = await import('./db.ts')
const { resetLimits } = await import('./limit.ts')
const { clearFeedCache } = await import('./feed.ts')
const { app } = await import('./index.ts')
const users = await import('./users.ts')
const services = await import('./services.ts')

/** Publica un servicio y devuelve su slug; sin esto solo hay borradores. */
async function publish(): Promise<string> {
  const owner = await users.create({
    handle: 'juana',
    display_name: 'Juana Pérez',
    password: 'una clave larga',
  })
  if (!owner.ok) throw new Error(owner.error)

  const created = services.create(owner.value.user.id, {
    title: 'Electricista a domicilio',
    summary: 'Tableros, tomas y luces',
    description: 'Instalaciones en casas y locales.',
    category: 'oficios',
    department: 'Canelones',
    city: 'Las Piedras',
    remote: 'onsite',
    skills: ['Tableros', 'Domótica'],
    prices: [
      {
        kind: 'base',
        label: 'Hora',
        amount: 1200,
        currency: 'UYU',
        unit: 'hora',
        notes: '',
      },
    ],
  })
  if (!created.ok) throw new Error(created.error)

  services.setStatus(created.value.id, 'published')
  return created.value.slug
}

beforeEach(() => {
  closeDb()
  clearFeedCache()
  resetLimits()
})

const call = (path: string): Promise<Response> =>
  app.handle(new Request(`http://localhost${path}`))

describe('páginas indexables', () => {
  test('la ficha de una oferta sale en HTML con su canonical', async () => {
    const response = await call('/empleo/s1')
    expect(response.status).toBe(200)
    expect(response.headers.get('content-type')).toContain('text/html')

    const html = await response.text()
    expect(html).toContain('<h1>Cajero para supermercado</h1>')
    expect(html).toContain('rel="canonical" href="https://jobs.test/empleo/s1"')
  })

  test('una oferta que ya no está da 410 en HTML', async () => {
    const response = await call('/empleo/no-existe')
    expect(response.status).toBe(410)
    expect(await response.text()).toContain('No encontramos eso')
  })

  test('el mercado sale en HTML', async () => {
    const response = await call('/mercado')
    expect(response.status).toBe(200)
    expect(await response.text()).toContain('El mercado laboral uruguayo')
  })

  test('un rubro con ofertas sale, uno vacío da 404', async () => {
    expect((await call('/rubro/ventas')).status).toBe(200)
    expect((await call('/rubro/salud')).status).toBe(404)
  })

  test('un departamento con ofertas sale', async () => {
    const response = await call('/departamento/Montevideo')
    expect(response.status).toBe(200)
    expect(await response.text()).toContain('Ofertas de trabajo en Montevideo')
  })

  test('la variante de capitalización de un departamento redirige a la canónica', async () => {
    const response = await call('/departamento/montevideo')
    expect(response.status).toBe(301)
    expect(response.headers.get('location')).toBe('/departamento/Montevideo')
  })

  test('puesto y departamento con pocas ofertas da 404', async () => {
    expect((await call('/puesto/vendedor/Montevideo')).status).toBe(404)
    expect((await call('/puesto/vendedor/Uruguay')).status).toBe(404)
    const response = await call('/puesto/vendedor/montevideo')
    expect(response.headers.get('location')).toBe('/puesto/vendedor/Montevideo')
  })

  test('un país que no es departamento da 404', async () => {
    expect((await call('/departamento/Uruguay')).status).toBe(404)
  })

  test('la guía de entrevista de un rubro sale con su FAQPage', async () => {
    const response = await call('/entrevista/tecnologia')
    expect(response.status).toBe(200)

    const html = await response.text()
    expect(html).toContain('Preguntas de entrevista de Tecnología')
    expect(html).toContain('"@type":"FAQPage"')
    expect(html).toContain(
      'rel="canonical" href="https://jobs.test/entrevista/tecnologia"',
    )
  })

  test('la puerta de quien publica sale en HTML y no da 404', async () => {
    const response = await call('/publicar')
    expect(response.status).toBe(200)
    expect(response.headers.get('content-type')).toContain('text/html')

    const html = await response.text()
    expect(html).toContain('Publicá tu oferta de empleo gratis en Uruguay')
    expect(html).toContain('rel="canonical" href="https://jobs.test/publicar"')
  })

  test('las páginas de marca se sirven como HTML', async () => {
    for (const path of ['/design', '/press', '/investors', '/contacto']) {
      const response = await call(path)
      expect(response.status).toBe(200)
      expect(response.headers.get('content-type')).toContain('text/html')
      expect(await response.text()).toContain(
        `rel="canonical" href="https://jobs.test${path}"`,
      )
    }
  })

  test('un rubro que no existe da 404 en la guía de entrevista', async () => {
    expect((await call('/entrevista/no-existe')).status).toBe(404)
  })
})

describe('recursos por rubro', () => {
  test('la página de un rubro sale con canonical y enlaces rotulados', async () => {
    const response = await call('/recursos/tecnologia')
    expect(response.status).toBe(200)

    const html = await response.text()
    expect(html).toContain('Recursos para aprender y practicar en Tecnología')
    expect(html).toContain(
      'rel="canonical" href="https://jobs.test/recursos/tecnologia"',
    )
    expect(html).toContain('rel="noopener noreferrer"')
  })

  test('un rubro sin recursos o inexistente da 404', async () => {
    expect((await call('/recursos/otros')).status).toBe(404)
    expect((await call('/recursos/no-existe')).status).toBe(404)
  })

  test('el índice sale y el sitemap lo incluye con los rubros', async () => {
    expect((await call('/recursos')).status).toBe(200)

    const sitemap = await (await call('/sitemap.xml')).text()
    expect(sitemap).toContain('<loc>https://jobs.test/recursos</loc>')
    expect(sitemap).toContain(
      '<loc>https://jobs.test/recursos/tecnologia</loc>',
    )
    expect(sitemap).not.toContain('/recursos/otros')
  })
})

/** Otro servicio publicado de la misma cuenta que `publish`. */
function publishAnother(ownerId: string, category: string): void {
  const created = services.create(ownerId, {
    title: `Servicio de ${category}`,
    category,
    department: 'Montevideo',
  })
  if (!created.ok) throw new Error(created.error)
  services.setStatus(created.value.id, 'published')
}

describe('/emprender', () => {
  test('la dirección anterior redirige para siempre', async () => {
    const response = await call('/emprendedores')
    expect(response.status).toBe(301)
    expect(response.headers.get('location')).toBe('/emprender')
  })

  test('elegir un sector en el desplegable lleva a su página', async () => {
    const response = await call('/emprender?sector=comercio')
    expect(response.status).toBe(302)
    expect(response.headers.get('location')).toBe('/emprender/comercio')
    expect((await call('/emprender?sector=')).status).toBe(200)
    expect((await call('/emprender?sector=//otro.com')).status).toBe(200)
  })

  test('un sector existe o es un 404', async () => {
    expect((await call('/emprender/comercio')).status).toBe(200)
    expect((await call('/emprender/energia')).status).toBe(200)
    expect((await call('/emprender/no-existe')).status).toBe(404)
  })

  test('al sitemap entran solo los sectores con datos', async () => {
    const xml = await (await call('/sitemap.xml')).text()
    expect(xml).toContain('<loc>https://jobs.test/emprender</loc>')
    expect(xml).toContain('<loc>https://jobs.test/emprender/comercio</loc>')
    expect(xml).not.toContain('/emprender/energia')
    expect(xml).not.toContain('/emprendedores')
  })
})

describe('/servicios', () => {
  const NOINDEX = 'content="noindex, follow"'

  test('sin servicios lo dice, y no se ofrece a los buscadores', async () => {
    const response = await call('/servicios')
    expect(response.status).toBe(200)
    const html = await response.text()
    expect(html).toContain('Todavía no hay servicios publicados')
    expect(html).toContain(NOINDEX)
    expect((await call('/servicios/rubro/oficios')).status).toBe(404)
    expect(await (await call('/sitemap.xml')).text()).not.toContain(
      '<loc>https://jobs.test/servicios',
    )
  })

  test('filtra por rubro y departamento', async () => {
    const slug = await publish()
    const owner = services.bySlug(slug)?.user_id ?? ''
    publishAnother(owner, 'educacion')

    const all = await (await call('/servicios')).text()
    expect(all).toContain(`href="/servicios/${slug}"`)
    expect(all).toContain('Servicio de educacion')
    expect(all).toContain('1.200 UYU por hora')

    const rubro = await (await call('/servicios/rubro/oficios')).text()
    expect(rubro).toContain('Electricista a domicilio')
    expect(rubro).not.toContain('Servicio de educacion')
    expect(rubro.match(/aria-current="page"/g)).toHaveLength(1)

    const where = await (
      await call('/servicios?departamento=Montevideo')
    ).text()
    expect(where).not.toContain('Electricista a domicilio')
    expect(where).toContain(
      'href="/servicios/rubro/oficios?departamento=Montevideo"',
    )
    expect(where).toContain(
      'rel="canonical" href="https://jobs.test/servicios"',
    )
    expect(where).toContain(NOINDEX)

    const none = await call('/servicios/rubro/oficios?departamento=Montevideo')
    expect(none.status).toBe(200)
    expect(await none.text()).toContain('No hay servicios en Montevideo')
  })

  test('una página entra a los buscadores desde tres servicios', async () => {
    const owner = services.bySlug(await publish())?.user_id ?? ''
    publishAnother(owner, 'oficios')
    expect(await (await call('/servicios')).text()).toContain(NOINDEX)

    publishAnother(owner, 'educacion')
    expect(await (await call('/servicios')).text()).not.toContain(NOINDEX)
    expect(await (await call('/servicios/rubro/oficios')).text()).toContain(
      NOINDEX,
    )

    const xml = await (await call('/sitemap.xml')).text()
    expect(xml).toContain('<loc>https://jobs.test/servicios</loc>')
    expect(xml).not.toContain('/servicios/rubro/')
  })
})

describe('fichas de servicios', () => {
  test('un servicio publicado sale en HTML, con Service y ProfilePage', async () => {
    const slug = await publish()
    const response = await call(`/servicios/${slug}`)
    expect(response.status).toBe(200)
    expect(response.headers.get('content-type')).toContain('text/html')

    const html = await response.text()
    expect(html).toContain('<h1>Electricista a domicilio</h1>')
    expect(html).toContain(
      `rel="canonical" href="https://jobs.test/servicios/${slug}"`,
    )
    expect(html).toContain('"@type":"Service"')
    expect(html).toContain('"@type":"ProfilePage"')
    /** Sin votos no hay nota que marcar: marcarla es lo que se penaliza. */
    expect(html).not.toContain('AggregateRating')
  })

  test('un servicio que no está o no está publicado da 404', async () => {
    expect((await call('/servicios/no-existe')).status).toBe(404)

    const owner = await users.create({
      handle: 'pedro',
      display_name: 'Pedro',
      password: 'una clave larga',
    })
    if (!owner.ok) throw new Error(owner.error)
    const draft = services.create(owner.value.user.id, {
      title: 'Clases de guitarra',
      category: 'otros',
    })
    if (!draft.ok) throw new Error(draft.error)

    expect((await call(`/servicios/${draft.value.slug}`)).status).toBe(404)
  })

  test('el sitemap se arma con las fichas publicadas', async () => {
    const slug = await publish()
    const response = await call('/sitemap.xml')
    expect(response.status).toBe(200)
    expect(response.headers.get('content-type')).toContain('application/xml')

    const xml = await response.text()
    expect(xml).toContain('<loc>https://jobs.test/</loc>')
    expect(xml).toContain('<loc>https://jobs.test/mercado</loc>')
    expect(xml).toContain('<loc>https://jobs.test/publicar</loc>')
    expect(xml).toContain(`<loc>https://jobs.test/servicios/${slug}</loc>`)
  })

  test('el sitemap lista cada oferta, y no los listados con menos de tres', async () => {
    const xml = await (await call('/sitemap.xml')).text()
    expect(xml).toContain(
      '<loc>https://jobs.test/empleo/s1</loc><lastmod>2026-09-01</lastmod>',
    )
    expect(xml).not.toContain('/departamento/Montevideo')
    expect(xml).not.toContain('/rubro/ventas')
  })
})

describe('listingSitemapEntries', () => {
  test('un listado entra con tres ofertas o más', async () => {
    const { listingSitemapEntries } = await import('./pages.ts')
    const job = (id: string, department: string, category: string) =>
      ({
        id,
        department,
        category,
        title: 'Vendedor',
        date_posted: '',
      }) as never
    const entries = listingSitemapEntries({
      scraped_at: '',
      sources: [],
      count: 4,
      jobs: [
        job('a', 'Montevideo', 'ventas'),
        job('b', 'Montevideo', 'ventas'),
        job('c', 'Montevideo', 'ventas'),
        job('d', 'Salto', 'ventas'),
      ],
    } as never)
    const paths = entries.map((entry) => entry.path)
    expect(paths).toContain('/departamento/Montevideo')
    expect(paths).not.toContain('/departamento/Salto')
    expect(paths).toContain('/rubro/ventas')
    expect(paths.filter((path) => path.startsWith('/empleo/'))).toHaveLength(4)
    expect(entries.find((e) => e.path === '/empleo/a')?.lastmod).toBeUndefined()
  })

  test('una fecha de publicación futura se recorta a hoy', async () => {
    const { postedDay } = await import('./pages.ts')
    const today = new Date().toISOString().slice(0, 10)
    const tomorrow = new Date(Date.now() + 86_400_000)
      .toISOString()
      .slice(0, 10)
    expect(postedDay(`${tomorrow}T00:00:00.000Z`)).toBe(today)
    expect(postedDay('2026-09-01T00:00:00.000Z')).toBe('2026-09-01')
    expect(postedDay(undefined)).toBeUndefined()
  })
})
