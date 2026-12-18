import { describe, expect, test } from 'bun:test'
import { es } from '../../lib/locales/es.ts'
import { PROFILE_SECTIONS } from '../profile/profile-sections.ts'
import {
  APP_SECTIONS,
  DEFAULT_PLACE,
  GROUPS,
  type Place,
  SECTIONS,
  groupOfSection,
  hashOf,
  placeFromHash,
  sectionsOfGroup,
} from './settings-groups.ts'

describe('grupos de Configuración', () => {
  test('son cuatro, en el orden de la página', () => {
    expect(GROUPS.map((group) => group.id)).toEqual([
      'sobre-vos',
      'que-buscas',
      'autoconocimiento',
      'cuenta-y-privacidad',
    ])
  })

  test('cada tarjeta está en un solo grupo y ninguna queda afuera', () => {
    const placed = GROUPS.flatMap((group) => [...group.sections])
    expect(new Set(placed).size).toBe(placed.length)
    expect([...placed].sort()).toEqual(SECTIONS.map((s) => s.id).sort())
  })

  test('el perfil se reparte como se decidió', () => {
    expect(sectionsOfGroup('sobre-vos')).toEqual([
      'perfil',
      'cv',
      'cv-datos',
      'cv-redes',
      'cv-extra',
      'cv-buscojobs',
    ])
    expect(sectionsOfGroup('que-buscas')).toEqual([
      'cv-puesto',
      'busqueda',
      'fuentes',
    ])
    expect(sectionsOfGroup('autoconocimiento')).toEqual(['autoconocimiento'])
    expect(sectionsOfGroup('cuenta-y-privacidad')).toEqual([
      'cuenta',
      'dispositivos',
      'agentes',
      'privacidad',
      'ia',
      'apariencia',
      'idioma',
      'accesibilidad',
    ])
  })

  test('la tarjeta de cada sección de perfil y de la app tiene su grupo', () => {
    for (const section of [...PROFILE_SECTIONS, ...APP_SECTIONS]) {
      expect(GROUPS.map((g) => g.id)).toContain(groupOfSection(section.id))
    }
    expect(groupOfSection('cv-puesto')).toBe('que-buscas')
    expect(groupOfSection('dispositivos')).toBe('cuenta-y-privacidad')
    expect(groupOfSection('accesibilidad')).toBe('cuenta-y-privacidad')
  })

  test('los títulos y las ayudas existen en el diccionario', () => {
    for (const section of SECTIONS) {
      expect(es[section.title]).toBeTruthy()
      if (section.hint) expect(es[section.hint]).toBeTruthy()
    }
    for (const group of GROUPS) expect(es[group.label]).toBeTruthy()
  })
})

describe('placeFromHash', () => {
  test('una tarjeta abre su grupo y se trae a la vista', () => {
    expect(placeFromHash('#cv')).toEqual({
      group: 'sobre-vos',
      section: 'cv',
    })
    expect(placeFromHash('#fuentes')).toEqual({
      group: 'que-buscas',
      section: 'fuentes',
    })
    expect(placeFromHash('#dispositivos')).toEqual({
      group: 'cuenta-y-privacidad',
      section: 'dispositivos',
    })
  })

  test('un grupo abre desde arriba, sin tarjeta', () => {
    expect(placeFromHash('#que-buscas')).toEqual({
      group: 'que-buscas',
      section: null,
    })
    expect(placeFromHash('#cuenta-y-privacidad')).toEqual({
      group: 'cuenta-y-privacidad',
      section: null,
    })
  })

  test('funciona con y sin el numeral', () => {
    expect(placeFromHash('cv-puesto')).toEqual(placeFromHash('#cv-puesto'))
  })

  test('las anclas de antes siguen abriendo donde quedó lo que nombran', () => {
    const apariencia: Place = {
      group: 'cuenta-y-privacidad',
      section: 'apariencia',
    }
    expect(placeFromHash('#tema')).toEqual(apariencia)
    expect(placeFromHash('#escala')).toEqual(apariencia)
    expect(placeFromHash('#apariencia')).toEqual(apariencia)
    expect(placeFromHash('#preferencias')).toEqual({
      group: 'que-buscas',
      section: 'busqueda',
    })
    expect(placeFromHash('#idioma')?.section).toBe('idioma')
    expect(placeFromHash('#accesibilidad')?.section).toBe('accesibilidad')
  })

  test('el grupo "autoconocimiento" y su tarjeta apuntan al mismo lugar', () => {
    expect(placeFromHash('#autoconocimiento')).toEqual({
      group: 'autoconocimiento',
      section: 'autoconocimiento',
    })
  })

  test('sin ancla o con una desconocida no mueve a nadie', () => {
    expect(placeFromHash('')).toBeNull()
    expect(placeFromHash('#')).toBeNull()
    expect(placeFromHash('#no-existe')).toBeNull()
    expect(placeFromHash('#constructor')).toBeNull()
    expect(placeFromHash('#toString')).toBeNull()
  })

  test('el ancla que se escribe vuelve a leerse igual', () => {
    for (const section of SECTIONS) {
      const place = {
        group: groupOfSection(section.id),
        section: section.id,
      }
      expect(placeFromHash(`#${hashOf(place)}`)).toEqual(place)
    }
    for (const group of GROUPS) {
      if (group.id === 'autoconocimiento') continue
      const place = { group: group.id, section: null }
      expect(placeFromHash(`#${hashOf(place)}`)).toEqual(place)
    }
    expect(hashOf(DEFAULT_PLACE)).toBe('sobre-vos')
  })
})
