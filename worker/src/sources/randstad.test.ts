import { describe, expect, test } from 'bun:test'
import {
  ORIGIN,
  parseDetail,
  parseDetailPage,
  sourceIdFromUrl,
  stubOf,
  urlsFromSitemap,
} from './randstad.ts'

const SITEMAP = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>${ORIGIN}/trabajos/vendedor-de-mostrador_montevideo_47920446/</loc></url>
  <url><loc>${ORIGIN}/trabajos/encargadoa-de-mantenimiento_montevideo_47917843/</loc></url>
  <url><loc>${ORIGIN}/trabajos/vendedor-de-mostrador_montevideo_47920446/</loc></url>
  <url><loc>${ORIGIN}/trabajos/montevideo/montevideo/</loc></url>
  <url><loc>https://otro.example/trabajos/ajeno_47999999/</loc></url>
</urlset>`

const DETAIL = `<!DOCTYPE html><html><head>
<script type='application/ld+json'>
{
  "@context": "http://schema.org",
  "@type": "JobPosting",
  "title": "Vendedor/a de mostrador",
  "description": "<p>Atención al público y ventas en local.</p><p>Sin experiencia.</p>",
  "datePosted": "2026-12-17T11:46:13+0000",
  "validThrough": "2027-01-16T00:00:00+0000",
  "employmentType": "FULL_TIME",
  "baseSalary": {
    "@type": "MonetaryAmount",
    "currency": "UYU",
    "value": {
      "@type": "QuantitativeValue",
      "minValue": "22000",
      "maxValue": "0",
      "unitText": "MONTH"
    }
  },
  "hiringOrganization": {
    "@type": "Organization",
    "name": "Randstad Uruguay"
  },
  "jobLocation": {
    "@type": "Place",
    "address": {
      "@type": "PostalAddress",
      "addressLocality": "Montevideo",
      "addressRegion": "Montevideo",
      "addressCountry": "uy"
    }
  }
}
</script>
<script type='application/ld+json'>
{
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  "itemListElement": [
    { "@type": "ListItem", "position": 1, "name": "inicio" },
    { "@type": "ListItem", "position": 2, "name": "trabajo" },
    { "@type": "ListItem", "position": 3, "name": "ventas" },
    { "@type": "ListItem", "position": 4, "name": "Vendedor/a de mostrador" }
  ]
}
</script></head><body></body></html>`

const URL = `${ORIGIN}/trabajos/vendedor-de-mostrador_montevideo_47920446`

describe('sitemap', () => {
  test('solo toma avisos del sitio, sin duplicados y en orden', () => {
    expect(urlsFromSitemap(SITEMAP)).toEqual([
      `${ORIGIN}/trabajos/vendedor-de-mostrador_montevideo_47920446`,
      `${ORIGIN}/trabajos/encargadoa-de-mantenimiento_montevideo_47917843`,
    ])
  })

  test('saca el source_id de la URL del aviso', () => {
    expect(sourceIdFromUrl(URL)).toBe('47920446')
    expect(sourceIdFromUrl(`${ORIGIN}/trabajos/montevideo/`)).toBeNull()
    expect(sourceIdFromUrl('no es url')).toBeNull()
  })
})

describe('parseDetailPage', () => {
  test('lee JSON-LD, empresa, ubicación, salario y jornada', () => {
    const raw = parseDetailPage(DETAIL, URL)
    expect(raw).toEqual({
      url: URL,
      source_id: '47920446',
      title: 'Vendedor/a de mostrador',
      company: 'Randstad Uruguay',
      location: 'Montevideo',
      country: 'UY',
      area: 'ventas',
      date_posted: '2026-12-17T11:46:13.000Z',
      closes_at: '2027-01-16T00:00:00.000Z',
      employment_type: 'FULL_TIME',
      description: 'Atención al público y ventas en local.\nSin experiencia.',
      requirements: null,
      remote: null,
      job_type: 'full_time',
      salary: { min: 22000, max: null, currency: 'UYU' },
      no_experience: true,
    })
  })

  test('el stub canónico trae departamento, ciudad y rubro', () => {
    const raw = parseDetailPage(DETAIL, URL)
    expect(raw).not.toBeNull()
    expect(stubOf(raw!)).toMatchObject({
      source: 'randstad',
      source_id: '47920446',
      title: 'Vendedor/a de mostrador',
      company: 'Randstad Uruguay',
      department: 'Montevideo',
      city: 'Montevideo',
      category_raw: 'ventas',
      remote: null,
      job_type: 'full_time',
      no_experience: true,
      apply_url: URL,
    })
  })

  test('el detalle canónico conserva descripción, salario y cierre', () => {
    const raw = parseDetailPage(DETAIL, URL)
    expect(parseDetail(raw)).toEqual({
      description: raw!.description,
      company: 'Randstad Uruguay',
      requirements: null,
      salary: { min: 22000, max: null, currency: 'UYU' },
      experience_years_min: null,
      education_level: null,
      schedule: null,
      vacancies: null,
      closes_at: '2027-01-16T00:00:00.000Z',
      opens_at: null,
      no_experience: true,
      job_type: 'full_time',
    })
  })

  test('sin regla en el título usa el área del breadcrumb', () => {
    const html = DETAIL.replace(
      'Vendedor/a de mostrador',
      'Encargado/a de Mantenimiento',
    )
    const raw = parseDetailPage(html, URL)
    expect(raw?.area).toBe('ventas')
    expect(stubOf(raw!).category_raw).toBe('ventas')
  })

  test('ignora salarios en cero y detecta teletrabajo', () => {
    const html = DETAIL.replace('"22000"', '"0"').replace(
      'Atención al público',
      'Teletrabajo. Atención al público',
    )
    const raw = parseDetailPage(html, URL)
    expect(raw?.salary).toBeNull()
    expect(raw?.remote).toBe('remote')
  })

  test('descarta páginas sin JobPosting o sin URL de aviso', () => {
    expect(parseDetailPage('<html></html>', URL)).toBeNull()
    expect(parseDetailPage(DETAIL, `${ORIGIN}/trabajos/`)).toBeNull()
    expect(
      sourceIdFromUrl(`${ORIGIN}/trabajos/montevideo/montevideo/`),
    ).toBeNull()
  })

  test('parseDetail tolera basura', () => {
    expect(parseDetail(null)).toBeNull()
    expect(parseDetail({})).toBeNull()
  })
})
