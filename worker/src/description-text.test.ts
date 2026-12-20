import { describe, expect, test } from 'bun:test'
import {
  cleanLostSymbols,
  normalizeDescription,
  sentences,
  splitParagraph,
} from './description-text.ts'

const LONG =
  'Tal como establece el Estatuto en el artículo 13, inciso c) para este grado se requiere idoneidad moral y capacidad probada que corresponda al nivel de conocimientos, de acuerdo a los requerimientos del cargo. Se distingue de los grados precedentes en que el desempeño del cargo implica el ejercicio autónomo de las funciones establecidas en los artículos 1° y 2° de este Estatuto. Se le puede encomendar la orientación de otros docentes.'

describe('sentences', () => {
  test('no corta en abreviaturas, iniciales, numerales ni decimales', () => {
    expect(
      sentences('Ver el art. 5 de la ley. Luego Prof. Pérez firma.'),
    ).toEqual(['Ver el art. 5 de la ley.', 'Luego Prof. Pérez firma.'])
    expect(
      sentences('Atiende J. Pérez los lunes. Horario de 11.00 a 15.00 h.'),
    ).toEqual(['Atiende J. Pérez los lunes.', 'Horario de 11.00 a 15.00 h.'])
    expect(sentences('1. PERFIL DEL CARGO. Texto aparte.')).toEqual([
      '1. PERFIL DEL CARGO.',
      'Texto aparte.',
    ])
    expect(
      sentences('Resolución Nº 6 del consejo. Fecha 20.10.2026. Se aprueba.'),
    ).toEqual([
      'Resolución Nº 6 del consejo.',
      'Fecha 20.10.2026.',
      'Se aprueba.',
    ])
  })
})

describe('splitParagraph', () => {
  test('un párrafo corto queda igual', () => {
    expect(splitParagraph('Una oración. Otra más.')).toEqual([
      'Una oración. Otra más.',
    ])
  })

  test('corta el largo en un límite de oración', () => {
    const parts = splitParagraph(LONG)
    expect(parts.length).toBeGreaterThan(1)
    expect(parts[0]?.endsWith('requerimientos del cargo.')).toBe(true)
    expect(parts[1]?.startsWith('Se distingue de los grados')).toBe(true)
    expect(parts.join(' ')).toBe(LONG)
  })
})

describe('normalizeDescription', () => {
  test('una línea con ":" seguida de líneas cortas es una lista', () => {
    const { text } = normalizeDescription(
      'Podrán descargar la siguiente documentación:\nBases del llamado\nCartelera del llamado\nFormulario\nResolución nro. 6 de fecha 20.10.2026.',
    )
    expect(text).toContain(
      '- Bases del llamado\n- Cartelera del llamado\n- Formulario',
    )
    expect(text).toContain('\nResolución nro. 6 de fecha 20.10.2026.')
    expect(text).not.toContain('- Resolución')
  })

  test('una sola línea corta después de ":" no es lista', () => {
    expect(normalizeDescription('Se pide:\nInglés').text).toBe(
      'Se pide:\nInglés',
    )
  })

  test('saca las líneas que repiten una anterior', () => {
    const { text } = normalizeDescription(
      'Facultad de Artes\nDe Lunes a Viernes de 11.00 a 15.00 h\n\nFacultad de Artes\nDe Lunes a Viernes de 11.00 a 15.00 h\n\nFin del texto.',
    )
    expect(text.match(/Facultad de Artes/g)?.length).toBe(1)
    expect(text.match(/Lunes a Viernes/g)?.length).toBe(1)
    expect(text).toContain('Fin del texto.')
  })

  test('el lugar y el horario salen aparte, con el nombre del sitio', () => {
    const out = normalizeDescription(
      'Detalle.\n\nFacultad de Artes\nDirección: 18 de julio 1772 Planta Baja\nDe Lunes a Viernes de 11.00 a 15.00 h\n\nFacultad de Artes\nDirección: 18 de julio 1772 Planta Baja\nDe Lunes a Viernes de 11.00 a 15.00 h',
      { extractPlace: true },
    )
    expect(out.place).toBe('Facultad de Artes, 18 de julio 1772 Planta Baja')
    expect(out.hours).toBe('De Lunes a Viernes de 11.00 a 15.00 h')
    expect(out.text).toBe('Detalle.')
  })

  test('un "Dirección" suelto toma el valor de la línea siguiente', () => {
    const out = normalizeDescription('Dirección\nGarzón 456\n\nTexto.', {
      extractPlace: true,
    })
    expect(out.place).toBe('Garzón 456')
    expect(out.text).toBe('Texto.')
  })

  test('sin extractPlace deja el lugar en el texto', () => {
    const out = normalizeDescription('Dirección: Garzón 456')
    expect(out.place).toBeNull()
    expect(out.text).toContain('Garzón 456')
  })

  test('un título gritado con su texto pegado se parte y el texto largo se corta', () => {
    const { text } = normalizeDescription(`1. PERFIL DEL CARGO: ${LONG}`)
    expect(text.startsWith('## Perfil del cargo\n\nTal como establece')).toBe(
      true,
    )
    expect(text).toContain(
      'requerimientos del cargo.\n\nSe distingue de los grados',
    )
  })
})

describe('cleanLostSymbols', () => {
  test('saca las corridas de "?" con sus espacios de los casos reales', () => {
    expect(cleanLostSymbols('???? Ofrecemos:')).toBe('Ofrecemos:')
    expect(cleanLostSymbols('cosmética??')).toBe('cosmética')
    expect(cleanLostSymbols('¡Buscamos veterinario/a! ????')).toBe(
      '¡Buscamos veterinario/a!',
    )
    expect(cleanLostSymbols('????? Somos una Proveeduría Marítima con')).toBe(
      'Somos una Proveeduría Marítima con',
    )
    expect(cleanLostSymbols('?? Escribana')).toBe('Escribana')
  })

  test('conserva un "?" suelto y las preguntas con "¿...?"', () => {
    expect(cleanLostSymbols('¿Te apasionan las ventas?')).toBe(
      '¿Te apasionan las ventas?',
    )
    expect(cleanLostSymbols('¿Buscás trabajo? Postulate.')).toBe(
      '¿Buscás trabajo? Postulate.',
    )
    expect(cleanLostSymbols('Pregunta?')).toBe('Pregunta?')
  })

  test('en normalizeDescription limpia por línea y no rompe títulos ni listas', () => {
    const { text } = normalizeDescription(
      '???? Ofrecemos:\n???? Excelentes comisiones\n???? Buen ambiente laboral\n\ncosmética??\n¡Buscamos veterinario/a! ????\n?? Escribana\n¿Te apasionan las ventas?',
    )
    expect(text).toContain(
      'Ofrecemos:\n- Excelentes comisiones\n- Buen ambiente laboral',
    )
    expect(text).toContain('cosmética')
    expect(text).toContain('¡Buscamos veterinario/a!')
    expect(text).toContain('Escribana')
    expect(text).toContain('¿Te apasionan las ventas?')
    expect(text).not.toContain('??')
  })
})
