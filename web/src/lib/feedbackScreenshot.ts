/**
 * Captura de pantalla para un reporte de feedback: renderiza la página actual
 * a JPEG con modern-screenshot (carga diferida, solo al enviar). Todo puede
 * fallar —importación, navegador sin soporte, timeout— y el reporte sale igual,
 * sin captura.
 */

export const MAX_SCREENSHOT_CHARS = 1_500_000
const MAX_WIDTH = 1200
const TIMEOUT_MS = 2500
const FIRST_QUALITY = 0.6
const RETRY_QUALITY = 0.4
const RETRY_SCALE = 0.6

function isExcluded(node: Node): boolean {
  if (!(node instanceof Element)) return true
  if (node.closest('[data-feedback-tool]') !== null) return false
  if (
    node.tagName === 'INPUT' &&
    (node.getAttribute('type') ?? '').toLowerCase() === 'password'
  )
    return false
  return true
}

/** Captura la página como data URL JPEG acotada en tamaño, o `undefined`. */
export async function captureFeedbackScreenshot(): Promise<string | undefined> {
  if (typeof document === 'undefined' || document.body === null)
    return undefined

  const hidden: Array<{ el: HTMLElement; display: string }> = []
  for (const el of document.querySelectorAll<HTMLElement>(
    '[data-feedback-tool]',
  )) {
    hidden.push({ el, display: el.style.display })
    el.style.display = 'none'
  }

  const attempt = async (): Promise<string | undefined> => {
    const { domToJpeg } = await import('modern-screenshot')
    const width =
      document.documentElement?.scrollWidth || window.innerWidth || MAX_WIDTH
    const scale = Math.min(1, MAX_WIDTH / Math.max(1, width))
    const first = await domToJpeg(document.body, {
      quality: FIRST_QUALITY,
      scale,
      timeout: TIMEOUT_MS,
      filter: isExcluded,
    })
    if (first.length <= MAX_SCREENSHOT_CHARS) return first
    const retry = await domToJpeg(document.body, {
      quality: RETRY_QUALITY,
      scale: scale * RETRY_SCALE,
      timeout: TIMEOUT_MS,
      filter: isExcluded,
    })
    return retry.length <= MAX_SCREENSHOT_CHARS ? retry : undefined
  }

  try {
    const timedOut = new Promise<undefined>((resolve) => {
      setTimeout(() => resolve(undefined), TIMEOUT_MS)
    })
    return await Promise.race([attempt(), timedOut])
  } catch {
    return undefined
  } finally {
    for (const { el, display } of hidden) el.style.display = display
  }
}
