import { expect, test } from 'bun:test'
import { TERMS_VERSION } from './legal.ts'

const MONTHS = [
  'enero',
  'febrero',
  'marzo',
  'abril',
  'mayo',
  'junio',
  'julio',
  'agosto',
  'septiembre',
  'octubre',
  'noviembre',
  'diciembre',
]

test.each(['terminos', 'privacidad'])(
  'la versión que se acepta es la de %s.html',
  async (page) => {
    const html = await Bun.file(
      `${import.meta.dir}/../../web/${page}.html`,
    ).text()
    const [, day, month, year] =
      /Última actualización: (\d+) de (\p{L}+) de (\d{4})/u.exec(html) ?? []
    const number = MONTHS.indexOf(month ?? '') + 1
    expect(
      `${year}-${String(number).padStart(2, '0')}-${day?.padStart(2, '0')}`,
    ).toBe(TERMS_VERSION)
  },
)
