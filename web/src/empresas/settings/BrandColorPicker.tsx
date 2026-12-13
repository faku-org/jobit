import { useEffect, useRef, useState } from 'react'
import { useT } from '../../hooks/useLocale.ts'
import {
  clamp,
  extractDominantColors,
  hexToHsv,
  hsvToHex,
  isHexColor,
  mergeSuggestions,
  nudgeHue,
  nudgeHsv,
  type Hsv,
} from './color.ts'
import { inputClass } from './shared.tsx'

const DEFAULT_HSV: Hsv = { hue: 207, saturation: 79, value: 95 }

/**
 * Selector de color propio del panel (nada de `input[type=color]`, que abre
 * el selector del sistema operativo): área de saturación/brillo + deslizador
 * de tono, con puntero y teclado, un campo hex y sugerencias tomadas del
 * logo y el banner de la empresa.
 *
 * El campo hex y el botón «Sin color» viven en la fila de Identidad, a la
 * misma altura que este disparador; acá adentro el hex refleja y manda sobre
 * el mismo estado.
 */
export function BrandColorPicker({
  value,
  logoUrl,
  bannerUrl,
  onChange,
}: {
  /** `#rrggbb`, `''` (sin color) o un hex a medio escribir. */
  value: string
  logoUrl: string
  bannerUrl: string
  onChange: (hex: string) => void
}) {
  const t = useT()
  const [open, setOpen] = useState(false)
  const [suggestions, setSuggestions] = useState<string[]>([])
  const padRef = useRef<HTMLDivElement>(null)
  const hueRef = useRef<HTMLDivElement>(null)
  const dragging = useRef<'pad' | 'hue' | null>(null)

  const valid = isHexColor(value)
  const hsv = (valid ? hexToHsv(value) : null) ?? DEFAULT_HSV
  const hex = hsvToHex(hsv)

  // Las sugerencias salen del logo y el banner ya subidos (mismo origen):
  // se muestrean en un canvas chico y si una imagen no carga, simplemente no
  // aporta colores; el selector sigue funcionando sin ellas.
  useEffect(() => {
    if (!open || suggestions.length > 0) return
    const urls = [logoUrl, bannerUrl].filter(Boolean)
    if (urls.length === 0) return
    let cancelled = false
    const sample = (url: string): Promise<string[]> =>
      new Promise((resolve) => {
        const img = new Image()
        img.crossOrigin = 'anonymous'
        img.onload = () => {
          try {
            const size = 48
            const canvas = document.createElement('canvas')
            canvas.width = size
            canvas.height = size
            const ctx = canvas.getContext('2d', { willReadFrequently: true })
            if (!ctx) return resolve([])
            ctx.drawImage(img, 0, 0, size, size)
            const data = ctx.getImageData(0, 0, size, size).data
            resolve(extractDominantColors(data, 5))
          } catch {
            resolve([])
          }
        }
        img.onerror = () => resolve([])
        img.src = url
      })
    void Promise.all(urls.map(sample)).then((lists) => {
      if (!cancelled) setSuggestions(mergeSuggestions(lists, 5))
    })
    return () => {
      cancelled = true
    }
  }, [open, logoUrl, bannerUrl, suggestions.length])

  const pickFromPad = (clientX: number, clientY: number) => {
    const rect = padRef.current?.getBoundingClientRect()
    if (!rect) return
    const saturation = clamp(((clientX - rect.left) / rect.width) * 100, 0, 100)
    const valuePct = clamp(
      (1 - (clientY - rect.top) / rect.height) * 100,
      0,
      100,
    )
    onChange(hsvToHex({ ...hsv, saturation, value: valuePct }))
  }

  const pickFromHue = (clientX: number) => {
    const rect = hueRef.current?.getBoundingClientRect()
    if (!rect) return
    const hue = clamp(((clientX - rect.left) / rect.width) * 360, 0, 359)
    onChange(hsvToHex({ ...hsv, hue }))
  }

  const onPadPointer = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0 && event.pointerType === 'mouse') return
    dragging.current = 'pad'
    event.currentTarget.setPointerCapture?.(event.pointerId)
    pickFromPad(event.clientX, event.clientY)
  }

  const onHuePointer = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0 && event.pointerType === 'mouse') return
    dragging.current = 'hue'
    event.currentTarget.setPointerCapture?.(event.pointerId)
    pickFromHue(event.clientX)
  }

  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (dragging.current === 'pad') pickFromPad(event.clientX, event.clientY)
    else if (dragging.current === 'hue') pickFromHue(event.clientX)
  }

  const stopDragging = () => {
    dragging.current = null
  }

  const svText = t('panel.identity.brandColorSaturationValue', {
    saturation: Math.round(hsv.saturation),
    value: Math.round(hsv.value),
  })
  const hueText = t('panel.identity.brandColorHueValue', {
    hue: Math.round(hsv.hue),
  })

  return (
    <div className="relative inline-block shrink-0">
      <button
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-label={t('panel.identity.brandColorOpen')}
        className="block h-10.5 w-12 shrink-0 cursor-pointer rounded-xl border border-sky/70 p-1 outline-none focus:border-brand"
        style={
          valid
            ? { backgroundColor: hex }
            : {
                background:
                  'repeating-conic-gradient(var(--color-mist) 0% 25%, var(--color-surface) 0% 50%) 50% / 12px 12px',
              }
        }
        type="button"
        onClick={() => setOpen((current) => !current)}
      >
        <span className="sr-only">
          {valid
            ? t('panel.identity.brandColorCurrent', { color: hex })
            : t('panel.identity.brandColorNoneLabel')}
        </span>
      </button>

      {open ? (
        <div
          aria-label={t('panel.identity.brandColorOpen')}
          className="absolute top-full left-0 z-20 mt-2 block w-64 rounded-2xl border border-sky/70 bg-surface p-3 shadow-[var(--shadow-panel)]"
          role="dialog"
        >
          <span
            aria-label={t('panel.identity.brandColorSaturationValueLabel')}
            aria-valuemax={100}
            aria-valuemin={0}
            aria-valuenow={Math.round(hsv.saturation)}
            aria-valuetext={`${svText} · ${hex}`}
            className="relative block h-36 w-full touch-none rounded-xl outline-none focus:border-brand focus:ring-2 focus:ring-brand/40"
            ref={padRef}
            role="slider"
            tabIndex={0}
            style={{
              background: `linear-gradient(to top, #000, transparent), linear-gradient(to right, #fff, hsl(${hsv.hue} 100% 50%))`,
            }}
            onKeyDown={(event) => {
              const next = nudgeHsv(hsv, event.key, event.shiftKey)
              if (next.handled) {
                event.preventDefault()
                onChange(hsvToHex(next.hsv))
              }
            }}
            onPointerDown={onPadPointer}
            onPointerMove={onPointerMove}
            onPointerUp={stopDragging}
            onPointerCancel={stopDragging}
          >
            <span
              aria-hidden
              className="absolute size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-[var(--shadow-hairline)]"
              style={{
                left: `${hsv.saturation}%`,
                top: `${100 - hsv.value}%`,
                backgroundColor: hex,
              }}
            />
          </span>

          <span
            aria-label={t('panel.identity.brandColorHue')}
            aria-valuemax={360}
            aria-valuemin={0}
            aria-valuenow={Math.round(hsv.hue)}
            aria-valuetext={`${hueText} · ${hex}`}
            className="relative mt-3 block h-4 w-full touch-none rounded-full outline-none focus:ring-2 focus:ring-brand/40"
            ref={hueRef}
            role="slider"
            tabIndex={0}
            style={{
              background:
                'linear-gradient(to right, #f00 0%, #ff0 17%, #0f0 33%, #0ff 50%, #00f 67%, #f0f 83%, #f00 100%)',
            }}
            onKeyDown={(event) => {
              const next = nudgeHue(hsv.hue, event.key, event.shiftKey)
              if (next.handled) {
                event.preventDefault()
                onChange(hsvToHex({ ...hsv, hue: next.hue }))
              }
            }}
            onPointerDown={onHuePointer}
            onPointerMove={onPointerMove}
            onPointerUp={stopDragging}
            onPointerCancel={stopDragging}
          >
            <span
              aria-hidden
              className="absolute top-1/2 size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-surface shadow-[var(--shadow-hairline)]"
              style={{ left: `${(hsv.hue / 360) * 100}%` }}
            />
          </span>

          <div className="mt-3 block">
            <label className="sr-only" htmlFor="brandColorHex">
              {t('panel.identity.brandColorHex')}
            </label>
            <input
              className={`${inputClass.replace('mt-1.5 ', '')} h-10.5`}
              id="brandColorHex"
              type="text"
              value={value}
              onChange={(event) => onChange(event.target.value)}
            />
          </div>

          {suggestions.length > 0 ? (
            <div className="mt-3 block">
              <span className="block text-xs font-medium text-soft">
                {t('panel.identity.brandColorSuggested')}
              </span>
              <span className="mt-1.5 flex flex-wrap gap-1.5">
                {suggestions.map((color) => (
                  <button
                    aria-label={t('panel.identity.brandColorSwatch', {
                      color,
                    })}
                    aria-pressed={valid && color === hex}
                    className="size-8 rounded-lg border border-sky/70 outline-none focus:ring-2 focus:ring-brand/40"
                    key={color}
                    style={{ backgroundColor: color }}
                    title={color}
                    type="button"
                    onClick={() => onChange(color)}
                  />
                ))}
              </span>
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  )
}
