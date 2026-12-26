import { afterEach, describe, expect, test } from 'bun:test'
import { errorFrom, jobsFromPayload, search } from './jsearch.ts'

/**
 * Una respuesta de JSearch como la que devuelve su búsqueda por país
 * (`status` + `data`), con un recorte de los campos que importan. Sin datos de
 * nadie.
 */
const PAYLOAD = {
  status: 'OK',
  data: [
    {
      job_id: 'js-1',
      job_title: 'Desarrollador Frontend',
      employer_name: 'Estudio Sur',
      job_apply_link: 'https://www.linkedin.com/jobs/view/1',
      job_employment_type: 'FULLTIME',
      job_is_remote: false,
      job_posted_at_datetime_utc: '2026-12-10T14:00:00.000Z',
      job_city: 'Montevideo',
      job_state: 'Montevideo',
      job_country: 'UY',
      job_description: 'React y TypeScript.',
      job_min_salary: 80000,
      job_max_salary: 100000,
      job_salary_currency: 'UYU',
    },
    {
      job_id: 'js-2',
      job_title: 'Pasante de diseño',
      employer_name: 'Taller',
      job_apply_link: 'https://example.com/pasante',
      job_employment_type: 'INTERN',
      job_is_remote: true,
      job_posted_at_timestamp: 1797590400,
      job_city: 'Remoto',
      job_country: 'UY',
    },
    /** De otro país: no es de Uruguay. */
    {
      job_id: 'js-3',
      job_title: 'Far away',
      employer_name: 'Elsewhere',
      job_apply_link: 'https://example.com/3',
      job_country: 'US',
    },
    /** Sin dónde postularse: no se puede mostrar. */
    {
      job_id: 'js-4',
      job_title: 'Fantasma',
      employer_name: 'Nadie',
      job_country: 'UY',
    },
  ],
}

describe('jobsFromPayload', () => {
  test('mapea las filas de Uruguay y descarta la de otro país o sin URL', () => {
    const jobs = jobsFromPayload(PAYLOAD)
    expect(jobs).toHaveLength(2)

    const [frontend, design] = jobs
    expect(frontend?.id).toBe('jsearch:js-1')
    expect(frontend?.source).toBe('jsearch')
    expect(frontend?.source_id).toBe('js-1')
    expect(frontend?.title).toBe('Desarrollador Frontend')
    expect(frontend?.company).toBe('Estudio Sur')
    expect(frontend?.department).toBe('Montevideo')
    expect(frontend?.city).toBe('Montevideo')
    expect(frontend?.apply_url).toBe('https://www.linkedin.com/jobs/view/1')
    expect(frontend?.date_posted).toBe('2026-12-10T14:00:00.000Z')
    expect(frontend?.salary).toEqual({
      min: 80000,
      max: 100000,
      currency: 'UYU',
    })
    expect(frontend?.job_type).toBe('full_time')
    expect(frontend?.remote).toBeNull()
    expect(frontend?.description).toBe('React y TypeScript.')

    expect(design?.id).toBe('jsearch:js-2')
    expect(design?.remote).toBe('remote')
    expect(design?.job_type).toBe('internship')
    expect(design?.salary).toBeNull()
    expect(design?.date_posted).toBe(new Date(1797590400 * 1000).toISOString())
  })

  test('todo entra con el rubro genérico y la etiqueta del diccionario', () => {
    for (const job of jobsFromPayload(PAYLOAD)) {
      expect(job.category).toBe('otros')
      expect(job.category_label).toBe('Otros')
      expect(job.duplicates).toEqual([])
    }
  })

  test('acepta las filas sueltas y una respuesta que no es la esperada', () => {
    expect(jobsFromPayload(PAYLOAD.data)).toHaveLength(2)
    expect(
      jobsFromPayload({ data: { jobs: PAYLOAD.data, cursor: null } }),
    ).toHaveLength(2)
    expect(jobsFromPayload([])).toEqual([])
    expect(jobsFromPayload(null)).toEqual([])
    expect(jobsFromPayload('texto')).toEqual([])
    expect(jobsFromPayload({ data: 'no' })).toEqual([])
  })

  test('search-v2 trae data.jobs y el tipo de jornada localizado', () => {
    const rows = PAYLOAD.data.map((row) => ({
      ...row,
      job_employment_type: 'Tiempo completo',
      job_employment_types: ['FULLTIME'],
    }))
    const jobs = jobsFromPayload({
      status: 'OK',
      data: { jobs: rows, cursor: null },
    })
    expect(jobs).toHaveLength(2)
    expect(jobs[0]?.job_type).toBe('full_time')
  })
})

describe('errorFrom', () => {
  test('el estado de RapidAPI se traduce a un código del panel', () => {
    expect(errorFrom(401)).toBe('clave_invalida')
    expect(errorFrom(403)).toBe('clave_invalida')
    expect(errorFrom(429)).toBe('sin_cupo')
    expect(errorFrom(500)).toBe('sin_respuesta')
  })
})

const realFetch = globalThis.fetch

afterEach(() => {
  globalThis.fetch = realFetch
})

describe('search', () => {
  let seen: { url: string; init: RequestInit } | null = null

  function stub(answer: () => Promise<Response> | Response): void {
    seen = null
    globalThis.fetch = (async (
      input: RequestInfo | URL,
      init?: RequestInit,
    ) => {
      seen = { url: String(input), init: init ?? {} }
      return answer()
    }) as typeof fetch
  }

  test('sin clave no llama a nadie', async () => {
    stub(() => new Response('{}'))
    expect(await search('  ')).toEqual({ jobs: [], error: 'sin_clave' })
    expect(seen).toBeNull()
  })

  test('pide directo a RapidAPI con la clave en su encabezado', async () => {
    stub(
      () =>
        new Response(JSON.stringify(PAYLOAD), {
          headers: { 'content-type': 'application/json' },
        }),
    )
    const result = await search(' clave_de_prueba ')
    expect(result.error).toBeNull()
    expect(result.jobs).toHaveLength(2)

    const url = new URL(seen?.url ?? '')
    expect(url.origin + url.pathname).toBe(
      'https://jsearch.p.rapidapi.com/search-v2',
    )
    expect(url.searchParams.get('query')).toBe('empleos en Uruguay')
    expect(url.searchParams.get('country')).toBe('uy')
    expect(url.searchParams.get('page')).toBe('1')
    expect(url.searchParams.get('num_pages')).toBe('1')
    const headers = new Headers(seen?.init.headers)
    expect(headers.get('x-rapidapi-key')).toBe('clave_de_prueba')
    expect(headers.get('x-rapidapi-host')).toBe('jsearch.p.rapidapi.com')
  })

  test('con otro país pide su consulta y descarta filas de otro país', async () => {
    stub(
      () =>
        new Response(
          JSON.stringify({ data: [{ ...PAYLOAD.data[0], job_country: 'AR' }] }),
          {
            headers: { 'content-type': 'application/json' },
          },
        ),
    )
    const result = await search('clave', undefined, 'ar')
    expect(result.error).toBeNull()
    expect(result.jobs).toHaveLength(1)
    const url = new URL(seen?.url ?? '')
    expect(url.searchParams.get('query')).toBe('empleos en Argentina')
    expect(url.searchParams.get('country')).toBe('ar')
  })

  test('una respuesta sin ofertas lo dice en vez de mostrar una lista vacía', async () => {
    stub(
      () =>
        new Response(JSON.stringify({ status: 'OK', data: [] }), {
          status: 200,
        }),
    )
    expect(await search('clave')).toEqual({ jobs: [], error: 'sin_ofertas' })
  })

  test('una respuesta que no es la esperada se avisa como formato raro', async () => {
    stub(() => new Response(JSON.stringify({ status: 'OK' }), { status: 200 }))
    expect(await search('clave')).toEqual({ jobs: [], error: 'formato_raro' })
  })

  test('el estado de RapidAPI se traduce a un código', async () => {
    stub(
      () =>
        new Response(JSON.stringify({ message: 'Invalid API key' }), {
          status: 403,
        }),
    )
    expect(await search('clave')).toEqual({
      jobs: [],
      error: 'clave_invalida',
    })
  })

  test('una red caída es sin_respuesta, nunca una excepción suelta', async () => {
    stub(() => {
      throw new TypeError('Failed to fetch')
    })
    expect(await search('clave')).toEqual({ jobs: [], error: 'sin_respuesta' })
  })
})
