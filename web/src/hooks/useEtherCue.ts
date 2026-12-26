import { useEffect, useEffectEvent, useState } from 'react'
import type { EtherCue } from '../lib/etherOnboarding.ts'

/** Lo que tarda en hablar tras una respuesta: si la persona sigue tocando
 * chips, Ether espera a que termine en vez de comentar cada toque. */
export const SETTLE_MS = 700

/**
 * El mensaje que Ether muestra, con calma. Al cambiar de pantalla o de paso
 * (`scope`) el mensaje nuevo entra enseguida; mientras la persona contesta
 * dentro de un mismo paso, el comentario nuevo espera `SETTLE_MS` sin cambios.
 * Así el lector de pantalla no recibe un aviso por cada toque.
 */
export function useEtherCue(
  cue: EtherCue,
  scope: string,
  settle: number = SETTLE_MS,
): EtherCue {
  const [shown, setShown] = useState({ cue, scope })

  /* Otra pantalla u otro paso: el mensaje de ahora, sin esperar. Se ajusta
     durante el render, que es como React pide derivar estado de una prop. */
  let current = shown
  if (shown.scope !== scope) {
    current = { cue, scope }
    setShown(current)
  }

  /* Lee el mensaje en el momento de mostrarlo: depender del objeto rearmaba el
     reloj en cada render del padre y la espera no terminaba nunca. */
  const adopt = useEffectEvent(() => setShown({ cue, scope }))
  const pending = current.cue.id !== cue.id

  useEffect(() => {
    if (!pending) return
    const timer = setTimeout(adopt, settle)
    return () => clearTimeout(timer)
  }, [pending, cue.id, settle])

  return current.cue
}
