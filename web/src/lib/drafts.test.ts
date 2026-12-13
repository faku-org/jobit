import { describe, expect, test } from 'bun:test'
import { stripDraftSecrets } from './useDraft.ts'
import {
  isNetworkFailure,
  retryDelayMs,
  submitWithRetry,
} from './offlineSubmit.ts'

describe('borradores sin secretos', () => {
  test('saca contraseñas, códigos y tokens aunque vengan en el objeto', () => {
    const clean = stripDraftSecrets({
      name: 'Acme',
      email: 'rrhh@acme.com',
      password: 'una-clave',
      repeat: 'una-clave',
      current_password: 'otra',
      new_password: 'otra',
      code: '123456',
      totp_code: '123456',
      secret: 'ABCDEF',
      token: 'xyz',
      recovery_codes: 'A B C',
    })
    expect(clean).toEqual({ name: 'Acme', email: 'rrhh@acme.com' })
  })
})

describe('envío sin conexión', () => {
  test('la espera crece con tope', () => {
    expect(retryDelayMs(1)).toBe(1000)
    expect(retryDelayMs(2)).toBe(2000)
    expect(retryDelayMs(3)).toBe(4000)
    expect(retryDelayMs(9)).toBe(15000)
  })

  test('un corte de red se distingue de un error del servidor', () => {
    expect(isNetworkFailure(new TypeError('Failed to fetch'))).toBe(true)
    expect(isNetworkFailure(new Error('Failed to fetch'))).toBe(true)
    expect(
      isNetworkFailure(new Error('empresa o contraseña incorrectos')),
    ).toBe(false)
  })

  test('reintenta tras un fallo de red y avisa que está pendiente', async () => {
    let calls = 0
    const seen: boolean[] = []
    const result = await submitWithRetry(
      async () => {
        calls += 1
        if (calls === 1) throw new TypeError('Failed to fetch')
        return 'ok'
      },
      { onPending: (pending) => seen.push(pending), maxAttempts: 3 },
    )
    expect(result).toBe('ok')
    expect(calls).toBe(2)
    expect(seen).toContain(true)
    expect(seen.at(-1)).toBe(false)
  })

  test('un error del servidor no se reintenta', async () => {
    let calls = 0
    await expect(
      submitWithRetry(
        async () => {
          calls += 1
          throw new Error('ese correo ya está registrado en otra empresa')
        },
        { maxAttempts: 3 },
      ),
    ).rejects.toThrow('ya está registrado')
    expect(calls).toBe(1)
  })
})
