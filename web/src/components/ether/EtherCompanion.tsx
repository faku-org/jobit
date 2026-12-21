import {
  applyCommand,
  EtherStage,
  moveTo,
  useEther,
  type Mood,
  type Reaction,
} from '@wefaber/orb/rig'
import { useReducedMotion } from 'motion/react'
import { useCallback, useEffect, useRef } from 'react'
import { useMotionReduced } from '../../hooks/useDisplay.ts'
import type { EtherMood } from '../../lib/etherOnboarding.ts'

/** Hacia dónde mira o señala Ether: el costado donde está lo que importa. */
export type EtherFacing = 'left' | 'right' | 'down'

/** Lo que dispara una palabra escrita en el recorrido. */
export interface EtherSignal {
  id: number
  reaction: Reaction
  intensity?: number
}

interface EtherCompanionProps {
  mood: EtherMood
  /** Hacia dónde mira cuando señala; el resto del tiempo mira de frente. */
  facing?: EtherFacing
  /** Lado del cuadrado en píxeles que ocupa en el layout. */
  size?: number
  /** Fuerza el modo quieto (o el animado). Sin esto sigue al sistema y a
   * "Reducir movimiento" de Preferencias. */
  still?: boolean
  /** Sigue al mouse, reacciona a clics y mueve el cuerpo por curvas. El
   * onboarding lo prende; apagado, el orbe solo pose. */
  interactive?: boolean
  /** Reacción puntual a una palabra escrita (ver `etherWordReaction`). */
  signal?: EtherSignal | null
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

/** Direcciones de mirada (`gazeX` a la derecha, `gazeY` hacia arriba). */
const GAZE: Record<EtherFacing, { x: number; y: number }> = {
  left: { x: -0.75, y: 0.05 },
  right: { x: 0.75, y: 0.05 },
  down: { x: 0, y: -0.55 },
}

/** El canvas tiene margen de sobra para el anillo, el glow, los satélites y la
 * onda de `ignition` (que llega a ~1 radio de cuerpo y medio por lado): el
 * layout conserva el cuadrado `size`, pero el dibujo no se recorta al arrancar. */
const STAGE_RATIO = 2.3

/** Cuántos píxeles del puntero al centro del orbe llevan la mirada al tope. */
const POINTER_REACH = 220

const HOME = { x: 0.5, y: 0.5 } as const

interface StagePoint {
  x: number
  y: number
}

interface ArcProfile {
  dx: number
  dy: number
  bow: number
  out: number
  back: number
}

const ORB_CLICKS: Reaction[] = ['hop', 'wink', 'laugh', 'spin']

const ORB_CLICK_ARC: ArcProfile = {
  dx: 0.035,
  dy: -0.03,
  bow: 0.55,
  out: 300,
  back: 380,
}

/** Cada reacción de palabra tiene su pequeño gesto en curva dentro del stage. */
const REACTION_ARCS: Partial<Record<Reaction, ArcProfile>> = {
  excited: { dx: 0.032, dy: -0.04, bow: 0.55, out: 320, back: 420 },
  hop: { dx: 0.022, dy: -0.03, bow: 0.45, out: 260, back: 340 },
  wink: { dx: 0.028, dy: -0.018, bow: 0.4, out: 240, back: 320 },
  ground: { dx: -0.028, dy: 0.014, bow: 0.35, out: 460, back: 560 },
  nod: { dx: 0, dy: 0.012, bow: 0.3, out: 220, back: 280 },
}

const clamp = (value: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, value))

/**
 * Ether, la presencia que acompaña un recorrido, con el orbe de la casa
 * (`@wefaber/orb`, variante `mesh`, paleta `ether`). Es decoración
 * (`aria-hidden`): lo que dice va siempre como texto aparte.
 *
 * El estado y la expresión del orbe salen de `ETHER_ORB` según el ánimo del
 * guion; con "Reducir movimiento" (el del sistema o el de Preferencias) queda
 * quieto, sin intro, ambiente, seguimiento ni gestos, pero sigue mostrando el
 * gesto de cada ánimo.
 *
 * Con `interactive`, mientras está montado escucha el puntero con listeners
 * pasivos sobre `window` (no frena clics ni teclado ni touch): la mirada sigue
 * al mouse con los resortes del rig, un clic cerca del orbe dispara una
 * reacción y un clic en cualquier otro lado lo hace ladearse hacia ese punto.
 * Todos los desplazamientos del cuerpo recorren una curva de Bézier quadratica
 * (`followArc`), nunca una traslación en seco.
 */
export function EtherCompanion({
  mood,
  facing = 'down',
  size = 72,
  still,
  interactive = false,
  signal = null,
  className = '',
}: EtherCompanionProps) {
  const preferred = useMotionReduced()
  const system = useReducedMotion()
  const quiet = still ?? (preferred || system === true)
  const ether = useEther({ state: 'idle' })
  const stage = Math.round(size * STAGE_RATIO)

  const rootRef = useRef<HTMLSpanElement>(null)
  const arcRef = useRef<{ raf: number } | null>(null)
  const pointRef = useRef<StagePoint>({ x: HOME.x, y: HOME.y })
  const pointerOn = useRef(false)
  const lastSignal = useRef<number | null>(null)
  const orbClicks = useRef(0)

  const applyGaze = useCallback(
    (x: number, y: number) => {
      applyCommand(ether, { type: 'lookAt', x: 0.5 + x / 3, y: 0.5 - y / 3 })
    },
    [ether],
  )

  const stopArc = useCallback(() => {
    if (arcRef.current) cancelAnimationFrame(arcRef.current.raf)
    arcRef.current = null
  }, [])

  const followArc = useCallback(
    (to: StagePoint, bow: number, ms: number, done: () => void) => {
      const from = { ...pointRef.current }
      const dx = to.x - from.x
      const dy = to.y - from.y
      const control = {
        x: (from.x + to.x) / 2 - dy * bow,
        y: (from.y + to.y) / 2 + dx * bow,
      }
      const handle = { raf: 0 }
      const start = performance.now()
      arcRef.current = handle
      const tick = (now: number) => {
        if (arcRef.current !== handle) return
        const t = Math.min(1, (now - start) / ms)
        const u = 1 - t
        pointRef.current = {
          x: u * u * from.x + 2 * u * t * control.x + t * t * to.x,
          y: u * u * from.y + 2 * u * t * control.y + t * t * to.y,
        }
        moveTo(ether, pointRef.current.x, pointRef.current.y)
        if (t < 1) {
          handle.raf = requestAnimationFrame(tick)
          return
        }
        arcRef.current = null
        done()
      }
      handle.raf = requestAnimationFrame(tick)
    },
    [ether],
  )

  const gesture = useCallback(
    (profile: ArcProfile) => {
      stopArc()
      const target = { x: HOME.x + profile.dx, y: HOME.y + profile.dy }
      followArc(target, profile.bow, profile.out, () => {
        followArc(
          { x: HOME.x, y: HOME.y },
          -profile.bow,
          profile.back,
          () => {},
        )
      })
    },
    [followArc, stopArc],
  )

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

  /* Quieto: se frena cualquier gesto en curso y el cuerpo vuelve al centro. */
  useEffect(() => {
    if (!quiet) return
    stopArc()
    pointerOn.current = false
    pointRef.current = { x: HOME.x, y: HOME.y }
    applyCommand(ether, { type: 'moveTo', x: HOME.x, y: HOME.y })
  }, [ether, quiet, stopArc])

  useEffect(() => () => stopArc(), [stopArc])

  useEffect(() => {
    if (pointerOn.current) return
    const gaze = GAZE[facing]
    applyGaze(gaze.x, gaze.y)
  }, [applyGaze, facing, quiet])

  useEffect(() => {
    if (!signal) return
    if (lastSignal.current === signal.id) return
    lastSignal.current = signal.id
    if (quiet) return
    applyCommand(ether, {
      type: 'react',
      reaction: signal.reaction,
      intensity: signal.intensity ?? 0.85,
    })
    const arc = REACTION_ARCS[signal.reaction]
    if (arc) gesture(arc)
  }, [ether, gesture, quiet, signal])

  useEffect(() => {
    if (!interactive || quiet) return
    const root = rootRef.current
    if (!root) return
    let frame = 0
    let pending: { x: number; y: number } | null = null
    const orbCentre = () => {
      const rect = root.getBoundingClientRect()
      return {
        rect,
        cx: rect.left + rect.width / 2,
        cy: rect.top + rect.height / 2,
      }
    }
    const lookAtPointer = (clientX: number, clientY: number) => {
      const { cx, cy } = orbCentre()
      applyGaze(
        clamp((clientX - cx) / POINTER_REACH, -1, 1) * 0.95,
        clamp(-(clientY - cy) / POINTER_REACH, -1, 1) * 0.95,
      )
    }
    const onMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return
      pointerOn.current = true
      pending = { x: event.clientX, y: event.clientY }
      if (frame) return
      frame = requestAnimationFrame(() => {
        frame = 0
        if (!pending) return
        const next = pending
        pending = null
        lookAtPointer(next.x, next.y)
      })
    }
    const release = () => {
      pointerOn.current = false
      if (frame) {
        cancelAnimationFrame(frame)
        frame = 0
      }
      pending = null
      const gaze = GAZE[facing]
      applyGaze(gaze.x, gaze.y)
    }
    const onOut = (event: PointerEvent) => {
      if (event.relatedTarget === null) release()
    }
    const onDown = (event: PointerEvent) => {
      if (event.pointerType === 'touch' || event.button !== 0) return
      const { rect, cx, cy } = orbCentre()
      const dx = event.clientX - cx
      const dy = event.clientY - cy
      pointerOn.current = true
      applyGaze(
        clamp(dx / POINTER_REACH, -1, 1) * 0.95,
        clamp(-dy / POINTER_REACH, -1, 1) * 0.95,
      )
      if (Math.hypot(dx, dy) <= Math.max(rect.width, rect.height) * 0.9) {
        const reaction =
          ORB_CLICKS[orbClicks.current % ORB_CLICKS.length] ?? 'hop'
        orbClicks.current += 1
        applyCommand(ether, { type: 'react', reaction, intensity: 0.9 })
        gesture({
          ...ORB_CLICK_ARC,
          bow:
            orbClicks.current % 2 === 0
              ? -ORB_CLICK_ARC.bow
              : ORB_CLICK_ARC.bow,
        })
        return
      }
      applyCommand(ether, { type: 'react', reaction: 'nod', intensity: 0.45 })
      gesture({
        dx: clamp(dx / 320, -1, 1) * 0.045,
        dy: clamp(dy / 320, -1, 1) * 0.032,
        bow: 0.35,
        out: 280,
        back: 360,
      })
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('pointerdown', onDown, { passive: true })
    window.addEventListener('pointerout', onOut, { passive: true })
    window.addEventListener('blur', release)
    return () => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerdown', onDown)
      window.removeEventListener('pointerout', onOut)
      window.removeEventListener('blur', release)
      if (frame) cancelAnimationFrame(frame)
      pointerOn.current = false
    }
  }, [applyGaze, ether, facing, gesture, interactive, quiet])

  return (
    <span
      ref={rootRef}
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
