import { describe, expect, test } from 'bun:test'
import { renderToStaticMarkup } from 'react-dom/server'
import {
  DEFAULT_PRIVACY,
  type Privacy,
  privacyOf,
  withCategory,
  withZdr,
} from '../../lib/privacy.ts'
import { EMPTY_PROFILE } from '../../lib/profile.ts'
import {
  EMPTY_RESUME,
  type ResumeLink,
  sanitizeResume,
} from '../../lib/resume.ts'
import { LinkReader } from './LinkReader.tsx'
import { LinksField } from './LinksField.tsx'

const open: Privacy = privacyOf(DEFAULT_PRIVACY, EMPTY_PROFILE)
const noop = () => {}

/** El texto "Leer ahora" también está en el aviso: lo que importa es el botón. */
const hasReadButton = (html: string): boolean =>
  /Leer ahora<\/button>/.test(html)

const render = (links: ResumeLink[], privacy: Privacy = open): string =>
  renderToStaticMarkup(
    <LinkReader
      privacy={privacy}
      profile={EMPTY_PROFILE}
      resume={sanitizeResume({ ...EMPTY_RESUME, links })}
      onChangeProfile={noop}
      onChangeResume={noop}
    />,
  )

const github: ResumeLink = {
  kind: 'github',
  url: 'https://github.com/anap',
  read: true,
}
const site: ResumeLink = { kind: 'portfolio', url: 'https://ana.dev' }
const linkedin: ResumeLink = {
  kind: 'linkedin',
  url: 'https://www.linkedin.com/in/anap',
}

describe('LinkReader', () => {
  test('sin links que se puedan leer no dibuja nada', () => {
    expect(render([])).toBe('')
    expect(
      render([{ kind: 'instagram', url: 'https://instagram.com/anap' }]),
    ).toBe('')
  })

  test('un link marcado ofrece "Leer ahora" y dice qué pasa con los datos', () => {
    const html = render([github])
    expect(hasReadButton(html)).toBe(true)
    expect(html).toContain('API pública de GitHub')
    expect(html).toContain('lo leído no se guarda')
  })

  test('un link sin marcar no ofrece leerlo todavía', () => {
    const html = render([site])
    expect(hasReadButton(html)).toBe(false)
    expect(html).toContain('A través de la API de JobIt')
  })

  test('con la categoría apagada no se puede leer y se explica por qué', () => {
    const html = render([github], withCategory(open, 'links', false))
    expect(hasReadButton(html)).toBe(false)
    expect(html).toContain('apagada en Configuración → Privacidad')
  })

  test('con ZDR queda bloqueada aunque la categoría esté prendida', () => {
    const html = render([github], withZdr(open, true))
    expect(hasReadButton(html)).toBe(false)
    expect(html).toContain('modo privado total')
    expect(html).toContain('disabled')
  })

  test('LinkedIn no se lee: se explica el camino del PDF y no hay botón', () => {
    const html = render([linkedin])
    expect(hasReadButton(html)).toBe(false)
    expect(html).toContain('no hace scraping')
    expect(html).toContain('Guardar como PDF')
    expect(html).toContain('href="#cv"')
  })
})

describe('LinksField: opt-in al agregar', () => {
  const html = renderToStaticMarkup(<LinksField value={[]} onChange={noop} />)

  test('sin escribir un link no ofrece la lectura', () => {
    expect(html).not.toContain('Que JobIt lea este sitio')
  })

  test('las marcas de las redes son monocromáticas y sin fondo blanco', () => {
    expect(html).not.toContain('bg-onpanel p-px')
    expect(html).not.toContain('rounded-xs bg-onpanel')
    expect(html).not.toMatch(/#[0-9a-fA-F]{3,6}/)
    expect(html.match(/fill="currentColor"/g)?.length).toBeGreaterThan(1)
    expect(
      html.match(
        /focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand/g,
      )?.length,
    ).toBeGreaterThan(0)
  })
})
