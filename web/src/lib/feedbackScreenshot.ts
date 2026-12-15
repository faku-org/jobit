/**
 * Captura de pantalla para un reporte de feedback: renderiza la página actual
 * y recorta la ventana visible (formato de escritorio, no la página entera) a
 * JPEG con modern-screenshot (carga diferida, solo al enviar). Todo puede
 * fallar —importación, navegador sin soporte, timeout— y el reporte sale igual,
 * sin captura.
 */

export const MAX_SCREENSHOT_CHARS = 1_500_000
const MAX_WIDTH = 1280
const TIMEOUT_MS = 2500
const FIRST_QUALITY = 0.62
const RETRY_QUALITY = 0.42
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

function jpegUnderLimit(
  source: HTMLCanvasElement,
  quality: number,
  scale: number,
): string | undefined {
  if (scale >= 1) {
    const data = source.toDataURL('image/jpeg', quality)
    return data.length <= MAX_SCREENSHOT_CHARS ? data : undefined
  }
  const small = document.createElement('canvas')
  small.width = Math.max(1, Math.round(source.width * scale))
  small.height = Math.max(1, Math.round(source.height * scale))
  const context = small.getContext('2d')
  if (context === null) return undefined
  context.drawImage(source, 0, 0, small.width, small.height)
  const data = small.toDataURL('image/jpeg', quality)
  return data.length <= MAX_SCREENSHOT_CHARS ? data : undefined
}

/** Captura la ventana visible como data URL JPEG acotada en tamaño, o `undefined`. */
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
    const { domToCanvas } = await import('modern-screenshot')
    const root = document.documentElement
    const viewportWidth = Math.max(1, window.innerWidth || root.clientWidth)
    const viewportHeight = Math.max(1, window.innerHeight || root.clientHeight)
    const fullWidth = Math.max(viewportWidth, root.scrollWidth)
    const scale = Math.min(1, MAX_WIDTH / viewportWidth)

    const full = await domToCanvas(root, {
      scale,
      timeout: TIMEOUT_MS,
      filter: isExcluded,
      features: { restoreScrollPosition: true },
    })

    /* El canvas puede salir a otro tamaño que el CSS por el scale/borde; se
       recorta con la proporción real para quedarse con la ventana actual. */
    const ratio = full.width / fullWidth
    const sourceX = Math.max(0, Math.round(window.scrollX * ratio))
    const sourceY = Math.max(0, Math.round(window.scrollY * ratio))
    const sourceW = Math.min(
      full.width - sourceX,
      Math.max(1, Math.round(viewportWidth * ratio)),
    )
    const sourceH = Math.min(
      full.height - sourceY,
      Math.max(1, Math.round(viewportHeight * ratio)),
    )
    const shot = document.createElement('canvas')
    shot.width = sourceW
    shot.height = sourceH
    const context = shot.getContext('2d')
    if (context === null) return undefined
    context.drawImage(
      full,
      sourceX,
      sourceY,
      sourceW,
      sourceH,
      0,
      0,
      sourceW,
      sourceH,
    )

    return (
      jpegUnderLimit(shot, FIRST_QUALITY, 1) ??
      jpegUnderLimit(shot, RETRY_QUALITY, RETRY_SCALE)
    )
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
