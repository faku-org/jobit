import { describe, expect, test } from 'bun:test'
import {
  ORIGIN,
  parseDetail,
  parseDetailPage,
  sectionsFromHtml,
  sourceIdFromUrl,
  stubOf,
  urlsFromSitemap,
} from './gallito.ts'

const SITEMAP = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>https://trabajo.gallito.com.uy/anuncio/cajero-encargado-s5zq6</loc></url>
  <url><loc>https://trabajo.gallito.com.uy/anuncio/tecnico-a-en-electronica-servicio-tecnico-era3t</loc></url>
  <url><loc>https://trabajo.gallito.com.uy/anuncio/cajero-encargado-s5zq6</loc></url>
  <url><loc>https://trabajo.gallito.com.uy/buscar/areas/ventas-comercial</loc></url>
  <url><loc>https://otro.example/anuncio/ajeno-abcde</loc></url>
</urlset>`

const DETAIL = `<!DOCTYPE html><html><head>
<script type="application/ld+json">
{
  "@context": "https://schema.org/",
  "@type": "JobPosting",
  "title": "CAJERO ENCARGADO",
  "description": "Control de caja.",
  "datePosted": "2026-12-18",
  "validThrough": "2027-02-16",
  "employmentType": "CONTRACTOR",
  "hiringOrganization": { "@type": "Organization", "name": "CHERIMAR" },
  "jobLocation": {
    "@type": "Place",
    "address": {
      "@type": "PostalAddress",
      "addressLocality": "JACINTO VERA, MONTEVIDEO",
      "addressCountry": "UY"
    }
  }
}
</script></head><body>
<ol class="breadcrumb breadcrumb-ficha">
  <li><a href="/buscar" class="cursorPointer">Inicio</a></li>
  <li><a href="/buscar/areas/ventas-comercial" class="cursorPointer">Ventas - Comercial</a></li>
  <li><a href="/buscar/nivel/auxiliar" class="cursorPointer">Auxiliar</a></li>
  <li class="active">CAJERO ENCARGADO</li>
</ol>
<img src="https://s3.amazonaws.com/s3.prod.trabajo.gallito.com.uy/aptitus/logos/Company-8867.jpg" class="logo-img" alt="CHERIMAR">
<div class="subtitle-puesto">CHERIMAR</div>
<div class="cuadro-aviso topResponsabilidades">
  <div class="cuadro-aviso-title">Responsabilidades</div>
  <div class="cuadro-aviso-text">
    Control de caja, supervisión del personal.        </div>
</div>
<div class="cuadro-aviso">
  <div class="cuadro-aviso-title">Funciones</div>
  <div class="cuadro-aviso-text">
    Manejo y cierre de caja &amp; atención al cliente.        </div>
</div>
<div class="cuadro-aviso">
  <div class="cuadro-aviso-title">Requisitos</div>
  <div class="cuadro-aviso-text">
    Bachillerato completo y experiencia de 1 año.        </div>
</div>
</body></html>`

const URL = `${ORIGIN}/anuncio/cajero-encargado-s5zq6`

describe('sitemap', () => {
  test('solo toma avisos del sitio, sin duplicados y en orden', () => {
    expect(urlsFromSitemap(SITEMAP)).toEqual([
      `${ORIGIN}/anuncio/cajero-encargado-s5zq6`,
      `${ORIGIN}/anuncio/tecnico-a-en-electronica-servicio-tecnico-era3t`,
    ])
  })

  test('saca el source_id de la URL del aviso', () => {
    expect(sourceIdFromUrl(URL)).toBe('cajero-encargado-s5zq6')
    expect(sourceIdFromUrl(`${ORIGIN}/buscar`)).toBeNull()
    expect(sourceIdFromUrl('no es url')).toBeNull()
  })
})

describe('parseDetailPage', () => {
  test('lee JSON-LD, secciones, empresa, área y logo', () => {
    const raw = parseDetailPage(DETAIL, URL)
    expect(raw).toEqual({
      url: URL,
      source_id: 'cajero-encargado-s5zq6',
      title: 'CAJERO ENCARGADO',
      company: 'CHERIMAR',
      location: 'JACINTO VERA, MONTEVIDEO',
      country: 'UY',
      area: 'Ventas - Comercial',
      date_posted: '2026-12-18T00:00:00.000Z',
      closes_at: '2027-02-16T00:00:00.000Z',
      employment_type: 'CONTRACTOR',
      description:
        'Responsabilidades\nControl de caja, supervisión del personal.\n\nFunciones\nManejo y cierre de caja & atención al cliente.\n\nRequisitos\nBachillerato completo y experiencia de 1 año.',
      requirements: 'Bachillerato completo y experiencia de 1 año.',
      logo_url:
        'https://s3.amazonaws.com/s3.prod.trabajo.gallito.com.uy/aptitus/logos/Company-8867.jpg',
      remote: null,
      job_type: null,
      no_experience: false,
    })
  })

  test('el stub canónico trae departamento, ciudad y rubro', () => {
    const raw = parseDetailPage(DETAIL, URL)
    expect(raw).not.toBeNull()
    expect(stubOf(raw!)).toMatchObject({
      source: 'gallito',
      source_id: 'cajero-encargado-s5zq6',
      title: 'CAJERO ENCARGADO',
      company: 'CHERIMAR',
      department: 'Montevideo',
      city: 'Jacinto Vera',
      category_raw: 'atencion-cliente',
      remote: null,
      job_type: null,
      no_experience: false,
      apply_url: URL,
    })
  })

  test('el detalle canónico conserva descripción, requisitos, cierre y logo', () => {
    const raw = parseDetailPage(DETAIL, URL)
    expect(parseDetail(raw)).toEqual({
      description: raw!.description,
      company: 'CHERIMAR',
      company_logo_url: raw!.logo_url,
      requirements: 'Bachillerato completo y experiencia de 1 año.',
      salary: null,
      experience_years_min: null,
      education_level: null,
      schedule: null,
      vacancies: null,
      closes_at: '2027-02-16T00:00:00.000Z',
      opens_at: null,
      no_experience: false,
      job_type: null,
    })
  })

  test('descarta páginas sin JobPosting o sin URL de aviso', () => {
    expect(parseDetailPage('<html></html>', URL)).toBeNull()
    expect(parseDetailPage(DETAIL, `${ORIGIN}/buscar`)).toBeNull()
  })

  test('las secciones se leen aunque el div tenga clases extra', () => {
    expect(sectionsFromHtml(DETAIL).map((section) => section.title)).toEqual([
      'Responsabilidades',
      'Funciones',
      'Requisitos',
    ])
  })

  test('parseDetail tolera basura', () => {
    expect(parseDetail(null)).toBeNull()
    expect(parseDetail({})).toBeNull()
  })
})
