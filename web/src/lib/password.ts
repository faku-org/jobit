/**
 * La misma política que valida la API, del lado del navegador para poder
 * mostrarla en vivo. El servidor la vuelve a aplicar: esto es comodidad, no
 * seguridad. En el alta de empresa el contexto (nombre y correo) suma las
 * reglas de datos personales, igual que en `api/src/password.ts`.
 */
export const MIN_PASSWORD = 10

import type { MessageKey } from './i18n.ts'

export interface PasswordRule {
  key: MessageKey
  ok: boolean
}

export interface PasswordContext {
  companyName?: string
  email?: string
}

const COMMON = new Set([
  '1234567890',
  '12345678901',
  '123456789012',
  '1111111111',
  '0000000000',
  'contrasena',
  'contraseña',
  'password',
  'password1',
  'password123',
  'qwerty12345',
  'qwertyuiop',
  'qwerty123',
  'iloveyou',
  'administrador',
  'bienvenido',
  'jobit12345',
  'montevideo',
  'uruguay123',
  'futbol1234',
  'letmein123',
  'admin12345',
  'welcome123',
  'changeme123',
])

const fold = (value: string): string =>
  value
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()

/** El mismo verificador que en el servidor (`api/src/password.ts`). */
export function isUruguayanCi(digits: string): boolean {
  if (!/^\d{7,8}$/.test(digits)) return false
  const check = Number(digits.at(-1))
  const body = digits.slice(0, -1).padStart(7, '0')
  const weights = [2, 9, 8, 7, 6, 3, 4]
  let sum = 0
  for (let i = 0; i < 7; i++) sum += Number(body[i]) * (weights[i] ?? 0)
  return (10 - (sum % 10)) % 10 === check
}

const digitRuns = (value: string): string[] =>
  (value.match(/\d(?:[\d.\-]*\d)?/g) ?? []).map((run) => run.replace(/\D/g, ''))

export function containsCi(value: string): boolean {
  for (const run of digitRuns(value)) {
    for (const length of [8, 7]) {
      for (let i = 0; i + length <= run.length; i++) {
        if (isUruguayanCi(run.slice(i, i + length))) return true
      }
    }
  }
  return false
}

function isRealDate(day: number, month: number, year: number): boolean {
  if (month < 1 || month > 12 || day < 1 || day > 31) return false
  if (year < 1900 || year > 2100) return false
  const date = new Date(Date.UTC(year, month - 1, day))
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  )
}

export function containsDate(value: string): boolean {
  for (const match of value.matchAll(
    /(\d{1,2})[/.\-](\d{1,2})[/.\-](\d{2,4})/g,
  )) {
    const rawYear = match[3] ?? ''
    const year =
      rawYear.length === 2
        ? Number(rawYear) >= 30
          ? 1900 + Number(rawYear)
          : 2000 + Number(rawYear)
        : Number(rawYear)
    if (isRealDate(Number(match[1]), Number(match[2]), year)) return true
  }
  for (const match of value.matchAll(/(\d{4})-(\d{1,2})-(\d{1,2})/g)) {
    if (isRealDate(Number(match[3]), Number(match[2]), Number(match[1])))
      return true
  }
  for (const run of digitRuns(value)) {
    for (let i = 0; i + 8 <= run.length; i++) {
      const chunk = run.slice(i, i + 8)
      if (
        isRealDate(
          Number(chunk.slice(0, 2)),
          Number(chunk.slice(2, 4)),
          Number(chunk.slice(4, 8)),
        )
      )
        return true
    }
    for (let i = 0; i + 6 <= run.length; i++) {
      const chunk = run.slice(i, i + 6)
      const two = Number(chunk.slice(4, 6))
      const year = two >= 30 ? 1900 + two : 2000 + two
      if (
        isRealDate(Number(chunk.slice(0, 2)), Number(chunk.slice(2, 4)), year)
      )
        return true
    }
  }
  return false
}

export function containsPersonalInfo(
  value: string,
  context?: PasswordContext,
): boolean {
  if (!context) return false
  const tokens: string[] = []
  const name = fold((context.companyName ?? '').trim()).replace(/\s+/g, ' ')
  if (name.length >= 3) tokens.push(name)
  for (const word of name.split(/[^a-z0-9]+/)) {
    if (word.length >= 4) tokens.push(word)
  }
  const local = fold((context.email ?? '').split('@')[0] ?? '').trim()
  if (local.length >= 3) tokens.push(local)

  const folded = fold(value).replace(/\s+/g, ' ')
  const squashed = folded.replace(/[^a-z0-9]/g, '')
  return tokens.some((token) => {
    if (folded.includes(token)) return true
    const squashedToken = token.replace(/[^a-z0-9]/g, '')
    return squashedToken.length >= 3 && squashed.includes(squashedToken)
  })
}

export function isCommonPassword(value: string): boolean {
  const folded = fold(value).trim()
  return (
    COMMON.has(folded) ||
    [...COMMON].some((word) => word.length >= 8 && folded.includes(word))
  )
}

/** Las reglas, con su clave del diccionario: el texto lo pone cada pantalla. */
export function passwordRules(
  value: string,
  context?: PasswordContext,
): PasswordRule[] {
  const classes = [/[a-z]/, /[A-Z]/, /\d/, /[^A-Za-z0-9]/].filter((pattern) =>
    pattern.test(value),
  ).length

  const base: PasswordRule[] = [
    { key: 'account.rule.length', ok: value.length >= MIN_PASSWORD },
    { key: 'account.rule.classes', ok: classes >= 2 },
  ]
  if (!context) return base
  return [
    ...base,
    { key: 'account.rule.noCi', ok: !containsCi(value) },
    { key: 'account.rule.noDate', ok: !containsDate(value) },
    {
      key: 'account.rule.noPersonal',
      ok: !containsPersonalInfo(value, context),
    },
    { key: 'account.rule.noCommon', ok: !isCommonPassword(value) },
  ]
}

export const passwordOk = (value: string, context?: PasswordContext): boolean =>
  passwordRules(value, context).every((rule) => rule.ok)

export type PasswordStrengthLevel = 'weak' | 'fair' | 'good' | 'strong'

export interface PasswordStrength {
  /** 0 a 4, para el ancho de la barra. */
  score: number
  level: PasswordStrengthLevel
  levelKey: MessageKey
}

const LEVEL_KEYS: Record<PasswordStrengthLevel, MessageKey> = {
  weak: 'account.strength.weak',
  fair: 'account.strength.fair',
  good: 'account.strength.good',
  strong: 'account.strength.strong',
}

/**
 * Un puntaje honesto para mostrar, no una promesa: largo, variedad y las
 * reglas de arriba. Una contraseña que no cumple la política nunca pasa de
 * «débil», aunque sea larga.
 */
export function passwordStrength(
  value: string,
  context?: PasswordContext,
): PasswordStrength {
  const level = (name: PasswordStrengthLevel, score: number) => ({
    score,
    level: name,
    levelKey: LEVEL_KEYS[name],
  })
  if (!value) return level('weak', 0)
  if (!passwordOk(value, context)) {
    return level('weak', value.length >= MIN_PASSWORD ? 1 : 0)
  }
  const classes = [/[a-z]/, /[A-Z]/, /\d/, /[^A-Za-z0-9]/].filter((pattern) =>
    pattern.test(value),
  ).length
  if (value.length >= 16 && classes >= 3) return level('strong', 4)
  if (value.length >= 12 && classes >= 3) return level('strong', 4)
  if (value.length >= 12 || classes >= 4) return level('good', 3)
  return level('fair', 2)
}
