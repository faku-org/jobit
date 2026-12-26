import { describe, expect, test } from 'bun:test'
import { buscojobs, toStub } from './buscojobs.ts'

const parse = (raw: unknown) => buscojobs.parseDetail(raw)

describe('parseDetail: empresa y sitio', () => {
  test('nombre recortado, dominio sin esquema y logo http', () => {
    const detail = parse({
      Descripcion: 'desc',
      Empresa: {
        Nombre: '  Divino S.A. ',
        PaginaWeb: 'divino.com.uy',
        UrlLogoChico: 'https://cdn.test/logo.png',
      },
      Confidencial: 0,
    })

    expect(detail?.company).toBe('Divino S.A.')
    expect(detail?.company_url).toBe('https://divino.com.uy')
    expect(detail?.company_logo_url).toBe('https://cdn.test/logo.png')
  })

  test('sito con esquema se conserva; esquema raro o logo no http no pasan', () => {
    const detail = parse({
      Empresa: {
        Nombre: 'Acme',
        PaginaWeb: 'http://www.acme.com.uy/about',
        UrlLogoChico: 'ftp://cdn.test/logo.png',
      },
    })
    expect(detail?.company_url).toBe('http://www.acme.com.uy/about')
    expect(detail?.company_logo_url).toBeNull()

    const raro = parse({
      Empresa: { Nombre: 'Acme', PaginaWeb: 'javascript:alert(1)' },
    })
    expect(raro?.company_url).toBeNull()
  })

  test('confidencial: sin nombre, para que mande el del listado', () => {
    const detail = parse({
      Empresa: { Nombre: 'Secreta S.A.', PaginaWeb: 'secreta.com.uy' },
      Confidencial: 1,
    })

    expect(detail?.company).toBeUndefined()
  })

  test('sin empresa: nombre ausente y sitio/logo null', () => {
    const detail = parse({ Descripcion: 'desc', Empresa: null })

    expect(detail?.company).toBeUndefined()
    expect(detail?.company_url).toBeNull()
    expect(detail?.company_logo_url).toBeNull()
  })
})

describe('parseDetail: modo de postulación', () => {
  test('modo 1: correo de la oferta con origen offer', () => {
    const detail = parse({
      IdModoPostulacion: 1,
      ReferenciaExterna: '  rrhh@acme.com.uy ',
    })

    expect(detail?.apply_mode).toBe('email')
    expect(detail?.contact_email).toBe('rrhh@acme.com.uy')
    expect(detail?.contact_email_source).toBe('offer')
    expect(detail?.external_apply_url).toBeNull()
  })

  test('modo 1 con referencia que no es correo: sin contacto', () => {
    const detail = parse({
      IdModoPostulacion: 1,
      ReferenciaExterna: 'https://acme.com.uy/empleo',
    })

    expect(detail?.apply_mode).toBe('email')
    expect(detail?.contact_email).toBeNull()
    expect(detail?.contact_email_source).toBeNull()
  })

  test('modo 2 presencial y modos 3/4 URL externa segura', () => {
    expect(parse({ IdModoPostulacion: 2 })?.apply_mode).toBe('presencial')

    const tres = parse({
      IdModoPostulacion: 3,
      ReferenciaExterna: 'https://ats.test/jobs/1',
    })
    expect(tres?.apply_mode).toBe('url')
    expect(tres?.external_apply_url).toBe('https://ats.test/jobs/1')

    const cuatro = parse({
      IdModoPostulacion: 4,
      ReferenciaExterna: 'https://acme.com.uy/postular',
    })
    expect(cuatro?.apply_mode).toBe('url')
    expect(cuatro?.external_apply_url).toBe('https://acme.com.uy/postular')
  })

  test('URL externa no http(s) no pasa; sin modo queda internal', () => {
    const detail = parse({
      IdModoPostulacion: 3,
      ReferenciaExterna: 'rrhh@acme.com.uy',
    })
    expect(detail?.external_apply_url).toBeNull()
    expect(parse({ IdModoPostulacion: null })?.apply_mode).toBe('internal')
    expect(parse({})?.apply_mode).toBe('internal')
  })
})

describe('parseDetail: preguntas de filtro', () => {
  test('mapea texto, requerido, opciones únicas y múltiple', () => {
    const detail = parse({
      PreguntasPreFiltrado: {
        Formulario: {
          Preguntas: [
            {
              Texto: ' ¿Tenés disponibilidad? ',
              TipoOpcion: 2,
              Requerido: 1,
              Opciones: [
                { Texto: ' Mañana ' },
                { Texto: 'Tarde' },
                { Texto: 'Mañana' },
                { Texto: '  ' },
              ],
            },
            {
              Texto: '¿Estudiás actualmente?',
              TipoOpcion: 1,
              Requerido: 0,
              Opciones: [{ Texto: 'Sí' }, { Texto: 'No' }],
            },
          ],
        },
      },
    })

    expect(detail?.source_questions).toEqual([
      {
        label: '¿Tenés disponibilidad?',
        required: true,
        options: ['Mañana', 'Tarde'],
        multiple: true,
      },
      {
        label: '¿Estudiás actualmente?',
        required: false,
        options: ['Sí', 'No'],
        multiple: false,
      },
    ])
  })

  test('descarta preguntas sin texto o sin opciones; sin datos queda vacío', () => {
    const detail = parse({
      PreguntasPreFiltrado: {
        Formulario: {
          Preguntas: [
            {
              Texto: ' ',
              TipoOpcion: 1,
              Requerido: 1,
              Opciones: [{ Texto: 'Sí' }],
            },
            { Texto: '¿Algo?', TipoOpcion: 1, Requerido: 0, Opciones: [] },
            { Texto: '¿Otra?', TipoOpcion: 2, Requerido: 0, Opciones: null },
          ],
        },
      },
    })
    expect(detail?.source_questions).toEqual([])
    expect(parse({ PreguntasPreFiltrado: null })?.source_questions).toEqual([])
    expect(parse({})?.source_questions).toEqual([])
  })
})

describe('parseDetail: datos vacíos', () => {
  test('objeto vacío o no objeto', () => {
    expect(parse(null)).toBeNull()
    expect(parse('texto')).toBeNull()
    const detail = parse({})
    expect(detail?.description).toBe('')
    expect(detail?.contact_email).toBeNull()
    expect(detail?.external_apply_url).toBeNull()
  })
})

describe('toStub: departamento', () => {
  const item = (department: string | null) => ({
    IdOferta: 1,
    CargoVacante: 'Vendedor',
    NombreEmpresa: 'Acme',
    Confidencial: 0,
    EsPasantia: 0,
    PrimerEmpleo: 0,
    PermiteTeletrabajo: 0,
    PermiteTrabajoHibrido: 0,
    FechaInicio: '2026-12-18',
    Departamento: department === null ? null : { Nombre: department },
    Ciudad: null,
  })

  test('un nombre con otra capitalización queda con el canónico', () => {
    expect(toStub(item('Río negro'), 'ventas').department).toBe('Río Negro')
  })

  test('el país en el campo departamento queda sin departamento', () => {
    expect(toStub(item('Uruguay'), 'ventas').department).toBeNull()
  })
})
