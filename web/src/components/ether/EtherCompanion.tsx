import { m, useReducedMotion, type TargetAndTransition } from 'motion/react'
import { useId, type CSSProperties } from 'react'
import { useMotionReduced } from '../../hooks/useDisplay.ts'
import type { EtherMood } from '../../lib/etherOnboarding.ts'

/** Hacia dónde mira o señala Ether: el costado donde está lo que importa. */
export type EtherFacing = 'left' | 'right' | 'down'

interface EtherCompanionProps {
  mood: EtherMood
  /** Hacia dónde mira cuando señala; el resto del tiempo mira de frente. */
  facing?: EtherFacing
  /** Lado del cuadrado en píxeles. */
  size?: number
  /** Fuerza el modo quieto (o el animado). Sin esto sigue al sistema y a
   * "Reducir movimiento" de Preferencias. */
  still?: boolean
  className?: string
}

/**
 * Ether, la presencia que acompaña un recorrido: un orbe de la paleta de la
 * casa (el azul de la isla, el aro en `sky`/`brand`) con una cara mínima. Es
 * decoración (`aria-hidden`): lo que dice va siempre como texto aparte.
 *
 * Cinco estados, y cada uno se distingue sin movimiento (la cara cambia):
 * saluda, piensa, señala, celebra y acompaña. Con movimiento, todo es
 * `transform` y `opacity`, sin tocar el layout; con "Reducir movimiento" (el
 * del sistema o el de Preferencias) queda la cara y nada se anima.
 */
export function EtherCompanion({
  mood,
  facing = 'down',
  size = 64,
  still,
  className = '',
}: EtherCompanionProps) {
  const preferred = useMotionReduced()
  const system = useReducedMotion()
  const quiet = still ?? (preferred || system === true)
  const gradient = `ether-${useId().replace(/\W/g, '')}`

  return (
    <span
      aria-hidden
      className={`pointer-events-none relative inline-block shrink-0 ${className}`.trim()}
      data-mood={mood}
      data-still={quiet ? 'true' : 'false'}
      style={{ width: size, height: size }}
    >
      <m.span
        className="absolute inset-0 block"
        {...(quiet ? {} : { animate: bodyMotion(mood, facing) })}
      >
        <m.span
          className="absolute inset-[7%] rounded-full bg-brand/20"
          {...(quiet
            ? {}
            : {
                animate: {
                  scale: [1, 1.07, 1],
                  opacity:
                    mood === 'support' ? [0.55, 0.8, 0.55] : [0.8, 1, 0.8],
                },
                transition: {
                  duration: 3.6,
                  repeat: Infinity,
                  ease: 'easeInOut',
                },
              })}
        />

        <svg
          className="absolute inset-0 size-full"
          focusable="false"
          viewBox="0 0 80 80"
        >
          <defs>
            <radialGradient cx="34%" cy="26%" id={gradient} r="85%">
              <stop
                offset="0"
                style={{
                  stopColor:
                    'color-mix(in srgb, var(--color-brand) 55%, var(--color-panel))',
                }}
              />
              <stop offset="1" style={{ stopColor: 'var(--color-panel)' }} />
            </radialGradient>
          </defs>
          <circle
            cx="40"
            cy="40"
            fill={`url(#${gradient})`}
            r="22"
            className="stroke-sky"
            strokeWidth="1.4"
          />
          <Face facing={facing} mood={mood} />
        </svg>

        {satellites(mood, facing).map((dot) => (
          <Satellite key={dot.id} dot={dot} quiet={quiet} size={size} />
        ))}
      </m.span>
    </span>
  )
}

/** La cara de cada estado. Eyes y boca en `onpanel`, que se lee sobre el orbe. */
function Face({ mood, facing }: { mood: EtherMood; facing: EtherFacing }) {
  const stroke = 'fill-none stroke-onpanel'
  const line = {
    strokeWidth: 2.4,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
  } as const

  /* Hacia dónde van las pupilas: a donde señala, o arriba cuando piensa. */
  const [dx, dy] =
    mood === 'think'
      ? [1.5, -1.5]
      : mood === 'point'
        ? facing === 'right'
          ? [2.5, 0]
          : facing === 'left'
            ? [-2.5, 0]
            : [0, 2]
        : [0, 0]

  const happy = mood === 'greet' || mood === 'celebrate'

  return (
    <g>
      {happy ? (
        <>
          <path className={stroke} d="M29.5 39 Q33 34.5 36.5 39" {...line} />
          <path className={stroke} d="M43.5 39 Q47 34.5 50.5 39" {...line} />
        </>
      ) : (
        <>
          <circle className="fill-onpanel" cx={33 + dx} cy={38 + dy} r="2.5" />
          <circle className="fill-onpanel" cx={47 + dx} cy={38 + dy} r="2.5" />
        </>
      )}

      {mood === 'support' ? (
        <>
          <path className={stroke} d="M28.5 33.5 L37 31" {...line} />
          <path className={stroke} d="M43 31 L51.5 33.5" {...line} />
        </>
      ) : null}

      {mood === 'celebrate' ? (
        <path className="fill-onpanel" d="M34 45 Q40 56 46 45 Z" />
      ) : mood === 'think' ? (
        <path className={stroke} d="M36.5 48 H43.5" {...line} />
      ) : mood === 'greet' ? (
        <path className={stroke} d="M34 45.5 Q40 52 46 45.5" {...line} />
      ) : (
        <path className={stroke} d="M35.5 46.5 Q40 50 44.5 46.5" {...line} />
      )}
    </g>
  )
}

interface Dot {
  id: string
  /** Posición en grados sobre la órbita, 0 arriba. */
  angle: number
  /** Diámetro como fracción del lado. */
  diameter: number
  mood: EtherMood
}

/** Los puntos que giran alrededor: la mano que saluda, los pensamientos, el
 * dedo que señala, el confeti y el compañero callado. */
function satellites(mood: EtherMood, facing: EtherFacing): Dot[] {
  switch (mood) {
    case 'greet':
      return [{ id: 'wave', angle: 40, diameter: 0.11, mood }]
    case 'think':
      return [0, 120, 240].map((angle) => ({
        id: `think-${angle}`,
        angle,
        diameter: 0.075,
        mood,
      }))
    case 'point':
      return [
        {
          id: 'point',
          angle: facing === 'right' ? 90 : facing === 'left' ? -90 : 180,
          diameter: 0.11,
          mood,
        },
      ]
    case 'celebrate':
      return [0, 60, 120, 180, 240, 300].map((angle) => ({
        id: `spark-${angle}`,
        angle,
        diameter: 0.075,
        mood,
      }))
    case 'support':
      return [{ id: 'near', angle: 145, diameter: 0.09, mood }]
  }
}

function Satellite({
  dot,
  quiet,
  size,
}: {
  dot: Dot
  quiet: boolean
  size: number
}) {
  const style: CSSProperties = { rotate: `${dot.angle}deg` }
  const dotStyle: CSSProperties = {
    width: size * dot.diameter,
    height: size * dot.diameter,
  }
  const burst = dot.mood === 'celebrate'
  const base = 'absolute left-1/2 top-[4%] -translate-x-1/2 rounded-full'

  if (quiet) {
    return (
      <span className="absolute inset-0" style={style}>
        <span
          className={`${base} bg-sky ${burst ? 'opacity-80' : ''}`}
          style={dotStyle}
        />
      </span>
    )
  }

  return (
    <m.span className="absolute inset-0" style={style} {...orbitMotion(dot)}>
      <m.span
        className={`${base} bg-sky`}
        style={dotStyle}
        {...dotMotion(dot, size)}
      />
    </m.span>
  )
}

/** El cuerpo: flota, se mece, rebota o se asoma hacia donde señala. */
function bodyMotion(mood: EtherMood, facing: EtherFacing): TargetAndTransition {
  const loop = { repeat: Infinity, ease: 'easeInOut' } as const
  switch (mood) {
    case 'greet':
      return { y: [0, -3, 0], transition: { ...loop, duration: 3.4 } }
    case 'think':
      return {
        y: [0, -2, 0],
        rotate: [0, -3, 0, 3, 0],
        transition: { ...loop, duration: 5.2 },
      }
    case 'point':
      return facing === 'down'
        ? { y: [0, 3, 0], transition: { ...loop, duration: 1.8 } }
        : {
            x: facing === 'right' ? [0, 3, 0] : [0, -3, 0],
            transition: { ...loop, duration: 1.8 },
          }
    case 'celebrate':
      return {
        y: [0, -9, 0, -3, 0],
        scale: [1, 1.06, 1, 1.02, 1],
        transition: {
          duration: 1.1,
          ease: 'easeOut',
          repeat: 1,
          repeatDelay: 1.6,
        },
      }
    case 'support':
      return {
        rotate: [-3, 3, -3],
        transition: { ...loop, duration: 5.6 },
      }
  }
}

/** Lo que hace girar el cuadrado que lleva al punto. */
function orbitMotion(dot: Dot): {
  initial?: false
  animate?: TargetAndTransition
} {
  switch (dot.mood) {
    case 'greet':
      return {
        animate: {
          rotate: [
            dot.angle,
            dot.angle + 24,
            dot.angle - 6,
            dot.angle + 24,
            dot.angle,
          ],
          transition: {
            duration: 1.6,
            ease: 'easeInOut',
            repeat: Infinity,
            repeatDelay: 2.6,
          },
        },
      }
    case 'think':
      return {
        animate: {
          rotate: [dot.angle, dot.angle + 360],
          transition: { duration: 8, ease: 'linear', repeat: Infinity },
        },
      }
    default:
      return {}
  }
}

/** Lo que hace el punto mismo: late, se aleja o respira. */
function dotMotion(dot: Dot, size: number): { animate?: TargetAndTransition } {
  switch (dot.mood) {
    case 'point':
      return {
        animate: {
          scale: [1, 1.3, 1],
          transition: { duration: 1.4, ease: 'easeInOut', repeat: Infinity },
        },
      }
    case 'celebrate':
      return {
        animate: {
          y: [0, -size * 0.1],
          opacity: [1, 0],
          scale: [1, 0.4],
          transition: {
            duration: 0.9,
            ease: 'easeOut',
            repeat: 1,
            repeatDelay: 1.8,
          },
        },
      }
    case 'support':
      return {
        animate: {
          opacity: [0.5, 1, 0.5],
          transition: { duration: 3.6, ease: 'easeInOut', repeat: Infinity },
        },
      }
    default:
      return {}
  }
}
