import { describe, expect, test } from 'bun:test'
import {
  CODE_PATTERN,
  MIN_PASSWORD,
  checkFields,
  idsOf,
  type FieldSpec,
} from './fieldCheck.ts'

const code = (value: string): FieldSpec => ({
  id: 'code',
  value,
  pattern: CODE_PATTERN,
})

describe('checkFields', () => {
  test('todo completo no deja nada pendiente', () => {
    expect(
      checkFields([
        { id: 'username', value: 'faku' },
        { id: 'password', value: 'una clave larga', minLength: MIN_PASSWORD },
        code('123456'),
      ]),
    ).toEqual([])
  })

  test('un campo vacío falta', () => {
    expect(checkFields([{ id: 'username', value: '' }])).toEqual([
      { id: 'username', kind: 'missing' },
    ])
  })

  test('solo espacios cuenta como vacío', () => {
    expect(checkFields([{ id: 'username', value: '   ' }])).toEqual([
      { id: 'username', kind: 'missing' },
    ])
  })

  test('en una contraseña los espacios son parte de la clave', () => {
    expect(
      checkFields([{ id: 'password', value: '          ', trim: false }]),
    ).toEqual([])
    expect(checkFields([{ id: 'password', value: '', trim: false }])).toEqual([
      { id: 'password', kind: 'missing' },
    ])
  })

  test('una contraseña corta no cierra', () => {
    expect(
      checkFields([
        {
          id: 'password',
          value: 'corta',
          trim: false,
          minLength: MIN_PASSWORD,
        },
      ]),
    ).toEqual([{ id: 'password', kind: 'invalid' }])
  })

  test('el código pide seis dígitos', () => {
    expect(checkFields([code('12345')])).toEqual([
      { id: 'code', kind: 'invalid' },
    ])
    expect(checkFields([code('abcdef')])).toEqual([
      { id: 'code', kind: 'invalid' },
    ])
    expect(checkFields([code('1234567')])).toEqual([
      { id: 'code', kind: 'invalid' },
    ])
  })

  test('el código acepta el espacio del medio y los de los costados', () => {
    expect(checkFields([code('123 456')])).toEqual([])
    expect(checkFields([code(' 123456 ')])).toEqual([])
  })

  test('conserva el orden de los campos, que es el del foco', () => {
    const issues = checkFields([
      { id: 'proof', value: '' },
      { id: 'username', value: 'faku' },
      { id: 'new-password', value: '', trim: false },
    ])
    expect(issues.map((issue) => issue.id)).toEqual(['proof', 'new-password'])
  })

  test('separa lo que falta de lo que no cierra', () => {
    const issues = checkFields([
      { id: 'username', value: '' },
      { id: 'password', value: 'corta', trim: false, minLength: MIN_PASSWORD },
      code('1'),
    ])
    expect(idsOf(issues, 'missing')).toEqual(['username'])
    expect(idsOf(issues, 'invalid')).toEqual(['password', 'code'])
  })
})
