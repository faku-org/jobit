import { describe, expect, test } from 'bun:test'
import {
  OTHER_COMPANY_NOTICE,
  companyAdminPath,
  decidePanelRoute,
  panelSlugFromPath,
} from './route.ts'

describe('panelSlugFromPath', () => {
  test('lee el slug de /empresas/<slug>/admin, con y sin barra final', () => {
    expect(panelSlugFromPath('/empresas/acme/admin')).toBe('acme')
    expect(panelSlugFromPath('/empresas/acme/admin/')).toBe('acme')
    expect(panelSlugFromPath('/empresas/frigorifico-nandu-sa/admin')).toBe(
      'frigorifico-nandu-sa',
    )
  })

  test('decodifica el slug', () => {
    expect(panelSlugFromPath('/empresas/acme%20sa/admin')).toBe('acme sa')
  })

  test('no es la ruta del panel: la pública, la entrada y el admin del equipo', () => {
    expect(panelSlugFromPath('/empresas/acme')).toBeNull()
    expect(panelSlugFromPath('/empresas/acme/')).toBeNull()
    expect(panelSlugFromPath('/empresas/acme/admin/extra')).toBeNull()
    expect(panelSlugFromPath('/empresas')).toBeNull()
    expect(panelSlugFromPath('/empresas/entrar')).toBeNull()
    expect(panelSlugFromPath('/empresa/acme/admin')).toBeNull()
    expect(panelSlugFromPath('/admin')).toBeNull()
    expect(panelSlugFromPath('/')).toBeNull()
  })
})

describe('companyAdminPath', () => {
  test('arma la dirección del panel desde el slug', () => {
    expect(companyAdminPath('acme')).toBe('/empresas/acme/admin')
    expect(companyAdminPath('acme-2')).toBe('/empresas/acme-2/admin')
  })
})

describe('decidePanelRoute', () => {
  test('sin sesión en la dirección de una empresa: ingreso con el slug precargado', () => {
    expect(decidePanelRoute('/empresas/acme/admin', null)).toEqual({
      kind: 'login',
      prefill: 'acme',
    })
  })

  test('sin sesión en la entrada: ingreso sin precargar', () => {
    expect(decidePanelRoute('/empresas/entrar', null)).toEqual({
      kind: 'login',
      prefill: '',
    })
  })

  test('con sesión de esa empresa: panel, sin importar mayúsculas', () => {
    expect(decidePanelRoute('/empresas/acme/admin', 'acme')).toEqual({
      kind: 'panel',
    })
    expect(decidePanelRoute('/empresas/ACME/admin/', 'acme')).toEqual({
      kind: 'panel',
    })
  })

  test('con sesión de otra empresa: a la propia, con aviso', () => {
    expect(decidePanelRoute('/empresas/beta/admin', 'acme')).toEqual({
      kind: 'redirect',
      to: `/empresas/acme/admin?aviso=${OTHER_COMPANY_NOTICE}`,
    })
  })

  test('con sesión en la entrada genérica: a su panel, sin aviso', () => {
    expect(decidePanelRoute('/empresas/entrar', 'acme')).toEqual({
      kind: 'redirect',
      to: '/empresas/acme/admin',
    })
  })
})
