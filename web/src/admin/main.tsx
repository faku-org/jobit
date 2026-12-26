import { LazyMotion } from 'motion/react'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '../index.css'
import { MotionPreference } from '../components/ui/MotionPreference.tsx'
import { applyStoredLocale } from '../lib/locale.ts'
import { Panel } from './Panel.tsx'

applyStoredLocale()

/** Igual que la app: las features de motion bajan después del primer pintado. */
const features = () =>
  import('../lib/motionFeatures.ts').then((module) => module.default)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <LazyMotion features={features} strict>
      <MotionPreference>
        <Panel />
      </MotionPreference>
    </LazyMotion>
  </StrictMode>,
)
