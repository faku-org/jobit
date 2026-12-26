import { describe, expect, test } from 'bun:test'
import {
  type ElementLike,
  type FeedbackAction,
  buildFeedbackContext,
  cleanLabel,
  fieldLabelOfElement,
  isSensitiveField,
  labelOfElement,
  pushAction,
} from './feedbackContext.ts'

function fake(
  overrides: Partial<ElementLike> & { attrs?: Record<string, string> },
): ElementLike {
  const { attrs = {}, ...rest } = overrides
  return {
    tagName: 'BUTTON',
    textContent: '',
    getAttribute: (name: string) => attrs[name] ?? null,
    closest: () => null,
    ...rest,
  }
}

describe('labelOfElement', () => {
  test('prefiere aria-label sobre el texto visible', () => {
    expect(
      labelOfElement(
        fake({ attrs: { 'aria-label': 'Cerrar panel' }, textContent: 'X' }),
      ),
    ).toBe('Cerrar panel')
  })

  test('usa el texto visible colapsando espacios y recortando a 60', () => {
    const long = `  hola\n\t mundo ${'x'.repeat(80)}  `
    expect(labelOfElement(fake({ textContent: long }))).toBe(
      long.trim().replace(/\s+/g, ' ').slice(0, 60),
    )
  })

  test('sin texto usa title/name y al final el tag', () => {
    expect(labelOfElement(fake({ title: 'Guardar' }))).toBe('Guardar')
    expect(labelOfElement(fake({ name: 'buscar' }))).toBe('buscar')
    expect(labelOfElement(fake({ tagName: 'SUMMARY' }))).toBe('summary')
  })

  test('null devuelve vacío', () => {
    expect(labelOfElement(null)).toBe('')
    expect(labelOfElement(undefined)).toBe('')
  })
})

describe('fieldLabelOfElement', () => {
  test('usa la etiqueta contenedora y nunca un valor', () => {
    const el = fake({
      tagName: 'INPUT',
      closest: () => fake({ tagName: 'LABEL', textContent: 'Correo' }),
    })
    expect(fieldLabelOfElement(el)).toBe('Correo')
  })

  test('sin label usa placeholder y luego name', () => {
    expect(
      fieldLabelOfElement(fake({ tagName: 'INPUT', placeholder: 'Tu nombre' })),
    ).toBe('Tu nombre')
    expect(
      fieldLabelOfElement(fake({ tagName: 'SELECT', name: 'rubro' })),
    ).toBe('rubro')
  })
})

describe('isSensitiveField', () => {
  test('detecta password por tipo y por autocomplete', () => {
    expect(isSensitiveField(fake({ attrs: { type: 'password' } }))).toBe(true)
    expect(
      isSensitiveField(fake({ attrs: { autocomplete: 'new-password' } })),
    ).toBe(true)
    expect(isSensitiveField(fake({ attrs: { type: 'text' } }))).toBe(false)
    expect(isSensitiveField(null)).toBe(false)
  })
})

describe('pushAction', () => {
  const at = (seconds: number) =>
    new Date(Date.UTC(2026, 0, 1, 12, 0, seconds)).toISOString()
  const action = (overrides: Partial<FeedbackAction>): FeedbackAction => ({
    at: at(0),
    kind: 'click',
    label: 'Guardar',
    path: '/ofertas',
    ...overrides,
  })

  test('agrega y recorta a las últimas 12', () => {
    const buffer: FeedbackAction[] = []
    for (let i = 0; i < 15; i++)
      pushAction(buffer, action({ at: at(i * 10), label: `Acción ${i}` }))
    expect(buffer).toHaveLength(12)
    expect(buffer[0]?.label).toBe('Acción 3')
    expect(buffer[11]?.label).toBe('Acción 14')
  })

  test('descarta el duplicado idéntico dentro de 500 ms', () => {
    const buffer: FeedbackAction[] = []
    pushAction(buffer, action({ at: at(0) }))
    pushAction(
      buffer,
      action({ at: new Date(Date.parse(at(0)) + 200).toISOString() }),
    )
    expect(buffer).toHaveLength(1)
    pushAction(
      buffer,
      action({ at: new Date(Date.parse(at(0)) + 800).toISOString() }),
    )
    expect(buffer).toHaveLength(2)
  })

  test('no descarta si cambia label, kind o path', () => {
    const buffer: FeedbackAction[] = []
    pushAction(buffer, action({ at: at(0) }))
    pushAction(buffer, action({ at: at(0), label: 'Cancelar' }))
    pushAction(buffer, action({ at: at(0), kind: 'change' }))
    pushAction(buffer, action({ at: at(0), path: '/otra' }))
    expect(buffer).toHaveLength(4)
  })
})

describe('buildFeedbackContext', () => {
  test('arma título recortado, viewport, scroll y copia de acciones', () => {
    const actions: FeedbackAction[] = [
      { at: '2026-01-01T12:00:00.000Z', kind: 'click', label: 'Buscar' },
    ]
    const context = buildFeedbackContext(actions, {
      title: ` ${'T'.repeat(200)} `,
      viewport: { width: 390, height: 844 },
      scroll: { x: 0, y: 120 },
    })
    expect(context.title).toHaveLength(160)
    expect(context.viewport).toEqual({ width: 390, height: 844 })
    expect(context.scroll).toEqual({ x: 0, y: 120 })
    expect(context.actions).toEqual(actions)
    expect(context.actions).not.toBe(actions)
  })

  test('sin entorno omite los campos opcionales y deja las acciones', () => {
    const context = buildFeedbackContext([], {})
    expect(context).toEqual({ actions: [] })
  })
})

describe('cleanLabel', () => {
  test('colapsa espacios y recorta', () => {
    expect(cleanLabel('  a   b\n c ')).toBe('a b c')
    expect(cleanLabel('x'.repeat(70))).toHaveLength(60)
    expect(cleanLabel(null)).toBe('')
  })
})
