import { describe, expect, test } from 'bun:test'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { PROFILE_SECTIONS } from '../components/profile/profile-sections.ts'
import {
  LATEST_PUBLIC,
  PUBLIC_CHANGELOG,
  isInternalNote,
  isNewer,
  entriesSince,
  noteText,
  publicEntries,
  publicNotes,
  releaseDay,
  whereHref,
} from './changelog.ts'
import {
  NEXT_VERSION,
  SEQUENTIAL_SINCE,
  compareVersions,
  isSequentialNext,
  nextReleaseVersion,
  parseVersion,
  stampFragment,
} from './changelog/version.ts'
import { CHANGELOG, LATEST } from './changelog/index.ts'
import { VIEWS } from './url.ts'

/**
 * El changelog es la cara pública de cada versión, así que se revisa como
 * código: cada entrada vive en su archivo, el índice tiene que estar generado,
 * cada texto tiene que estar en los tres idiomas y cada destino tiene que
 * abrir algo. Lo que falla acá es un release sin nota, una versión escrita a
 * mano en un PR o un salto de numeración.
 */

const DIR = `${import.meta.dir}/changelog`
const ENTRIES = `${DIR}/entries`
const UNRELEASED = `${DIR}/unreleased`

const manifest = (await Bun.file(
  `${import.meta.dir}/../../../package.json`,
).json()) as {
  version: string
}

const releasedFiles = readdirSync(ENTRIES)
  .filter((file) => file.endsWith('.ts'))
  .sort((one, other) => one.localeCompare(other))
const fragmentFiles = existsSync(UNRELEASED)
  ? readdirSync(UNRELEASED)
      .filter((file) => file.endsWith('.ts'))
      .sort((one, other) => one.localeCompare(other))
  : []
const knownFiles = [...releasedFiles, ...fragmentFiles]
const releasedManifest = JSON.parse(
  readFileSync(`${DIR}/released.json`, 'utf8'),
) as string[]

const sourceOf = (file: string, dir = ENTRIES): string =>
  readFileSync(`${dir}/${file}`, 'utf8')

const versionOf = (file: string): string => {
  const raw = sourceOf(file)
  const found = /^\s*version:\s*'([^']+)'/m.exec(raw)
  if (!found) throw new Error(`Entrada sin version: ${file}`)
  return found[1]!
}

const releasedVersions = [
  ...new Set(
    releasedFiles.map((file) => {
      const version = versionOf(file)
      expect(parseVersion(version)).not.toBeNull()
      return version
    }),
  ),
].sort(compareVersions)

const DATE = /^\d{4}-\d{2}-\d{2}$/

const texts = (entry: (typeof CHANGELOG)[number]) => [
  entry.title,
  entry.summary,
  ...entry.notes,
  entry.where.check,
]

describe('changelog', () => {
  test('hay una entrada por archivo y el índice las tiene todas', () => {
    expect(CHANGELOG.length).toBe(knownFiles.length)
    expect(new Set(knownFiles).size).toBe(knownFiles.length)
  })

  test('entries/ y released.json tienen exactamente los archivos publicados', () => {
    expect([...releasedManifest].sort()).toEqual(releasedFiles)
    expect(new Set(releasedManifest).size).toBe(releasedManifest.length)
  })

  test('cada entrada elige audiencia pública o interna', () => {
    for (const entry of CHANGELOG) {
      expect(['public', 'internal']).toContain(entry.audience)
    }
  })

  test('el índice público tiene solo las públicas, sin ninguna interna', () => {
    expect(PUBLIC_CHANGELOG.map((entry) => entry.version)).toEqual(
      publicEntries(CHANGELOG).map((entry) => entry.version),
    )
    for (const entry of PUBLIC_CHANGELOG) {
      expect(entry.audience).toBe('public')
    }
    expect(LATEST_PUBLIC.audience).toBe('public')
  })

  test('las internas históricas siguen internas y fuera de lo público', () => {
    const internal = [
      '0.35.0',
      '0.42.0',
      '0.54.0',
      '0.55.0',
      '0.64.3',
      '0.64.5',
      '0.71.0',
      '0.72.0',
      '0.73.0',
      '0.84.0',
      '0.85.0',
      '0.85.1',
      '0.85.2',
    ]
    for (const version of internal) {
      const found = CHANGELOG.find((entry) => entry.version === version)
      expect(found?.audience).toBe('internal')
      expect(PUBLIC_CHANGELOG.some((entry) => entry.version === version)).toBe(
        false,
      )
    }
    expect(
      CHANGELOG.find((entry) => entry.version === '0.83.0')?.audience,
    ).toBe('public')
  })

  test('las notas internas no salen en público y en admin van sin prefijo', () => {
    for (const entry of PUBLIC_CHANGELOG) {
      for (const note of publicNotes(entry)) {
        expect(isInternalNote(note)).toBe(false)
      }
    }
    const mixed = CHANGELOG.find((entry) => entry.version === '0.62.0')
    expect(mixed).toBeDefined()
    expect(publicNotes(mixed!).length).toBeLessThan(mixed!.notes.length)
    const internal = mixed!.notes.find((note) => isInternalNote(note))
    expect(internal).toBeDefined()
    expect(noteText(internal!, 'es').startsWith('Interno')).toBe(false)
    expect(noteText(internal!, 'en').startsWith('Internal')).toBe(false)
  })

  test('los publicados tienen versión numérica y los fragmentos no eligen número ni fecha', () => {
    for (const file of releasedFiles) {
      expect(parseVersion(versionOf(file))).not.toBeNull()
    }
    for (const file of fragmentFiles) {
      const raw = sourceOf(file, UNRELEASED)
      expect(raw).toContain('ChangelogFragment')
      expect(raw).not.toMatch(/^\s*(version|date):/m)
    }
  })

  test('cada publicado lleva su versión en el nombre del archivo', () => {
    for (const file of releasedFiles) {
      const version = versionOf(file)
      if (file === `${version}.ts`) continue
      expect(file.startsWith(`${version}--`)).toBe(true)
      expect(file.slice(version.length + 2)).toMatch(
        /^[a-z0-9]+(?:-[a-z0-9]+)*\.ts$/,
      )
    }
  })

  test('package.json coincide con la última versión publicada', () => {
    expect(releasedVersions.at(-1) ?? '').toBe(manifest.version)
  })

  test('las versiones publicadas avanzan de a un paso desde 0.89.0, sin saltos', () => {
    const start = releasedVersions.indexOf(SEQUENTIAL_SINCE)
    expect(start).toBeGreaterThanOrEqual(0)
    for (let index = start + 1; index < releasedVersions.length; index += 1) {
      const previous = releasedVersions[index - 1]!
      const current = releasedVersions[index]!
      expect(isSequentialNext(previous, current)).toBe(true)
    }
  })

  test('los fragmentos sin publicar toman la próxima versión provisional', () => {
    const provisional = nextReleaseVersion(manifest.version)
    if (fragmentFiles.length === 0) {
      expect(CHANGELOG.every((entry) => entry.version !== provisional)).toBe(
        true,
      )
      return
    }
    expect(CHANGELOG[0]?.version).toBe(provisional)
    expect(
      CHANGELOG.filter((entry) => entry.version === provisional).length,
    ).toBe(fragmentFiles.length)
  })

  test('lo último del índice es la versión publicada o la próxima provisional', () => {
    const expected = fragmentFiles.length
      ? nextReleaseVersion(manifest.version)
      : manifest.version
    expect(LATEST.version).toBe(expected)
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

describe('versionado por release', () => {
  test('la próxima versión avanza un solo paso desde la última publicada', () => {
    expect(nextReleaseVersion('0.89.0')).toBe('0.90.0')
    expect(nextReleaseVersion('0.90.0')).toBe('0.91.0')
    expect(nextReleaseVersion('0.90.2')).toBe('0.91.0')
    expect(nextReleaseVersion('0.89.0', 'patch')).toBe('0.89.1')
    expect(nextReleaseVersion('0.89.1', 'patch')).toBe('0.89.2')
    expect(NEXT_VERSION).toBe('next')
  })

  test('solo acepta un paso posterior y rechaza saltos como 0.89.0 → 0.95.0', () => {
    expect(isSequentialNext('0.89.0', '0.90.0')).toBe(true)
    expect(isSequentialNext('0.89.0', '0.89.1')).toBe(true)
    expect(isSequentialNext('0.90.0', '0.90.1')).toBe(true)
    expect(isSequentialNext('0.90.1', '0.91.0')).toBe(true)
    expect(isSequentialNext('0.89.0', '0.95.0')).toBe(false)
    expect(isSequentialNext('0.89.0', '0.99.0')).toBe(false)
    expect(isSequentialNext('0.89.0', '0.90.1')).toBe(false)
    expect(isSequentialNext('0.90.0', '0.92.0')).toBe(false)
    expect(isSequentialNext('0.89.0', '0.89.0')).toBe(false)
  })

  test('estampar un fragmento le pone versión y fecha y lo vuelve entrada publicada', () => {
    const source = `import type { ChangelogFragment } from '../changelog.ts'\n\nexport const entry: ChangelogFragment = {\n  audience: 'internal',\n  title: { es: 'a', en: 'a', pt: 'a' },\n}\n`
    const out = stampFragment(source, '0.90.0', '2026-12-20')
    expect(out).toContain('ChangelogEntry')
    expect(out).not.toContain('ChangelogFragment')
    expect(out).toContain(
      "= {\n  version: '0.90.0',\n  date: '2026-12-20',\n  audience: 'internal',",
    )
    expect(() => stampFragment(source, '0.90', '2026-12-20')).toThrow()
    expect(() => stampFragment(source, '0.90.0', '20-12-2026')).toThrow()
    expect(() => stampFragment(source, '0.90.0', '2026-12-20')).not.toThrow()
    const already = `${source.replace("audience: 'internal',", "version: '0.99.0',\n  audience: 'internal',")}`
    expect(() => stampFragment(already, '0.90.0', '2026-12-20')).toThrow()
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

  test('una versión anterior trae lo que vino después, solo lo público', () => {
    const unseen = entriesSince('0.0.1', CHANGELOG)
    expect(unseen.length).toBe(PUBLIC_CHANGELOG.length)
    expect(unseen[0]).toEqual(LATEST_PUBLIC)
    for (const entry of unseen) {
      expect(entry.audience).toBe('public')
    }
  })

  test('lo interno posterior a lo último público no se anuncia como nuevo', () => {
    expect(entriesSince(LATEST_PUBLIC.version, CHANGELOG)).toEqual([])
    expect(entriesSince('0.83.0', CHANGELOG)).toEqual(
      PUBLIC_CHANGELOG.filter((entry) => isNewer(entry.version, '0.83.0')),
    )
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
