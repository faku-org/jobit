import { describe, expect, test } from 'bun:test'
import { factsOf, groupByText, offersOf, reportOf } from './role-facts.ts'
import { ROLES, type Role } from './roles.ts'
import type { Job } from './types.ts'

const job = (overrides: Partial<Job>): Job =>
  ({
    id: 'x',
    source: 'buscojobs',
    source_id: '1',
    title: 'Cajero/a',
    company: 'Acme',
    department: 'Montevideo',
    city: null,
    salary: null,
    schedule: null,
    description: '',
    requirements: null,
    apply_url: 'https://x.test/1',
    duplicates: [],
    ...overrides,
  }) as Job

const role = (slug: string): Role => {
  const found = ROLES.find((known) => known.slug === slug)
  if (!found) throw new Error(slug)
  return found
}

const read = (description: string, title = 'Cajero/a') =>
  factsOf(job({ title, description }))

describe('experiencia', () => {
  test('un requisito manda sobre una valoración', () => {
    const { experience } = read(`Será valorado contar con experiencia.
Requisitos:
- Experiencia previa de 6 meses`)
    expect(experience).toBe('required')
  })

  test('lo que cuelga de "se valorará" solo se valora', () => {
    const { experience } = read(`Se valorará:
- Experiencia en caja.`)
    expect(experience).toBe('valued')
  })

  test('el título también la pide', () => {
    const { experience } = read('Manejo de caja.', 'Cajera con experiencia')
    expect(experience).toBe('required')
  })

  test('decir que no hace falta no es pedirla', () => {
    const denied = read('No es necesario contar con experiencia.')
    expect(denied.experience).toBe('none')
    const first = read('Ideal para tu primer empleo.')
    expect(first.experience).toBe('none')
  })

  test('la experiencia del cliente no es un requisito', () => {
    const { experience } = read(`Cuidamos cada experiencia de compra.
Tareas:
- Acompañar a los clientes durante su experiencia en tienda.`)
    expect(experience).toBe('unstated')
  })

  test('el formulario de Computrabajo cuenta solo si trae un número', () => {
    const form = 'Manejo de caja.-Requerimientos- Educación mínima: Primaria'
    const blank = read(`${form}\naños de experiencia`)
    expect(blank.experience).toBe('unstated')
    const filled = read(`${form}\n2 años de experiencia`)
    expect(filled.experience).toBe('required')
  })
})

describe('estudios', () => {
  test('el texto manda sobre el formulario', () => {
    const { education } = read(`Requisitos:
- Ciclo básico completo.
-Requerimientos- Educación mínima: Educación Básica Primaria`)
    expect(education).toBe('basico')
  })

  test('las universidades de los beneficios no son un requisito', () => {
    const { education } = read(`Beneficios
- Bonificación en carreras universitarias.`)
    expect(education).toBeNull()
  })
})

describe('condiciones y tareas', () => {
  test('las condiciones se leen también en lo que se ofrece', () => {
    const { conditions } = read(`Te ofrecemos:
- Horarios rotativos, de lunes a domingo.
Requisitos:
- Carné de salud vigente`)
    expect(conditions).toEqual(['salud', 'rotativo', 'finde'])
  })

  test('estar disponible para rotar no es disponibilidad total', () => {
    const { conditions } = read('Disponibilidad para trabajar fines de semana.')
    expect(conditions).toEqual(['finde'])
  })

  test('las tareas no salen de los beneficios', () => {
    const { tasks } = read(`Tareas:
- Atención de caja.
- Reposición de mercadería.
Beneficios
- Descuentos en ventas y tarjeta de débito.`)
    expect(tasks).toEqual(['caja', 'reposicion'])
  })

  test('"salón de ventas" es un lugar, no una tarea', () => {
    expect(read('Orden del salón de ventas.').tasks).toEqual(['orden'])
  })
})

describe('ofertas de un puesto', () => {
  test('un título con dos puestos cuenta para los dos', () => {
    const jobs = [job({ title: 'Vendedor/Cajero' })]
    expect(offersOf(jobs, role('cajero'))).toHaveLength(1)
    expect(offersOf(jobs, role('vendedor'))).toHaveLength(1)
  })

  test('"caja" en el título es de cajero', () => {
    const jobs = [
      job({ title: 'Auxiliar de caja' }),
      job({ title: 'Encajador' }),
    ]
    expect(offersOf(jobs, role('cajero'))).toHaveLength(1)
  })
})

describe('textos repetidos', () => {
  const template = (city: string) => `Buscamos personal para ${city}.
Requisitos:
- Experiencia en manejo de caja y reposición.
- Carné de salud vigente.
- Disponibilidad horaria.
- Residir en ${city} o zonas aledañas.`

  const jobs = [
    job({
      id: '1',
      department: 'Salto',
      description: template('Salto'),
    }),
    job({
      id: '2',
      department: 'Artigas',
      description: template('Artigas'),
    }),
    job({
      id: '3',
      description: 'Panadería busca cajera para la tarde, sin experiencia.',
    }),
    job({ id: '4', description: '' }),
  ]

  test('el mismo molde en otra ciudad es un solo texto', () => {
    const sizes = groupByText(jobs.slice(0, 3)).map((group) => group.length)
    expect(sizes).toEqual([2, 1])
  })

  test('los títulos de la lista no cuentan como frases', () => {
    const tasks = `¿Cuáles serán tus desafíos?
Principales responsabilidades
- Manejo de caja.
- Tareas de limpieza`
    const companies = ['farmacia', 'ferretería', 'librería'].map((shop) =>
      job({ description: `Somos una ${shop} de barrio.\n${tasks}` }),
    )
    const { phrases, texts } = reportOf(companies, role('cajero'))
    expect(texts).toBe(3)
    expect(phrases).toEqual([
      { label: 'manejo de caja', texts: 3 },
      { label: 'tareas de limpieza', texts: 3 },
    ])
  })

  test('el informe da el total detrás de cada conteo', () => {
    const report = reportOf(jobs, role('cajero'))
    expect(report).toMatchObject({ found: 4, offers: 3, texts: 2 })
    expect(report.experience[0]).toMatchObject({ offers: 2, texts: 1 })
    expect(report.pay.summary).toBeNull()
  })
})
