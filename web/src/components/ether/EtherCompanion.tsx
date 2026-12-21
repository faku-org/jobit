import {
  applyCommand,
  EtherStage,
  useEther,
  type Mood,
  type Reaction,
} from '@wefaber/orb/rig'
import { useEffect, useRef } from 'react'
import { useQuietMotion } from '../../hooks/useQuietMotion.ts'
import type { EtherMood } from '../../lib/etherOnboarding.ts'
import { etherWordGestures, type EtherGesture } from '../../lib/etherWords.ts'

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
  /** Ether sigue al mouse con la mirada y un suave inclinarse, reacciona a los
   * clics (en el orbe y en los controles) y a ciertas palabras escritas en un
   * campo. No toma eventos: escucha a nivel de documento, sin foco ni
   * `preventDefault`. Con movimiento reducido no hace nada. */
  interactive?: boolean
  className?: string
}

/** El canvas es este múltiplo del cuerpo: aire para el glow, el encendido y los satélites. */
const STAGE_FACTOR = 2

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

/** Cuánto del escenario se inclina hacia el mouse (fracción del lado). */
const LEAN = 0.1
/** Sin mover el mouse este tiempo, vuelve a mirar hacia la tarjeta. */
const IDLE_MS = 3200
/** Espera tras la última tecla para leer lo escrito (no reacciona a mitad de palabra). */
const WORDS_MS = 450
/** Entre dos reacciones, para no encadenar gestos. */
const COOLDOWN_MS = 700
/** El orbe y su alrededor cuentan como "el orbe" para un clic (× tamaño). */
const POKE_RADIUS = 0.75
/** Lo que se hace al tocar el orbe, en orden: cada toque, el siguiente. */
const POKES: readonly EtherGesture[] = [
  'hop',
  'wink',
  'laugh',
  'surprise',
  'excited',
]
const CONTROL =
  'button, a[href], [role="button"], [role="radio"], [role="checkbox"], [role="switch"], label, summary'
/** Tipos de campo cuyo texto se lee para buscar palabras: nunca claves ni datos de contacto. */
const WORD_FIELDS = new Set(['', 'text', 'search'])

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
  interactive = false,
  className = '',
}: EtherCompanionProps) {
  const reduced = useQuietMotion()
  const quiet = still ?? reduced
  const ether = useEther({ state: 'idle' })
  const root = useRef<HTMLSpanElement>(null)
  const facingRef = useRef(facing)
  /* El canvas tiene margen para el glow, los satélites y el encendido, que
     crecen más allá del cuerpo; el layout conserva el cuadrado `size` para no
     mover la burbuja ni la tarjeta. Con 1,5 el encendido se cortaba en el
     borde del canvas. */
  const stage = Math.round(size * STAGE_FACTOR)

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
    facingRef.current = facing
    const gaze = GAZE[facing]
    applyCommand(ether, { type: 'lookAt', x: gaze.x, y: gaze.y })
  }, [ether, facing])

  useEffect(() => {
    const el = root.current
    if (!interactive || quiet || !el) return

    const clamp = (value: number) => Math.max(-1, Math.min(1, value))
    const center = () => {
      const box = el.getBoundingClientRect()
      return { x: box.left + box.width / 2, y: box.top + box.height / 2 }
    }
    const rest = () => {
      const gaze = GAZE[facingRef.current]
      applyCommand(ether, { type: 'lookAt', x: gaze.x, y: gaze.y })
    }

    /* El puntero y hacia dónde se inclina el orbe. La inclinación no salta al
       punto: `lean` persigue a `aim` con un suavizado por cuadro, y el resorte
       del rig lo lleva detrás; la suma es una curva, no una traslación. */
    const pointer = { x: 0, y: 0, at: Number.NEGATIVE_INFINITY }
    const aim = { x: 0.5, y: 0.5 }
    const lean = { x: 0.5, y: 0.5 }
    let raf = 0
    let last = 0
    let resting = true
    let busyUntil = 0
    let pokes = 0

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      const active = now - pointer.at < IDLE_MS
      if (active) {
        const c = center()
        applyCommand(ether, {
          type: 'lookAt',
          x: 0.5 + (pointer.x - c.x) / stage,
          y: 0.5 + (pointer.y - c.y) / stage,
        })
        aim.x = 0.5 + clamp((pointer.x - c.x) / (window.innerWidth / 2)) * LEAN
        aim.y = 0.5 + clamp((pointer.y - c.y) / (window.innerHeight / 2)) * LEAN
        resting = false
      } else if (!resting) {
        rest()
        aim.x = 0.5
        aim.y = 0.5
        resting = true
      }
      const k = 1 - Math.exp(-dt * 5)
      lean.x += (aim.x - lean.x) * k
      lean.y += (aim.y - lean.y) * k
      applyCommand(ether, { type: 'moveTo', x: lean.x, y: lean.y })
      const settled =
        resting &&
        Math.abs(aim.x - lean.x) < 0.002 &&
        Math.abs(aim.y - lean.y) < 0.002
      if (settled) {
        raf = 0
        return
      }
      raf = requestAnimationFrame(frame)
    }
    const wake = () => {
      if (raf) return
      last = performance.now()
      raf = requestAnimationFrame(frame)
    }

    const onMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return
      pointer.x = event.clientX
      pointer.y = event.clientY
      pointer.at = performance.now()
      wake()
    }
    const onLeave = () => {
      pointer.at = Number.NEGATIVE_INFINITY
      wake()
    }

    const gesture = (name: EtherGesture, intensity = 0.9) => {
      const now = performance.now()
      if (now < busyUntil) return
      busyUntil = now + COOLDOWN_MS
      applyCommand(ether, { type: 'react', reaction: name, intensity })
    }

    const onDown = (event: PointerEvent) => {
      const c = center()
      const near =
        Math.hypot(event.clientX - c.x, event.clientY - c.y) <=
        size * POKE_RADIUS
      if (event.pointerType !== 'touch') {
        pointer.x = event.clientX
        pointer.y = event.clientY
        pointer.at = performance.now()
        wake()
      }
      if (near) {
        gesture(POKES[pokes % POKES.length] ?? 'hop', 1)
        pokes += 1
        return
      }
      const target = event.target
      if (target instanceof Element && target.closest(CONTROL))
        gesture('nod', 0.5)
    }

    /* Lo escrito se lee en el momento y no se guarda: solo se compara con lo
       que ya había disparado en ese campo para no repetir un gesto. */
    const seen = new WeakMap<Element, Set<EtherGesture>>()
    let typing: ReturnType<typeof setTimeout> | undefined
    const onInput = (event: Event) => {
      const field = event.target
      if (
        !(
          field instanceof HTMLTextAreaElement ||
          (field instanceof HTMLInputElement && WORD_FIELDS.has(field.type))
        )
      )
        return
      clearTimeout(typing)
      typing = setTimeout(() => {
        const found = etherWordGestures(field.value)
        const before = seen.get(field) ?? new Set<EtherGesture>()
        const fresh = found.find((name) => !before.has(name))
        seen.set(field, new Set(found))
        if (fresh) gesture(fresh)
      }, WORDS_MS)
    }

    document.addEventListener('pointermove', onMove, { passive: true })
    document.addEventListener('pointerdown', onDown, {
      capture: true,
      passive: true,
    })
    document.addEventListener('input', onInput, {
      capture: true,
      passive: true,
    })
    document.documentElement.addEventListener('pointerleave', onLeave)
    return () => {
      document.removeEventListener('pointermove', onMove)
      document.removeEventListener('pointerdown', onDown, { capture: true })
      document.removeEventListener('input', onInput, { capture: true })
      document.documentElement.removeEventListener('pointerleave', onLeave)
      clearTimeout(typing)
      cancelAnimationFrame(raf)
      applyCommand(ether, { type: 'moveTo', x: 0.5, y: 0.5 })
      rest()
    }
  }, [ether, interactive, quiet, size, stage])

  return (
    <span
      ref={root}
      aria-hidden
      className={`pointer-events-none relative inline-block shrink-0 ${className}`.trim()}
      data-mood={mood}
      data-interactive={interactive && !quiet ? 'true' : 'false'}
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
