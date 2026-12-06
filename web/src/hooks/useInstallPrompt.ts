import { useCallback, useState, useSyncExternalStore } from 'react'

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

/*
 * Estado compartido a nivel de módulo. `beforeinstallprompt` se dispara una
 * sola vez por carga de página: si cada componente lo escuchara desde su propio
 * montaje, uno que se monta después (la ayuda es lazy) se perdería el evento.
 * Por eso el listener se engancha al cargar el módulo, y los componentes solo
 * se suscriben al estado.
 */
let deferred: InstallPromptEvent | null = null
let appInstalled = false
const listeners = new Set<() => void>()

const emit = () => {
  for (const listener of listeners) listener()
}

const subscribe = (listener: () => void) => {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

const isInstalled = (): boolean => appInstalled || isStandalone()

if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (incoming) => {
    /** Sin `preventDefault` el navegador muestra su propio cartel; acá se
     * guarda para ofrecerlo desde la app, cuando la persona lo pide. */
    incoming.preventDefault()
    deferred = incoming as InstallPromptEvent
    emit()
  })
  window.addEventListener('appinstalled', () => {
    deferred = null
    appInstalled = true
    emit()
  })
  window.matchMedia(STANDALONE).addEventListener('change', emit)
}

/**
 * Instalar JobIt como app web. El navegador avisa con `beforeinstallprompt`
 * cuando la app se puede instalar; hasta que eso llega no hay nada que ofrecer,
 * y en iOS nunca llega: ahí se explica el camino de Compartir → pantalla de
 * inicio en vez de un botón que no hace nada.
 */
export function useInstallPrompt(): InstallPrompt {
  const event = useSyncExternalStore(
    subscribe,
    () => deferred,
    () => null,
  )
  const installed = useSyncExternalStore(subscribe, isInstalled, () => false)
  const [ios] = useState(isIosSafari)

  const install = useCallback(async () => {
    if (!event) return 'unavailable' as const
    // prompt() va antes de cualquier await: tiene que salir del gesto del usuario.
    await event.prompt()
    const choice = await event.userChoice
    deferred = null
    emit()
    return choice.outcome
  }, [event])

  return {
    canInstall: event !== null && !installed,
    installed,
    ios,
    install,
  }
}
