import { describe, expect, test } from 'bun:test'
import { empleoCategory } from '../categories.ts'
import {
  companyOf,
  empleo,
  externalApplyUrl,
  isOpen,
  isRepost,
  parseClosesAt,
  parseOpensAt,
  parseEducation,
  parseExperience,
  parseJobType,
  parseRequirements,
  parseSalary,
  parseRemote,
  parseVacancies,
} from './empleo.ts'

const CONTENT = `
<div id="emple-1" class="emple-antes-del-contenido_2 emple-entity-placement" role="region" aria-label="Publicidad"><script>ads()</script></div>
<h5>Descripción</h5>
<p>Estamos buscando Encargado/a de Local en Maldonado Atlántico Shopping.</p>
<p><strong>Requisitos</strong></p>
<p>Experiencia previa en retail. Mínimo 2 años de experiencia comprobable.</p>
<p>Bachillerato completo y residir en Maldonado.</p>
<p><strong>Condiciones</strong></p>
<p>Sueldo fijo de $U 48.000 nominales + comisiones. Disponibilidad full time.</p>
<p>2 puestos vacantes</p>
<p>Postulación del 30/11/2026 al 14/12/2026.</p>
<p>Click <a href="https://www.buscojobs.com.uy/encargado-a-en-maldonado-ID-279491">aquí para ir al sitio de postulaciones</a></p>
<p>Más llamados de Ventas y Comercio</p>
<p>En caso de que te interese publicar un llamado en Empleo.com.uy, podés hacerlo.</p>
`

describe('sueldo', () => {
  test('lee el nominal y los centavos', () => {
    expect(
      parseSalary('Sueldo fijo de $U 48.000 nominales + comisiones'),
    ).toEqual({ min: 48_000, max: null, currency: 'UYU' })
    expect(parseSalary('$80.052,28 nominales a valores de Enero 2026')).toEqual(
      { min: 80_052.28, max: null, currency: 'UYU' },
    )
  })

  test('lo que no es un sueldo mensual no entra', () => {
    expect(parseSalary('Sueldo a convenir')).toBeNull()
    expect(parseSalary('$900 por día')).toBeNull()
  })
})

describe('fecha de cierre', () => {
  test('toma el último día de la ventana de postulación', () => {
    expect(parseClosesAt('Postulación del 30/11/2026 al 14/12/2026.')).toBe(
      '2026-12-14',
    )
    expect(parseClosesAt('Postulaciones del 7/12/2026 al 3/1/2027')).toBe(
      '2027-01-03',
    )
  })

  test('sin ventana publicada no hay fecha', () => {
    expect(parseClosesAt('Enviá tu CV a etechuruy@gmail.com')).toBeNull()
  })

  test('la ventana también trae el primer día: la apertura', () => {
    expect(parseOpensAt('Postulación del 30/11/2026 al 14/12/2026.')).toBe(
      '2026-11-30',
    )
    expect(parseOpensAt('Postulaciones del 7/12/2026 al 3/1/2027')).toBe(
      '2026-12-07',
    )
    expect(parseOpensAt('Enviá tu CV a etechuruy@gmail.com')).toBeNull()
  })
})

describe('vigencia', () => {
  const duringWindow = Date.parse('2026-12-04T12:00:00-03:00')

  test('una ventana vencida deja el aviso afuera', () => {
    expect(
      isOpen('Postulación del 30/11/2026 al 14/12/2026.', duringWindow),
    ).toBe(true)
    expect(
      isOpen('Postulación del 20/10/2026 al 3/11/2026.', duringWindow),
    ).toBe(false)
    expect(isOpen('Postulación del 7/12/2026 al 3/1/2027', duringWindow)).toBe(
      true,
    )
  })

  test('el último día de la ventana todavía se puede postular', () => {
    const text = 'Postulación del 30/11/2026 al 14/12/2026.'
    expect(isOpen(text, Date.parse('2026-12-14T23:00:00-03:00'))).toBe(true)
    expect(isOpen(text, Date.parse('2026-12-15T00:30:00-03:00'))).toBe(false)
  })

  test('sin ventana publicada no hay señal y la oferta queda', () => {
    expect(isOpen('Enviá tu CV a alguien@ejemplo.com')).toBe(true)
  })
})

describe('puestos vacantes', () => {
  test('solo cuando el aviso dice cuántos', () => {
    expect(parseVacancies('2 puestos vacantes')).toBe(2)
    expect(parseVacancies('Se necesitan 3 puestos vacantes')).toBe(3)
  })

  test('un listado por puesto no es el total', () => {
    expect(parseVacancies('12 puestos')).toBeNull()
    expect(parseVacancies('')).toBeNull()
  })
})

describe('jornada', () => {
  test('la pasantía va en el título y la jornada en el texto', () => {
    expect(parseJobType('Pasantía administrativa', '')).toBe('internship')
    expect(parseJobType('Vendedor/a', 'Disponibilidad full time.')).toBe(
      'full_time',
    )
    expect(
      parseJobType('Vendedor/a', 'Carga horaria: 40 horas semanales.'),
    ).toBe('full_time')
    expect(parseJobType('Cajero/a', 'Es un part-time de fin de semana.')).toBe(
      'part_time',
    )
    expect(parseJobType('Cajero/a', 'Turnos rotativos.')).toBeNull()
  })
})

describe('modalidad', () => {
  test('teletrabajo es categoría, híbrido solo aparece en el texto', () => {
    expect(parseRemote(['teletrabajo'], '')).toBe('remote')
    expect(parseRemote([], 'Modalidad híbrida, dos días en oficina.')).toBe(
      'hybrid',
    )
    expect(parseRemote([], 'Presencial en Montevideo.')).toBeNull()
  })
})

describe('experiencia y estudios', () => {
  test('los años que pide el aviso', () => {
    expect(parseExperience('Mínimo 2 años de experiencia comprobable.')).toBe(2)
    expect(parseExperience('Sin experiencia previa.')).toBeNull()
  })

  test('el nivel de estudios que nombra', () => {
    expect(parseEducation('Bachillerato completo.')).toBe(
      'Bachillerato completo',
    )
    expect(
      parseEducation('Título de Licenciado/a en Enfermería registrado.'),
    ).toBe('Título universitario')
    expect(parseEducation('Buena presencia.')).toBeNull()
  })
})

describe('empresa', () => {
  test('la firma del aviso, cuando la hay', () => {
    expect(companyOf('Consultora: Manpower.')).toBe('Manpower')
    expect(companyOf('Empresa: Advice\nHorario: 9 a 18')).toBe('Advice')
  })

  test('"Importante empresa" no es un nombre', () => {
    expect(companyOf('Empresa: Importante estudio selecciona')).toBeNull()
    expect(companyOf('Estamos buscando vendedores/as.')).toBeNull()
  })
})

describe('requisitos', () => {
  test('el bloque entre "Requisitos" y el título que sigue', () => {
    const text =
      'Descripción\n\nEl puesto\n\nRequisitos\n\nExperiencia en ventas.\n\nBachillerato completo.\n\nCondiciones\n\nSueldo de $U 48.000.'
    expect(parseRequirements(text)).toBe(
      'Experiencia en ventas.\n\nBachillerato completo.',
    )
  })

  test('sin título de requisitos no se inventa nada', () => {
    expect(parseRequirements('Enviá tu CV a alguien@ejemplo.com')).toBeNull()
  })
})

describe('postulación externa', () => {
  test('el enlace que manda al portal de postulaciones', () => {
    expect(externalApplyUrl({ content: { rendered: CONTENT } })).toBe(
      'https://www.buscojobs.com.uy/encargado-a-en-maldonado-ID-279491',
    )
  })

  test('un mailto o un aviso sin enlace no son chequeables', () => {
    expect(
      externalApplyUrl({
        content: {
          rendered:
            '<p>Postulaciones: <a href="mailto:cv@ejemplo.com">aquí</a></p>',
        },
      }),
    ).toBeNull()
    expect(
      externalApplyUrl({ content: { rendered: '<p>Escribinos.</p>' } }),
    ).toBeNull()
    expect(externalApplyUrl(null)).toBeNull()
  })
})

describe('detalle', () => {
  const post = {
    id: 19471,
    date: '2026-12-03T09:49:24',
    date_gmt: '2026-12-03T12:49:24',
    link: 'https://empleo.com.uy/atencion-al-cliente/encargado-a-de-local/',
    title: { rendered: 'Encargado/a de local &#8211; Atlantico shopping' },
    content: { rendered: CONTENT },
    categories: [7, 35, 6],
  }

  test('limpia la publicidad y el pie del sitio', () => {
    const detail = empleo.parseDetail(post)
    expect(detail?.description).toContain('Estamos buscando Encargado/a')
    expect(detail?.description).not.toContain('ads()')
    expect(detail?.description).not.toContain('Más llamados')
    expect(detail?.description).not.toContain('publicar un llamado')
  })

  test('mapea sueldo, cierre, vacantes y jornada', () => {
    expect(empleo.parseDetail(post)).toMatchObject({
      salary: { min: 48_000, max: null, currency: 'UYU' },
      closes_at: '2026-12-14',
      opens_at: '2026-11-30',
      vacancies: 2,
      job_type: 'full_time',
      requirements: expect.stringContaining('Experiencia previa en retail'),
      no_experience: false,
    })
  })

  test('tolera basura', () => {
    expect(empleo.parseDetail(null)).toBeNull()
    expect(empleo.parseDetail('x')).toBeNull()
    expect(empleo.parseDetail({})?.description).toBe('')
  })
})

describe('re-posts', () => {
  test('el aviso que manda a postular a BuscoJobs ya entra por esa fuente', () => {
    expect(
      isRepost({
        content: {
          rendered:
            '<p>Postulaciones en el portal BuscoJobs a través del siguiente enlace:</p><p><a href="https://www.buscojobs.com.uy/vendedor-a-shopping-en-montevideo-ID-279491">Click aquí para ir al sitio de postulaciones</a></p>',
        },
      }),
    ).toBe(true)
  })

  test('un ATS propio o un correo no son re-posts', () => {
    expect(
      isRepost({
        content: {
          rendered:
            '<p><a href="https://talento.manpower.com.uy/vacantes/REQ-2026-9124">Postulaciones</a></p>',
        },
      }),
    ).toBe(false)
    expect(
      isRepost({
        content: {
          rendered:
            '<p>Postulaciones: <a href="mailto:cv@ejemplo.com">aquí</a></p>',
        },
      }),
    ).toBe(false)
    expect(isRepost(null)).toBe(false)
  })
})

describe('recolección', () => {
  const post = (id: number, extra: string) => ({
    id,
    date: '2026-12-03T09:00:00',
    date_gmt: '2026-12-03T12:00:00',
    link: `https://empleo.com.uy/atencion-al-cliente/aviso-${id}/`,
    title: { rendered: `Aviso ${id}` },
    content: {
      rendered: `<h5>Descripción</h5><p>Prosa del aviso.</p>${extra}`,
    },
    categories: [7],
  })

  test('deja pasar lo vigente y descarta lo cerrado y los re-posts', async () => {
    const original = globalThis.fetch
    const day = (offset: number) => {
      const date = new Date()
      date.setDate(date.getDate() + offset)
      const dd = String(date.getDate()).padStart(2, '0')
      const mm = String(date.getMonth() + 1).padStart(2, '0')
      return `${dd}/${mm}/${date.getFullYear()}`
    }
    globalThis.fetch = (async (input: string | URL | Request) => {
      const body = String(input).includes('/categories')
        ? [{ id: 7, slug: 'atencion-cliente' }]
        : [
            post(1, `<p>Postulación del ${day(-40)} al ${day(-20)}.</p>`),
            post(2, `<p>Postulación del ${day(-5)} al ${day(5)}.</p>`),
            post(
              3,
              '<p><a href="https://www.buscojobs.com.uy/x-en-montevideo-ID-9">Click aquí para ir al sitio de postulaciones</a></p>',
            ),
            post(4, '<p>Sin ventana publicada.</p>'),
          ]

      return new Response(JSON.stringify(body), {
        status: 200,
        headers: { 'content-type': 'application/json' },
      })
    }) as unknown as typeof fetch

    try {
      const stubs = await empleo.collect(() => {})
      expect(stubs.map((stub) => stub.source_id)).toEqual(['2', '4'])
    } finally {
      globalThis.fetch = original
    }
  })
})

describe('rubro', () => {
  test('las categorías que nombran un rubro mandan', () => {
    expect(empleoCategory(['ventas', 'montevideo'], 'Encargado/a')).toBe(
      'ventas',
    )
    expect(empleoCategory(['it'], 'Analista de sistemas')).toBe('tecnologia')
    expect(empleoCategory(['call-center'], 'Teleoperador')).toBe(
      'atencion-cliente',
    )
  })

  test('las banderas dejan que el título decida', () => {
    expect(
      empleoCategory(['destacado', 'montevideo'], 'Docente de inglés'),
    ).toBe('educacion')
    expect(empleoCategory(['profesionales', 'publicos'], 'Contador/a')).toBe(
      'contabilidad-finanzas',
    )
    expect(empleoCategory(['varios'], 'Puesto sin rubro claro')).toBe('otros')
  })
})
