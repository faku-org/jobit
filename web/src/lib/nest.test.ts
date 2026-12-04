import { describe, expect, test } from 'bun:test'

import { innerRadius, nest } from './nest'

describe('innerRadius', () => {
  test('resta padding y borde al radio externo', () => {
    expect(innerRadius('1rem', 2, 1)).toBe(
      'max(0px, calc(1rem - var(--spacing) * 2 - 1px))',
    )
  })

  test('sin borde resta 0', () => {
    expect(innerRadius('1rem', 3)).toBe(
      'max(0px, calc(1rem - var(--spacing) * 3 - 0px))',
    )
  })
})

describe('piso', () => {
  test('el piso reemplaza al 0 del max', () => {
    expect(innerRadius('1rem', 2.5, 1, 'xl')).toBe(
      'max(var(--radius-xl, 0.75rem), calc(1rem - var(--spacing) * 2.5 - 1px))',
    )
  })
})

describe('nest', () => {
  test('devuelve radio y padding del contenedor', () => {
    expect(nest('2xl', 4).className).toBe('rounded-2xl p-4')
  })

  test('publica --r-in con el token del radio', () => {
    const { style, inner } = nest('xl', 2, 1)
    expect(inner).toBe(
      'max(0px, calc(var(--radius-xl, 0.75rem) - var(--spacing) * 2 - 1px))',
    )
    expect(style as Record<string, string>).toEqual({ '--r-in': inner })
  })

  test('anidado: toma el inner del padre como radio, sin referencia circular', () => {
    const card = nest('2xl', 4, 1)
    const box = nest(card.inner, 2)

    expect(box.className).toBe('p-2')
    expect(box.style as Record<string, string>).toEqual({
      borderRadius: card.inner,
      '--r-in': `max(0px, calc(${card.inner} - var(--spacing) * 2 - 0px))`,
    })
    expect(box.inner).not.toContain('var(--r-in)')
  })
})
