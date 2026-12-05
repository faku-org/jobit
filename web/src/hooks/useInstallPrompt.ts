import { useCallback, useEffect, useState } from 'react'

/** El evento que Chromium dispara cuando la app cumple lo que pide para
 * instalarse. No está en los tipos del DOM, así que se declara acá. */
interface InstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

const STANDALONE = '(display-mode: standalone)'

const isStandalone = (): boolean =>
  typeof window !== 'undefined' &&
  (window.matchMedia(STANDALONE).matches ||
    /** iOS en la app instalada no cambia el media query: lo dice acá. */
    (navigator as Navigator & { standalone?: boolean }).standalone === true)

const isIosSafari = (): boolean => {
  if (typeof navigator === 'undefined') return false
  const ua = navigator.userAgent
  const ios =
    /iPad|iPhone|iPod/.test(ua) ||
    (/Macintosh/.test(ua) && 'ontouchend' in document)
  return ios && !/CriOS|FxiOS|EdgiOS/.test(ua)
}

export interface InstallPrompt {
  /** El navegador ofrece instalarla y todavía no está instalada. */
  canInstall: boolean
  /** Ya se abrió como app, con su propio ícono. */
  installed: boolean
  /** iOS no tiene diálogo de instalación: hay que decirlo a mano. */
  ios: boolean
  /** Abre el diálogo del navegador. Si ya no hay evento, no hace nada. */
  install: () => Promise<'accepted' | 'dismissed' | 'unavailable'>
}

/**
 * Instalar JobIt como app web. El navegador avisa con `beforeinstallprompt`
 * cuando la app se puede instalar; hasta que eso llega no hay nada que ofrecer,
 * y en iOS nunca llega: ahí se explica el camino de Compartir → pantalla de
 * inicio en vez de un botón que no hace nada.
 */
export function useInstallPrompt(): InstallPrompt {
  const [event, setEvent] = useState<InstallPromptEvent | null>(null)
  const [installed, setInstalled] = useState(isStandalone)
  const [ios] = useState(isIosSafari)

  useEffect(() => {
    const offer = (incoming: Event) => {
      /** Sin `preventDefault` el navegador muestra su propio cartel; acá se
       * guarda para ofrecerlo desde la app, cuando la persona lo pide. */
      incoming.preventDefault()
      setEvent(incoming as InstallPromptEvent)
    }
    const done = () => {
      setEvent(null)
      setInstalled(true)
    }
    const mode = window.matchMedia(STANDALONE)
    const modeChanged = () => setInstalled(mode.matches)

    window.addEventListener('beforeinstallprompt', offer)
    window.addEventListener('appinstalled', done)
    mode.addEventListener('change', modeChanged)

    return () => {
      window.removeEventListener('beforeinstallprompt', offer)
      window.removeEventListener('appinstalled', done)
      mode.removeEventListener('change', modeChanged)
    }
  }, [])

  const install = useCallback(async () => {
    if (!event) return 'unavailable' as const
    await event.prompt()
    const choice = await event.userChoice
    setEvent(null)
    return choice.outcome
  }, [event])

  return {
    canInstall: event !== null && !installed,
    installed,
    ios,
    install,
  }
}
