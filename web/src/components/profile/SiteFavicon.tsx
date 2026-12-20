import { useState } from 'react'
import { iconClass, type IconComponent } from '../../lib/icons.tsx'

interface SiteFaviconProps {
  /** URL del sitio propio; el favicon se pide directo a su origen. */
  url: string
  /** Ícono genérico al que se cae si no hay favicon o la URL no sirve. */
  fallback: IconComponent
  className?: string
}

function originOf(input: string): string {
  try {
    const url = new URL(input)
    return url.protocol === 'https:' || url.protocol === 'http:'
      ? url.origin
      : ''
  } catch {
    return ''
  }
}

/**
 * Favicon del sitio de un link propio (`/favicon.ico` en el mismo origen, sin
 * servicios de terceros). Si falla la carga vuelve al ícono genérico.
 */
export function SiteFavicon({
  url,
  fallback: Fallback,
  className,
}: SiteFaviconProps) {
  const origin = originOf(url)
  const [failedOrigin, setFailedOrigin] = useState('')
  if (origin === '' || failedOrigin === origin) {
    return <Fallback aria-hidden className={className} />
  }
  return (
    <span
      aria-hidden
      className={iconClass(`${className ?? ''} overflow-hidden rounded-sm`)}
    >
      <img
        alt=""
        className="block size-full object-contain"
        decoding="async"
        loading="lazy"
        referrerPolicy="no-referrer"
        src={`${origin}/favicon.ico`}
        onError={() => setFailedOrigin(origin)}
      />
    </span>
  )
}
