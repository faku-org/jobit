import sharp from 'sharp'

/**
 * libvips en un VPS chico: sin caché de operaciones (la caché retiene buffers
 * entre pedidos y en una máquina con poca memoria eso compite con la API; las
 * subidas son pocas y baratas de repetir) y con 2 hilos como máximo. El
 * default de libvips es un hilo por núcleo hasta 8, que en un VPS de 2 CPU
 * compartido con la API y el worker dejaría todo el proceso saturado en cada
 * encode; 2 alcanza para procesar de a una estos archivos sin pelear por CPU.
 */
export const SHARP_CONCURRENCY = 2
sharp.cache(false)
sharp.concurrency(SHARP_CONCURRENCY)

/**
 * El pipeline único de imágenes subidas (y, más adelante, de las de los posts).
 *
 * Toda imagen que entra —logo y banner de empresa hoy, el logo que se baja solo
 * del sitio de la empresa, y mañana las imágenes de posts o artículos— pasa por
 * acá y se recodifica: nunca se sirven los bytes que subió alguien.
 *
 * Por qué: lo subido tal cual traía dos problemas. Primero, el tamaño: una
 * foto de cámara de varios megabytes se servía entera a cada visitante del
 * directorio. Segundo, la privacidad: un JPEG de foto lleva EXIF con GPS,
 * número de serie de la cámara y fecha; publicar el archivo tal cual es
 * publicar todo eso, contra la Zero Data Policy. De paso, recodificar mata los
 * archivos políglota (una imagen válida con basura —o código— pegado atrás).
 *
 * Qué hace, en orden: valida el formato por la cabecera y el tope de bytes
 * antes de decodificar; decodifica con tope de píxeles y de tiempo (una imagen
 * de 40 megapíxeles anunciados en una cabecera chica es la bomba clásica); se
 * queda con el primer cuadro si venía animada; aplica la orientación EXIF
 * (`.rotate()`); achica sin agrandar nunca; convierte el color a sRGB; y
 * codifica WebP sin ningún metadato: ni EXIF, ni XMP, ni comentarios. El
 * perfil ICC no viaja porque el WebP de salida no lo lleva y el color ya quedó
 * en sRGB, que es lo que cualquier navegador asume.
 *
 * Agregar un preset nuevo (p. ej. para posts) es agregar una entrada a
 * `IMAGE_PRESETS` abajo: tamaño máximo, lado mínimo, tope de bytes y calidad.
 * Nada más: el pipeline no sabe qué es una empresa ni un post.
 */

/** Formato reconocido por la cabecera, sin importar lo que diga el cliente. */
export interface ImageFormat {
  ext: string
  type: string
}

const startsWith = (bytes: Uint8Array, signature: readonly number[]): boolean =>
  signature.every((value, index) => bytes[index] === value)

const asciiAt = (bytes: Uint8Array, offset: number, text: string): boolean => {
  for (let index = 0; index < text.length; index++) {
    if (bytes[offset + index] !== text.charCodeAt(index)) return false
  }
  return true
}

/** Reconoce el formato por la cabecera. Devuelve null si no es una imagen de
 * las que se aceptan, sin importar lo que diga el cliente. */
export function detectFormat(bytes: Uint8Array): ImageFormat | null {
  if (startsWith(bytes, [0x89, 0x50, 0x4e, 0x47]))
    return { ext: 'png', type: 'image/png' }
  if (startsWith(bytes, [0xff, 0xd8, 0xff]))
    return { ext: 'jpg', type: 'image/jpeg' }
  if (asciiAt(bytes, 0, 'RIFF') && asciiAt(bytes, 8, 'WEBP'))
    return { ext: 'webp', type: 'image/webp' }
  if (asciiAt(bytes, 0, 'GIF87a') || asciiAt(bytes, 0, 'GIF89a')) {
    return { ext: 'gif', type: 'image/gif' }
  }
  return null
}

/**
 * Un preset: todo lo que el pipeline necesita saber de un uso concreto.
 * `maxWidth`/`maxHeight` achican sin agrandar (`fit: 'inside'`); lo que no se
 * declara no se toca. `minSide` es el lado menor mínimo aceptable ya aplicada
 * la orientación (un favicon de 16 px se vería borroso en la tarjeta).
 * `tryLossless` mide el WebP sin pérdida contra el con pérdida y se queda con
 * el sin pérdida solo si es claramente más chico: en logos planos suele ganar
 * por goleada (medido: 54 B contra 606 B en un cuadrado pleno de 512 px).
 */
export interface ImagePreset {
  maxWidth?: number
  maxHeight?: number
  minSide?: number
  /** Tope de los bytes que entran, antes de decodificar. */
  maxBytes?: number
  /** Tope de píxeles que se acepta decodificar (anti bomba de descompresión). */
  maxPixels?: number
  quality: number
  tryLossless?: boolean
  /** Milisegundos máximos de procesamiento total. */
  timeoutMs?: number
}

/** 40 megapíxeles: una foto de cámara típica entra; una cabecera mentirosa, no. */
export const MAX_INPUT_PIXELS = 40_000_000

export const DEFAULT_TIMEOUT_MS = 20_000

/**
 * Los presets de hoy. Los nombres coinciden a propósito con los `kind` de
 * `media.ts` (logo, banner): el mapeo es directo y un preset nuevo para posts
 * no obliga a tocar el pipeline, solo a nombrarlo acá.
 */
export const IMAGE_PRESETS = {
  /**
   * Logo: entra en 512×512, nunca se agranda, conserva la transparencia. El
   * tope de entrada es generoso a propósito (8 MB): el archivo se recodifica
   * entero y lo que sale es un WebP de decenas de KB; el guardia de verdad
   * contra abusos es el tope de píxeles, no los bytes.
   */
  logo: {
    maxWidth: 512,
    maxHeight: 512,
    minSide: 48,
    maxBytes: 8_000_000,
    quality: 82,
    tryLossless: true,
  },
  /**
   * Banner: hasta 1600 px de ancho, conserva la proporción, nunca agranda.
   * 15 MB de entrada para que una foto de celular normal (7–8 MB) entre sin
   * pedirle al usuario que la achique a mano: sale recodificada a ~1600 px.
   */
  banner: {
    maxWidth: 1600,
    minSide: 64,
    maxBytes: 15_000_000,
    quality: 82,
  },
} satisfies Record<string, ImagePreset>

export type ImagePresetName = keyof typeof IMAGE_PRESETS

export type OptimizeResult =
  | {
      ok: true
      bytes: Uint8Array
      type: string
      ext: string
      width: number
      height: number
    }
  | { ok: false; error: string }

/** Ganancia mínima para preferir el lossless: que sea al menos esto más chico. */
const LOSSLESS_WIN = 0.8

const withTimeout = async <T>(
  work: Promise<T>,
  timeoutMs: number,
): Promise<T> => {
  let timer: ReturnType<typeof setTimeout> | undefined
  const elapsed = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error('image-timeout')), timeoutMs)
  })
  try {
    return await Promise.race([work, elapsed])
  } finally {
    if (timer) clearTimeout(timer)
  }
}

/**
 * Recodifica una imagen según el preset (por nombre o el objeto mismo, para
 * los usos que todavía no tienen nombre). Nunca devuelve los bytes de entrada:
 * la salida es siempre un WebP nuevo, sin metadatos.
 */
export async function optimizeImage(
  bytes: Uint8Array,
  preset: ImagePresetName | ImagePreset,
): Promise<OptimizeResult> {
  const config: ImagePreset =
    typeof preset === 'string' ? IMAGE_PRESETS[preset] : preset

  if (bytes.byteLength === 0)
    return { ok: false, error: 'el archivo está vacío' }
  if (config.maxBytes !== undefined && bytes.byteLength > config.maxBytes) {
    return {
      ok: false,
      error: `la imagen supera el máximo de ${Math.round(config.maxBytes / 1_000_000)} MB`,
    }
  }
  if (!detectFormat(bytes))
    return { ok: false, error: 'tiene que ser una imagen PNG, JPG, WEBP o GIF' }

  const timeoutMs = config.timeoutMs ?? DEFAULT_TIMEOUT_MS
  // sharp exige segundos enteros para su timeout nativo.
  const timeoutSeconds = Math.max(1, Math.round(timeoutMs / 1000))
  try {
    // El timeout que aborta de verdad es el nativo de libvips (`.timeout()`
    // en cada pipeline). El `Promise.race` de afuera queda solo de red de
    // seguridad, con 5 s de gracia sobre el presupuesto, por si una instancia
    // no respondiera: así el error que llega es el nativo y el trabajo se corta.
    const out = await withTimeout(
      (async () => {
        const pixels = config.maxPixels ?? MAX_INPUT_PIXELS
        // `animated: false`: si venía animada (GIF/WebP), solo el primer
        // cuadro. `limitInputPixels`: la cabecera no puede anunciar una
        // imagen gigante que explote la memoria al decodificar.
        const fresh = () =>
          sharp(bytes, { animated: false, limitInputPixels: pixels }).timeout({
            seconds: timeoutSeconds,
          })

        const meta = await fresh().metadata()
        const width = meta.width ?? 0
        const height = meta.height ?? 0
        // Con orientación 5–8 los ejes se intercambian al rotar.
        const swapped = (meta.orientation ?? 1) >= 5
        const side = Math.min(
          swapped ? height : width,
          swapped ? width : height,
        )
        if (config.minSide !== undefined && side < config.minSide) {
          return {
            ok: false as const,
            error: `la imagen es demasiado chica: el lado menor tiene que ser de al menos ${config.minSide} px`,
          }
        }

        const sized = () =>
          fresh()
            .rotate()
            .resize({
              width: config.maxWidth,
              height: config.maxHeight,
              fit: 'inside',
              withoutEnlargement: true,
            })
            // sRGB explícito: lo que no es sRGB se convierte, no se arrastra.
            .toColorspace('srgb')

        const lossy = await sized()
          .webp({ quality: config.quality, alphaQuality: config.quality })
          .toBuffer({ resolveWithObject: true })

        let best = lossy
        if (config.tryLossless) {
          const lossless = await sized()
            .webp({ lossless: true })
            .toBuffer({ resolveWithObject: true })
          if (lossless.info.size < lossy.info.size * LOSSLESS_WIN)
            best = lossless
        }

        return {
          ok: true as const,
          bytes: new Uint8Array(best.data),
          type: 'image/webp',
          ext: 'webp',
          width: best.info.width ?? width,
          height: best.info.height ?? height,
        }
      })(),
      timeoutMs + 5_000,
    )
    return out
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error)
    // Cubre el timeout nativo de libvips (`timeout: 100% complete…`) y el
    // sentinel de la red de seguridad (`image-timeout`).
    if (/timeout/i.test(message))
      return { ok: false, error: 'la imagen tardó demasiado en procesarse' }
    if (/pixel limit/i.test(message))
      return { ok: false, error: 'la imagen es demasiado grande' }
    return { ok: false, error: 'no se pudo procesar la imagen' }
  }
}
