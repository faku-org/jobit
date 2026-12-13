import { describe, expect, test } from 'bun:test'
import { renderToStaticMarkup } from 'react-dom/server'
import { BrandColorPicker } from './BrandColorPicker.tsx'
import { HighlightTags } from './HighlightTags.tsx'
import {
  addHighlights,
  commitSeparatedInput,
  splitHighlightInput,
} from './tags.ts'

describe('destacados como pills: partir el texto', () => {
  test('separa por comas y saltos y recorta', () => {
    expect(splitHighlightInput(' a, b ,c\n d ')).toEqual(['a', 'b', 'c', 'd'])
    expect(splitHighlightInput(' , \n ')).toEqual([])
  })

  test('pegar «a, b, c» deja las tres piezas como pills', () => {
    const result = commitSeparatedInput([], 'a, b, c,')
    expect(result.pills).toEqual(['a', 'b', 'c'])
    expect(result.draft).toBe('')
  })

  test('al escribir una coma, lo que sigue queda en el campo', () => {
    const result = commitSeparatedInput(['uno'], 'dos, tres')
    expect(result.pills).toEqual(['uno', 'dos'])
    expect(result.draft).toBe(' tres')
  })

  test('sin separador no toca las pills (eso lo cortan Enter o el blur)', () => {
    expect(commitSeparatedInput([], 'texto')).toEqual({
      pills: [],
      draft: 'texto',
    })
    expect(addHighlights(['a'], [' b ', ''])).toEqual(['a', 'b'])
  })
})

describe('destacados como pills: el campo', () => {
  test('cada pill trae su botón de quitar con nombre accesible', () => {
    const html = renderToStaticMarkup(
      <HighlightTags
        id="highlights"
        value={['Web', 'App']}
        onChange={() => {}}
      />,
    )
    expect(html).toContain('Web')
    expect(html).toContain('App')
    expect(html).toContain('aria-label="Quitar Web"')
    expect(html).toContain('aria-label="Quitar App"')
  })
})

describe('selector de color: el disparador', () => {
  test('es un botón con el popup anunciado y, sin color, se dice', () => {
    const html = renderToStaticMarkup(
      <BrandColorPicker bannerUrl="" logoUrl="" value="" onChange={() => {}} />,
    )
    expect(html).toContain('aria-haspopup="dialog"')
    expect(html).toContain('aria-expanded="false"')
    expect(html).toContain('Elegir un color de marca')
    expect(html).toContain('Sin color de marca')
    expect(html).not.toContain('type="color"')
  })

  test('con color válido anuncia el hex actual', () => {
    const html = renderToStaticMarkup(
      <BrandColorPicker
        bannerUrl=""
        logoUrl=""
        value="#2196f3"
        onChange={() => {}}
      />,
    )
    expect(html).toContain('Color actual #2196f3')
  })
})
