import { Elysia } from 'elysia'
import * as companies from './companies.ts'
import {
  employerPageHtml,
  employerSitemapEntries,
  sameEmployerName,
} from './employer-page.ts'
import * as companyAccounts from './company-accounts.ts'
import { isReservedCompanySlug } from './companies.ts'
import {
  buildEmployerDirectory,
  companiesDirectoryHtml,
  filterEmployerDirectory,
  sortEmployerDirectory,
  type DirectorySort,
} from './employer-directory.ts'
import {
  employerJobsFromGroup,
  employerProfileFromGroup,
  findEmployerGroup,
  groupEmployers,
} from './employers.ts'
import { exchangeRates } from './bcu.ts'
import { loadFeed, lookupJob } from './feed.ts'
import { islandSrc } from './island.ts'
import { buildMarketReport } from './market.ts'
import {
  type SitemapEntry,
  SERVICES_PAGE_SIZE,
  BUYER_GUIDES,
  COMPARISONS,
  PORTALS_PATH,
  aboutPageHtml,
  agentsPageHtml,
  buyerGuide,
  buyerGuidePageHtml,
  categoryPageHtml,
  categorySlugs,
  businessPageHtml,
  comparison,
  comparisonPageHtml,
  comparisonsIndexHtml,
  contactPageHtml,
  departmentPageHtml,
  designPageHtml,
  htmlResponse,
  portalsPageHtml,
  pricingPageHtml,
  interviewPageHtml,
  jobPageHtml,
  jobsByCategory,
  jobsByDepartment,
  jobsByRole,
  listingSitemapEntries,
  MIN_COMBO_OFFERS,
  marketPageHtml,
  investorsPageHtml,
  notFoundPage,
  pressPageHtml,
  publishPageHtml,
  roleDepartmentPageHtml,
  rolePageHtml,
  sectorPageHtml,
  servicePageHtml,
  servicesPageHtml,
  servicesSitemapEntries,
  similarJobs,
  sitemapXml,
  stylesheetResponse,
} from './pages.ts'
import * as services from './services.ts'
import type { ContentItem, ContentKind } from '@jobit/worker/content/types'
import {
  SECTORS,
  isIndexableSector,
  sectorBySlug,
} from '@jobit/worker/business-sectors'
import { departmentOf } from '@jobit/worker/departments'
import { loadContent, queryContent } from './content.ts'
import {
  resourceCategories,
  resourcesIndexHtml,
  resourcesOf,
  resourcesPageHtml,
} from './resources.ts'
import { roleGuides, roleInterviewPageHtml } from './interview.ts'

/**
 * Las direcciones con contenido para un buscador, servidas por la API y puestas
 * delante de la app por nginx. Son documentos HTML sueltos: el navegador que
 * entra a una los lee, y desde ahí salta a la app para la experiencia completa.
 */
async function renderBuyerGuide(slug: string): Promise<Response> {
  const guide = buyerGuide(slug)
  if (!guide) return htmlResponse(notFoundPage(), 404)
  const feed = await loadFeed()
  const jobs = feed.ok ? feed.value.jobs.filter(guide.filter) : []
  return htmlResponse(buyerGuidePageHtml(guide, jobs))
}

const redirectTo = (location: string, status: 301 | 302 = 301): Response =>
  new Response(null, { status, headers: { location } })

/** Un rubro sin ningún servicio publicado es un 404, no una página vacía. */
function renderServices(
  category: string | null,
  department: string | undefined,
): Response {
  const meta = services.meta()
  if (category && !meta.categories.some((entry) => entry.value === category))
    return htmlResponse(notFoundPage(), 404)
  const where = departmentOf(department) ?? null
  const page = services.search({
    limit: SERVICES_PAGE_SIZE,
    offset: 0,
    ...(category ? { category } : {}),
    ...(where ? { department: where } : {}),
  })
  return htmlResponse(
    servicesPageHtml({
      services: page.services,
      total: page.total,
      meta,
      category,
      department: where,
    }),
  )
}

export const site = new Elysia()
  // La cabecera (conteo) y el pie (arte) salen de las ofertas de hoy: el
  // tablero se carga antes de cada página, también las que no lo usan.
  .onBeforeHandle(async () => {
    await loadFeed()
  })
  // La hoja de estilos de todas las páginas de abajo; la URL lleva la huella.
  .get('/pages.css', () => stylesheetResponse())
  .get('/empleo/:id', async ({ params, status }) => {
    const feed = await loadFeed()
    if (!feed.ok)
      return status(503, { error: 'las ofertas no están disponibles' })

    /**
     * Una oferta que ya no está no es una dirección que nunca existió: se
     * publicó, se indexó y venció. El 410 le dice al buscador que la saque sin
     * volver, mientras que un 404 la deja dando vueltas meses.
     */
    const job = lookupJob(feed.value, params.id)
    return job
      ? htmlResponse(
          jobPageHtml(job, similarJobs(feed.value, job), islandSrc()),
        )
      : htmlResponse(notFoundPage(), 410)
  })
  .get('/mercado', async ({ status }) => {
    const feed = await loadFeed()
    if (!feed.ok)
      return status(503, { error: 'las ofertas no están disponibles' })

    return htmlResponse(
      marketPageHtml(buildMarketReport(feed.value.jobs, feed.value.scraped_at)),
    )
  })
  /**
   * Los datos para emprender. El desplegable de sector llega como `?sector=`:
   * redirige a la página del sector, que es la única dirección de esos datos.
   */
  .get('/emprender', ({ query }) => {
    const sector = sectorBySlug(String(query.sector ?? ''))
    return sector
      ? redirectTo(`/emprender/${sector.slug}`, 302)
      : htmlResponse(businessPageHtml(exchangeRates.known()))
  })
  .get('/emprender/:slug', async ({ params }) => {
    const sector = sectorBySlug(params.slug)
    if (!sector) return htmlResponse(notFoundPage(), 404)
    /* Sin ofertas la página sale igual: lo principal es del INE. */
    const feed = await loadFeed()
    const jobs =
      feed.ok && sector.rubro ? jobsByCategory(feed.value, sector.rubro) : []
    return htmlResponse(sectorPageHtml(sector, jobs))
  })
  /** La dirección anterior. El ancla (`#monotributo`) la conserva el navegador. */
  .get('/emprendedores', () => redirectTo('/emprender'))
  /** La puerta indexable para quien publica; el ingreso al panel vive en /empresas/entrar. */
  .get('/publicar', () => htmlResponse(publishPageHtml()))
  /** Las páginas de marca: diseño, prensa, inversores y contacto. */
  .get('/design', () => htmlResponse(designPageHtml()))
  .get('/press', () => htmlResponse(pressPageHtml()))
  .get('/investors', () => htmlResponse(investorsPageHtml()))
  .get('/contacto', () => htmlResponse(contactPageHtml()))
  .get('/que-es-jobit', () => htmlResponse(aboutPageHtml()))
  /** La página pública del servidor MCP; el endpoint es `/mcp` (nginx). */
  .get('/agentes', () => htmlResponse(agentsPageHtml()))
  .get('/precios', () => htmlResponse(pricingPageHtml()))
  .get('/pricing', () => redirectTo('/precios'))
  /** Dónde buscar trabajo: con cuántas ofertas enlaza JobIt de cada fuente. */
  .get(PORTALS_PATH, async () => {
    const feed = await loadFeed()
    return htmlResponse(portalsPageHtml(feed.ok ? feed.value : null))
  })
  .get('/comparativas', () => htmlResponse(comparisonsIndexHtml()))
  .get('/comparativas/:slug', ({ params }) => {
    const item = comparison(params.slug)
    return item
      ? htmlResponse(comparisonPageHtml(item))
      : htmlResponse(notFoundPage(), 404)
  })
  .get('/trabajo-sin-experiencia', () =>
    renderBuyerGuide('trabajo-sin-experiencia'),
  )
  .get('/primer-empleo', () => renderBuyerGuide('primer-empleo'))
  .get('/trabajo-para-estudiantes', () =>
    renderBuyerGuide('trabajo-para-estudiantes'),
  )
  .get('/trabajo-part-time', () => renderBuyerGuide('trabajo-part-time'))
  .get('/llamados-publicos', () => renderBuyerGuide('llamados-publicos'))
  .get('/rubro/:slug', async ({ params, status }) => {
    const feed = await loadFeed()
    if (!feed.ok)
      return status(503, { error: 'las ofertas no están disponibles' })

    const jobs = jobsByCategory(feed.value, params.slug)
    return jobs.length > 0
      ? htmlResponse(categoryPageHtml(params.slug, jobs, feed.value.scraped_at))
      : htmlResponse(notFoundPage(), 404)
  })
  .get('/departamento/:slug', async ({ params, request, status }) => {
    const canonical = departmentOf(params.slug)
    if (!canonical) return htmlResponse(notFoundPage(), 404)
    if (canonical !== params.slug) {
      const url = new URL(request.url)
      return new Response(null, {
        status: 301,
        headers: {
          location: `/departamento/${encodeURIComponent(canonical)}${url.search}`,
        },
      })
    }

    const feed = await loadFeed()
    if (!feed.ok)
      return status(503, { error: 'las ofertas no están disponibles' })

    const jobs = jobsByDepartment(feed.value, canonical)
    return jobs.length > 0
      ? htmlResponse(departmentPageHtml(canonical, jobs, feed.value.scraped_at))
      : htmlResponse(notFoundPage(), 404)
  })
  .get('/puesto/:slug', async ({ params, status }) => {
    const feed = await loadFeed()
    if (!feed.ok)
      return status(503, { error: 'las ofertas no están disponibles' })

    const jobs = jobsByRole(feed.value, params.slug)
    return jobs.length > 0
      ? htmlResponse(rolePageHtml(params.slug, jobs, feed.value.scraped_at))
      : htmlResponse(notFoundPage(), 404)
  })
  .get('/puesto/:slug/:department', async ({ params, request, status }) => {
    const canonical = departmentOf(params.department)
    if (!canonical) return htmlResponse(notFoundPage(), 404)
    if (canonical !== params.department) {
      const url = new URL(request.url)
      return new Response(null, {
        status: 301,
        headers: {
          location: `/puesto/${encodeURIComponent(params.slug)}/${encodeURIComponent(canonical)}${url.search}`,
        },
      })
    }

    const feed = await loadFeed()
    if (!feed.ok)
      return status(503, { error: 'las ofertas no están disponibles' })

    const jobs = jobsByDepartment(
      { ...feed.value, jobs: jobsByRole(feed.value, params.slug) },
      canonical,
    )
    return jobs.length >= MIN_COMBO_OFFERS
      ? htmlResponse(
          roleDepartmentPageHtml(
            params.slug,
            canonical,
            jobs,
            feed.value.scraped_at,
          ),
        )
      : htmlResponse(notFoundPage(), 404)
  })
  /** El directorio de servicios publicados, entero y por rubro. */
  .get('/servicios', ({ query }) => renderServices(null, query.departamento))
  .get('/servicios/rubro/:slug', ({ params, query }) =>
    renderServices(params.slug, query.departamento),
  )
  /**
   * La ficha de un servicio. El servicio vive acá, así que su página lleva
   * `Service` y `ProfilePage` en JSON-LD: marcar lo propio es lo que Google
   * premia, al revés que las ofertas, que son de terceros.
   */
  .get('/servicios/:slug', ({ params }) => {
    const service = services.bySlug(params.slug)
    return service && service.status === 'published'
      ? htmlResponse(servicePageHtml(service))
      : htmlResponse(notFoundPage(), 404)
  })
  /**
   * La dirección vieja en singular quedó fija: redirige para siempre a la
   * plural, con la misma query. La API la contesta porque nginx y el proxy
   * de desarrollo mandan `/empresa/` acá.
   */
  .get('/empresa/:slug', ({ params, request }) => {
    const url = new URL(request.url)
    return new Response(null, {
      status: 301,
      headers: {
        location: `/empresas/${encodeURIComponent(params.slug)}${url.search}`,
      },
    })
  })
  /**
   * El directorio de empresas. Los enlaces viejos de ingreso que traían
   * query (`/empresas?recuperar=…`, `?verificado=…`, cualquiera que no sea
   * del directorio) se redirigen a la entrada, que ahora vive en
   * `/empresas/entrar`, con la misma query: un correo ya enviado sigue
   * sirviendo.
   */
  .get('/empresas', async ({ request, status }) => {
    const url = new URL(request.url)
    const directoryKeys = new Set(['q', 'orden', 'pagina'])
    if ([...url.searchParams.keys()].some((key) => !directoryKeys.has(key))) {
      return new Response(null, {
        status: 302,
        headers: { location: `/empresas/entrar${url.search}` },
      })
    }

    const feed = await loadFeed()
    if (!feed.ok)
      return status(503, { error: 'las ofertas no están disponibles' })

    const accounts = companies.list().map((company) => ({
      name: company.name,
      status: company.status,
      logo: company.logo,
      website: company.website,
      deactivated: companyAccounts.isDeactivated(company.id),
      banner: company.banner,
      tagline: company.tagline,
      size: company.size,
      brand_color: company.brand_color,
      highlights: company.highlights,
      website_verified: company.website_verified,
      totp_enabled: companyAccounts.totpEnabled(company.id),
    }))
    const entries = buildEmployerDirectory(feed.value.jobs, accounts)
    const sort: DirectorySort =
      url.searchParams.get('orden') === 'nombre' ? 'nombre' : 'ofertas'
    const q = url.searchParams.get('q') ?? ''
    const page = Number.parseInt(url.searchParams.get('pagina') ?? '', 10)
    const filtered = sortEmployerDirectory(
      filterEmployerDirectory(entries, q),
      sort,
    )
    return htmlResponse(
      companiesDirectoryHtml(filtered, {
        q,
        sort,
        page: Number.isFinite(page) ? page : 1,
      }),
    )
  })
  /**
   * El stand de una empresa como página: sale de las mismas ofertas que el
   * de la app. Una empresa que no existe, o sin ofertas, es un 404. Los
   * slugs reservados (`entrar` es la entrada al panel) no son empresas.
   */
  .get('/empresas/:slug', async ({ params, status }) => {
    if (isReservedCompanySlug(params.slug))
      return htmlResponse(notFoundPage(), 404)
    const feed = await loadFeed()
    if (!feed.ok)
      return status(503, { error: 'las ofertas no están disponibles' })

    /** Un solo agrupado para la ficha y sus ofertas: antes cada una recorría
     * todo el tablero por su cuenta. */
    const group = findEmployerGroup(
      groupEmployers(feed.value.jobs),
      params.slug,
    )
    const profile = group ? employerProfileFromGroup(group) : null
    const jobs = group ? employerJobsFromGroup(group) : []
    if (!profile || jobs.length === 0) return htmlResponse(notFoundPage(), 404)

    const account = companies
      .list({ status: 'approved' })
      .find((company) => sameEmployerName(company.name, params.slug))
    /** Cuenta lista para aportar datos (aprobada, con segundo paso y —si
     * cargó sitio— dominio verificado). Si no está lista, la página sale
     * igual pero como empresa scrapeada: sin sitio ni datos de la cuenta.
     * El 404 ya salió arriba cuando no hay ofertas ni scrapeadas. */
    const ready = Boolean(
      account &&
      (!account.website || account.website_verified) &&
      companyAccounts.totpEnabled(account.id),
    )
    return htmlResponse(
      employerPageHtml(
        profile,
        jobs,
        ready ? account?.website : null,
        ready ? account : null,
      ),
    )
  })
  /**
   * El sitemap se arma con lo que hay hoy: las direcciones fijas y una entrada
   * por servicio publicado. Es lo que el estático no podía hacer.
   */
  .get('/sitemap.xml', async () => {
    const feed = await loadFeed()
    const content = await loadContent()
    const entries: SitemapEntry[] = [
      { path: '/', changefreq: 'daily', priority: 1 },
      { path: '/mercado', changefreq: 'daily', priority: 0.8 },
      { path: '/emprender', changefreq: 'weekly', priority: 0.8 },
      ...SECTORS.filter(isIndexableSector).map((sector) => ({
        path: `/emprender/${sector.slug}`,
        changefreq: 'weekly' as const,
        priority: 0.7,
      })),
      { path: '/publicar', changefreq: 'monthly', priority: 0.6 },
      { path: '/empresas', changefreq: 'daily', priority: 0.7 },
      { path: '/design', changefreq: 'monthly', priority: 0.5 },
      { path: '/press', changefreq: 'monthly', priority: 0.5 },
      { path: '/investors', changefreq: 'monthly', priority: 0.6 },
      { path: '/contacto', changefreq: 'yearly', priority: 0.4 },
      { path: '/que-es-jobit', changefreq: 'monthly', priority: 0.7 },
      { path: '/agentes', changefreq: 'monthly', priority: 0.6 },
      { path: '/precios', changefreq: 'monthly', priority: 0.6 },
      { path: PORTALS_PATH, changefreq: 'daily', priority: 0.8 },
      { path: '/comparativas', changefreq: 'monthly', priority: 0.6 },
      ...COMPARISONS.map((item) => ({
        path: `/comparativas/${item.slug}`,
        changefreq: 'monthly' as const,
        priority: 0.6,
      })),
      ...BUYER_GUIDES.map((guide) => ({
        path: `/${guide.slug}`,
        changefreq: 'weekly' as const,
        priority: 0.7,
      })),
      { path: '/terminos', changefreq: 'yearly', priority: 0.2 },
      { path: '/privacidad', changefreq: 'yearly', priority: 0.2 },
      ...servicesSitemapEntries(services.meta()),
      ...services.list({ status: 'published' }).map((service) => ({
        path: `/servicios/${encodeURIComponent(service.slug)}`,
        lastmod: service.published_at || service.updated_at,
        changefreq: 'weekly' as const,
        priority: 0.6,
      })),
      ...categorySlugs().map((slug) => ({
        path: `/entrevista/${encodeURIComponent(slug)}`,
        changefreq: 'weekly' as const,
        priority: 0.5,
      })),
      ...(feed.ok ? listingSitemapEntries(feed.value) : []),
      ...(feed.ok ? employerSitemapEntries(feed.value.jobs) : []),
      ...(content.ok ? resourceSitemapEntries(content.value) : []),
      ...(content.ok ? roleGuides(content.value) : []).map((guide) => ({
        path: `/entrevista/${encodeURIComponent(guide.category)}/${encodeURIComponent(guide.role)}`,
        changefreq: 'weekly' as const,
        priority: 0.5,
      })),
    ]

    return new Response(sitemapXml(entries), {
      headers: { 'content-type': 'application/xml; charset=utf-8' },
    })
  })
  /**
   * La guía de entrevista de un rubro. La página es sobre el contenido, no
   * sobre las ofertas: si el rubro no tiene preguntas ni temas, es un 404,
   * aunque haya avisos. Las ofertas son un agregado y van al pie.
   */
  .get('/entrevista/:slug', async ({ params, status }) => {
    const content = await loadContent()
    if (!content.ok)
      return status(503, { error: 'el contenido no está disponible' })

    const items = queryContent(content.value, {
      kinds: new Set<ContentKind>(['faq', 'topic']),
      category: params.slug,
      rubroOnly: true,
      limit: 60,
      offset: 0,
    }).items

    if (!categorySlugs().includes(params.slug) || items.length === 0) {
      return htmlResponse(notFoundPage(), 404)
    }

    const feed = await loadFeed()
    const jobs = feed.ok ? jobsByCategory(feed.value, params.slug) : []
    const guides = roleGuides(content.value).filter(
      (guide) => guide.category === params.slug,
    )
    return htmlResponse(interviewPageHtml(params.slug, jobs, items, guides))
  })
  /**
   * La guía de un puesto, un nivel debajo de la del rubro. Existe solo para un
   * par rubro/puesto con contenido propio: el puesto se valida contra el
   * catálogo de roles y el 404 cubre tanto un puesto inventado como uno real
   * que todavía no tiene preguntas.
   */
  .get('/entrevista/:slug/:role', async ({ params, status }) => {
    const content = await loadContent()
    if (!content.ok)
      return status(503, { error: 'el contenido no está disponible' })

    const items = queryContent(content.value, {
      kinds: new Set<ContentKind>(['faq', 'topic']),
      category: params.slug,
      role: params.role,
      limit: 60,
      offset: 0,
    }).items

    const known = roleGuides(content.value).some(
      (guide) => guide.category === params.slug && guide.role === params.role,
    )
    if (!known || items.length === 0) return htmlResponse(notFoundPage(), 404)

    const feed = await loadFeed()
    const jobs = feed.ok ? jobsByRole(feed.value, params.role) : []
    return htmlResponse(
      roleInterviewPageHtml(params.slug, params.role, jobs, items),
    )
  })
  /**
   * Los recursos por rubro. Como la guía de entrevista: sin recursos, 404.
   * Los enlaces salen con `rel` según `sponsored` (ver `resources.ts`).
   */
  .get('/recursos', async ({ status }) => {
    const content = await loadContent()
    if (!content.ok)
      return status(503, { error: 'el contenido no está disponible' })
    return htmlResponse(resourcesIndexHtml(content.value))
  })
  .get('/recursos/:slug', async ({ params, status }) => {
    const content = await loadContent()
    if (!content.ok)
      return status(503, { error: 'el contenido no está disponible' })

    const items = resourcesOf(content.value, params.slug)
    if (!categorySlugs().includes(params.slug) || items.length === 0) {
      return htmlResponse(notFoundPage(), 404)
    }

    const hasInterview =
      queryContent(content.value, {
        kinds: new Set<ContentKind>(['faq', 'topic']),
        category: params.slug,
        limit: 1,
        offset: 0,
      }).total > 0
    return htmlResponse(resourcesPageHtml(params.slug, items, hasInterview))
  })

/** El índice de recursos y una entrada por rubro que tenga recursos. */
function resourceSitemapEntries(items: ContentItem[]): SitemapEntry[] {
  return [
    { path: '/recursos', changefreq: 'weekly', priority: 0.5 },
    ...resourceCategories(items).map((slug) => ({
      path: `/recursos/${encodeURIComponent(slug)}`,
      changefreq: 'weekly' as const,
      priority: 0.5,
    })),
  ]
}
