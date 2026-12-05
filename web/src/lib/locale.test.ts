import { describe, expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { translate } from './i18n.ts'
import { applyStoredLocale } from './locale.ts'

interface FakeRoot {
  lang: string
  dataset: Record<string, string>
}

/** Ni el panel ni la ficha montan React todavía cuando esto corre: se imita lo
 * justo de `document` y `localStorage`. */
function install(stored: string | null, fail = false): FakeRoot {
  const root: FakeRoot = { lang: 'es-UY', dataset: {} }
  const global = globalThis as unknown as {
    document?: unknown
    localStorage?: unknown
  }
  global.document = { documentElement: root }
  global.localStorage = {
    getItem: (): string | null => {
      if (fail) throw new Error('bloqueado')
      return stored
    },
  }
  return root
}

const prefs = (locale: string): string =>
  JSON.stringify({ theme: 'system', display: { locale } })

describe('applyStoredLocale', () => {
  test('sin preferencias guardadas queda el español y sin data-locale', () => {
    const root = install(null)
    applyStoredLocale()
    expect(root.lang).toBe('es-UY')
    expect(root.dataset.locale).toBeUndefined()
  })

  test('el idioma guardado va a lang y a data-locale', () => {
    const en = install(prefs('en'))
    applyStoredLocale()
    expect({ lang: en.lang, locale: en.dataset.locale }).toEqual({
      lang: 'en',
      locale: 'en',
    })

    const pt = install(prefs('pt'))
    applyStoredLocale()
    expect({ lang: pt.lang, locale: pt.dataset.locale }).toEqual({
      lang: 'pt-BR',
      locale: 'pt',
    })
  })

  test('volver al español saca el data-locale que había quedado', () => {
    const root = install(prefs('es'))
    root.dataset.locale = 'en'
    applyStoredLocale()
    expect(root.lang).toBe('es-UY')
    expect(root.dataset.locale).toBeUndefined()
  })

  test('un idioma inventado, un JSON roto o un almacenamiento cerrado son español', () => {
    for (const stored of [prefs('fr'), 'no es json', '{}', '[]']) {
      const root = install(stored)
      applyStoredLocale()
      expect({ stored, lang: root.lang, locale: root.dataset.locale }).toEqual({
        stored,
        lang: 'es-UY',
        locale: undefined,
      })
    }

    const blocked = install(null, true)
    applyStoredLocale()
    expect(blocked.lang).toBe('es-UY')
    expect(blocked.dataset.locale).toBeUndefined()
  })
})

/** Lo que un panel muestra cuando el idioma guardado es otro: son las mismas
 * claves que usan los componentes, leídas por el mismo `translate`. */
describe('el panel en los tres idiomas', () => {
  const sample = {
    'panel.members.title': ['Miembros', 'Members', 'Membros'],
    'panel.save': ['Guardar', 'Save', 'Salvar'],
    'admin.tab.usage': ['Uso', 'Usage', 'Uso'],
    'panel.login.title': [
      'Panel de empresa',
      'Company panel',
      'Painel da empresa',
    ],
    'admin.services.empty': [
      'No hay nada para revisar.',
      'There is nothing to review.',
      'Não há nada para revisar.',
    ],
  } as const

  test('cada clave del panel sale en su idioma', () => {
    for (const [key, texts] of Object.entries(sample)) {
      expect({
        key,
        all: (['es', 'en', 'pt'] as const).map((locale) =>
          translate(locale, key as Parameters<typeof translate>[1]),
        ),
      }).toEqual({ key, all: [...texts] })
    }
  })
})

/**
 * Los paneles son bundles aparte: si su entrada no llama a `applyStoredLocale`,
 * el idioma nunca llega a `<html>` y todo lo traducido se ve en español.
 */
describe('los paneles leen el idioma guardado', () => {
  const root = join(import.meta.dir, '..')

  for (const entry of ['empresas/main.tsx', 'admin/main.tsx']) {
    test(`${entry} lo aplica antes del primer pintado`, () => {
      const source = readFileSync(join(root, entry), 'utf8')
      const call = source.indexOf('applyStoredLocale()')
      const paint = source.indexOf('createRoot(')
      expect(call).toBeGreaterThan(-1)
      expect(call).toBeLessThan(paint)
    })
  }
})
