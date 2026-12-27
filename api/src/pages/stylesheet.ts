import { FOOTER_ART_STYLES } from './snapshot.ts'
import { tokensCss } from './tokens.ts'

/**
 * La hoja de estilos de las páginas públicas: los tokens generados desde
 * `tokens.ts` y, después, los archivos de `css/` en este orden. Se arma una vez
 * al arrancar y se sirve en `/pages.css` con la huella en la URL, así que el
 * navegador la guarda para siempre y la cambia solo cuando cambia el contenido.
 */
const FILES = ['base', 'header', 'footer', 'brand', 'job', 'sections'] as const

const read = (name: string): Promise<string> =>
  Bun.file(new URL(`./css/${name}.css`, import.meta.url)).text()

export const STYLESHEET: string =
  tokensCss() +
  (await Promise.all(FILES.map(read))).join('\n') +
  FOOTER_ART_STYLES

const fingerprint = new Bun.CryptoHasher('sha256')
  .update(STYLESHEET)
  .digest('hex')
  .slice(0, 10)

export const STYLESHEET_PATH = `/pages.css?v=${fingerprint}`

export const stylesheetResponse = (): Response =>
  new Response(STYLESHEET, {
    headers: {
      'content-type': 'text/css; charset=utf-8',
      'cache-control': 'public, max-age=31536000, immutable',
    },
  })
