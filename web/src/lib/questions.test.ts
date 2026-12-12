import { describe, expect, test } from 'bun:test'
import {
  activeFilter,
  answerLabel,
  type Question,
  blankQuestion,
  cleaned,
  missingAnswers,
  requirementText,
  retype,
  unmetRequirements,
} from './questions.ts'

const carnet: Question = {
  id: 'carnet',
  type: 'yes_no',
  label: '¿Carnet?',
  required: true,
  options: [],
  discard_on: ['no'],
}

const turno: Question = {
  id: 'turno',
  type: 'choice',
  label: '¿Turno?',
  required: true,
  options: ['mañana', 'tarde', 'noche'],
  discard_on: ['noche'],
}

describe('blankQuestion', () => {
  test('el id no choca con los existentes', () => {
    const first = blankQuestion([])
    const second = blankQuestion([first])
    expect(second.id).not.toBe(first.id)
  })

  test('una opción nace con dos lugares', () => {
    expect(blankQuestion([], 'choice').options).toHaveLength(2)
  })
})

describe('retype', () => {
  test('cambiar de tipo tira el descarte y las opciones que sobran', () => {
    const changed = retype(turno, 'text')
    expect(changed.options).toEqual([])
    expect(changed.discard_on).toEqual([])
  })
})

describe('cleaned', () => {
  test('saca las vacías y las opciones sin texto', () => {
    const result = cleaned([
      { ...turno, options: ['mañana', ' ', 'noche'] },
      { ...carnet, id: 'vacia', label: '  ' },
    ])
    expect(result).toHaveLength(1)
    expect(result[0]?.options).toEqual(['mañana', 'noche'])
  })

  test('no deja descartar con una opción que ya no está', () => {
    const result = cleaned([{ ...turno, options: ['mañana', 'tarde', ''] }])
    expect(result[0]?.discard_on).toEqual([])
  })
})

describe('requisitos', () => {
  test('marca los que descartan', () => {
    expect(
      unmetRequirements([carnet, turno], { carnet: 'no', turno: 'tarde' }),
    ).toEqual(['carnet'])
    expect(
      unmetRequirements([carnet, turno], { carnet: 'yes', turno: 'tarde' }),
    ).toEqual([])
  })

  test('sin respuesta no descarta, falta responder', () => {
    expect(unmetRequirements([carnet], {})).toEqual([])
    expect(missingAnswers([carnet, turno], { carnet: 'yes' })).toEqual([
      'turno',
    ])
  })

  test('lo dice en palabras de quien lo lee', () => {
    expect(requirementText(carnet)).toContain('"Sí"')
    expect(requirementText(turno)).toContain('mañana, tarde')
    expect(requirementText({ ...carnet, discard_on: [] })).toBeNull()
  })
})

describe('respuestas en el panel', () => {
  test('sí/no en palabras, lo demás tal cual, y vacío como raya', () => {
    expect(answerLabel(carnet, 'yes')).toBe('Sí')
    expect(answerLabel(carnet, 'no')).toBe('No')
    expect(answerLabel(turno, 'tarde')).toBe('tarde')
    expect(answerLabel(turno, undefined)).toBe('—')
    expect(answerLabel(turno, '')).toBe('—')
  })

  test('el filtro descarta las preguntas en "cualquiera"', () => {
    expect(activeFilter({ carnet: 'yes', turno: '' })).toEqual({
      carnet: 'yes',
    })
    expect(activeFilter({})).toEqual({})
  })
})
