import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { AnnotateOverlay } from '../components/dev/annotate/AnnotateOverlay.tsx'
import './annotate.css'

/**
 * Entrada dev-only de la herramienta de anotaciones para las páginas que no
 * pasan por `main.tsx` (SSR de la API, panel, empresas y legales). La API la
 * inyecta en desarrollo y Vite la sirve como módulo; en el build no existe.
 */
const ROOT_ID = 'wefaber-annotate-root'

if (!document.getElementById(ROOT_ID)) {
  const host = document.createElement('div')
  host.id = ROOT_ID
  document.body.append(host)
  createRoot(host).render(
    <StrictMode>
      <AnnotateOverlay />
    </StrictMode>,
  )
}
