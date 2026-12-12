import { describe, expect, test } from 'bun:test'
import {
  LOGIN_FIELD_DOM_ID,
  loginMissing,
  recoveryEmailMissing,
  resetMissing,
  type LoginValues,
} from './loginMissing.ts'

const empty: LoginValues = {
  identifier: '',
  password: '',
  code: '',
  recoverIdentifier: '',
  recoverCode: '',
}

describe('loginMissing', () => {
  test('en el ingreso pide el correo o slug y la contraseña, en ese orden', () => {
    expect(loginMissing('login', empty)).toEqual(['identifier', 'password'])
    expect(loginMissing('login', { ...empty, identifier: 'acme' })).toEqual([
      'password',
    ])
    expect(
      loginMissing('login', { ...empty, password: 'secreta1234' }),
    ).toEqual(['identifier'])
    expect(
      loginMissing('login', {
        ...empty,
        identifier: 'acme',
        password: 'secreta1234',
      }),
    ).toEqual([])
  })

  test('un identificador de solo espacios cuenta como vacío', () => {
    expect(
      loginMissing('login', { ...empty, identifier: '   ', password: 'x' }),
    ).toEqual(['identifier'])
  })

  test('una contraseña de espacios no cuenta como vacía', () => {
    expect(
      loginMissing('login', {
        ...empty,
        identifier: 'acme',
        password: '   ',
      }),
    ).toEqual([])
  })

  test('el segundo paso pide el código, al ingresar y al activarlo', () => {
    expect(loginMissing('totp', empty)).toEqual(['code'])
    expect(loginMissing('setup', empty)).toEqual(['code'])
    expect(loginMissing('totp', { ...empty, code: '123456' })).toEqual([])
    expect(loginMissing('setup', { ...empty, code: '  ' })).toEqual(['code'])
  })

  test('recuperar con código pide la cuenta y el código de respaldo', () => {
    expect(loginMissing('recover', empty)).toEqual([
      'recoverIdentifier',
      'recoverCode',
    ])
    expect(
      loginMissing('recover', { ...empty, recoverIdentifier: 'acme' }),
    ).toEqual(['recoverCode'])
    expect(
      loginMissing('recover', {
        ...empty,
        recoverIdentifier: 'acme',
        recoverCode: 'codigo-respaldo',
      }),
    ).toEqual([])
  })

  test('el alta y los pasos sin envío no piden nada acá', () => {
    expect(loginMissing('register', empty)).toEqual([])
    expect(loginMissing('codes', empty)).toEqual([])
    expect(loginMissing('recover-sent', empty)).toEqual([])
  })

  test('no muta los valores que recibe', () => {
    const values = { ...empty }
    loginMissing('login', values)
    expect(values).toEqual(empty)
  })
})

describe('recoveryEmailMissing', () => {
  test('solo hace falta identificar la cuenta', () => {
    expect(recoveryEmailMissing('')).toEqual(['recoverIdentifier'])
    expect(recoveryEmailMissing('   ')).toEqual(['recoverIdentifier'])
    expect(recoveryEmailMissing('acme')).toEqual([])
    expect(recoveryEmailMissing('correo@empresa.com')).toEqual([])
  })
})

describe('resetMissing', () => {
  test('pide la contraseña nueva y su repetición', () => {
    expect(resetMissing('', '')).toEqual(['password', 'repeat'])
    expect(resetMissing('secreta1234', '')).toEqual(['repeat'])
    expect(resetMissing('', 'secreta1234')).toEqual(['password'])
    expect(resetMissing('secreta1234', 'secreta1234')).toEqual([])
  })
})

describe('LOGIN_FIELD_DOM_ID', () => {
  test('cada campo faltante tiene su control en la pantalla', () => {
    expect(LOGIN_FIELD_DOM_ID).toEqual({
      identifier: 'identifier',
      password: 'password',
      code: 'code',
      recoverIdentifier: 'recover-identifier',
      recoverCode: 'recover-code',
    })
  })
})
