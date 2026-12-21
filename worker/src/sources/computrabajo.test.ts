import { describe, expect, test } from 'bun:test'
import {
  departmentSlugs,
  jobPostingFromHtml,
  nextPageUrl,
  offersFromListing,
  parseDetail,
  relativeDate,
} from './computrabajo.ts'

const NOW = new Date('2026-12-19T18:00:00.000Z')

const LISTING = `
<div>
  <article class="box_offer sel " data-id='93CCBE988E3AC6BC61373E686DCF3405' id="93CCBE988E3AC6BC61373E686DCF3405">
    <h2 class="fs18 fwB prB">
      <a class="js-o-link fc_base" href="/ofertas-de-trabajo/oferta-de-trabajo-de-bachero-93CCBE988E3AC6BC61373E686DCF3405#lc=ListOffers-Score-0">
        Bachero/a Zona Carrasco &amp; algo
      </a>
    </h2>
    <p class="dFlex vm_fx fs16 fc_base mt5">
      <span class="icon i_verificada mr5"></span>
      <a class="fc_base t_ellipsis" href="https://uy.computrabajo.com/randstad_uy" target='_blank' offer-grid-article-company-url>
        randstad
      </a>
    </p>
    <p class="fs16 fc_base mt5">
      <span class="mr10">
        Carrasco, Montevideo
      </span>
    </p>
    <p class="fs13 fc_aux mt15">
      Hace  1  hora
    </p>
  </article>
  <article class="box_offer" data-id='ABC123'>
    <h2><a href="/ofertas-de-trabajo/oferta-x-ABC123#lc=1">Vendedor</a></h2>
    <p class="fs16 fc_base mt5"><span>Sin ubicación</span></p>
    <p class="fs13 fc_aux mt15">Hoy</p>
  </article>
  <article class="box_offer" data-id='SINTITULO'>
    <h2><a href="/x"></a></h2>
  </article>
</div>
<div class="dFlex vm_fx tj_fx mtB">
  <span class="b_primary w48 buildLink cp" data-path="https://uy.computrabajo.com/empleos-en-montevideo?p=2" title="Siguiente">Siguiente</span>
</div>
`

describe('listado', () => {
  test('saca los datos de cada tarjeta y descarta las incompletas', () => {
    const stubs = offersFromListing(LISTING, NOW)
    expect(stubs).toHaveLength(2)
    expect(stubs[0]).toMatchObject({
      source: 'computrabajo',
      source_id: '93CCBE988E3AC6BC61373E686DCF3405',
      title: 'Bachero/a Zona Carrasco & algo',
      company: 'randstad',
      department: 'Montevideo',
      apply_url:
        'https://uy.computrabajo.com/ofertas-de-trabajo/oferta-de-trabajo-de-bachero-93CCBE988E3AC6BC61373E686DCF3405',
      date_posted: '2026-12-19T17:00:00.000Z',
    })
    expect(stubs[1]?.company).toBeNull()
    expect(stubs[1]?.date_posted).toBe(NOW.toISOString())
  })

  test('lee la siguiente página y devuelve null si no hay', () => {
    expect(nextPageUrl(LISTING)).toBe(
      'https://uy.computrabajo.com/empleos-en-montevideo?p=2',
    )
    expect(nextPageUrl('<span>Anterior</span>')).toBeNull()
  })

  test('los slugs cubren los 19 departamentos', () => {
    const slugs = departmentSlugs()
    expect(slugs).toHaveLength(19)
    expect(slugs).toContain('montevideo')
    expect(slugs).toContain('treinta-y-tres')
    expect(slugs).toContain('san-jose')
    expect(slugs).toContain('rio-negro')
  })

  test('fecha relativa en horas, días, semanas, meses y años', () => {
    expect(relativeDate('Hace 2 días', NOW)).toBe('2026-12-17T18:00:00.000Z')
    expect(relativeDate('Hace 3 horas', NOW)).toBe('2026-12-19T15:00:00.000Z')
    expect(relativeDate('Hace 2 semanas', NOW)).toBe('2026-12-05T18:00:00.000Z')
    expect(relativeDate('Hoy', NOW)).toBe(NOW.toISOString())
    expect(relativeDate('', NOW)).toBe(NOW.toISOString())
  })
})

const DETAIL = `
<script type="application/ld+json">
{
  "@context": "https://schema.org/",
  "@graph": [
    { "@type": "Organization", "name": "Computrabajo" },
    {
      "@type": "JobPosting",
      "title": "Bachero/a",
      "description": "<p>Limpieza de vajilla.</p><br/><p>Turnos rotativos.</p>",
      "datePosted": "2026-09-22",
      "employmentType": "FULL_TIME",
      "validThrough": "2026-12-21",
      "salaryCurrency": "UYU",
      "baseSalary": { "currency": "UYU", "value": { "value": 25000, "unitText": "MONTH" } },
      "hiringOrganization": { "name": "randstad" }
    }
  ]
}
</script>
`

describe('detalle', () => {
  test('encuentra el JobPosting dentro del @graph', () => {
    const posting = jobPostingFromHtml(DETAIL)
    expect(posting?.title).toBe('Bachero/a')
  })

  test('mapea descripción, sueldo, jornada, empresa y vigencia', () => {
    const detail = parseDetail(jobPostingFromHtml(DETAIL))
    expect(detail?.description).toContain('Limpieza de vajilla.')
    expect(detail?.description).toContain('Turnos rotativos.')
    expect(detail).toMatchObject({
      company: 'randstad',
      salary: { min: 25000, max: 25000, currency: 'UYU' },
      job_type: 'full_time',
      closes_at: '2026-12-21T00:00:00.000Z',
      no_experience: false,
    })
  })

  test('un sueldo en cero no se muestra y un crudo inválido da null', () => {
    const posting = jobPostingFromHtml(DETAIL)
    expect(
      parseDetail({
        ...posting,
        baseSalary: { value: { value: 0 } },
        validThrough: 'no-es-fecha',
      }),
    ).toMatchObject({ salary: null, closes_at: null })
    expect(parseDetail(null)).toBeNull()
    expect(jobPostingFromHtml('<html></html>')).toBeNull()
  })
})
