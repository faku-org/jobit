import {
  applyCommand,
  EtherStage,
  useEther,
  type Mood,
  type Reaction,
} from '@wefaber/orb/rig'
import { useReducedMotion } from 'motion/react'
import { useEffect } from 'react'
import { useMotionReduced } from '../../hooks/useDisplay.ts'
import type { EtherMood } from '../../lib/etherOnboarding.ts'

/** Hacia dónde mira o señala Ether: el costado donde está lo que importa. */
export type EtherFacing = 'left' | 'right' | 'down'

interface EtherCompanionProps {
  mood: EtherMood
  /** Hacia dónde mira cuando señala; el resto del tiempo mira de frente. */
  facing?: EtherFacing
  /** Lado del cuadrado en píxeles que ocupa en el layout. */
  size?: number
  /** Fuerza el modo quieto (o el animado). Sin esto sigue al sistema y a
   * "Reducir movimiento" de Preferencias. */
  still?: boolean
  className?: string
}

type OrbState = 'idle' | 'thinking' | 'attention' | 'resting'

/** Lo que cada ánimo del guion le pide al orbe de `@wefaber/orb`: el estado
 * del cuerpo y la expresión que lo distinguen sin depender del movimiento. */
export const ETHER_ORB: Record<
  EtherMood,
  { state: OrbState; expression: Mood; reaction?: Reaction }
> = {
  greet: { state: 'idle', expression: 'happy', reaction: 'nod' },
  think: { state: 'thinking', expression: 'curious' },
  point: { state: 'attention', expression: 'curious' },
  celebrate: { state: 'idle', expression: 'happy', reaction: 'excited' },
  support: { state: 'resting', expression: 'neutral' },
}

const GAZE: Record<EtherFacing, { x: number; y: number }> = {
  left: { x: -0.75, y: 0.05 },
  right: { x: 0.75, y: 0.05 },
  down: { x: 0, y: 0.55 },
}

/**
 * Ether, la presencia que acompaña un recorrido, con el orbe de la casa
 * (`@wefaber/orb`, variante `mesh`, paleta `ether`). Es decoración
 * (`aria-hidden`): lo que dice va siempre como texto aparte.
 *
 * El estado y la expresión del orbe salen de `ETHER_ORB` según el ánimo del
 * guion; con "Reducir movimiento" (el del sistema o el de Preferencias) queda
 * quieto, sin intro ni ambiente, pero sigue mostrando el gesto de cada ánimo.
 */
export function EtherCompanion({
  mood,
  facing = 'down',
  size = 72,
  still,
  className = '',
}: EtherCompanionProps) {
  const preferred = useMotionReduced()
  const system = useReducedMotion()
  const quiet = still ?? (preferred || system === true)
  const ether = useEther({ state: 'idle' })
  /* El canvas tiene margen para el glow y los satélites; el layout conserva
     el cuadrado `size` para no mover la burbuja ni la tarjeta. */
  const stage = Math.round(size * 1.5)

  useEffect(() => {
    const orb = ETHER_ORB[mood]
    applyCommand(ether, { type: 'state', state: orb.state })
    applyCommand(ether, { type: 'mood', mood: orb.expression })
    if (orb.reaction) {
      applyCommand(ether, {
        type: 'react',
        reaction: orb.reaction,
        intensity: 0.8,
      })
    }
  }, [ether, mood])

  useEffect(() => {
    const gaze = GAZE[facing]
    applyCommand(ether, { type: 'lookAt', x: gaze.x, y: gaze.y })
  }, [ether, facing])

  return (
    <span
      aria-hidden
      className={`pointer-events-none relative inline-block shrink-0 ${className}`.trim()}
      data-mood={mood}
      data-still={quiet ? 'true' : 'false'}
      style={{ width: size, height: size }}
    >
      <EtherStage
        ambient={!quiet}
        className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
        ether={ether}
        height={stage}
        intro={quiet ? 'none' : 'ignition'}
        label={false}
        meshPalette="ether"
        paused={quiet}
        size={size}
        variant="mesh"
        width={stage}
      />
    </span>
  )
}
