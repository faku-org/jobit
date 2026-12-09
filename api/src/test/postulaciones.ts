/**
 * Armado compartido de los tests de postulaciones: empresas y personas con
 * sesión, y una oferta publicada con preguntas. Los módulos se importan acá
 * adentro, después de que cada test fijó `DB_FILE=:memory:`.
 */
import type { Question } from '../offer-questions.ts'

export interface TestCompany {
  id: string
  cookie: string
}

export interface TestUser {
  id: string
  handle: string
  cookie: string
}

/** Una empresa aprobada con cuenta y sesión abierta (sin pasar por el 2FA). */
export async function makeCompany(
  name = 'Empresa de prueba',
): Promise<TestCompany> {
  const companies = await import('../companies.ts')
  const accounts = await import('../company-accounts.ts')

  const created = companies.create({
    name: `${name} ${crypto.randomUUID().slice(0, 8)}`,
    status: 'approved',
  })
  if (!created.ok) throw new Error(created.error)

  const registered = await accounts.register(
    created.value.id,
    'una clave larga',
  )
  if (!registered.ok) throw new Error(registered.error)

  const session = accounts.createSession(created.value.id)
  return { id: created.value.id, cookie: `jobit_company=${session.token}` }
}

/** Una persona con cuenta y sesión de usuario. */
export async function makeUser(handle: string): Promise<TestUser> {
  const users = await import('../users.ts')

  const created = await users.create({
    handle,
    display_name: handle,
    password: 'una clave larga',
  })
  if (!created.ok) throw new Error(created.error)

  const session = users.createSession(created.value.user.id)
  return {
    id: created.value.user.id,
    handle,
    cookie: `jobit_session=${session.token}`,
  }
}

/** Una oferta publicada de esa empresa. */
export async function makeOffer(
  companyId: string,
  extra: {
    closes_at?: string
    status?: 'draft' | 'published' | 'archived'
  } = {},
): Promise<string> {
  const offers = await import('../offers.ts')

  const created = offers.create({
    company_id: companyId,
    title: 'Cajero',
    status: extra.status ?? 'published',
    closes_at: extra.closes_at,
  })
  if (!created.ok) throw new Error(created.error)
  return created.value.id
}

/** Las preguntas de siempre: una que descarta, una opción y un texto. */
export const QUESTIONS_INPUT = [
  {
    id: 'carnet',
    type: 'yes_no',
    label: '¿Tenés carnet de manipulación?',
    discard_on: ['no'],
  },
  {
    id: 'turno',
    type: 'choice',
    label: '¿Qué turno podés?',
    options: ['mañana', 'tarde', 'noche'],
    discard_on: ['noche'],
  },
  { id: 'porque', type: 'text', label: '¿Por qué querés el puesto?' },
]

export const requireQuestions = (value: unknown): Question[] => {
  if (!Array.isArray(value)) throw new Error('no son preguntas')
  return value as Question[]
}
