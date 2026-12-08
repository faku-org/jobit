import { describe, expect, test } from 'bun:test'
import { cleanLabel, describeClient } from './device.ts'

const from = (agent: string, country?: string) =>
  describeClient(
    new Headers({
      'user-agent': agent,
      ...(country ? { 'cf-ipcountry': country } : {}),
    }),
  )

describe('describeClient', () => {
  test('Chrome en Windows', () => {
    expect(
      from(
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36',
        'UY',
      ),
    ).toEqual({ browser: 'Chrome', os: 'Windows', country: 'UY' })
  })

  test('Edge y Opera no se confunden con Chrome', () => {
    const edge = from(
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36 Edg/130.0.0.0',
    )
    const opera = from(
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36 OPR/115.0.0.0',
    )
    expect(edge.browser).toBe('Edge')
    expect(opera.browser).toBe('Opera')
  })

  test('Safari en iPhone y Chrome en iPhone', () => {
    const safari = from(
      'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1',
    )
    const chrome = from(
      'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/130.0.0.0 Mobile/15E148 Safari/604.1',
    )
    expect(safari).toMatchObject({ browser: 'Safari', os: 'iPhone' })
    expect(chrome).toMatchObject({ browser: 'Chrome', os: 'iPhone' })
  })

  test('Android no se lee como Linux', () => {
    expect(
      from(
        'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36',
      ),
    ).toMatchObject({ browser: 'Chrome', os: 'Android' })
  })

  test('Firefox en Linux', () => {
    expect(
      from(
        'Mozilla/5.0 (X11; Linux x86_64; rv:132.0) Gecko/20100101 Firefox/132.0',
      ),
    ).toMatchObject({ browser: 'Firefox', os: 'Linux' })
  })

  test('lo que no se reconoce queda vacío, no inventado', () => {
    expect(from('curl/8.0')).toEqual({ browser: '', os: '', country: '' })
    expect(describeClient(new Headers())).toEqual({
      browser: '',
      os: '',
      country: '',
    })
  })

  test('el país solo cuenta si es un código real', () => {
    expect(from('', 'ar').country).toBe('AR')
    expect(from('', 'XX').country).toBe('')
    expect(from('', 'T1').country).toBe('')
    expect(from('', 'Uruguay').country).toBe('')
  })
})

describe('cleanLabel', () => {
  test('colapsa espacios y recorta', () => {
    expect(cleanLabel('  Mi   celu  ')).toBe('Mi celu')
    expect(cleanLabel('x'.repeat(100))).toHaveLength(40)
  })
})
