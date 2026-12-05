import { publicOrigin } from './html.ts'
import { icon } from './icons.ts'

const ASSETS: { file: string; title: string; use: string; alt: string }[] = [
  {
    file: 'logo.png',
    title: 'Logo',
    use: 'Para fondos claros. Es la marca principal.',
    alt: 'Logo de JobIt',
  },
  {
    file: 'icon-512.png',
    title: 'Ícono 512',
    use: 'El ícono de la app en su tamaño grande.',
    alt: 'Ícono de JobIt, 512 píxeles',
  },
  {
    file: 'icon-192.png',
    title: 'Ícono 192',
    use: 'El ícono de la app para pantallas medianas.',
    alt: 'Ícono de JobIt, 192 píxeles',
  },
  {
    file: 'apple-touch-icon.png',
    title: 'Ícono iOS',
    use: 'El ícono de pantalla de inicio en iPhone.',
    alt: 'Ícono de JobIt para iOS',
  },
  {
    file: 'og.png',
    title: 'Imagen para compartir',
    use: 'La que se ve al compartir un enlace de JobIt.',
    alt: 'Imagen para compartir JobIt',
  },
]

/** Tarjetas de archivos de marca: vista previa, nombre, uso y descarga. */
export const assetTiles = (): string => {
  const origin = publicOrigin()
  return `<div class="assets">${ASSETS.map(
    (asset) =>
      `<figure class="asset"><div class="frame"><img src="${origin}/${asset.file}" alt="${asset.alt}" loading="lazy"></div><figcaption><b>${asset.title}</b><span>${asset.use}</span><a href="${origin}/${asset.file}" download>${icon('download', 16)}Descargar ${asset.file}</a></figcaption></figure>`,
  ).join('')}</div>`
}
