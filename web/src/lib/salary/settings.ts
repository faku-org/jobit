import type { CommuteInput, CommuteMode } from './estimate.ts'

/**
 * La configuración de la calculadora de sueldo líquido que se recuerda de una
 * visita a la otra: situación familiar y viaje al trabajo. El sueldo nominal
 * no se guarda (es de cada oferta). Vive en este navegador, como el tema, y no
 * viaja a ningún lado.
 */
export interface SalarySettings {
  spouse: boolean
  children: number
  commute: CommuteInput
}

export const DEFAULT_SALARY_SETTINGS: SalarySettings = {
  spouse: false,
  children: 0,
  commute: {
    mode: 'none',
    tripsPerDay: 2,
    daysPerMonth: 22,
    kmPerDay: 20,
    litresPer100Km: 8,
  },
}

export const SALARY_SETTINGS_KEY = 'jobit.salary.v1'

const MODES: CommuteMode[] = ['none', 'bus', 'car']

const clamp = (value: unknown, max: number, fallback: number): number =>
  typeof value === 'number' && Number.isFinite(value)
    ? Math.min(Math.max(Math.round(value), 0), max)
    : fallback

const decimal = (value: unknown, max: number, fallback: number): number =>
  typeof value === 'number' && Number.isFinite(value)
    ? Math.min(Math.max(value, 0), max)
    : fallback

function sanitize(raw: unknown): SalarySettings {
  if (typeof raw !== 'object' || raw === null) return DEFAULT_SALARY_SETTINGS
  const value = raw as Record<string, unknown>
  const commute =
    typeof value.commute === 'object' && value.commute !== null
      ? (value.commute as Record<string, unknown>)
      : {}
  const mode = MODES.find((entry) => entry === commute.mode) ?? 'none'

  return {
    spouse: value.spouse === true,
    children: clamp(value.children, 12, DEFAULT_SALARY_SETTINGS.children),
    commute: {
      mode,
      tripsPerDay: clamp(
        commute.tripsPerDay,
        6,
        DEFAULT_SALARY_SETTINGS.commute.tripsPerDay,
      ),
      daysPerMonth: clamp(
        commute.daysPerMonth,
        31,
        DEFAULT_SALARY_SETTINGS.commute.daysPerMonth,
      ),
      kmPerDay: clamp(
        commute.kmPerDay,
        500,
        DEFAULT_SALARY_SETTINGS.commute.kmPerDay,
      ),
      litresPer100Km: decimal(
        commute.litresPer100Km,
        30,
        DEFAULT_SALARY_SETTINGS.commute.litresPer100Km,
      ),
    },
  }
}

export function readSalarySettings(): SalarySettings {
  try {
    const raw = localStorage.getItem(SALARY_SETTINGS_KEY)
    if (raw === null) return DEFAULT_SALARY_SETTINGS
    return sanitize(JSON.parse(raw))
  } catch {
    return DEFAULT_SALARY_SETTINGS
  }
}

export function writeSalarySettings(settings: SalarySettings): void {
  try {
    // Solo preferencias de cálculo (sin montos), en este navegador.
    // codeql[js/clear-text-storage-of-sensitive-data]
    localStorage.setItem(SALARY_SETTINGS_KEY, JSON.stringify(settings))
  } catch {
    /** Sin storage la cuenta sigue andando; solo no se recuerda. */
  }
}

export function clearSalarySettings(): void {
  try {
    localStorage.removeItem(SALARY_SETTINGS_KEY)
  } catch {
    /** Nada que borrar si el navegador no deja escribir. */
  }
}
