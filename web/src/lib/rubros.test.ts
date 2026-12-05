import { describe, expect, test } from 'bun:test'
import { CATEGORIES } from '@jobit/worker/categories'
import {
  LANGUAGE_NAME_KEY,
  LANGUAGE_SUGGESTIONS,
  languageName,
} from './resume.ts'
import { LOCALES, translate } from './i18n.ts'
import { RUBRO_KEY, rubroLabel } from './rubros.ts'

const t = (key: Parameters<typeof translate>[1]): string => translate('en', key)

describe('los rubros', () => {
  test('cada rubro del tablero tiene su clave', () => {
    const missing = CATEGORIES.filter(
      (category) => RUBRO_KEY[category.slug] === undefined,
    ).map((category) => category.slug)
    expect(missing).toEqual([])
  })

  test('no hay claves de rubro que no sean un rubro', () => {
    const known = new Set(CATEGORIES.map((category) => category.slug))
    const orphans = Object.keys(RUBRO_KEY).filter((slug) => !known.has(slug))
    expect(orphans).toEqual([])
  })

  test('los tres idiomas dicen algo distinto del slug y del español', () => {
    for (const category of CATEGORIES) {
      const key = RUBRO_KEY[category.slug]
      if (key === undefined) throw new Error(category.slug)
      const english = translate('en', key)
      expect({ slug: category.slug, empty: english.trim() === '' }).toEqual({
        slug: category.slug,
        empty: false,
      })
      for (const { code } of LOCALES) {
        expect(translate(code, key)).not.toBe(category.slug)
      }
    }
  })

  test('un rubro que este paquete no conoce se lee con la etiqueta de la API', () => {
    expect(rubroLabel('ventas', 'Ventas y comercial', t)).toBe(
      'Sales and business',
    )
    expect(rubroLabel('rubro-nuevo', 'Rubro nuevo', t)).toBe('Rubro nuevo')
  })
})

describe('los idiomas del CV', () => {
  test('cada idioma que propone la app tiene su clave', () => {
    const missing = LANGUAGE_SUGGESTIONS.filter(
      (name) => LANGUAGE_NAME_KEY[name.toLowerCase()] === undefined,
    )
    expect(missing).toEqual([])
  })

  test('un idioma propuesto se traduce y uno escrito a mano queda tal cual', () => {
    expect(languageName('Inglés', t)).toBe('English')
    expect(languageName(' Portugués ', t)).toBe('Portuguese')
    expect(languageName('Guaraní', t)).toBe('Guaraní')
  })
})
