import { icon } from './icons.ts'

const ASSETS: {
  file: string
  title: string
  use: string
  alt: string
  cutout?: true
}[] = [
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
  {
    file: 'brand/JobIt.png',
    title: 'Marca JobIt',
    use: 'La marca en su tamaño grande, tal cual sale de la carpeta de marca.',
    alt: 'Marca de JobIt',
  },
  {
    file: 'brand/JobIt_Logo.png',
    title: 'Logo de marca',
    use: 'El logo de la carpeta de marca, sin fondo. Para prensa y redes.',
    alt: 'Logo de JobIt de la carpeta de marca',
    cutout: true,
  },
  {
    file: 'brand/JobIt_Logo_Alt.png',
    title: 'Logo alternativo',
    use: 'La variante alternativa del logo, sin fondo.',
    alt: 'Logo alternativo de JobIt',
    cutout: true,
  },
  {
    file: 'brand/JobIt_Logo_Fondo.png',
    title: 'Logo con fondo',
    use: 'El logo con su fondo ya puesto. Para piezas donde no conviene la transparencia.',
    alt: 'Logo de JobIt con fondo',
  },
  {
    file: 'brand/JobIt_Logo_Fondo_Alt.png',
    title: 'Logo alternativo con fondo',
    use: 'La variante alternativa del logo, con su fondo ya puesto.',
    alt: 'Logo alternativo de JobIt con fondo',
  },
  {
    file: 'brand/JobIt_Banner_Fondo.png',
    title: 'Banner con fondo',
    use: 'El banner horizontal con fondo, para portadas y piezas anchas.',
    alt: 'Banner de JobIt con fondo',
  },
  {
    file: 'brand/JobIt_Banner_Fondo_Alt.png',
    title: 'Banner alternativo con fondo',
    use: 'La variante alternativa del banner horizontal, con fondo.',
    alt: 'Banner alternativo de JobIt con fondo',
  },
]

/** Tarjetas de archivos de marca: vista previa, nombre, uso y descarga. */
export const assetTiles = (): string => {
  return `<div class="assets">${ASSETS.map(
    (asset) =>
      `<figure class="asset"><div class="frame${asset.cutout ? ' frame--cutout' : ''}"><img src="/${asset.file}" alt="${asset.alt}" loading="lazy"></div><figcaption><b>${asset.title}</b><span>${asset.use}</span><a href="/${asset.file}" download>${icon('download', 16)}Descargar ${asset.file.replaceAll('_', '_<wbr>')}</a></figcaption></figure>`,
  ).join('')}</div>`
}
