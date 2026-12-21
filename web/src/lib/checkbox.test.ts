import { describe, expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

/**
 * Casillas (#307): todos los checkboxes nativos de la app comparten el dibujo
 * animado de `index.css`. La prueba cuida las piezas que no se pueden ver en
 * un render de SSR: el tick propio, la transición corta, los estados checked y
 * disabled, y que «Reducir movimiento» (sistema o Preferencias) lo deje quieto.
 */
const css = readFileSync(join(import.meta.dir, '..', 'index.css'), 'utf8')

const block = (source: string, start: number): string => {
  const open = source.indexOf('{', start)
  if (open === -1) return ''
  let depth = 0
  for (let index = open; index < source.length; index += 1) {
    if (source[index] === '{') depth += 1
    else if (source[index] === '}') {
      depth -= 1
      if (depth === 0) return source.slice(open + 1, index)
    }
  }
  return ''
}

const rule = (selector: string): string => {
  const at = css.indexOf(selector)
  return at === -1 ? '' : block(css, at)
}

describe('checkbox animado compartido', () => {
  test('pinta sobre el input nativo para conservar label, checked y onChange', () => {
    const base = rule("input[type='checkbox'] {")
    expect(base).toContain('appearance: none')
    expect(base).toContain('cursor: pointer')
    expect(base).toMatch(/background-color\s+120ms\s+ease-out/)
    expect(base).toMatch(/border-color\s+120ms\s+ease-out/)
  })

  test('el tick es propio, visible en ambos temas y solo aparece marcado', () => {
    const unchecked = rule("input[type='checkbox']::after")
    expect(unchecked).toContain('border-right: 2px solid var(--color-surface)')
    expect(unchecked).toContain('border-bottom: 2px solid var(--color-surface)')
    expect(unchecked).toMatch(/opacity:\s*0/)
    expect(unchecked).toMatch(/scale\(0\.4\)/)
    expect(unchecked).toMatch(/opacity\s+120ms\s+ease-out/)
    expect(unchecked).toMatch(/transform\s+120ms\s+ease-out/)

    const checked = rule("input[type='checkbox']:checked {")
    expect(checked).toContain('border-color: var(--color-brand)')
    expect(checked).toContain('background-color: var(--color-brand)')

    const checkedTick = rule("input[type='checkbox']:checked::after")
    expect(checkedTick).toMatch(/opacity:\s*1/)
    expect(checkedTick).toMatch(/scale\(1\)/)
  })

  test('deshabilitado no parece clickeable', () => {
    const disabled = rule("input[type='checkbox']:disabled")
    expect(disabled).toContain('cursor: not-allowed')
    expect(disabled).toMatch(/opacity:\s*0\.5/)
  })

  test('respeta prefers-reduced-motion y data-motion="reduce"', () => {
    const reduceAt = css.indexOf('@media (prefers-reduced-motion: reduce)')
    const reduce = block(css, reduceAt)
    expect(reduce).toMatch(
      /input\[type='checkbox'\],\s*input\[type='checkbox'\]::after\s*\{\s*transition:\s*none;/,
    )

    const dataMotionAt = css.indexOf("[data-motion='reduce'] *,")
    const dataMotion = block(css, dataMotionAt)
    expect(dataMotion).toContain('transition-duration: 0.01ms !important')
  })
})
