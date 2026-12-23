/**
 * Cuándo darle el onboarding a quien todavía no lo hizo. Abrirlo en la
 * primera visita interrumpe a quien solo quiere mirar ofertas: primero se usa
 * la app, y el recorrido se propone cuando ya hay uso o cuando la persona
 * pide una función que lo necesita. Todo se decide en este módulo y se guarda
 * en el navegador, como el resto de las preferencias.
 */
export const ONBOARDING_REMINDER_VISIT = 2
export const ONBOARDING_OPEN_VISIT = 3
export const ONBOARDING_SNOOZE_DAYS = 7
export const SESSION_VISIT_KEY = 'jobit.onboarding.visit'

const DAY_MS = 86_400_000

export interface OnboardingGate {
  onboarded: boolean
  /** Visitas o sesiones contadas desde el último "Ahora no". */
  visits: number
  /** Hasta cuándo no se muestra el recordatorio ni se abre solo. */
  snoozedUntil: string
}

/** Un "Ahora no" vence a los siete días; una fecha inválida no silencia nada. */
export function isOnboardingSnoozed(
  snoozedUntil: string,
  now: number = Date.now(),
): boolean {
  if (!snoozedUntil) return false
  const until = Date.parse(snoozedUntil)
  return Number.isFinite(until) && until > now
}

/** El recordatorio de Ether aparece desde la segunda visita. */
export function shouldShowOnboardingReminder(
  gate: OnboardingGate,
  now: number = Date.now(),
): boolean {
  if (gate.onboarded) return false
  if (gate.visits < ONBOARDING_REMINDER_VISIT) return false
  return !isOnboardingSnoozed(gate.snoozedUntil, now)
}

/** El recorrido se abre solo en la tercera visita, si no se lo pospuso. */
export function shouldOpenOnboarding(
  gate: OnboardingGate,
  now: number = Date.now(),
): boolean {
  if (gate.onboarded) return false
  if (gate.visits < ONBOARDING_OPEN_VISIT) return false
  return !isOnboardingSnoozed(gate.snoozedUntil, now)
}

/** "Ahora no": silencia el recordatorio y el disparo automático por una semana. */
export function snoozeOnboardingUntil(now: number = Date.now()): string {
  return new Date(now + ONBOARDING_SNOOZE_DAYS * DAY_MS).toISOString()
}

interface VisitStorage {
  getItem: (key: string) => string | null
  setItem: (key: string, value: string) => void
  removeItem?: (key: string) => void
}

/**
 * Cuenta una visita por sesión del navegador (una pestaña abierta). Si el
 * navegador no deja usar sessionStorage, cuenta la carga igual.
 */
export function markVisitThisSession(storage?: VisitStorage): boolean {
  try {
    const store = storage ?? sessionStorage
    if (store.getItem(SESSION_VISIT_KEY) === '1') return false
    store.setItem(SESSION_VISIT_KEY, '1')
    return true
  } catch {
    return true
  }
}

/** Borrar todo empieza una sesión nueva: la próxima carga vuelve a contar. */
export function clearSessionVisit(storage?: VisitStorage): void {
  try {
    const store = storage ?? sessionStorage
    if (typeof store.removeItem === 'function')
      store.removeItem(SESSION_VISIT_KEY)
    else store.setItem(SESSION_VISIT_KEY, '0')
  } catch {
    /* Sin sessionStorage no hay marca que borrar. */
  }
}
