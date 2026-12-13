import { describe, expect, test } from 'bun:test'
import { renderToStaticMarkup } from 'react-dom/server'
import { DirectoryCardPreview } from './DirectoryCardPreview.tsx'

const base = {
  name: 'Cortex',
  tagline: 'Software a medida',
  sizeLabel: '11 a 50 personas',
  highlights: ['Web', 'App móvil'],
  logoUrl: '',
  bannerUrl: '',
  brandColor: '#d8281e',
}

describe('vista previa de la tarjeta', () => {
  test('sin banner ni logo: resplandor del color elegido y la inicial', () => {
    const html = renderToStaticMarkup(<DirectoryCardPreview {...base} />)
    expect(html).toContain('Cortex')
    expect(html).toContain('Software a medida')
    expect(html).toContain('Web, App móvil')
    expect(html).toContain('11 a 50 personas')
    expect(html).toContain('#d8281e')
    expect(html).toContain('>C<')
    expect(html).not.toContain('<img')
  })

  test('sin color de marca usa el azul de JobIt y con banner muestra la imagen', () => {
    const plain = renderToStaticMarkup(
      <DirectoryCardPreview {...base} brandColor="" />,
    )
    expect(plain).toContain('var(--color-brand)')
    const withImages = renderToStaticMarkup(
      <DirectoryCardPreview {...base} bannerUrl="/b.png" logoUrl="/l.png" />,
    )
    expect(withImages).toContain('src="/b.png"')
    expect(withImages).toContain('src="/l.png"')
  })
})
