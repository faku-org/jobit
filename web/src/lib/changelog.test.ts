import { describe, expect, test } from 'bun:test'
import { readdirSync } from 'node:fs'
import { PROFILE_SECTIONS } from '../components/profile/profile-sections.ts'
import {
  CHANGELOG,
  LATEST,
  isNewer,
  entriesSince,
  releaseDay,
  whereHref,
} from './changelog.ts'
import { VIEWS } from './url.ts'

/**
 * El changelog es la cara pública de cada versión, así que se revisa como
 * código: cada entrada vive en su archivo, el índice tiene que estar generado,
 * cada texto tiene que estar en los tres idiomas y cada destino tiene que
 * abrir algo. Lo que falla acá es un release sin nota o un enlace que no
 * existe.
 */

const manifest = (await Bun.file(
  `${import.meta.dir}/../../../package.json`,
).json()) as {
  version: string
}

const files = readdirSync(`${import.meta.dir}/changelog/entries`)
  .filter((file) => file.endsWith('.ts'))
  .map((file) => file.replace(/\.ts$/, ''))
  .sort((one, other) => (isNewer(one, other) ? -1 : 1))

const DATE = /^\d{4}-\d{2}-\d{2}$/

const texts = (entry: (typeof CHANGELOG)[number]) => [
  entry.title,
  entry.summary,
  ...entry.notes,
  entry.where.check,
]

describe('changelog', () => {
  test('hay una entrada por archivo y el índice las tiene todas', () => {
    const versions = CHANGELOG.map((entry) => entry.version)
    expect(versions).toEqual(files)
    expect(new Set(versions).size).toBe(versions.length)
  })

  test('la versión del archivo es la de la entrada', () => {
    for (const version of files) {
      const found = CHANGELOG.find((entry) => entry.version === version)
      expect(found?.version).toBe(version)
    }
  })

  test('la última entrada no es más vieja que la versión publicada', () => {
    expect(isNewer(manifest.version, LATEST.version)).toBe(false)
  })

  test('la fecha de cada entrada es un día real', () => {
    for (const entry of CHANGELOG) {
      expect(entry.date).toMatch(DATE)
      const at = Date.parse(`${entry.date}T12:00:00Z`)
      expect(Number.isNaN(at)).toBe(false)
      expect(new Date(at).toISOString().slice(0, 10)).toBe(entry.date)
    }
  })

  test('cada entrada lleva a una vista que existe', () => {
    for (const entry of CHANGELOG) {
      expect(VIEWS).toContain(entry.where.view)
      if (entry.where.section) {
        const sections: string[] = PROFILE_SECTIONS.map((section) => section.id)
        expect(sections).toContain(entry.where.section)
        expect(entry.where.view).toBe('settings')
      }
    }
  })

  test('cada texto está en español, inglés y portugués', () => {
    for (const entry of CHANGELOG) {
      for (const text of texts(entry)) {
        for (const locale of ['es', 'en', 'pt'] as const) {
          expect(text[locale]?.trim()).not.toBe('')
        }
      }
    }
  })

  test('los issues y PRs son números de GitHub', () => {
    for (const entry of CHANGELOG) {
      expect(entry.issues.length).toBeGreaterThan(0)
      for (const issue of entry.issues) {
        expect(Number.isInteger(issue)).toBe(true)
        expect(issue).toBeGreaterThan(0)
      }
    }
  })

  test('el destino se escribe como la dirección de la app', () => {
    expect(whereHref({ view: 'all', check: { es: '', en: '', pt: '' } })).toBe(
      '?view=all',
    )
    expect(
      whereHref({
        view: 'settings',
        section: 'fuentes',
        check: { es: '', en: '', pt: '' },
      }),
    ).toBe('?view=settings#fuentes')
  })
})

describe('lo nuevo desde la última visita', () => {
  test('sin versión guardada no se anuncia nada', () => {
    expect(entriesSince(null, CHANGELOG)).toEqual([])
    expect(entriesSince('', CHANGELOG)).toEqual([])
  })

  test('la versión que ya vio no vuelve a aparecer', () => {
    expect(entriesSince(LATEST.version, CHANGELOG)).toEqual([])
  })

  test('una versión anterior trae lo que vino después', () => {
    const unseen = entriesSince('0.0.1', CHANGELOG)
    expect(unseen.length).toBe(CHANGELOG.length)
    expect(unseen[0]).toBe(LATEST)
  })

  test('la versión se compara por número y no por texto', () => {
    expect(isNewer('0.10.0', '0.9.0')).toBe(true)
    expect(isNewer('0.9.0', '0.10.0')).toBe(false)
    expect(isNewer('1.0.0', '0.99.99')).toBe(true)
    expect(isNewer('0.28.0', '0.28.0')).toBe(false)
  })
})

describe('fecha de release', () => {
  test('se escribe en el idioma que se está leyendo', () => {
    expect(releaseDay('2026-12-04', 'es')).toBe('4 de diciembre de 2026')
    expect(releaseDay('2026-12-04', 'en')).toBe('December 4, 2026')
  })

  test('una fecha rota se muestra cruda en vez de vacía', () => {
    expect(releaseDay('sin fecha', 'es')).toBe('sin fecha')
  })
})
