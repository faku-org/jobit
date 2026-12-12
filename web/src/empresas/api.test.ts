import { describe, expect, test } from 'bun:test'
import { SESSION_EXPIRED, readFailure } from './api.ts'

const reply = (status: number, body?: unknown) =>
  new Response(body === undefined ? null : JSON.stringify(body), { status })

describe('readFailure', () => {
  test('la sesión vencida manda al login', async () => {
    expect(await readFailure(reply(401, { error: SESSION_EXPIRED }))).toEqual({
      message: SESSION_EXPIRED,
      expired: true,
    })
  })

  test('un 401 sin cuerpo también cuenta como sesión vencida', async () => {
    expect((await readFailure(reply(401))).expired).toBe(true)
  })

  test('la contraseña mal no es sesión vencida y conserva el mensaje', async () => {
    expect(
      await readFailure(
        reply(401, { error: 'empresa o contraseña incorrectos' }),
      ),
    ).toEqual({ message: 'empresa o contraseña incorrectos', expired: false })
  })

  test('el código del segundo paso mal tampoco', async () => {
    const failure = await readFailure(
      reply(401, { error: 'código incorrecto' }),
    )
    expect(failure.expired).toBe(false)
    expect(failure.message).toBe('código incorrecto')
  })

  test('otros errores pasan el mensaje de la API', async () => {
    expect(
      await readFailure(
        reply(503, {
          error: 'el segundo paso no está disponible en este servidor',
        }),
      ),
    ).toEqual({
      message: 'el segundo paso no está disponible en este servidor',
      expired: false,
    })
  })

  test('sin mensaje usa el código de estado', async () => {
    expect((await readFailure(reply(500, 'no es json'))).message).toBe(
      'La API respondió 500',
    )
  })
})
