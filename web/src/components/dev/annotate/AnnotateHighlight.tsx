import { useEffect, useRef } from 'react'
import type { ViewportRect } from './model.ts'
import type { PickHighlight } from './useAnnotate.ts'

/** Caja y etiqueta que siguen al elemento apuntado en modo selección. */
export function AnnotatePickBox({ highlight }: { highlight: PickHighlight }) {
  const { rect, label } = highlight
  return (
    <div
      aria-hidden
      className="pointer-events-none fixed z-0 rounded-lg border-2 border-brand bg-brand/10"
      style={{
        left: rect.x,
        top: rect.y,
        width: rect.width,
        height: rect.height,
      }}
    >
      <span className="absolute bottom-full left-0 mb-1 max-w-full truncate rounded-lg bg-panel px-1.5 py-0.5 text-caption font-medium text-onpanel">
        {label}
      </span>
    </div>
  )
}

/** Destello que marca dónde está el elemento al tocar "Ir". */
export function AnnotateFlash({
  rect,
  flashKey,
}: {
  rect: ViewportRect
  flashKey: number
}) {
  const boxRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const node = boxRef.current
    if (node === null) return
    node.style.opacity = '1'
    const frame = window.requestAnimationFrame(() => {
      node.style.opacity = '0.25'
    })
    return () => window.cancelAnimationFrame(frame)
  }, [flashKey])

  return (
    <div
      ref={boxRef}
      aria-hidden
      className="pointer-events-none fixed z-0 rounded-lg border-2 border-brand bg-brand/15 opacity-100 transition-opacity duration-700 ease-out"
      style={{
        left: rect.x,
        top: rect.y,
        width: rect.width,
        height: rect.height,
      }}
    />
  )
}
