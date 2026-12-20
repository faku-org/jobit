import { afterEach, describe, expect, test } from 'bun:test'
import {
  STATUS_PATH,
  errorFrom,
  fetchStatus,
  jobsFromPayload,
  search,
  treg,
} from './treg.ts'

/**
 * Una respuesta del gateway como las que trae la búsqueda por país: filas
 * nativas del proveedor, sin esquema único. Es un recorte real de la forma
 * (`output.jobs` + `next_cursor`), sin datos de nadie.
 */
const PAYLOAD = {
  output: {
    jobs: [
      {
        id: 8801,
        title: 'Desarrollador Backend',
        absolute_url: 'https://boards.greenhouse.io/acme/jobs/8801',
        company_name: 'Acme',
        location: { name: 'Montevideo, Uruguay' },
        updated_at: '2026-11-20T12:00:00Z',
        content:
          '&lt;p&gt;Buscamos un backend con &lt;strong&gt;Golang&lt;/strong&gt;.&lt;/p&gt;&lt;ul&gt;&lt;li&gt;APIs&lt;/li&gt;&lt;li&gt;SQL&lt;/li&gt;&lt;/ul&gt;',
        salaryRange: { min: 90000, max: 120000, currency: 'UYU' },
        employmentType: 'Full-time',
      },
      {
        id: 'lev-77',
        title: 'Pasante de diseño',
        url: 'https://jobs.lever.co/estudio/lev-77',
        company: 'Estudio',
        location: 'Remoto (Uruguay)',
        employmentType: 'Internship',
        posted_at: '2026-11-18T09:30:00Z',
      },
      /** Sin URL de postulación: no se puede mostrar. */
      { id: 9000, title: 'Fantasma', company_name: 'Nadie' },
    ],
    next_cursor: 'abc',
  },
}

describe('jobsFromPayload', () => {
  test('mapea las filas conocidas y descarta la que no tiene dónde postularse', () => {
    const jobs = jobsFromPayload(PAYLOAD)
    expect(jobs).toHaveLength(2)

    const [backend, design] = jobs
    expect(backend?.id).toBe('treg:search:8801')
    expect(backend?.source).toBe('treg')
    expect(backend?.title).toBe('Desarrollador Backend')
    expect(backend?.company).toBe('Acme')
    expect(backend?.department).toBe('Montevideo')
    expect(backend?.apply_url).toBe(
      'https://boards.greenhouse.io/acme/jobs/8801',
    )
    expect(backend?.date_posted).toBe('2026-11-20T12:00:00.000Z')
    expect(backend?.salary).toEqual({
      min: 90000,
      max: 120000,
      currency: 'UYU',
    })
    expect(backend?.job_type).toBe('full_time')
    /** El HTML escapado del proveedor se lee como texto. */
    expect(backend?.description).toContain('Buscamos un backend con Golang.')
    expect(backend?.description).toContain('- APIs')
    expect(backend?.description).not.toContain('<')

    expect(design?.remote).toBe('remote')
    expect(design?.job_type).toBe('internship')
    expect(design?.company).toBe('Estudio')
    expect(design?.date_posted).toBe('2026-11-18T09:30:00.000Z')
  })

  test('todo entra con el rubro genérico y la etiqueta del diccionario', () => {
    for (const job of jobsFromPayload(PAYLOAD)) {
      expect(job.category).toBe('otros')
      expect(job.category_label).toBe('Otros')
      expect(job.duplicates).toEqual([])
    }
  })

  test('acepta las filas sueltas y una respuesta que no es la esperada', () => {
    expect(jobsFromPayload({ jobs: PAYLOAD.output.jobs })).toHaveLength(2)
    expect(jobsFromPayload([])).toEqual([])
    expect(jobsFromPayload(null)).toEqual([])
    expect(jobsFromPayload('texto')).toEqual([])
    expect(jobsFromPayload({ output: 'no' })).toEqual([])
  })
})

describe('errorFrom', () => {
  test('los códigos del proxy se conservan', () => {
    expect(errorFrom(400, { error: 'sin_clave' })).toBe('sin_clave')
    expect(errorFrom(401, { error: 'clave_invalida' })).toBe('clave_invalida')
    expect(errorFrom(402, { error: 'sin_cupo' })).toBe('sin_cupo')
    expect(errorFrom(429, { error: 'sin_cupo' })).toBe('sin_cupo_diario')
    expect(errorFrom(502, { error: 'sin_respuesta' })).toBe('sin_respuesta')
  })

  test('sin cuerpo legible, el estado decide', () => {
    expect(errorFrom(401, null)).toBe('clave_invalida')
    expect(errorFrom(500, {})).toBe('sin_respuesta')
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

  test('sin clave propia pide al proxy sin encabezado para usar la compartida', async () => {
    stub(
      () =>
        new Response(JSON.stringify(PAYLOAD), {
          headers: { 'content-type': 'application/json' },
        }),
    )
    const result = await search('  ')
    expect(result.error).toBeNull()
    expect(result.jobs).toHaveLength(2)
    expect(seen?.url).toBe('/api/fuentes/treg')
    expect(seen?.init.credentials).toBe('same-origin')
    const headers = new Headers(seen?.init.headers)
    expect(headers.get('x-treg-token')).toBeNull()
  })

  test('pide a la búsqueda de país con la clave en su encabezado', async () => {
    stub(
      () =>
        new Response(JSON.stringify(PAYLOAD), {
          headers: { 'content-type': 'application/json' },
        }),
    )
    const result = await search(' clave_de_prueba ')
    expect(result.error).toBeNull()
    expect(result.jobs).toHaveLength(2)

    expect(seen?.url).toBe('/api/fuentes/treg')
    expect(seen?.init.method).toBe('POST')
    const headers = new Headers(seen?.init.headers)
    expect(headers.get('x-treg-token')).toBe('clave_de_prueba')
    expect(JSON.parse(String(seen?.init.body))).toEqual({
      country: 'UY',
      limit: 10,
    })
  })

  test('manda el país activo que le pasan', async () => {
    stub(
      () =>
        new Response(JSON.stringify(PAYLOAD), {
          headers: { 'content-type': 'application/json' },
        }),
    )
    await search('clave', undefined, 'ar')
    expect(JSON.parse(String(seen?.init.body))).toEqual({
      country: 'AR',
      limit: 10,
    })
  })

  test('una respuesta sin ofertas lo dice en vez de mostrar una lista vacía', async () => {
    stub(
      () =>
        new Response(JSON.stringify({ output: { jobs: [] } }), { status: 200 }),
    )
    expect(await search('clave')).toEqual({ jobs: [], error: 'sin_ofertas' })
  })

  test('el estado del proxy se traduce a un código', async () => {
    stub(
      () =>
        new Response(JSON.stringify({ error: 'clave_invalida' }), {
          status: 401,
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

  test('el 429 del cupo diario llega como sin_cupo_diario', async () => {
    stub(
      () =>
        new Response(JSON.stringify({ error: 'sin_cupo' }), { status: 429 }),
    )
    expect(await search('')).toEqual({ jobs: [], error: 'sin_cupo_diario' })
  })
})

describe('fetchStatus', () => {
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

  test('lee el cupo compartido y las banderas sin datos personales', async () => {
    stub(
      () =>
        new Response(
          JSON.stringify({
            default_key: true,
            signed_in: true,
            premium: false,
            daily_limit: 3,
            used: 1,
            remaining: 2,
          }),
        ),
    )
    expect(await fetchStatus()).toEqual({
      default_key: true,
      signed_in: true,
      premium: false,
      daily_limit: 3,
      used: 1,
      remaining: 2,
    })
    expect(seen?.url).toBe(STATUS_PATH)
    expect(seen?.init.credentials).toBe('same-origin')
  })

  test('sin API o sin red devuelve null', async () => {
    stub(() => new Response('no', { status: 503 }))
    expect(await fetchStatus()).toBeNull()
    stub(() => {
      throw new TypeError('Failed to fetch')
    })
    expect(await fetchStatus()).toBeNull()
  })

  test('Treg se declara fuente con clave compartida', () => {
    expect(treg.sharedKey).toBe(true)
  })
})
