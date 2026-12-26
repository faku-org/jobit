/**
 * Text and photo out of a PDF, in the browser. pdf.js is a large dependency and
 * most people never open this panel, so it is imported the first time a PDF is
 * actually chosen and lands in its own chunk.
 *
 * The file never leaves the page: it is read straight from the File object.
 * The photo, if the PDF carries one, is decoded from the embedded image,
 * squared and compressed through the same canvas as `PhotoField` (`photo.ts`).
 */
import { CENTERED, encodePhoto } from './photo.ts'

const MAX_PAGES = 12
/** CV photos live on the first page; one extra page covers two-page templates. */
const MAX_PHOTO_PAGES = 2
const MIN_PHOTO_SIDE = 64
const MIN_PHOTO_AREA = 80 * 80

interface TextItem {
  str?: string
  hasEOL?: boolean
}

export interface PdfExtraction {
  text: string
  /** Data URL already squared and compressed, or null if there is no usable photo. */
  photo: string | null
}

export interface PhotoCandidate {
  width: number
  height: number
}

/**
 * Picks the CV photo among the images a page draws: ignores icons and banners
 * and keeps the largest portrait-like image. If none has a photo shape, the
 * largest image big enough to be one is used; tiny marks are never returned.
 */
export function pickCvPhoto<T extends PhotoCandidate>(
  candidates: readonly T[],
): T | null {
  const viable = candidates.filter(
    (candidate) =>
      candidate.width >= MIN_PHOTO_SIDE &&
      candidate.height >= MIN_PHOTO_SIDE &&
      candidate.width * candidate.height >= MIN_PHOTO_AREA,
  )
  if (viable.length === 0) return null
  const photoShaped = viable.filter((candidate) => {
    const ratio = candidate.width / candidate.height
    return ratio >= 0.45 && ratio <= 2.2
  })
  const pool = photoShaped.length > 0 ? photoShaped : viable
  return pool.reduce((best, candidate) =>
    candidate.width * candidate.height > best.width * best.height
      ? candidate
      : best,
  )
}

/**
 * Raw samples as pdf.js gives them (`ImageKind`: 1 = 1 bpp grayscale,
 * 2 = RGB, 3 = RGBA) to RGBA for a canvas. Null when the data does not match
 * the size, so a broken image is skipped instead of painting garbage.
 */
export function imageToRgba(
  width: number,
  height: number,
  kind: number,
  data: ArrayLike<number>,
): Uint8ClampedArray<ArrayBuffer> | null {
  if (width <= 0 || height <= 0) return null
  const pixels = width * height
  const rgba = new Uint8ClampedArray(pixels * 4)

  if (kind === 2) {
    if (data.length < pixels * 3) return null
    for (let i = 0; i < pixels; i++) {
      const from = i * 3
      const to = i * 4
      rgba[to] = data[from] ?? 0
      rgba[to + 1] = data[from + 1] ?? 0
      rgba[to + 2] = data[from + 2] ?? 0
      rgba[to + 3] = 255
    }
    return rgba
  }

  if (kind === 3) {
    if (data.length < pixels * 4) return null
    for (let i = 0; i < pixels * 4; i++) rgba[i] = data[i] ?? 0
    return rgba
  }

  if (kind === 1) {
    if (data.length === 0) return null
    const rowBytes = (width + 7) >> 3
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const byte = data[y * rowBytes + (x >> 3)] ?? 255
        const value = ((byte >> (7 - (x & 7))) & 1) === 1 ? 255 : 0
        const to = (y * width + x) * 4
        rgba[to] = value
        rgba[to + 1] = value
        rgba[to + 2] = value
        rgba[to + 3] = 255
      }
    }
    return rgba
  }

  return null
}

interface RawPdfImage extends PhotoCandidate {
  kind?: number
  data?: ArrayLike<number>
  bitmap?: ImageBitmap
}

interface OperatorPage {
  getOperatorList(): Promise<{ fnArray: number[]; argsArray: unknown[] }>
  objs: {
    has(id: string): boolean
    get(id: string, callback?: (data: unknown) => void): unknown
  }
}

function asRawImage(
  data: unknown,
  width?: number,
  height?: number,
): RawPdfImage | null {
  if (typeof data !== 'object' || data === null) return null
  const raw = data as {
    width?: unknown
    height?: unknown
    kind?: number
    data?: ArrayLike<number>
    bitmap?: ImageBitmap
  }
  const bitmap = raw.bitmap
  const w =
    typeof raw.width === 'number'
      ? raw.width
      : typeof width === 'number' && width > 0
        ? width
        : (bitmap?.width ?? NaN)
  const h =
    typeof raw.height === 'number'
      ? raw.height
      : typeof height === 'number' && height > 0
        ? height
        : (bitmap?.height ?? NaN)
  if (!Number.isFinite(w) || !Number.isFinite(h) || w <= 0 || h <= 0) {
    return null
  }
  return {
    width: w,
    height: h,
    kind: raw.kind,
    data: raw.data,
    bitmap,
  }
}

/**
 * The worker sends image pixels in separate `obj` messages, often after the
 * operator list promise resolves; the callback of `objs.get` fires when they
 * land. A page with an image that never arrives keeps its text.
 */
function resolveImage(
  page: OperatorPage,
  id: string,
  timeoutMs = 1500,
): Promise<RawPdfImage | null> {
  return new Promise((resolve) => {
    let done = false
    const finish = (data: unknown) => {
      if (done) return
      done = true
      clearTimeout(timer)
      resolve(asRawImage(data))
    }
    const timer = setTimeout(() => finish(null), timeoutMs)
    try {
      if (page.objs.has(id)) finish(page.objs.get(id))
      else page.objs.get(id, (data: unknown) => finish(data))
    } catch {
      finish(null)
    }
  })
}

interface ImageOps {
  image: number
  imageRepeat: number
  inline: number
  inlineGroup: number
}

/** Draws one raw pdf.js image through the same square crop/JPEG canvas as the
 * profile photo field. Returns null if it cannot be decoded. */
function imageToDataUrl(image: RawPdfImage): string | null {
  if (typeof document === 'undefined') return null
  const bitmap = image.bitmap
  const width = image.width
  const height = image.height
  if (width <= 0 || height <= 0) return null

  if (bitmap) {
    try {
      return encodePhoto(bitmap, width, height, CENTERED) || null
    } finally {
      if (typeof bitmap.close === 'function') bitmap.close()
    }
  }

  if (typeof image.kind !== 'number' || !image.data) return null
  const rgba = imageToRgba(width, height, image.kind, image.data)
  if (!rgba) return null
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const context = canvas.getContext('2d')
  if (!context) return null
  context.putImageData(new ImageData(rgba, width, height), 0, 0)
  return encodePhoto(canvas, width, height, CENTERED) || null
}

async function pageImages(
  page: OperatorPage,
  ops: ImageOps,
): Promise<RawPdfImage[]> {
  const pending: Promise<RawPdfImage | null>[] = []
  try {
    const list = await page.getOperatorList()
    for (let index = 0; index < list.fnArray.length; index++) {
      const fn = list.fnArray[index]
      if (
        fn !== ops.image &&
        fn !== ops.imageRepeat &&
        fn !== ops.inline &&
        fn !== ops.inlineGroup
      ) {
        continue
      }
      const args = list.argsArray[index]
      if (!Array.isArray(args)) continue
      const arg: unknown = args[0]
      if (fn === ops.image || fn === ops.imageRepeat) {
        if (typeof arg !== 'string') continue
        pending.push(resolveImage(page, arg))
      } else {
        const width = typeof args[1] === 'number' ? args[1] : undefined
        const height = typeof args[2] === 'number' ? args[2] : undefined
        pending.push(Promise.resolve(asRawImage(arg, width, height)))
      }
    }
  } catch (cause) {
    /** A page with an image pdf.js cannot decode still gives its text. */
    console.warn('PDF image scan failed', cause)
  }
  const resolved = await Promise.all(pending)
  return resolved.filter((image): image is RawPdfImage => image !== null)
}

async function openPdf(file: File) {
  const pdfjs = await import('pdfjs-dist')

  /**
   * The worker goes through Vite's `?worker` so it ships as a `.js` chunk.
   * Served as `.mjs`, nginx sends it as `application/octet-stream`; with
   * `nosniff` the browser refuses it as a module and every PDF fails to open.
   * One worker per page, reused on later reads.
   */
  if (!pdfjs.GlobalWorkerOptions.workerPort) {
    const { default: PdfWorker } =
      await import('pdfjs-dist/build/pdf.worker.min.mjs?worker')
    pdfjs.GlobalWorkerOptions.workerPort = new PdfWorker()
  }

  const data = new Uint8Array(await file.arrayBuffer())
  const document = await pdfjs.getDocument({ data }).promise
  return { pdfjs, document }
}

async function readPdf(file: File, withPhoto: boolean): Promise<PdfExtraction> {
  const { pdfjs, document } = await openPdf(file)
  const ops: ImageOps = {
    image: pdfjs.OPS.paintImageXObject,
    imageRepeat: pdfjs.OPS.paintImageXObjectRepeat,
    inline: pdfjs.OPS.paintInlineImageXObject,
    inlineGroup: pdfjs.OPS.paintInlineImageXObjectGroup,
  }

  try {
    const pages: string[] = []
    let photo: string | null = null

    for (
      let number = 1;
      number <= Math.min(document.numPages, MAX_PAGES);
      number++
    ) {
      const page = await document.getPage(number)
      const content = await page.getTextContent()

      /** pdf.js hands back positioned runs; the EOL flags rebuild the lines. */
      let line = ''
      const lines: string[] = []

      for (const item of content.items as TextItem[]) {
        if (typeof item.str !== 'string') continue
        line += item.str
        if (item.hasEOL) {
          lines.push(line.trim())
          line = ''
        }
      }
      if (line.trim()) lines.push(line.trim())

      pages.push(lines.join('\n'))

      if (withPhoto && photo === null && number <= MAX_PHOTO_PAGES) {
        try {
          const images = await pageImages(page as unknown as OperatorPage, ops)
          const picked = pickCvPhoto(images)
          if (picked) photo = imageToDataUrl(picked)
        } catch (cause) {
          console.warn('PDF photo extraction failed', cause)
        }
      }

      page.cleanup()
    }

    return { text: pages.join('\n\n'), photo }
  } finally {
    document.cleanup()
  }
}

export async function extractPdfText(file: File): Promise<string> {
  return (await readPdf(file, false)).text
}

/** Reads the text and, if the PDF carries a photo, extracts it locally. */
export async function extractPdf(file: File): Promise<PdfExtraction> {
  return readPdf(file, true)
}
