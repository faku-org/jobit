import { describe, expect, test } from 'bun:test'
import {
  isWebsiteInputOk,
  normalizeWebsiteInput,
  websiteDomainOf,
} from './website.ts'

describe('sitio escrito sin esquema', () => {
  test('empresa.com.uy se guarda como https', () => {
    expect(normalizeWebsiteInput('acme.com.uy')).toBe('https://acme.com.uy/')
  })

  test('www, http y barra final se respetan', () => {
    expect(normalizeWebsiteInput('www.acme.com.uy/')).toBe(
      'https://www.acme.com.uy/',
    )
    expect(normalizeWebsiteInput('http://acme.com.uy')).toBe(
      'http://acme.com.uy/',
    )
    expect(normalizeWebsiteInput('https://acme.com.uy/carreras')).toBe(
      'https://acme.com.uy/carreras',
    )
  })

  test('un esquema raro o espacios no pasan', () => {
    expect(normalizeWebsiteInput('javascript:alert(1)')).toBeNull()
    expect(normalizeWebsiteInput('acme .com')).toBeNull()
    expect(isWebsiteInputOk('acme.com.uy')).toBe(true)
    expect(isWebsiteInputOk('')).toBe(true)
  })

  test('el dominio pelado ignora esquema, www y ruta', () => {
    expect(websiteDomainOf('https://www.Acme.com.uy/carreras')).toBe(
      'acme.com.uy',
    )
    expect(websiteDomainOf('acme.com.uy')).toBe('acme.com.uy')
  })
})
