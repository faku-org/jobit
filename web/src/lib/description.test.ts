import { describe, expect, test } from 'bun:test'
import {
  type Block,
  lawUrl,
  parseDescription,
  renderSpans,
} from './description.ts'
import { findMarks, findPerks, findProfileMatches } from './perks.ts'
import { EMPTY_PROFILE, type Profile } from './profile.ts'

const kinds = (blocks: Block[]) => blocks.map((block) => block.kind)

describe('parseDescription', () => {
  test('a shouted line with a colon is the heading of what follows', () => {
    const blocks = parseDescription('REQUISITOS:\n\n- Inglés\n- Excel')
    expect(kinds(blocks)).toEqual(['heading', 'list'])
    expect(blocks[0]).toEqual({ kind: 'heading', text: 'REQUISITOS' })
  })

  test('a question the next paragraph answers is a heading too', () => {
    const blocks = parseDescription(
      '¿Cuál será tu desafío?\n\nLiderar el equipo.',
    )
    expect(blocks[0]).toEqual({
      kind: 'heading',
      text: '¿Cuál será tu desafío?',
    })
  })

  test('a long shouted sentence is text, not a heading', () => {
    const long =
      'NIVEL DE CONOCIMIENTOS EQUIVALENTE A UN TITULO DE POSGRADO DOCUMENTADO'
    expect(kinds(parseDescription(long))).toEqual(['paragraph'])
  })

  test('a shouted list of areas stays a paragraph', () => {
    expect(
      kinds(parseDescription('EXTENSION, INVESTIGACION, ENSEÑANZA')),
    ).toEqual(['paragraph'])
  })

  test('dashes and numbers are both bullets, and they group', () => {
    const blocks = parseDescription('- uno\n- dos\n\n1. tres\n2. cuatro')
    expect(blocks).toEqual([
      { kind: 'list', items: ['uno', 'dos'] },
      { kind: 'list', items: ['tres', 'cuatro'] },
    ])
  })

  test('label and value pairs group into one block of fields', () => {
    const blocks = parseDescription(
      'Organismo: UdelaR\nVínculo: Presupuestado\nPlazo: 2 AÑOS',
    )
    expect(blocks).toEqual([
      {
        kind: 'fields',
        rows: [
          { label: 'Organismo', value: 'UdelaR' },
          { label: 'Vínculo', value: 'Presupuestado' },
          { label: 'Plazo', value: '2 AÑOS' },
        ],
      },
    ])
  })

  test('a url is not a label with a value', () => {
    const blocks = parseDescription(
      'https://www.concursos.udelar.edu.uy/index.php?id=1',
    )
    expect(kinds(blocks)).toEqual(['paragraph'])
  })

  test('a sentence carrying a clock time is not a field either', () => {
    const line = 'La modalidad de trabajo será de Lun a Vie de 10:00 a 18:00'
    expect(kinds(parseDescription(line))).toEqual(['paragraph'])
  })

  test('emoji the board dropped are removed, the heading survives', () => {
    expect(parseDescription('???? ¿Cuál será tu desafío?')).toEqual([
      { kind: 'heading', text: '¿Cuál será tu desafío?' },
    ])
    expect(parseDescription('- ???? Gestión de personal')).toEqual([
      { kind: 'list', items: ['Gestión de personal'] },
    ])
  })

  test('consecutive lines of prose join into one paragraph', () => {
    const blocks = parseDescription(
      'Somos una empresa\nque busca gente.\n\nOtro párrafo.',
    )
    expect(blocks).toEqual([
      { kind: 'paragraph', text: 'Somos una empresa que busca gente.' },
      { kind: 'paragraph', text: 'Otro párrafo.' },
    ])
  })

  test('a title-case section plus short sentences is a list', () => {
    const text = [
      'Requisitos',
      '',
      'Estudios administrativos (UTU o similares).',
      '',
      'Conocimientos de herramientas informáticas (paquete Office).',
      '',
      'Libreta de conducir categoría A.',
      '',
      'Responsabilidades',
      '',
      'Realizar llamadas telefónicas a clientes.',
      '',
      'Registrar gestiones en el sistema interno.',
    ].join('\n')
    const blocks = parseDescription(text)
    expect(kinds(blocks)).toEqual(['heading', 'list', 'heading', 'list'])
    expect(blocks[1]).toEqual({
      kind: 'list',
      items: [
        'Estudios administrativos (UTU o similares).',
        'Conocimientos de herramientas informáticas (paquete Office).',
        'Libreta de conducir categoría A.',
      ],
    })
  })

  test('a heading and one sentence stay a paragraph, not a one-item list', () => {
    const blocks = parseDescription(
      '¿Cuál será tu desafío?\n\nLiderar el equipo.',
    )
    expect(kinds(blocks)).toEqual(['heading', 'paragraph'])
  })

  test('las líneas gritadas se devuelven a oración', () => {
    const blocks = parseDescription(
      'NO SE RECIBIRÁN INSCRIPCIONES FUERA DEL PLAZO ESTABLECIDO BAJO NINGÚN CONCEPTO',
    )
    expect(blocks[0]).toEqual({
      kind: 'paragraph',
      text: 'No se recibirán inscripciones fuera del plazo establecido bajo ningún concepto',
    })
  })

  test('las siglas quedan en mayúsculas al bajar el tono', () => {
    expect(
      parseDescription(
        'SE REQUIERE TÍTULO DE UTU PARA EL CARGO DE ADMINISTRATIVO',
      )[0],
    ).toEqual({
      kind: 'paragraph',
      text: 'Se requiere título de UTU para el cargo de administrativo',
    })
  })

  test('teléfono, e-mail y link sueltos se juntan en una sección de contacto', () => {
    const text = [
      'Organismo: UdelaR',
      'Plazo: 2 AÑOS',
      'Teléfono: 1903 int 2318',
      '',
      'Requisitos',
      '',
      'https://www.concursos.udelar.edu.uy/index.php?id=1',
      '',
      'consultas@udelar.edu.uy',
    ].join('\n')
    const blocks = parseDescription(text)
    expect(blocks.find((block) => block.kind === 'contact')).toEqual({
      kind: 'contact',
      rows: [
        { label: 'Teléfono', value: '1903 int 2318' },
        {
          label: 'Web',
          value: 'https://www.concursos.udelar.edu.uy/index.php?id=1',
        },
        { label: 'Email', value: 'consultas@udelar.edu.uy' },
      ],
    })
  })

  test('un link suelto sin dato de contacto es parte del texto', () => {
    expect(kinds(parseDescription('https://acme.com/jobs'))).toEqual([
      'paragraph',
    ])
  })
})

describe('markdown liviano de las ofertas propias', () => {
  test('## Título es un título; la lista de abajo se arma sola', () => {
    const blocks = parseDescription(
      '## Sobre el puesto\nSomos un equipo chico.\n\n### Requisitos\n- Excel\n- Inglés',
    )
    expect(blocks).toEqual([
      { kind: 'heading', text: 'Sobre el puesto' },
      { kind: 'paragraph', text: 'Somos un equipo chico.' },
      { kind: 'heading', text: 'Requisitos' },
      { kind: 'list', items: ['Excel', 'Inglés'] },
    ])
  })

  test('los numerales de cierre y los dos puntos no sobran', () => {
    expect(parseDescription('## Beneficios: ##')).toEqual([
      { kind: 'heading', text: 'Beneficios' },
    ])
  })

  test('un numeral pegado o un hashtag no son un título', () => {
    expect(parseDescription('#1 en ventas del país')).toEqual([
      { kind: 'paragraph', text: '#1 en ventas del país' },
    ])
  })
})

describe('renderSpans', () => {
  test('markdown emphasis becomes a strong run', () => {
    expect(renderSpans('Buscamos *un analista* para el equipo')).toEqual([
      { kind: 'text', text: 'Buscamos ' },
      { kind: 'strong', text: 'un analista' },
      { kind: 'text', text: ' para el equipo' },
    ])
  })

  test('urls and e-mails become links', () => {
    const spans = renderSpans(
      'Escribí a rrhh@acme.com o entrá a https://acme.com/jobs',
    )
    expect(spans).toContainEqual({
      kind: 'link',
      text: 'rrhh@acme.com',
      href: 'mailto:rrhh@acme.com',
    })
    expect(spans).toContainEqual({
      kind: 'link',
      text: 'https://acme.com/jobs',
      href: 'https://acme.com/jobs',
    })
  })

  test('a highlight splits the plain text around it', () => {
    const text = 'Ofrecemos capacitación paga desde el primer día'
    const spans = renderSpans(text, findMarks(text, EMPTY_PROFILE))
    expect(spans.some((span) => span.kind === 'mark')).toBe(true)
    expect(spans.map((span) => span.text).join('')).toBe(text)
  })

  test('**negrita** es un solo tramo, sin asteriscos sueltos', () => {
    expect(renderSpans('Se valora **inglés** fluido')).toEqual([
      { kind: 'text', text: 'Se valora ' },
      { kind: 'strong', text: 'inglés' },
      { kind: 'text', text: ' fluido' },
    ])
  })

  test('un resaltado después de **negrita** cae donde corresponde', () => {
    const text = 'Es **clave** la capacitación paga'
    const spans = renderSpans(text, findMarks(text, EMPTY_PROFILE))
    const mark = spans.find((span) => span.kind === 'mark')
    expect(mark?.text).toBe('capacitación paga')
  })

  test('el HTML escrito a mano queda como texto, nunca como marcado', () => {
    const spans = renderSpans('<img src=x onerror=alert(1)> y <b>hola</b>')
    expect(spans.every((span) => span.kind === 'text')).toBe(true)
    expect(spans.map((span) => span.text).join('')).toBe(
      '<img src=x onerror=alert(1)> y <b>hola</b>',
    )
  })

  test('no run is ever lost, whatever the mix', () => {
    const text = 'Beneficios: *mutualista* y viáticos, escribí a rrhh@acme.com'
    const spans = renderSpans(text, findMarks(text, EMPTY_PROFILE))
    const rebuilt = spans
      .map((span) => (span.kind === 'strong' ? `*${span.text}*` : span.text))
      .join('')
    expect(rebuilt).toBe(text)
  })
})

const profile = (overrides: Partial<Profile> = {}): Profile => ({
  ...EMPTY_PROFILE,
  ...overrides,
})

describe('perks', () => {
  test('finds what the offer gives, by the words employers use', () => {
    const found = findPerks(
      'Contrato efectivo, mutualista y posibilidades de crecimiento laboral',
    )
    expect(found.map((perk) => perk.id).sort()).toEqual([
      'crecimiento',
      'efectivo',
      'salud',
    ])
  })

  test('an offer that promises nothing lists nothing', () => {
    expect(findPerks('Se busca personal con experiencia en el rubro.')).toEqual(
      [],
    )
  })

  test('accents in the text do not hide a perk', () => {
    expect(findPerks('Brindamos capacitación').map((p) => p.id)).toEqual([
      'capacitacion',
    ])
  })
})

describe('profile matches', () => {
  const mine = profile({
    courses: ['ingles-avanzado', 'libreta-b'],
    degrees: ['contador-publico'],
  })

  test('names back what the offer asks for and the person has', () => {
    const text =
      'Se requiere inglés avanzado, libreta de conducir y ser Contador Público.'
    expect(findProfileMatches(text, mine).sort()).toEqual([
      'Contador Público',
      'Inglés avanzado (C1-C2)',
      'Libreta de conducir B (auto)',
    ])
  })

  test('says nothing about what the person did not claim', () => {
    expect(findProfileMatches('Se requiere portugués fluido.', mine)).toEqual(
      [],
    )
  })

  test("a search alias is not evidence: 'sistemas' is not a licenciatura", () => {
    const graduate = profile({ degrees: ['lic-informatica'] })
    expect(
      findProfileMatches('Mantenimiento de sistemas de riego', graduate),
    ).toEqual([])
  })
})

describe('findMarks', () => {
  test('offsets land on the original text, accents and all', () => {
    const text = 'Damos capacitación y una excelente mutualista'
    for (const mark of findMarks(text, EMPTY_PROFILE)) {
      expect(text.slice(mark.start, mark.end).length).toBeGreaterThan(0)
    }
    expect(
      findMarks(text, EMPTY_PROFILE).map((m) => text.slice(m.start, m.end)),
    ).toEqual(['capacitación', 'mutualista'])
  })

  test('marks never overlap, so they cannot nest when rendered', () => {
    const text = 'capacitación paga y capacitación continua, con mutualista'
    const marks = findMarks(text, EMPTY_PROFILE)
    for (let index = 1; index < marks.length; index++) {
      expect(marks[index]?.start ?? 0).toBeGreaterThanOrEqual(
        marks[index - 1]?.end ?? 0,
      )
    }
  })
})

describe('leyes', () => {
  const text =
    'Designado (Artículo 5 de la Ley N°19.996 de 3 de noviembre de 2021) en el cargo.'

  test('una ley con su fecha enlaza a su texto en IMPO', () => {
    const link = renderSpans(text).find((span) => span.kind === 'link')
    expect(link).toEqual({
      kind: 'link',
      text: 'Ley N°19.996 de 3 de noviembre de 2021',
      href: 'https://www.impo.com.uy/bases/leyes/19996-2021',
    })
  })

  test('el texto de alrededor queda igual', () => {
    const joined = renderSpans(text)
      .map((span) => span.text)
      .join('')
    expect(joined).toBe(text)
  })

  test('sin año no hay enlace', () => {
    expect(
      renderSpans('según la Ley N°19.121 art. 8').some(
        (span) => span.kind === 'link',
      ),
    ).toBe(false)
    expect(lawUrl('Ley 19.121')).toBeNull()
  })
})

describe('texto largo de las convocatorias', () => {
  const LONG =
    'Tal como establece el Estatuto en el artículo 13, inciso c) para este grado se requiere idoneidad moral y capacidad probada que corresponda al nivel de conocimientos, de acuerdo a los requerimientos del cargo. Se distingue de los grados precedentes en que el desempeño del cargo implica el ejercicio autónomo de las funciones establecidas en los artículos 1° y 2° de este Estatuto. Se le puede encomendar la orientación de otros docentes.'

  test('un párrafo largo se corta por oración', () => {
    const blocks = parseDescription(LONG)
    const paragraphs = blocks.filter((block) => block.kind === 'paragraph')
    expect(paragraphs.length).toBeGreaterThan(1)
    expect(paragraphs[0]?.text.endsWith('requerimientos del cargo.')).toBe(true)
  })

  test('una línea con ":" y líneas cortas sin punto es una lista', () => {
    const blocks = parseDescription(
      'Podrán descargar la siguiente documentación:\nBases del llamado\nCartelera del llamado\nFormulario',
    )
    const list = blocks.find((block) => block.kind === 'list')
    expect(list?.kind === 'list' && list.items).toEqual([
      'Bases del llamado',
      'Cartelera del llamado',
      'Formulario',
    ])
  })

  test('las líneas repetidas salen una sola vez', () => {
    const blocks = parseDescription(
      'Facultad de Artes\n\nDe lunes a viernes\n\nFacultad de Artes\n\nDe lunes a viernes',
    )
    expect(JSON.stringify(blocks).match(/Facultad de Artes/g)?.length).toBe(1)
  })

  test('un enlace entre paréntesis no arrastra el paréntesis', () => {
    const spans = renderSpans(
      'Más datos (https://www.concursos.udelar.edu.uy/) acá',
    )
    const link = spans.find((span) => span.kind === 'link')
    expect(link?.kind === 'link' && link.href).toBe(
      'https://www.concursos.udelar.edu.uy/',
    )
  })
})
