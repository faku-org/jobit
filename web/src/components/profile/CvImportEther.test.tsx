import { describe, expect, test } from 'bun:test'
import { renderToStaticMarkup } from 'react-dom/server'
import { EMPTY_READING } from '../../lib/cv.ts'
import { applyCvReading, cvPreviewRows } from '../../lib/cvImport.ts'
import { translate, type MessageKey } from '../../lib/i18n.ts'
import { EMPTY_PROFILE } from '../../lib/profile.ts'
import { EMPTY_PREFERENCES, type Facet } from '../../lib/types.ts'
import { CvEtherProcessing, CvProfilePreview } from './CvImportEther.tsx'
import { CvImport } from './CvImport.tsx'

const t = (key: MessageKey, params?: Record<string, string | number>) =>
  translate('es', key, params)

const FACETS: Facet[] = [
  { value: 'tecnologia', label: 'Tecnología', count: 10 },
]

const PHOTO = 'data:image/jpeg;base64,/9j/4AAQSkZJRg=='

const bubbles = [
  { kind: 'photo' as const, key: 'photo', text: 'Foto del CV', photo: PHOTO },
  {
    kind: 'degrees' as const,
    key: 'degrees',
    text: 'Títulos: Bachillerato Tecnológico en Informática',
  },
]

describe('CvEtherProcessing', () => {
  test('muestra a Ether trabajando y el latido de la etapa', () => {
    const html = renderToStaticMarkup(
      <CvEtherProcessing bubbles={[]} shown={0} stage="uploading" />,
    )
    expect(html).toContain('Ether está procesando tu CV')
    expect(html).toContain('Leyendo el archivo…')
    expect(html).toContain('<canvas')
    expect(html).toContain('data-mood="think"')
  })

  test('las burbujas aparecen de a una con lo que encontró', () => {
    const first = renderToStaticMarkup(
      <CvEtherProcessing bubbles={bubbles} shown={1} stage="analyzing" />,
    )
    expect(first).toContain('Buscando estudios, cursos y experiencia…')
    expect(first).toContain('Foto del CV')
    expect(first).toContain(PHOTO)
    expect(first).not.toContain('Bachillerato Tecnológico en Informática')

    const both = renderToStaticMarkup(
      <CvEtherProcessing bubbles={bubbles} shown={2} stage="answered" />,
    )
    expect(both).toContain('Ya tengo lo que encontré')
    expect(both).toContain('Títulos: Bachillerato Tecnológico en Informática')
  })
})

describe('CvProfilePreview', () => {
  test('muestra el perfil resultante con la foto', () => {
    const reading = {
      ...EMPTY_READING,
      education: 'secondary' as const,
      degrees: ['bach-informatica'],
      experienceYears: 1,
      categories: ['tecnologia'],
    }
    const result = applyCvReading(
      EMPTY_PROFILE,
      EMPTY_PREFERENCES,
      reading,
      new Set(),
      { withResume: true, photo: PHOTO },
    )
    const rows = cvPreviewRows(result, FACETS, t, {})
    const html = renderToStaticMarkup(<CvProfilePreview rows={rows} />)
    expect(html).toContain('Así quedaría tu perfil')
    expect(html).toContain('Foto')
    expect(html).toContain(PHOTO)
    expect(html).toContain('Años de experiencia')
    expect(html).toContain('Rubros que sugiere')
  })
})

describe('CvImport', () => {
  test('en reposo ofrece elegir un archivo y todavía no muestra a Ether', () => {
    const html = renderToStaticMarkup(
      <CvImport
        categories={FACETS}
        preferences={EMPTY_PREFERENCES}
        profile={EMPTY_PROFILE}
        onApply={() => {}}
      />,
    )
    expect(html).toContain('Elegir archivo (PDF o texto)')
    expect(html).not.toContain('Ether está procesando tu CV')
    expect(html).toContain('role="status"')
  })
})
