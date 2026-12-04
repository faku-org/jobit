import { describe, expect, test } from 'bun:test'
import { PROFILE_SECTIONS } from '../components/profile/profile-sections.ts'
import { en } from './locales/en.ts'
import { es } from './locales/es.ts'
import { pt } from './locales/pt.ts'
import {
  CHANGELOG,
  type ChangelogEntry,
  LATEST,
  entriesSince,
  isNewer,
  latestVersion,
  releaseDay,
  whereHref,
} from './changelog.ts'
import { VIEWS } from './url.ts'

/**
 * El changelog es la cara pública de cada versión, así que se revisa como
 * código: la versión que está en la calle tiene que estar anotada, cada texto
 * tiene que existir en los tres idiomas y cada destino tiene que abrir algo.
 * Lo que falla acá es un release sin entrada o un enlace que no existe.
 */

const manifest = (await Bun.file(
  `${import.meta.dir}/../../../package.json`,
).json()) as {
  version: string
}

const keys = (entry: ChangelogEntry): string[] => [
  entry.title,
  entry.summary,
  ...entry.notes,
  entry.where.check,
]

const DATE = /^\d{4}-\d{2}-\d{2}$/

describe('changelog', () => {
  test('la versión del package.json tiene su entrada', () => {
    const versions = CHANGELOG.map((entry) => entry.version)
    expect(versions).toContain(manifest.version)
    expect(latestVersion).toBe(manifest.version)
  })

  test('cada versión aparece una sola vez, de la más nueva a la más vieja', () => {
    const versions = CHANGELOG.map((entry) => entry.version)
    expect(new Set(versions).size).toBe(versions.length)

    const sorted = [...CHANGELOG].sort((one, other) =>
      isNewer(other.version, one.version) ? 1 : -1,
    )
    expect(versions).toEqual(sorted.map((entry) => entry.version))
  })

  test('la fecha de cada entrada es un día real', () => {
    for (const entry of CHANGELOG) {
      expect(entry.date).toMatch(DATE)
      const at = Date.parse(`${entry.date}T12:00:00Z`)
      expect(Number.isNaN(at)).toBe(false)
      /* El mismo día ida y vuelta: descarta un 31 de febrero escrito a mano. */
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

  test('cada texto existe en español, inglés y portugués', () => {
    for (const entry of CHANGELOG) {
      for (const key of keys(entry)) {
        expect(Object.hasOwn(es, key)).toBe(true)
        expect(Object.hasOwn(en, key)).toBe(true)
        expect(Object.hasOwn(pt, key)).toBe(true)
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
    expect(whereHref({ view: 'all', check: 'changelog.v0220.check' })).toBe(
      '?view=all',
    )
    expect(
      whereHref({
        view: 'settings',
        section: 'fuentes',
        check: 'changelog.v0270.check',
      }),
    ).toBe('?view=settings#fuentes')
  })
})

describe('lo nuevo desde la última visita', () => {
  const last = LATEST.version

  test('sin versión guardada no se anuncia nada', () => {
    expect(entriesSince(null)).toEqual([])
    expect(entriesSince('')).toEqual([])
  })

  test('la versión que ya vio no vuelve a aparecer', () => {
    expect(entriesSince(last)).toEqual([])
  })

  test('una versión anterior trae la que está en la calle', () => {
    const unseen = entriesSince('0.0.1')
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
