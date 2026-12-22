import { describe, expect, test } from 'bun:test'
import { es } from '../../lib/locales/es.ts'
import { SECTIONS } from '../settings/settings-groups.ts'
import {
  filterCommands,
  isPaletteShortcut,
  moveSelection,
  paletteCommands,
} from './commands.ts'

const sectionIds = new Set(SECTIONS.map((section) => section.id))

describe('paletteCommands', () => {
  test('los comandos de vista cubren las secciones de quien busca trabajo', () => {
    const commands = paletteCommands(false)
    const views = commands.flatMap((command) =>
      command.group === 'views' && command.action.kind === 'view'
        ? [command.action.view]
        : [],
    )
    expect(views).toEqual(
      expect.arrayContaining([
        'all',
        'saved',
        'postulaciones',
        'market',
        'business',
        'news',
        'test',
        'salary',
        'help',
        'changelog',
      ]),
    )
    expect(views).not.toContain('services')
  })

  test('Servicios aparece solo cuando la función está encendida', () => {
    expect(
      paletteCommands(false).some(
        (command) =>
          command.action.kind === 'view' && command.action.view === 'services',
      ),
    ).toBe(false)
    expect(
      paletteCommands(true).some(
        (command) =>
          command.action.kind === 'view' && command.action.view === 'services',
      ),
    ).toBe(true)
  })

  test('cada comando de Configuración apunta a una tarjeta que existe', () => {
    const settings = paletteCommands(false).filter(
      (command) => command.action.kind === 'settings',
    )
    expect(settings.length).toBeGreaterThanOrEqual(5)
    for (const command of settings) {
      if (command.action.kind !== 'settings') continue
      expect(sectionIds.has(command.action.section)).toBe(true)
    }
    const sections = settings.map((command) =>
      command.action.kind === 'settings' ? command.action.section : '',
    )
    expect(sections).toEqual(
      expect.arrayContaining([
        'perfil',
        'busqueda',
        'fuentes',
        'autoconocimiento',
        'privacidad',
      ]),
    )
  })

  test('Ether va como acción premium y el onboarding se puede repetir', () => {
    const actions = paletteCommands(false).filter(
      (command) => command.group === 'actions',
    )
    const ether = actions.find((command) => command.action.kind === 'ether')
    expect(ether?.premium).toBe(true)
    expect(ether?.labelKey).toBe('command.action.ether')
    expect(
      actions.some((command) => command.action.kind === 'replay-onboarding'),
    ).toBe(true)
  })

  test('todos los rótulos y ayudas existen en el diccionario', () => {
    for (const command of paletteCommands(true)) {
      expect(es[command.labelKey]).toBeTruthy()
      if (command.hintKey) expect(es[command.hintKey]).toBeTruthy()
    }
  })

  test('los ids no se repiten', () => {
    const ids = paletteCommands(true).map((command) => command.id)
    expect(new Set(ids).size).toBe(ids.length)
  })
})

describe('filterCommands', () => {
  const commands = paletteCommands(true)

  test('sin texto devuelve todos los comandos', () => {
    expect(filterCommands(commands, '', 'es')).toHaveLength(commands.length)
    expect(filterCommands(commands, '   ', 'es')).toHaveLength(commands.length)
  })

  test('no distingue mayúsculas ni acentos', () => {
    const ids = filterCommands(commands, 'AUTOCONOCIMIENTO', 'es').map(
      (command) => command.id,
    )
    expect(ids).toContain('view-test')
    expect(ids).toContain('settings-autoconocimiento')

    const privacy = filterCommands(commands, 'PRIVACIDAD', 'es').map(
      (command) => command.id,
    )
    expect(privacy).toContain('settings-privacidad')
  })

  test('encuentra por palabras extra aunque el rótulo no las tenga', () => {
    const ids = filterCommands(commands, 'curriculum', 'es').map(
      (command) => command.id,
    )
    expect(ids).toEqual(['settings-cv'])
  })

  test('varias palabras se exigen todas', () => {
    const ids = filterCommands(commands, 'preferencias busqueda', 'es').map(
      (command) => command.id,
    )
    expect(ids).toContain('settings-busqueda')
  })

  test('sin coincidencias devuelve vacío', () => {
    expect(filterCommands(commands, 'zzzz-no-existe', 'es')).toEqual([])
  })

  test('filtra en el idioma elegido', () => {
    const ids = filterCommands(commands, 'salary calculator', 'en').map(
      (command) => command.id,
    )
    expect(ids).toContain('view-salary')
  })
})

describe('moveSelection', () => {
  test('baja y sube, con vuelta en los extremos', () => {
    expect(moveSelection(0, 1, 3)).toBe(1)
    expect(moveSelection(1, 1, 3)).toBe(2)
    expect(moveSelection(2, 1, 3)).toBe(0)
    expect(moveSelection(0, -1, 3)).toBe(2)
  })

  test('sin filas no hay selección', () => {
    expect(moveSelection(0, 1, 0)).toBe(-1)
    expect(moveSelection(0, -1, 0)).toBe(-1)
  })

  test('desde una selección inválida arranca en un punta', () => {
    expect(moveSelection(-1, 1, 4)).toBe(0)
    expect(moveSelection(9, 1, 4)).toBe(0)
    expect(moveSelection(-1, -1, 4)).toBe(3)
  })
})

describe('isPaletteShortcut', () => {
  const key = (
    overrides: Partial<{
      key: string
      ctrlKey: boolean
      metaKey: boolean
      altKey: boolean
      shiftKey: boolean
    }> = {},
  ) => ({
    key: 'k',
    ctrlKey: false,
    metaKey: false,
    altKey: false,
    shiftKey: false,
    ...overrides,
  })

  test('Ctrl+K y Cmd+K abren la paleta', () => {
    expect(isPaletteShortcut(key({ ctrlKey: true }))).toBe(true)
    expect(isPaletteShortcut(key({ metaKey: true }))).toBe(true)
    expect(isPaletteShortcut(key({ metaKey: true, key: 'K' }))).toBe(true)
  })

  test('con Alt, Shift o sin modificador no es el atajo', () => {
    expect(isPaletteShortcut(key())).toBe(false)
    expect(isPaletteShortcut(key({ ctrlKey: true, altKey: true }))).toBe(false)
    expect(isPaletteShortcut(key({ ctrlKey: true, shiftKey: true }))).toBe(
      false,
    )
    expect(isPaletteShortcut(key({ ctrlKey: true, key: 'j' }))).toBe(false)
  })
})
