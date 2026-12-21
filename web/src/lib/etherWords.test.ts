import { describe, expect, test } from 'bun:test'
import { etherWordGestures, normalizeWords } from './etherWords.ts'

describe('etherWordGestures', () => {
  test('reconoce palabras en es, en y pt sin importar mayúsculas ni tildes', () => {
    expect(etherWordGestures('Hola')).toEqual(['nod'])
    expect(etherWordGestures('GRACIAS!')).toEqual(['shy'])
    expect(etherWordGestures('thank you so much')).toEqual(['shy'])
    expect(etherWordGestures('Obrigada')).toEqual(['shy'])
    expect(etherWordGestures('mi SUELDO ideal')).toEqual(['surprise'])
    expect(etherWordGestures('¿Qué es el Sálario?')).toEqual(['surprise'])
    expect(etherWordGestures('Nervioso')).toEqual(['sigh'])
  })

  test('las frases cuentan enteras', () => {
    expect(etherWordGestures('busco mi primer empleo')).toEqual(['excited'])
    expect(etherWordGestures('no sé qué poner')).toEqual(['think'])
    expect(etherWordGestures('no seguro')).toEqual([])
  })

  test('palabras enteras: una parte de otra no dispara', () => {
    expect(etherWordGestures('historia')).toEqual([])
    expect(etherWordGestures('hiring')).toEqual([])
    expect(etherWordGestures('holanda')).toEqual([])
  })

  test('la risa se reconoce por su forma', () => {
    for (const text of ['jaja', 'jajajaja', 'jeje', 'haha', 'kkkk', 'rsrs'])
      expect(etherWordGestures(text)).toEqual(['laugh'])
    expect(etherWordGestures('ja')).toEqual([])
    expect(etherWordGestures('hace')).toEqual([])
  })

  test('vacío o sin nada conocido no hace nada', () => {
    expect(etherWordGestures('')).toEqual([])
    expect(etherWordGestures('   ')).toEqual([])
    expect(etherWordGestures('Analista de datos')).toEqual([])
  })

  test('normalizeWords separa por todo lo que no es letra', () => {
    expect(normalizeWords('¡Hola, Ether!')).toEqual(['hola', 'ether'])
  })
})
