import { beforeEach, describe, expect, test } from 'bun:test'
import type { Question } from './offer-questions.ts'

process.env.DB_FILE = ':memory:'
process.env.ADMIN_INSECURE_COOKIES = 'true'

const { closeDb } = await import('./db.ts')
const { resetLimits } = await import('./limit.ts')
const questions = await import('./offer-questions.ts')
const { app } = await import('./index.ts')
const { makeCompany, makeOffer, QUESTIONS_INPUT } =
  await import('./test/postulaciones.ts')

beforeEach(() => {
  closeDb()
  resetLimits()
})

const call = (path: string, init: RequestInit = {}): Promise<Response> =>
  app.handle(new Request(`http://localhost${path}`, init))

const put = (body: unknown, cookie?: string): RequestInit => ({
  method: 'PUT',
  headers: {
    'content-type': 'application/json',
    ...(cookie ? { cookie } : {}),
  },
  body: JSON.stringify(body),
})

const valid = (input: unknown): Question[] => {
  const result = questions.validateQuestions(input)
  if (!result.ok) throw new Error(result.error)
  return result.value
}

describe('validateQuestions', () => {
  test('acepta los tres tipos y normaliza', () => {
    const list = valid(QUESTIONS_INPUT)
    expect(list.map((question) => question.type)).toEqual([
      'yes_no',
      'choice',
      'text',
    ])
    expect(list[0]?.required).toBe(true)
    expect(list[2]?.required).toBe(false)
    expect(list[2]?.options).toEqual([])
  })

  test('asigna ids a las que no traen y respeta los que sí', () => {
    const list = valid([
      { type: 'text', label: 'Una' },
      { id: 'mia', type: 'text', label: 'Dos' },
    ])
    expect(list.map((question) => question.id)).toEqual(['q1', 'mia'])
  })

  test('un id repetido se reasigna en vez de pisar', () => {
    const list = valid([
      { id: 'a', type: 'text', label: 'Una' },
      { id: 'a', type: 'text', label: 'Dos' },
    ])
    expect(new Set(list.map((question) => question.id)).size).toBe(2)
  })

  test('rechaza un tipo inventado y un enunciado vacío', () => {
    expect(
      questions.validateQuestions([{ type: 'fecha', label: 'x' }]).ok,
    ).toBe(false)
    expect(
      questions.validateQuestions([{ type: 'text', label: '  ' }]).ok,
    ).toBe(false)
  })

  test('rechaza más preguntas que el máximo', () => {
    const many = Array.from({ length: questions.MAX_QUESTIONS + 1 }, () => ({
      type: 'text',
      label: 'x',
    }))
    expect(questions.validateQuestions(many).ok).toBe(false)
  })

  test('una opción pide al menos dos, sin repetidas', () => {
    expect(
      questions.validateQuestions([
        { type: 'choice', label: 'x', options: ['a'] },
      ]).ok,
    ).toBe(false)
    expect(
      questions.validateQuestions([
        { type: 'choice', label: 'x', options: ['a', 'a'] },
      ]).ok,
    ).toBe(false)
  })

  test('el texto no puede descartar', () => {
    expect(
      questions.validateQuestions([
        { type: 'text', label: 'x', discard_on: ['algo'] },
      ]).ok,
    ).toBe(false)
  })

  test('sí/no descarta con una sola respuesta', () => {
    expect(
      questions.validateQuestions([
        { type: 'yes_no', label: 'x', discard_on: ['yes', 'no'] },
      ]).ok,
    ).toBe(false)
    expect(
      questions.validateQuestions([
        { type: 'yes_no', label: 'x', discard_on: ['tal vez'] },
      ]).ok,
    ).toBe(false)
  })

  test('una opción no puede descartar todas ni una que no existe', () => {
    const base = { type: 'choice', label: 'x', options: ['a', 'b'] }
    expect(
      questions.validateQuestions([{ ...base, discard_on: ['a', 'b'] }]).ok,
    ).toBe(false)
    expect(
      questions.validateQuestions([{ ...base, discard_on: ['z'] }]).ok,
    ).toBe(false)
  })

  test('descartar vuelve la pregunta obligatoria', () => {
    const list = valid([
      { type: 'yes_no', label: 'x', required: false, discard_on: ['no'] },
    ])
    expect(list[0]?.required).toBe(true)
  })
})

describe('validateAnswers y unmetRequirements', () => {
  const list = valid(QUESTIONS_INPUT)

  test('las obligatorias hay que contestarlas', () => {
    const result = questions.validateAnswers(list, { carnet: 'yes' })
    expect(result.ok).toBe(false)
  })

  test('una opcional sin respuesta no se guarda', () => {
    const result = questions.validateAnswers(list, {
      carnet: 'yes',
      turno: 'tarde',
    })
    expect(result).toEqual({
      ok: true,
      value: { carnet: 'yes', turno: 'tarde' },
    })
  })

  test('rechaza una opción que no existe y una pregunta ajena', () => {
    expect(
      questions.validateAnswers(list, { carnet: 'yes', turno: 'madrugada' }).ok,
    ).toBe(false)
    expect(
      questions.validateAnswers(list, {
        carnet: 'yes',
        turno: 'tarde',
        otra: 'x',
      }).ok,
    ).toBe(false)
  })

  test('descarta por requisito', () => {
    expect(
      questions.unmetRequirements(list, { carnet: 'no', turno: 'noche' }),
    ).toEqual(['carnet', 'turno'])
    expect(
      questions.unmetRequirements(list, { carnet: 'yes', turno: 'tarde' }),
    ).toEqual([])
  })

  test('el texto largo se rechaza', () => {
    const result = questions.validateAnswers(list, {
      carnet: 'yes',
      turno: 'tarde',
      porque: 'x'.repeat(questions.MAX_TEXT_ANSWER + 1),
    })
    expect(result.ok).toBe(false)
  })

  test('el filtro compara respuestas exactas', () => {
    expect(questions.matchesFilter({ carnet: 'yes' }, { carnet: 'yes' })).toBe(
      true,
    )
    expect(questions.matchesFilter({ carnet: 'yes' }, { carnet: 'no' })).toBe(
      false,
    )
    expect(questions.matchesFilter({}, { carnet: 'yes' })).toBe(false)
    expect(questions.matchesFilter({ carnet: 'yes' }, {})).toBe(true)
  })
})

describe('persistencia', () => {
  test('guarda, lee y reemplaza', async () => {
    const company = await makeCompany()
    const offerId = await makeOffer(company.id)

    expect(questions.forOffer(offerId)).toEqual([])
    expect(questions.save(offerId, QUESTIONS_INPUT).ok).toBe(true)
    expect(questions.forOffer(offerId)).toHaveLength(3)

    questions.save(offerId, [{ type: 'text', label: 'Una sola' }])
    expect(questions.forOffer(offerId)).toHaveLength(1)

    questions.save(offerId, [])
    expect(questions.forOffer(offerId)).toEqual([])
  })

  test('borrar la oferta borra sus preguntas', async () => {
    const offers = await import('./offers.ts')
    const company = await makeCompany()
    const offerId = await makeOffer(company.id)
    questions.save(offerId, QUESTIONS_INPUT)

    offers.remove(offerId)
    expect(questions.forOffer(offerId)).toEqual([])
  })
})

describe('rutas', () => {
  test('la empresa guarda y lee las de su oferta', async () => {
    const company = await makeCompany()
    const offerId = await makeOffer(company.id)

    const saved = await call(
      `/api/empresas/offers/${offerId}/questions`,
      put({ questions: QUESTIONS_INPUT }, company.cookie),
    )
    expect(saved.status).toBe(200)

    const read = await call(`/api/empresas/offers/${offerId}/questions`, {
      headers: { cookie: company.cookie },
    })
    const body = (await read.json()) as { questions: Question[] }
    expect(body.questions).toHaveLength(3)
  })

  test('otra empresa no ve ni toca las preguntas ajenas', async () => {
    const owner = await makeCompany('Dueña')
    const other = await makeCompany('Otra')
    const offerId = await makeOffer(owner.id)
    questions.save(offerId, QUESTIONS_INPUT)

    const read = await call(`/api/empresas/offers/${offerId}/questions`, {
      headers: { cookie: other.cookie },
    })
    expect(read.status).toBe(404)

    const write = await call(
      `/api/empresas/offers/${offerId}/questions`,
      put({ questions: [] }, other.cookie),
    )
    expect(write.status).toBe(404)
    expect(questions.forOffer(offerId)).toHaveLength(3)
  })

  test('sin sesión de empresa no se escribe', async () => {
    const company = await makeCompany()
    const offerId = await makeOffer(company.id)

    const write = await call(
      `/api/empresas/offers/${offerId}/questions`,
      put({ questions: [] }),
    )
    expect(write.status).toBe(401)
  })

  test('lo inválido responde 422 con el motivo', async () => {
    const company = await makeCompany()
    const offerId = await makeOffer(company.id)

    const response = await call(
      `/api/empresas/offers/${offerId}/questions`,
      put({ questions: [{ type: 'fecha', label: 'x' }] }, company.cookie),
    )
    expect(response.status).toBe(422)
  })

  test('quien busca las ve sin cuenta, solo en una oferta publicada', async () => {
    const company = await makeCompany()
    const published = await makeOffer(company.id)
    const draft = await makeOffer(company.id, { status: 'draft' })
    questions.save(published, QUESTIONS_INPUT)
    questions.save(draft, QUESTIONS_INPUT)

    const open = await call(`/api/offers/${published}/questions`)
    const openBody = (await open.json()) as { questions: unknown[] }
    expect(openBody.questions).toHaveLength(3)

    const hidden = await call(`/api/offers/${draft}/questions`)
    expect(
      ((await hidden.json()) as { questions: unknown[] }).questions,
    ).toEqual([])

    const missing = await call('/api/offers/no-existe/questions')
    expect(
      ((await missing.json()) as { questions: unknown[] }).questions,
    ).toEqual([])
  })
})
