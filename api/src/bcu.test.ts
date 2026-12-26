import { describe, expect, test } from 'bun:test'
import { createRatesReader, parseRates, ratesEnvelope } from './bcu.ts'

const dato = (date: string, code: number, value: string): string =>
  `<datoscotizaciones.dato xmlns="Cotiza"><Fecha>${date}</Fecha><Moneda>${code}</Moneda><Nombre>X</Nombre><CodigoISO>X</CodigoISO><TCC>${value}</TCC><TCV>${value}</TCV></datoscotizaciones.dato>`

const XML = [
  dato('2026-12-18', 2225, '41.524000'),
  dato('2026-12-21', 2225, '41.413000'),
  dato('2026-12-18', 1111, '44.500000'),
  dato('2026-12-21', 9800, '6.739500'),
  dato('2026-12-21', 9999, '1.000000'),
  dato('2026-12-21', 1000, '0.000000'),
].join('')

const NOW = Date.parse('2026-12-21T15:00:00Z')

describe('cotizaciones del BCU', () => {
  test('toma la última de cada moneda y descarta lo que no sirve', () => {
    expect(parseRates(XML)).toEqual([
      { id: 'USD', value: 41.413, date: '2026-12-21' },
      { id: 'EUR', value: 44.5, date: '2026-12-18' },
      { id: 'UI', value: 6.7395, date: '2026-12-21' },
    ])
    expect(parseRates('<html>mantenimiento</html>')).toEqual([])
  })

  test('pide un rango con el día de Uruguay', () => {
    const body = ratesEnvelope(Date.parse('2026-12-22T01:00:00Z'))
    expect(body).toContain('<cot:FechaDesde>2026-12-11</cot:FechaDesde>')
    expect(body).toContain('<cot:FechaHasta>2026-12-21</cot:FechaHasta>')
  })

  test('un solo pedido por hora, aunque lleguen varios a la vez', async () => {
    let calls = 0
    let now = NOW
    const read = createRatesReader(
      async () => {
        calls += 1
        return new Response(XML)
      },
      () => now,
    )
    await Promise.all([read(), read(), read()])
    await read()
    expect(calls).toBe(1)
    now += 3_600_000
    await read()
    expect(calls).toBe(2)
  })

  test('si falla, sigue con lo último y no insiste enseguida', async () => {
    let calls = 0
    let up = true
    let now = NOW
    const read = createRatesReader(
      async () => {
        calls += 1
        return up ? new Response(XML) : new Response('', { status: 500 })
      },
      () => now,
    )
    await read()
    up = false
    now += 3_600_000
    const stale = await read()
    expect(stale.ok && stale.value.rates[0]?.value).toBe(41.413)
    await read()
    expect(calls).toBe(2)
  })

  test('known no espera al BCU y trae lo pedido la próxima vez', async () => {
    const read = createRatesReader(
      async () => new Response(XML),
      () => NOW,
    )
    expect(read.known()).toEqual([])
    await read()
    expect(read.known()[0]?.value).toBe(41.413)
  })

  test('sin nada para mostrar lo dice, no inventa un valor', async () => {
    const read = createRatesReader(async () => {
      throw new Error('sin red')
    })
    expect((await read()).ok).toBe(false)
  })
})
