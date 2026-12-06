import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '../index.css'
import { applyStoredLocale } from '../lib/locale.ts'
import { Panel } from './Panel.tsx'

applyStoredLocale()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Panel />
  </StrictMode>,
)
