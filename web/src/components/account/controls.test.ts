import { describe, expect, test } from 'bun:test'
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import {
  accountDangerClass,
  accountFieldClass,
  accountPrimaryClass,
  accountQuietClass,
} from './controls.ts'

/**
 * Los controles de cuenta piden sus colores a los tonos `onpanel` (blanco en la
 * isla oscura). Sobre una superficie clara solo se leen si un ancestro lleva
 * `.on-card`, que los remapea a tinta. El diálogo va en un portal y no hereda
 * el scope de la sección, así que tiene que ponerlo él.
 */
const dir = import.meta.dir
const source = (name: string) => readFileSync(join(dir, name), 'utf8')

describe('controles de cuenta', () => {
  test('el campo y el botón discreto usan los tonos onpanel (no tinta fija)', () => {
    expect(accountFieldClass).toContain('onpanel')
    expect(accountQuietClass).toContain('onpanel')
  })

  test('el primario y el de peligro no dependen del scope', () => {
    expect(accountPrimaryClass).not.toContain('onpanel')
    expect(accountDangerClass).not.toContain('onpanel')
  })

  test('el diálogo, que es una superficie clara en un portal, lleva .on-card', () => {
    const dialog = source('AccountDialog.tsx')
    const open = dialog.indexOf('role="dialog"')
    expect(open).toBeGreaterThan(-1)
    // La clase del panel está en el mismo elemento, antes de `role`.
    const element = dialog.slice(dialog.lastIndexOf('<m.div', open), open)
    expect(element).toContain('on-card')
    expect(element).toContain('bg-surface')
  })

  test('ningún archivo de cuenta mezcla onpanel con una superficie clara sin .on-card', () => {
    const offenders = readdirSync(dir)
      .filter((name) => /\.(tsx|ts)$/.test(name) && !name.includes('.test.'))
      .filter((name) => {
        const text = source(name)
        return (
          /\bonpanel/.test(text) &&
          /\bbg-surface\b/.test(text) &&
          !/\bon-card\b/.test(text)
        )
      })
    expect(offenders).toEqual([])
  })
})
