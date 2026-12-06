import { describe, expect, test } from 'bun:test'
import { type MessageKey, translate } from './i18n.ts'
import {
  IDLE_GAP_MS,
  type TestDuration,
  estimatedMinutes,
  paceMinutes,
  startPace,
  testMinutes,
  testTimeText,
  tickPace,
} from './selfTestTime.ts'

const es = (key: MessageKey, params?: Record<string, string | number>) =>
  translate('es', key, params)
const en = (key: MessageKey, params?: Record<string, string | number>) =>
  translate('en', key, params)

const MIN = 60_000

describe('estimatedMinutes', () => {
  test('50 frases a 12 s dan 10 minutos', () => {
    expect(estimatedMinutes()).toBe(10)
  })
})

describe('testTimeText', () => {
  test('sin datos del servidor usa la estimación aproximada', () => {
    expect(testTimeText(null, es)).toBe('Unos 10 min, aproximado')
    expect(testTimeText(null, en)).toBe('About 10 min, approximate')
  })

  test('con mediana usa el promedio y cuenta a las personas', () => {
    const duration: TestDuration = { medianMinutes: 12, n: 41 }
    expect(testTimeText(duration, es)).toBe(
      'Unos 12 min (promedio de 41 personas)',
    )
  })

  test('una muestra sin mediana (null) no se muestra: queda la estimación', () => {
    const duration: TestDuration = { medianMinutes: null, n: 7 }
    expect(testTimeText(duration, es)).toBe('Unos 10 min, aproximado')
  })
})

describe('testMinutes', () => {
  test('el promedio si existe, si no la estimación', () => {
    expect(testMinutes({ medianMinutes: 18, n: 30 })).toBe(18)
    expect(testMinutes(null)).toBe(10)
    expect(testMinutes({ medianMinutes: null, n: 3 })).toBe(10)
  })
})

describe('cronómetro del test', () => {
  test('suma el tiempo entre respuestas consecutivas', () => {
    let pace = startPace(false)
    pace = tickPace(pace, 0)
    pace = tickPace(pace, 2 * MIN)
    pace = tickPace(pace, 5 * MIN)
    expect(paceMinutes(pace)).toBe(5)
  })

  test('un silencio de más de cinco minutos no cuenta', () => {
    let pace = startPace(false)
    pace = tickPace(pace, 0)
    pace = tickPace(pace, 1 * MIN)
    pace = tickPace(pace, 1 * MIN + IDLE_GAP_MS + MIN) // una hora de pausa
    pace = tickPace(pace, 2 * MIN + IDLE_GAP_MS + MIN)
    expect(paceMinutes(pace)).toBe(2)
  })

  test('sin respuestas no hay minutos', () => {
    expect(paceMinutes(startPace(false))).toBeNull()
  })

  test('si había respuestas guardadas, el tiempo no está completo: no se informa', () => {
    let pace = startPace(true)
    pace = tickPace(pace, 0)
    pace = tickPace(pace, 10 * MIN)
    expect(paceMinutes(pace)).toBeNull()
  })

  test('el resultado queda entre 1 y 60 minutos', () => {
    let fast = startPace(false)
    fast = tickPace(fast, 0)
    fast = tickPace(fast, 3_000)
    expect(paceMinutes(fast)).toBe(1)

    let slow = startPace(false)
    slow = tickPace(slow, 0)
    slow = tickPace(slow, 5 * MIN)
    for (let i = 1; i <= 20; i++) slow = tickPace(slow, 5 * MIN + i * 5 * MIN)
    expect(paceMinutes(slow)).toBe(60)
  })
})
