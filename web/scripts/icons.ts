/**
 * Genera los íconos de la app desde la marca sola (`brand/JobIt_Logo.png`,
 * fondo transparente). Correr con `bun run --cwd web icons`.
 *
 * Todas las salidas son PNG opacos con el fondo de marca a sangre: iOS le pone
 * las esquinas al ícono de inicio, y Android recorta los `maskable` con su
 * forma. Por eso no hay transparencia ni esquinas redondeadas acá.
 *
 * - `apple-touch-icon.png` (180), `icon-192.png`, `icon-512.png` (`any`): la
 *   marca ocupa el 58 % del ancho.
 * - `maskable-192.png`, `maskable-512.png` (`maskable`): la marca ocupa el 46 %,
 *   así queda entera dentro del círculo central del 80 % (la zona segura).
 */
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const webDir = join(dirname(fileURLToPath(import.meta.url)), '..')
const source = join(webDir, 'brand', 'JobIt_Logo.png')
const publicDir = join(webDir, 'public')

/* Mismo color que `background_color` y el theme-color claro de index.html. */
const BACKGROUND = { r: 0xe3, g: 0xf2, b: 0xfd }

interface IconSpec {
  file: string
  size: number
  /** Lado mayor de la marca como fracción del lado del ícono. */
  mark: number
}

const ANY = 0.58
const MASKABLE = 0.46

const icons: IconSpec[] = [
  { file: 'apple-touch-icon.png', size: 180, mark: ANY },
  { file: 'icon-192.png', size: 192, mark: ANY },
  { file: 'icon-512.png', size: 512, mark: ANY },
  { file: 'maskable-192.png', size: 192, mark: MASKABLE },
  { file: 'maskable-512.png', size: 512, mark: MASKABLE },
]

/* La marca sola, recortada a su caja: así el porcentaje de arriba es real y no
   depende de cuánto aire trae el archivo fuente. */
const trimmedMark = await sharp(source).trim().png().toBuffer()

for (const spec of icons) {
  const markSize = Math.round(spec.size * spec.mark)
  const markPng = await sharp(trimmedMark)
    .resize({
      width: markSize,
      height: markSize,
      fit: 'contain',
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    })
    .png()
    .toBuffer()

  await sharp({
    create: {
      width: spec.size,
      height: spec.size,
      channels: 4,
      background: { ...BACKGROUND, alpha: 1 },
    },
  })
    .composite([{ input: markPng, gravity: 'centre' }])
    .flatten({ background: BACKGROUND })
    .removeAlpha()
    .png({ compressionLevel: 9 })
    .toFile(join(publicDir, spec.file))

  console.log(`${spec.file}  ${spec.size}x${spec.size}  mark ${markSize}px`)
}
