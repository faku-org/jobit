import { describe, expect, test } from 'bun:test'
import type { ContentItem } from '@jobit/worker/content/types'
import type { Job } from './types.ts'
import {
  CONTACT_EMAIL,
  DARK,
  LIGHT,
  categoryPageHtml,
  closingLabel,
  contactPageHtml,
  contrastRatio,
  departmentPageHtml,
  designPageHtml,
  escapeHtml,
  mixWhite,
  relativeLuminance,
  faqPageLd,
  interviewPageHtml,
  isNativeOffer,
  jobPageHtml,
  jobPostingLd,
  jobsByCategory,
  jobsByDepartment,
  listingSitemapEntries,
  investorsPageHtml,
  marketPageHtml,
  notFoundPage,
  opensLabel,
  pressPageHtml,
  publishPageHtml,
  roleDepartmentPageHtml,
  rolePageHtml,
  serviceJsonLd,
  servicePageHtml,
  similarJobs,
} from './pages.ts'
import { countLabel } from './pages/header.ts'
import { resetFeedSnapshot, setFeedSnapshot } from './pages/snapshot.ts'
import { STYLESHEET } from './pages/stylesheet.ts'
import type { JobsFile } from './types.ts'
import type { Service } from './services.ts'
import { buildMarketReport } from './market.ts'

process.env.PUBLIC_ORIGIN = 'https://jobs.test'

const job = (overrides: Partial<Job> = {}): Job => ({
  id: 'job-1',
  source: 'jobit',
  source_id: 'job-1',
  title: 'Vendedor de mostrador',
  company: 'Acme',
  department: 'Montevideo',
  city: 'Montevideo',
  category: 'ventas',
  category_label: 'Ventas y comercial',
  category_raw: 'ventas',
  date_posted: '2026-09-01T12:00:00.000Z',
  level: 'entry',
  remote: null,
  job_type: 'full_time',
  salary: { min: 25_000, max: 30_000, currency: 'UYU' },
  experience_years_min: null,
  no_experience: true,
  education_level: null,
  schedule: null,
  vacancies: null,
  closes_at: null,
  description: 'Atender al público.\n\nManejar la caja.',
  requirements: null,
  apply_url: '',
  duplicates: [],
  ...overrides,
})

const service = (overrides: Partial<Service> = {}): Service => ({
  id: 'svc-1',
  user_id: 'user-1',
  title: 'Electricista a domicilio',
  slug: 'electricista-a-domicilio',
  summary: 'Tableros, tomas y luces',
  description: 'Instalaciones en casas y locales.',
  category: 'oficios',
  department: 'Canelones',
  city: 'Las Piedras',
  remote: 'onsite',
  fixed_price: false,
  work_style: 'individual',
  experience_years: 8,
  availability_note: '',
  response_time: '48-horas',
  status: 'published',
  rating_avg: 0,
  rating_count: 0,
  created_at: '2026-08-01',
  updated_at: '2026-09-01',
  published_at: '2026-08-02',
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
  hours: [],
  owner_handle: 'juana',
  owner_name: 'Juana Pérez',
  boost_until: '',
  boost_kind: '',
  featured: false,
  ...overrides,
})

describe('serviceJsonLd', () => {
  test('marca el servicio y el perfil de quien está atrás', () => {
    const blocks = serviceJsonLd(service())
    const marked = blocks[0]!
    const profile = blocks[1]!
    expect(marked['@type']).toBe('Service')
    expect(profile['@type']).toBe('ProfilePage')
    expect(marked.provider).toMatchObject({
      name: 'Juana Pérez',
      alternateName: 'juana',
    })
    expect(marked.offers).toMatchObject({ price: 1200, priceCurrency: 'UYU' })
  })

  test('no marca AggregateRating con cero ni con un voto', () => {
    expect(
      serviceJsonLd(service({ rating_count: 0 }))[0]!.aggregateRating,
    ).toBeUndefined()
    expect(
      serviceJsonLd(service({ rating_count: 1, rating_avg: 5 }))[0]!
        .aggregateRating,
    ).toBeUndefined()
  })

  test('con dos votos reales sí', () => {
    expect(
      serviceJsonLd(service({ rating_count: 2, rating_avg: 4.5 }))[0]!
        .aggregateRating,
    ).toMatchObject({ ratingValue: 4.5, ratingCount: 2 })
  })
})

describe('servicePageHtml', () => {
  test('trae el contenido, el canonical y dice que no hay notas', () => {
    const html = servicePageHtml(service())
    expect(html).toContain('<h1>Electricista a domicilio</h1>')
    expect(html).toContain(
      'rel="canonical" href="https://jobs.test/servicios/electricista-a-domicilio"',
    )
    expect(html).toContain('Todavía sin calificaciones')
  })
})

describe('publishPageHtml', () => {
  test('es la puerta de quien publica: título, canonical y salto al panel', () => {
    const html = publishPageHtml()
    expect(html).toContain(
      '<title>Publicar oferta de empleo gratis en Uruguay · JobIt</title>',
    )
    expect(html).toContain(
      '<h1>Publicá tu oferta de empleo gratis en Uruguay</h1>',
    )
    expect(html).toContain('Dónde publicar una oferta de empleo en Uruguay')
    expect(html).toContain('rel="canonical" href="https://jobs.test/publicar"')
    expect(html).toContain('href="/empresas/entrar"')
    expect(html).toContain('nunca por persona')
  })

  test('marca la página como WebPage y no inventa un JobPosting', () => {
    const html = publishPageHtml()
    expect(html).toContain('"@type":"WebPage"')
    expect(html).not.toContain('JobPosting')
  })

  test('el pie de toda página enlaza a publicar', () => {
    expect(notFoundPage()).toContain('href="/publicar"')
  })

  test('la navegación va relativa: ningún href salta al origen de producción', () => {
    for (const html of [
      publishPageHtml(),
      designPageHtml(),
      notFoundPage(),
      marketPageHtml(buildMarketReport([], '2026-09-01')),
    ]) {
      const hrefs = [...html.matchAll(/href="([^"]+)"/g)].map((m) => m[1]!)
      const absolute = hrefs.filter((href) => {
        try {
          return new URL(href).origin === 'https://jobs.test'
        } catch {
          return false
        }
      })
      // El canonical es la única excepción: tiene que ser absoluto y único.
      expect(absolute.length).toBe(1)
      const canonical = /rel="canonical" href="([^"]*)"/.exec(html)?.[1]
      expect(canonical).toBe(absolute[0])
      expect(html).toContain('class="site-header"')
      expect(html).toContain('href="/empresas"')
    }
  })
})

describe('páginas de marca', () => {
  test('cada una tiene su canonical, su WebPage y su título', () => {
    const pages: [string, string][] = [
      ['design', designPageHtml()],
      ['press', pressPageHtml()],
      ['investors', investorsPageHtml()],
      ['contacto', contactPageHtml()],
    ]
    for (const [path, html] of pages) {
      expect(html).toContain(`rel="canonical" href="https://jobs.test/${path}"`)
      expect(html).toContain('"@type":"WebPage"')
      expect(html).toContain('<h1>')
    }
    expect(designPageHtml()).toContain('Cómo está diseñado JobIt')
    expect(pressPageHtml()).toContain('JobIt para prensa')
    expect(investorsPageHtml()).toContain('Inversores y alianzas')
    expect(contactPageHtml()).toContain('Contacto')
  })

  test('el correo de contacto es uno solo para prensa, inversores y contacto', () => {
    expect(pressPageHtml()).toContain(`mailto:${CONTACT_EMAIL}?subject=`)
    expect(investorsPageHtml()).toContain(`mailto:${CONTACT_EMAIL}?subject=`)
    expect(contactPageHtml()).toContain(`mailto:${CONTACT_EMAIL}`)
  })

  test('el pie lleva a las cuatro páginas de marca', () => {
    const html = notFoundPage()
    for (const path of ['/design', '/press', '/investors', '/contacto'])
      expect(html).toContain(`href="${path}"`)
  })

  test('los archivos de marca salen del origen, no de un CDN', () => {
    const html = designPageHtml()
    expect(html).toContain('src="/logo.png"')
    expect(html).toContain('https://jobs.test/og.png')
  })

  test('cada archivo de marca tiene su vista previa y su descarga', () => {
    const html = designPageHtml()
    for (const file of [
      'logo.png',
      'icon-512.png',
      'apple-touch-icon.png',
      'og.png',
      'brand/JobIt.png',
      'brand/JobIt_Logo.png',
      'brand/JobIt_Logo_Alt.png',
      'brand/JobIt_Logo_Fondo.png',
      'brand/JobIt_Logo_Fondo_Alt.png',
      'brand/JobIt_Banner_Fondo.png',
      'brand/JobIt_Banner_Fondo_Alt.png',
    ]) {
      expect(html).toContain(`<img src="/${file}"`)
      expect(html).toContain(`<a href="/${file}" download>`)
    }
    expect(pressPageHtml()).toContain('<a href="/logo.png" download>')
  })

  test('la barra de páginas marca la actual con aria-current y solo una', () => {
    const pages: [string, string][] = [
      ['/design', designPageHtml()],
      ['/press', pressPageHtml()],
      ['/investors', investorsPageHtml()],
      ['/contacto', contactPageHtml()],
    ]
    for (const [path, html] of pages) {
      expect(html.match(/aria-current="page"/g)?.length).toBe(1)
      expect(html).toContain(`<a href="${path}" aria-current="page">`)
    }
    // En /publicar marca la cabecera del sitio, no la barra de páginas de marca.
    expect(publishPageHtml()).toContain('href="/publicar" aria-current="page"')
    expect(publishPageHtml()).not.toContain('Páginas de marca')
  })

  test('publicar no entra en la barra, y enlaza a empresas desde inversores y contacto', () => {
    expect(designPageHtml()).not.toContain('href="/publicar" aria-current')
    expect(investorsPageHtml()).toContain('href="/publicar"')
    expect(contactPageHtml()).toContain('href="/publicar"')
  })

  test('el pie agrupa Buscar trabajo, Empresas y JobIt, con el arte arriba', () => {
    const html = notFoundPage()
    expect(html).toContain('<footer class="site-footer">')
    expect(html).toContain('<div class="foot-art" aria-hidden="true"><svg')
    expect(html).toContain('aria-label="Buscar trabajo"')
    expect(html).toContain('aria-label="Empresas"')
    expect(html).toContain('aria-label="JobIt"')
    expect(html).toContain('aria-label="WeFaber"')
    expect(html).toContain('Buscar trabajo no deja nada en el servidor')
    expect(html).toContain('un producto de WeFaber')
  })

  test('la cabecera busca con un GET a /?q= y funciona sin JS', () => {
    const html = notFoundPage()
    expect(html).toContain('role="search" action="/" method="get"')
    expect(html).toMatch(/<input id="isl-q" type="search" name="q"/)
    expect(html).toContain('placeholder="Buscá un puesto o empresa"')
    expect(html).toContain('aria-label="Navegación principal"')
  })

  test('la cabecera lleva el conteo de ofertas con puntos de miles y marca la página actual', () => {
    setFeedSnapshot(
      Array.from({ length: 2412 }, (_, index) => ({
        title: `Puesto ${index % 40}`,
        category_label: 'Ventas y comercial',
      })),
    )
    const html = publishPageHtml()
    expect(html).toContain('<strong>2.412</strong> ofertas hoy')
    expect(html).toContain('href="/publicar" aria-current="page"')
    expect(html).not.toContain('href="/empresas" aria-current')
    expect(countLabel(1)).toBe('1 oferta hoy')
    resetFeedSnapshot()
    expect(publishPageHtml()).not.toContain('class="isl-count"')
  })

  test('todas las páginas traen el script que pinta el tema guardado antes del primer render', () => {
    for (const html of [designPageHtml(), publishPageHtml(), notFoundPage()]) {
      expect(html).toContain("localStorage.getItem('jobit.prefs.v1')")
      expect(html).toContain('r.dataset.theme=t')
    }
  })

  test('el tema oscuro tiene sus propios tokens y el sistema decide sin script', () => {
    expect(STYLESHEET).toContain(`[data-theme='dark'] {`)
    expect(STYLESHEET).toContain(
      `@media (prefers-color-scheme: dark) { :root:not([data-theme='light'])`,
    )
    expect(STYLESHEET).toContain(`--link:${DARK.link}`)
    expect(STYLESHEET).toContain(`--link:${LIGHT.link}`)
  })

  test('el CSS va en una hoja aparte, enlazada con huella y sin <style> en línea', () => {
    for (const html of [designPageHtml(), notFoundPage()]) {
      expect(html).toMatch(
        /<link rel="stylesheet" href="\/pages\.css\?v=[0-9a-f]{10}"\/>/,
      )
      expect(html).not.toContain('<style')
    }
  })

  test('las páginas de marca usan el contenedor ancho; las demás, la columna de lectura', () => {
    expect(designPageHtml()).toContain('<main class="wrap wide" id="main">')
    expect(publishPageHtml()).toContain('<main class="wrap wide" id="main">')
    expect(notFoundPage()).toContain('<main class="wrap" id="main">')
  })

  test('/publicar tiene la isla, el CTA a empresas y las tarjetas, y sigue sin JobPosting', () => {
    const html = publishPageHtml()
    expect(html).toContain('<section class="island">')
    expect(html).toContain('class="btn" href="/empresas/entrar"')
    expect(html).toContain('class="brand-grid"')
    expect(html).not.toContain('JobPosting')
  })
})

describe('contraste WCAG', () => {
  test('luminancia: blanco 1, negro 0', () => {
    expect(relativeLuminance('#ffffff')).toBeCloseTo(1, 5)
    expect(relativeLuminance('#000000')).toBeCloseTo(0, 5)
  })

  test('blanco contra negro da 21:1', () => {
    expect(contrastRatio('#ffffff', '#000000')).toBeCloseTo(21, 1)
  })

  test('tinta sobre blanco pasa AA con holgura, y el azul de marca no llega a 4,5:1', () => {
    // 8,63:1 por la fórmula de WCAG (el brief decía "9.0+", a ojo).
    expect(contrastRatio('#0d47a1', '#ffffff')).toBeCloseTo(8.63, 1)
    const brand = contrastRatio('#2196f3', '#ffffff')
    expect(brand).toBeGreaterThan(3.05)
    expect(brand).toBeLessThan(3.2)
    expect(brand).toBeLessThan(4.5)
  })

  test('la mezcla de tinta con blanco es la de theme.css (86 %, 94 %, 80 %)', () => {
    expect(mixWhite('#0d47a1', 0.86)).toBe(LIGHT.muted)
    expect(LIGHT.muted).toBe('#2f61ae')
    expect(LIGHT.soft).toBe('#1c52a7')
    expect(LIGHT.faint).toBe('#3d6cb4')
  })

  test('la tabla de /design marca el azul de marca como no AA y la tinta como AA', () => {
    const html = designPageHtml()
    expect(html).toContain('<tr class="no">')
    expect(html).toContain('No pasa AA · 3,12:1')
    expect(html).toContain('Pasa AA')
    expect(contrastRatio(DARK.ink, DARK.mist)).toBeGreaterThanOrEqual(4.5)
  })

  test('los pares de texto de la app pasan AA en claro y en oscuro', () => {
    const pairs: [keyof typeof LIGHT, keyof typeof LIGHT][] = [
      ['ink', 'mist'],
      ['ink', 'surface'],
      ['muted', 'mist'],
      ['soft', 'surface'],
      ['link', 'surface'],
      ['onpanel', 'panel'],
    ]
    for (const [text, bg] of pairs) {
      expect(contrastRatio(LIGHT[text], LIGHT[bg])).toBeGreaterThanOrEqual(4.5)
      expect(contrastRatio(DARK[text], DARK[bg])).toBeGreaterThanOrEqual(4.5)
    }
  })
})

describe('escapeHtml', () => {
  test('neutraliza lo que rompería el documento', () => {
    expect(escapeHtml('<a href="x">&')).toBe(
      '&lt;a href=&quot;x&quot;&gt;&amp;',
    )
  })
})

describe('isNativeOffer', () => {
  test('propia y sin enlace externo: vive acá', () => {
    expect(isNativeOffer(job())).toBe(true)
  })

  test('propia con enlace externo: no vive acá', () => {
    expect(
      isNativeOffer(job({ apply_url: 'https://acme.com/postulate' })),
    ).toBe(false)
  })

  test('scrapeada nunca', () => {
    expect(isNativeOffer(job({ source: 'buscojobs', apply_url: '' }))).toBe(
      false,
    )
  })
})

describe('jobPostingLd', () => {
  test('no marca una oferta scrapeada', () => {
    expect(jobPostingLd(job({ source: 'buscojobs' }))).toBeNull()
  })

  test('marca la propia con los campos que Google pide', () => {
    const ld = jobPostingLd(job())
    expect(ld?.['@type']).toBe('JobPosting')
    expect(ld?.title).toBe('Vendedor de mostrador')
    expect(ld?.datePosted).toBe('2026-09-01')
    expect(ld?.directApply).toBe(true)
    expect(ld?.employmentType).toBe('FULL_TIME')
    expect(ld?.baseSalary).toMatchObject({ currency: 'UYU' })
    expect(ld?.jobLocation).toMatchObject({ address: { addressCountry: 'UY' } })
  })

  test('la fecha de cierre entra como validThrough', () => {
    const ld = jobPostingLd(job({ closes_at: '2026-10-15' }))
    expect(ld?.validThrough).toBe('2026-10-15T23:59:59-03:00')
  })

  test('el sitio de la empresa entra como sameAs de quien contrata', () => {
    const ld = jobPostingLd(job({ company_url: 'https://acme.uy' }))
    expect(ld?.hiringOrganization).toMatchObject({
      name: 'Acme',
      sameAs: 'https://acme.uy',
    })
  })

  test('sin sitio no inventa un sameAs', () => {
    const ld = jobPostingLd(job())
    expect(ld?.hiringOrganization).toEqual({
      '@type': 'Organization',
      name: 'Acme',
    })
  })

  test('sin sueldo no inventa un baseSalary', () => {
    expect(jobPostingLd(job({ salary: null }))?.baseSalary).toBeUndefined()
  })
})

describe('jobPageHtml', () => {
  test('con isla trae el hueco, los datos y el script; sin ella, nada de eso', () => {
    const withIsland = jobPageHtml(
      job({ title: 'Cadete </script><b>' }),
      [],
      '/assets/job-island-abc.js',
    )
    expect(withIsland).toContain('<div id="job-fit"></div>')
    expect(withIsland).toContain(
      '<script type="module" src="/assets/job-island-abc.js"></script>',
    )
    expect(withIsland).toContain('id="job-data"')
    /* El título con `</script>` no cierra el bloque de datos. */
    const data = /id="job-data">([^]*?)<\/script>/.exec(withIsland)?.[1] ?? ''
    expect(JSON.parse(data).title).toBe('Cadete </script><b>')

    const bare = jobPageHtml(job())
    expect(bare).not.toContain('id="job-fit"')
    expect(bare).not.toContain('id="job-data"')
    expect(bare).not.toContain('type="module"')
  })

  test('trae el contenido y su canonical', () => {
    const html = jobPageHtml(job())
    expect(html).toContain('<h1>Vendedor de mostrador</h1>')
    expect(html).toContain(
      'rel="canonical" href="https://jobs.test/empleo/job-1"',
    )
    expect(html).toContain('Atender al público.')
  })

  test('una propia lleva el JobPosting', () => {
    expect(jobPageHtml(job())).toContain('"@type":"JobPosting"')
  })

  test('una scrapeada no lo lleva y enlaza al original', () => {
    const html = jobPageHtml(
      job({ source: 'buscojobs', apply_url: 'https://x.test/aviso' }),
    )
    expect(html).not.toContain('"@type":"JobPosting"')
    expect(html).toContain('https://x.test/aviso')
  })

  test('los requisitos son una sección marcada, con un ítem por línea', () => {
    const html = jobPageHtml(
      job({ requirements: '- Secundaria completa\n- Atención al cliente' }),
    )
    expect(html).toContain('class="sec req"')
    expect(html).toContain('>Requisitos<')
    expect(html.match(/class="tick"/g)?.length).toBe(2)
    expect(html).toMatch(
      /<span class="tick"><svg[^>]*width="16"[^>]*stroke-width="3"/,
    )
    expect(html).toContain('Atención al cliente')
  })

  test('el botón de postular va sobre un desenfoque escalonado de 5 capas', () => {
    const html = jobPageHtml(job())
    expect(html).toContain(
      '<div class="apply-zone"><i></i><i></i><i></i><i></i><i></i>',
    )
    expect(STYLESHEET).toMatch(/backdrop-filter:\s*blur\(16px\)/)
    // Con fallbacks: sin soporte, transparencia reducida o colores forzados
    // las capas se apagan y queda el fondo sólido.
    expect(STYLESHEET).toContain('@supports not')
    expect(STYLESHEET).toContain('prefers-reduced-transparency')
    expect(STYLESHEET).toContain('forced-colors')
  })

  test('sin requisitos no hay sección', () => {
    expect(jobPageHtml(job())).not.toContain('class="sec req"')
  })

  test('la descripción conserva viñetas y títulos', () => {
    const html = jobPageHtml(
      job({ description: 'RESPONSABILIDADES:\n- Caja\n- Stock\n\nNos gusta.' }),
    )
    expect(html).toContain('<h3>RESPONSABILIDADES</h3>')
    expect(html).toContain('<ul class="bullets"><li>Caja</li><li>Stock</li>')
  })

  test('el lugar sale como zona de trabajo con enlace al mapa', () => {
    const html = jobPageHtml(
      job({
        description:
          'Atender.\n\nLugar: Sede Central, sito en Garzón 456.\nCaja.',
      }),
    )
    expect(html).toContain('class="fact place"')
    expect(html).toContain('Dónde se trabaja')
    expect(html).toContain('Sede Central, sito en Garzón 456<')
    expect(html).toContain('openstreetmap.org/search?query=')
    /* La meta y el JSON-LD llevan el texto original; el cuerpo, no. */
    expect(html).toContain(
      '<div class="rich"><p>Atender.</p><p>Caja.</p></div>',
    )
    expect(jobPageHtml(job())).not.toContain('class="fact place"')
  })

  describe('ubicación del trabajo', () => {
    const geo = {
      lat: -34.9055,
      lng: -56.1913,
      label: 'Av. 18 de Julio 1772',
      source: 'address',
      place_id: null,
    }
    const located = (extra: Record<string, unknown>) =>
      job({
        city: null,
        department: null,
        description: 'Atender.\n\nDirección: Garzón 456',
        ...extra,
      } as Partial<Job>)

    test('con punto y con isla, un botón carga el mapa y no hay request antes', () => {
      const html = jobPageHtml(
        located({ geo }),
        [],
        '/assets/job-island-abc.js',
      )
      expect(html).toContain('data-map-open')
      expect(html).toContain('id="place-map"')
      expect(html).toContain('data-lat="-34.9055"')
      expect(html).toContain('El mapa se carga desde CARTO/OpenStreetMap')
      /* Ningún tile, ni librería de mapas, en el HTML: solo enlaces. */
      expect(html).not.toMatch(
        /(?:src|href)="https:\/\/[^"]*(?:cartocdn|unpkg)/,
      )
      expect(html).toContain('travelmode=transit')
      expect(html).toContain('travelmode=driving')
      expect(html).toContain('https://m.uber.com/ul/?action=setPickup')
      expect(html).toContain('dropoff%5Blatitude%5D=-34.9055')
      /* "Tiempo y costo" solo con isla: el clic carga la estimación en el
         navegador y usa la ubicación de la persona sin mandarla. */
      expect(html).toContain('data-commute-open')
      expect(html).toContain('id="place-commute"')
      expect(html).toContain('class="place-commute"')
    })

    test('la ficha muestra la referencia de tarifas aunque no haya isla', () => {
      const html = jobPageHtml(located({ geo }))
      expect(html).toContain('commute-fares')
      expect(html).toContain('Boleto STM (1 hora): $52')
      expect(html).toContain('Taxi (tarifa diurna): $70,95')
      expect(html).not.toContain('data-commute-open')
      expect(html).not.toContain('id="place-commute"')
    })

    test('con punto y sin isla queda el enlace externo, sin botón', () => {
      const html = jobPageHtml(located({ geo }))
      expect(html).not.toContain('data-map-open')
      expect(html).not.toContain('id="place-map"')
      expect(html).toContain(
        'openstreetmap.org/?mlat=-34.9055&amp;mlon=-56.1913',
      )
      expect(html).toContain('Pedir un Uber')
    })

    test('con dirección y sin punto: ni mapa ni Uber, sí cómo llegar', () => {
      const html = jobPageHtml(located({}), [], '/assets/job-island-abc.js')
      expect(html).not.toContain('data-map-open')
      expect(html).not.toContain('Pedir un Uber')
      expect(html).toContain('Cómo llegar')
      expect(html).toContain('travelmode=transit')
      expect(html).toContain('Garz%C3%B3n%20456%2C%20Uruguay')
      expect(html).toContain('openstreetmap.org/search?query=')
    })

    test('sin punto, dirección ni ciudad: "Sin ubicación publicada" y nada que ofrecer', () => {
      const html = jobPageHtml(
        located({ description: 'Atender.' }),
        [],
        '/assets/job-island-abc.js',
      )
      const body = html.slice(html.indexOf('<main'))
      expect(body).toContain('Sin ubicación publicada')
      expect(body).not.toContain('data-map-open')
      expect(body).not.toContain('Cómo llegar')
      expect(body).not.toContain('Pedir un Uber')
    })

    test('con ciudad y sin dirección no se agrega bloque de lugar', () => {
      const html = jobPageHtml(
        located({ description: 'Atender.', department: 'Salto' }),
      )
      expect(html).not.toContain('class="fact place"')
      expect(html).not.toContain('Sin ubicación publicada')
    })

    test('un geo inválido se ignora', () => {
      const html = jobPageHtml(
        located({ geo: { lat: 200, lng: 0 } }),
        [],
        '/assets/job-island-abc.js',
      )
      expect(html).not.toContain('data-map-open')
    })
  })

  test('lugar y cierre van juntos en .facts y el horario sale una sola vez', () => {
    const html = jobPageHtml(
      job({
        salary: null,
        closes_at: '2999-01-01',
        description:
          'Detalle.\n\nFacultad de Artes\nDirección: 18 de julio 1772 Planta Baja\nDe Lunes a Viernes de 11.00 a 15.00 h\n\nFacultad de Artes\nDirección: 18 de julio 1772 Planta Baja\nDe Lunes a Viernes de 11.00 a 15.00 h',
      }),
    )
    const facts = html.slice(html.indexOf('<div class="facts">'))
    expect(facts.indexOf('Cierre')).toBeLessThan(
      facts.indexOf('Dónde se trabaja'),
    )
    expect(html).toContain('Facultad de Artes, 18 de julio 1772 Planta Baja')
    expect(html).toContain('Atención: De Lunes a Viernes de 11.00 a 15.00 h')
    /* La meta y el JSON-LD llevan el texto original; se cuenta solo el cuerpo. */
    const body = html.slice(html.indexOf('<main'))
    expect(body.match(/Lunes a Viernes/g)?.length).toBe(1)
    expect(body.match(/18 de julio 1772/g)?.length).toBe(1)
    expect(body).toContain('Ver en el mapa')
  })

  test('una línea con ":" y líneas cortas es una lista, y el enlace no se come el paréntesis', () => {
    const html = jobPageHtml(
      job({
        description:
          'Ingresar al Sistema (https://www.concursos.udelar.edu.uy/)\nPodrán descargar la documentación:\nBases del llamado\nCartelera del llamado\nFormulario',
      }),
    )
    expect(html).toContain(
      '<ul class="bullets"><li>Bases del llamado</li><li>Cartelera del llamado</li><li>Formulario</li></ul>',
    )
    expect(html).toContain('href="https://www.concursos.udelar.edu.uy/"')
    expect(html).toContain('rel="noopener noreferrer nofollow"')
  })

  test('los párrafos largos se parten por oraciones', () => {
    const long =
      'Tal como establece el Estatuto en el artículo 13, inciso c) se requiere idoneidad moral y capacidad probada que corresponda al nivel de conocimientos de acuerdo a los requerimientos del cargo. Se distingue de los grados precedentes en que el desempeño del cargo implica el ejercicio autónomo de las funciones establecidas en los artículos 1° y 2° de este Estatuto. Se le puede encomendar la orientación de otros docentes.'
    const html = jobPageHtml(job({ description: long }))
    expect(html).toContain(
      'requerimientos del cargo.</p><p>Se distingue de los grados',
    )
  })

  test('el enlace a una ley va a IMPO', () => {
    const html = jobPageHtml(
      job({
        description: 'Según la Ley N°19.996 de 3 de noviembre de 2021 aplica.',
      }),
    )
    expect(html).toContain(
      'href="https://www.impo.com.uy/bases/leyes/19996-2021"',
    )
  })

  test('el sueldo y el cierre salen destacados', () => {
    const html = jobPageHtml(job({ closes_at: '2999-01-01' }))
    expect(html).toContain('class="fact"')
    expect(html).toContain('25.000 – 30.000 UYU por mes')
    expect(html).toContain('Cierra el')
  })

  test('invita a seguir en JobIt con la búsqueda y los listados', () => {
    const html = jobPageHtml(job())
    expect(html).toContain('Seguí buscando en JobIt')
    expect(html).toContain('href="/?category=ventas&amp;department=Montevideo"')
    expect(html).toContain('href="/rubro/ventas"')
    expect(html).toContain('href="/departamento/Montevideo"')
    expect(html).toContain('href="/puesto/vendedor"')
  })

  test('lista ofertas parecidas y deja afuera la misma', () => {
    const html = jobPageHtml(job(), [
      job({ id: 'otra', title: 'Cajero de supermercado' }),
    ])
    expect(html).toContain('Ofertas parecidas')
    expect(html).toContain('href="/empleo/otra"')
    expect(jobPageHtml(job())).not.toContain('Ofertas parecidas')
  })

  test('escapa el HTML en cada campo y lleva <main>', () => {
    const html = jobPageHtml(
      job({
        title: '<img src=x>',
        company: '<b>Co</b>',
        description: '<script>alert(1)</script>',
        requirements: '- <i>x</i>',
      }),
    )
    expect(html).not.toContain('<img src=x>')
    expect(html).not.toContain('<b>Co</b>')
    expect(html).not.toContain('<script>alert(1)')
    expect(html).not.toContain('<i>x</i>')
    expect(html).toContain('<main')
  })
})

describe('similarJobs', () => {
  const feed = (jobs: Job[]): JobsFile => ({
    scraped_at: '2026-09-01T00:00:00.000Z',
    sources: [],
    count: jobs.length,
    jobs,
  })

  test('mismo puesto antes que mismo rubro, sin la propia ni lo ajeno', () => {
    const base = job()
    const found = similarJobs(
      feed([
        base,
        job({ id: 'rubro', title: 'Cajero', department: 'Salto' }),
        job({ id: 'puesto', title: 'Vendedor de salón', department: 'Salto' }),
        job({ id: 'ajena', title: 'Chofer', category: 'transporte' }),
      ]),
      base,
    )
    expect(found.map((entry) => entry.id)).toEqual(['puesto', 'rubro'])
  })
})

describe('closingLabel', () => {
  const now = Date.parse('2026-09-10T12:00:00Z')
  test('cuenta regresiva y fecha', () => {
    expect(closingLabel(null, now)).toBeNull()
    expect(closingLabel('2026-09-01', now)).toEqual({
      text: 'Cerrada',
      urgent: true,
    })
    expect(closingLabel('2026-09-10', now)?.text).toBe('Cierra hoy')
    expect(closingLabel('2026-09-11', now)?.text).toBe('Cierra mañana')
    expect(closingLabel('2026-09-20', now)).toEqual({
      text: 'Cierra en 10 días',
      urgent: false,
    })
  })
})

describe('opensLabel', () => {
  test('a las 22 h de Uruguay del día anterior todavía no abrió', () => {
    const evening = Date.parse('2027-01-25T22:00:00-03:00')
    expect(opensLabel('2027-01-26T00:00:00.000Z', evening)).toBe(
      'Abre el 26 de enero',
    )
  })

  const now = Date.parse('2026-12-12T12:00:00Z')

  test('un llamado que abre el año que viene lleva el año', () => {
    expect(opensLabel('2027-01-26T00:00:00.000Z', now)).toBe(
      'Abre el 26 de enero de 2027',
    )
  })

  test('uno que abre este año va sin año', () => {
    expect(opensLabel('2026-12-20T00:00:00.000Z', now)).toBe(
      'Abre el 20 de diciembre',
    )
  })

  test('ya abierto, o sin fecha, no hay aviso', () => {
    expect(opensLabel('2026-12-01T00:00:00.000Z', now)).toBeNull()
    expect(opensLabel(null, now)).toBeNull()
    expect(opensLabel(undefined, now)).toBeNull()
    expect(opensLabel('sin fecha', now)).toBeNull()
  })

  test('la ficha muestra el aviso en vez del botón de postulación', () => {
    const html = jobPageHtml(
      job({
        source: 'uruguayconcursa',
        source_id: '44219',
        apply_url: 'https://www.uruguayconcursa.gub.uy/llamado/44219',
        date_posted: '2999-01-26T00:00:00.000Z',
        opens_at: '2999-01-26T00:00:00.000Z',
      }),
    )
    expect(html).toContain('Abre el 26 de enero de 2999')
    expect(html).toContain('class="apply-opens" aria-disabled="true"')
    expect(html).not.toContain('<span class="btn main" aria-disabled="true"')
    expect(html).not.toContain('Postularme en el aviso original')
    expect(html).not.toContain(
      'href="https://www.uruguayconcursa.gub.uy/llamado/44219"',
    )
  })

  test('con la apertura pasada, el botón de postulación sigue', () => {
    const html = jobPageHtml(
      job({
        apply_url: 'https://www.uruguayconcursa.gub.uy/llamado/44219',
        opens_at: '2020-01-26T00:00:00.000Z',
      }),
    )
    expect(html).toContain('Postularme en el aviso original')
    expect(html).not.toContain('aria-disabled="true"')
  })
})

describe('marketPageHtml', () => {
  test('resume el tablero', () => {
    const file: JobsFile = {
      scraped_at: '2026-09-01',
      sources: ['jobit'],
      count: 1,
      jobs: [job()],
    }
    const html = marketPageHtml(buildMarketReport(file.jobs, file.scraped_at))
    expect(html).toContain('<h1>El mercado laboral uruguayo, ahora</h1>')
    expect(html).toContain('Ventas y comercial')
  })

  test('junta las variantes de un departamento y descarta el país', () => {
    const report = buildMarketReport(
      [
        job({ id: 'a', department: 'Río negro' }),
        job({ id: 'b', department: 'Río Negro' }),
        job({ id: 'c', department: 'Uruguay' }),
      ],
      '2026-09-01',
    )
    expect(
      report.departments.map(({ value, count }) => ({ value, count })),
    ).toEqual([{ value: 'Río Negro', count: 2 }])
  })
})

describe('páginas de listado con la estética nueva', () => {
  test('el rubro abre con la isla, los botones y las ofertas como tarjetas con enlace', () => {
    const html = categoryPageHtml(
      'ventas',
      [job(), job({ id: 'job-2' })],
      '2026-12-29T12:00:00.000Z',
    )
    expect(html).toContain('<section class="island">')
    expect(html).toContain('<p class="eyebrow">Rubro</p>')
    expect(html).toContain(
      '<h1>Ofertas de trabajo en Ventas y comercial: 2 avisos (diciembre de 2026)</h1>',
    )
    expect(html).toContain('class="btn" href="/?category=ventas"')
    expect(html).toContain('class="btn ghost" href="/mercado"')
    expect(html).toContain('<ul class="jobs">')
    expect(html).toContain('href="/empleo/job-1"')
    expect(html).toContain('href="/empleo/job-2"')
    expect(html).toContain('2 ofertas')
    expect(html).toContain('<main class="wrap wide" id="main">')
  })

  test('departamento y puesto usan el mismo molde y su propio rótulo', () => {
    expect(
      departmentPageHtml('Montevideo', [job()], '2026-12-29T12:00:00.000Z'),
    ).toContain('<p class="eyebrow">Departamento</p>')
    expect(
      rolePageHtml('vendedor', [job()], '2026-12-29T12:00:00.000Z'),
    ).toContain('<p class="eyebrow">Puesto</p>')
  })

  test('un departamento sin ofertas sin experiencia mantiene el listado simple', () => {
    const html = departmentPageHtml(
      'Salto',
      [job({ no_experience: false })],
      '2026-12-29T12:00:00.000Z',
    )
    expect(html).toContain(
      '<h1>Ofertas de trabajo en Salto: 1 aviso (diciembre de 2026)</h1>',
    )
    expect(html).not.toContain('sin-experiencia')
  })

  test('un departamento con ofertas sin experiencia las destaca primero', () => {
    const html = departmentPageHtml(
      'Montevideo',
      [job(), job({ id: 'job-2', no_experience: false })],
      '2026-12-29T12:00:00.000Z',
    )
    expect(html).toContain(
      '<title>Ofertas de trabajo en Montevideo: 2 avisos (diciembre de 2026)</title>',
    )
    expect(html).toContain(
      '<h1>Ofertas de trabajo en Montevideo: 2 avisos (diciembre de 2026)</h1>',
    )
    expect(html).toContain('id="sin-experiencia"')
    expect(html).toContain('href="/?department=Montevideo&no_experience=true"')
    expect(html.indexOf('id="sin-experiencia"')).toBeLessThan(
      html.indexOf('id="ofertas"'),
    )
  })

  test('un solo aviso va en singular y más de cien dicen cuántas se muestran', () => {
    expect(
      categoryPageHtml('ventas', [job()], '2026-12-29T12:00:00.000Z'),
    ).toContain('1 oferta<')
    const many = Array.from({ length: 101 }, (_, index) =>
      job({ id: `job-${index}` }),
    )
    const html = categoryPageHtml('ventas', many, '2026-12-29T12:00:00.000Z')
    expect(html).toContain('101 ofertas (mostrando las primeras 100)')
    expect(html.match(/href="\/empleo\//g)).toHaveLength(100)
  })

  test('el nombre de la empresa y de la oferta salen escapados', () => {
    const html = categoryPageHtml(
      'ventas',
      [job({ title: '<b>Cajero</b>', company: 'A & B' })],
      '2026-12-29T12:00:00.000Z',
    )
    expect(html).toContain('&lt;b&gt;Cajero&lt;/b&gt;')
    expect(html).toContain('A &amp; B')
    expect(html).not.toContain('<b>Cajero</b>')
  })

  test('el mercado lista los rankings con barra y enlaza al listado de cada fila', () => {
    const report = buildMarketReport(
      [job(), job({ id: 'job-2' }), job({ id: 'job-3', category: 'salud' })],
      '2026-09-01',
    )
    const html = marketPageHtml(report)
    expect(html).toContain('<section class="island">')
    expect(html).toContain('class="card rank"')
    expect(html).toContain('<a href="/rubro/ventas">Ventas y comercial</a>')
    expect(html).toContain('<a href="/departamento/Montevideo">Montevideo</a>')
    expect(html).toContain('class="rank-bar" style="--w:100%"')
    expect(html).toContain('<main class="wrap wide" id="main">')
  })

  test('el 404 usa la isla y deja el contenedor de lectura', () => {
    const html = notFoundPage()
    expect(html).toContain('<section class="island">')
    expect(html).toContain('<h1>No encontramos eso</h1>')
    expect(html).toContain('class="btn" href="/"')
  })

  test('la hoja de estilos trae las tarjetas de listado y los rankings', () => {
    expect(STYLESHEET).toContain('ul.jobs li {')
    expect(STYLESHEET).toContain('ul.jobs a::after {')
    expect(STYLESHEET).toContain('.rank-bar::after {')
  })
})

describe('jobsByCategory', () => {
  test('filtra por rubro', () => {
    const file: JobsFile = {
      scraped_at: '2026-09-01',
      sources: [],
      count: 2,
      jobs: [job(), job({ id: 'job-2', category: 'salud' })],
    }
    expect(jobsByCategory(file, 'ventas').map((entry) => entry.id)).toEqual([
      'job-1',
    ])
  })
})

describe('jobsByDepartment', () => {
  test('agrupa las variantes por el nombre canónico y descarta lo que no es departamento', () => {
    const file: JobsFile = {
      scraped_at: '2026-09-01',
      sources: [],
      count: 3,
      jobs: [
        job({ id: 'a', department: 'Río negro' }),
        job({ id: 'b', department: 'Río Negro' }),
        job({ id: 'c', department: 'Uruguay' }),
      ],
    }
    expect(
      jobsByDepartment(file, 'Río Negro').map((entry) => entry.id),
    ).toEqual(['a', 'b'])
    expect(
      jobsByDepartment(file, 'Río negro').map((entry) => entry.id),
    ).toEqual(['a', 'b'])
    expect(jobsByDepartment(file, 'Uruguay')).toEqual([])
  })

  test('el sitemap deja un solo listado de Río Negro y ninguno de Uruguay', () => {
    const file: JobsFile = {
      scraped_at: '2026-09-01',
      sources: [],
      count: 6,
      jobs: [
        job({ id: 'a', department: 'Río negro' }),
        job({ id: 'b', department: 'Río Negro' }),
        job({ id: 'c', department: 'Río Negro' }),
        job({ id: 'd', department: 'Uruguay' }),
        job({ id: 'e', department: 'Uruguay' }),
        job({ id: 'f', department: 'Uruguay' }),
      ],
    }
    const paths = listingSitemapEntries(file).map((entry) => entry.path)
    expect(paths.filter((path) => path.startsWith('/departamento/'))).toEqual([
      '/departamento/R%C3%ADo%20Negro',
    ])
  })
})

describe('notFoundPage', () => {
  test('dice que no está y ofrece volver', () => {
    const html = notFoundPage()
    expect(html).toContain('No encontramos eso')
    expect(html).toContain('https://jobs.test/')
  })
})

const content = (overrides: Partial<ContentItem> = {}): ContentItem => ({
  id: 'c1',
  kind: 'faq',
  title: '¿Qué es una API?',
  body: 'Una forma de que dos programas se hablen.',
  url: null,
  source: 'jobit',
  source_label: 'JobIt',
  license: null,
  sponsored: false,
  categories: ['tecnologia'],
  roles: [],
  level: null,
  tags: [],
  fetched_at: '2026-09-01',
  ...overrides,
})

describe('faqPageLd', () => {
  test('arma un FAQPage solo con las preguntas', () => {
    const ld = faqPageLd([
      content(),
      content({ id: 'c2', kind: 'topic', title: 'Trabajo en equipo' }),
    ])
    expect(ld?.['@type']).toBe('FAQPage')
    const entities = ld?.mainEntity as {
      name: string
      acceptedAnswer: { text: string }
    }[]
    expect(entities).toHaveLength(1)
    expect(entities[0]?.name).toBe('¿Qué es una API?')
    expect(entities[0]?.acceptedAnswer.text).toContain('dos programas')
  })

  test('sin preguntas no marca nada', () => {
    expect(faqPageLd([content({ kind: 'topic' })])).toBeNull()
  })
})

describe('interviewPageHtml', () => {
  test('trae preguntas, temas, FAQPage y enlace a la app', () => {
    const html = interviewPageHtml(
      'tecnologia',
      [job({ category: 'tecnologia' })],
      [
        content(),
        content({
          id: 'c2',
          kind: 'topic',
          title: 'Trabajo en equipo',
          body: 'Importa.',
        }),
      ],
    )

    expect(html).toContain('Preguntas de entrevista de Tecnología en Uruguay')
    expect(html).toContain('¿Qué es una API?')
    expect(html).toContain('Trabajo en equipo')
    expect(html).toContain('"@type":"FAQPage"')
    expect(html).toContain(
      'rel="canonical" href="https://jobs.test/entrevista/tecnologia"',
    )
    expect(html).toContain('href="/?category=tecnologia"')
    expect(html).toContain('Vendedor de mostrador')
  })

  test('sin ofertas igual sale, sin la sección de avisos', () => {
    const html = interviewPageHtml('tecnologia', [], [content()])
    expect(html).toContain('Preguntas de entrevista de Tecnología')
    expect(html).not.toContain('Ofertas de Tecnología')
  })
})

describe('puesto y departamento', () => {
  const updated = '2026-12-29T12:00:00.000Z'
  const many = Array.from({ length: 5 }, (_, index) =>
    job({
      id: `v-${index}`,
      title: 'Vendedor',
      department: 'Montevideo',
      requirements: 'Secundaria <completa>',
    }),
  )

  test('la página muestra cantidad, mes, fecha y requisitos escapados', () => {
    const html = roleDepartmentPageHtml('vendedor', 'Montevideo', many, updated)
    expect(html).toContain('en Montevideo: 5 avisos (diciembre de 2026)')
    expect(html).toContain('Actualizado el 29 de diciembre de 2026')
    expect(html).toContain('Publicado el')
    expect(html).toContain('Requisitos: Secundaria &lt;completa&gt;')
  })

  test('entra al sitemap y se enlaza desde el puesto recién con cinco', () => {
    const paths = (jobs: typeof many) =>
      listingSitemapEntries({ scraped_at: updated, jobs } as never).map(
        (entry) => entry.path,
      )
    const link = '/puesto/vendedor/Montevideo'
    expect(paths(many)).toContain(link)
    expect(paths(many.slice(1))).not.toContain(link)
    expect(rolePageHtml('vendedor', many, updated)).toContain(link)
    expect(rolePageHtml('vendedor', many.slice(1), updated)).not.toContain(link)
  })
})
