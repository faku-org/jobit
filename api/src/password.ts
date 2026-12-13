import type { Result } from './types.ts'

/**
 * La política de contraseñas, en un solo lugar porque la comparten las dos
 * puertas que crean cuentas: la de quien publica un servicio (`users.ts`) y la
 * de la empresa (`company-accounts.ts`). Antes cada una tenía su propio mínimo
 * y alcanzaba con ocho letras.
 *
 * No pretende ser un medidor de entropía —eso pide una dependencia y un
 * diccionario grande—: exige un largo que aguante el ataque por fuerza bruta,
 * pide variedad de caracteres para que no sea una palabra sola, y descarta las
 * que ya están en cualquier lista de claves filtradas, las que llevan una
 * cédula uruguaya o una fecha (lo primero que alguien mete cuando no se le
 * ocurre otra cosa), y —cuando se conoce el alta— el nombre de la empresa o la
 * parte local del correo.
 */
export const MIN_PASSWORD_LENGTH = 10
export const MAX_PASSWORD_LENGTH = 200

export interface PasswordContext {
  /** Nombre de la empresa que se está dando de alta, si se conoce. */
  companyName?: string
  /** Correo de contacto del alta, si se conoce (solo se usa la parte local). */
  email?: string
}

/** Las de siempre. No es la lista entera: es la parte que de verdad se repite. */
const COMMON = new Set([
  '1234567890',
  '12345678901',
  '123456789012',
  '123456789',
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
  'peñarol123',
  'nacional123',
  'verano2024',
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

/**
 * ¿Un número de cédula uruguayo válido está adentro? Se miran las corridas de
 * dígitos (con puntos o guion de por medio) y cada ventana de 7 u 8: con el
 * dígito verificador correcto, no por parecido.
 *
 * El verificador: a los primeros dígitos, completando con ceros a la
 * izquierda hasta tener siete, se los multiplica por 2, 9, 8, 7, 6, 3 y 4; el
 * verificador es el complemento a diez de la suma de esos productos. Es el
 * mismo algoritmo que usa el registro civil para el documento.
 */
export function isUruguayanCi(digits: string): boolean {
  if (!/^\d{7,8}$/.test(digits)) return false
  const check = Number(digits.at(-1))
  const body = digits.slice(0, -1).padStart(7, '0')
  const weights = [2, 9, 8, 7, 6, 3, 4]
  let sum = 0
  for (let i = 0; i < 7; i++) sum += Number(body[i]) * (weights[i] ?? 0)
  const verifier = (10 - (sum % 10)) % 10
  return verifier === check
}

/** Cada corrida de dígitos del texto, ya sin separadores. */
function digitRuns(value: string): string[] {
  return (value.match(/\d(?:[\d.\-]*\d)?/g) ?? []).map((run) =>
    run.replace(/\D/g, ''),
  )
}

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

/**
 * ¿Lleva una fecha con formato de cumpleaños? dd/mm/aaaa, aaaa-mm-dd, la
 * corrida de ocho dígitos ddmmaaaa, y la de seis ddmmaa (con el año de dos
 * cifras leído como 19aa/20aa según caiga en una fecha real).
 */
export function containsDate(value: string): boolean {
  const separated = value.matchAll(/(\d{1,2})[/.\-](\d{1,2})[/.\-](\d{2,4})/g)
  for (const match of separated) {
    const day = Number(match[1])
    const month = Number(match[2])
    const rawYear = match[3] ?? ''
    const year =
      rawYear.length === 2
        ? Number(rawYear) >= 30
          ? 1900 + Number(rawYear)
          : 2000 + Number(rawYear)
        : Number(rawYear)
    if (isRealDate(day, month, year)) return true
  }

  const iso = value.matchAll(/(\d{4})-(\d{1,2})-(\d{1,2})/g)
  for (const match of iso) {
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

/** La parte local del correo y el nombre de la empresa, plegados para comparar. */
function personalTokens(context: PasswordContext | undefined): string[] {
  if (!context) return []
  const tokens: string[] = []
  const name = fold((context.companyName ?? '').trim()).replace(/\s+/g, ' ')
  if (name.length >= 3) tokens.push(name)
  /** Y cada palabra con peso propio: «AcmeSegura…» lleva el nombre aunque
   * no lleve la razón social entera. Cuatro letras para no cazar sufijos. */
  for (const word of name.split(/[^a-z0-9]+/)) {
    if (word.length >= 4) tokens.push(word)
  }
  const local = fold((context.email ?? '').split('@')[0] ?? '').trim()
  if (local.length >= 3) tokens.push(local)
  return tokens
}

export function containsPersonalInfo(
  value: string,
  context?: PasswordContext,
): boolean {
  const folded = fold(value).replace(/\s+/g, ' ')
  const squashed = folded.replace(/[^a-z0-9]/g, '')
  for (const token of personalTokens(context)) {
    if (folded.includes(token)) return true
    const squashedToken = token.replace(/[^a-z0-9]/g, '')
    if (squashedToken.length >= 3 && squashed.includes(squashedToken))
      return true
  }
  return false
}

interface Classes {
  lower: boolean
  upper: boolean
  digit: boolean
  symbol: boolean
}

function classesOf(value: string): Classes {
  return {
    lower: /[a-z]/.test(value),
    upper: /[A-Z]/.test(value),
    digit: /\d/.test(value),
    symbol: /[^A-Za-z0-9]/.test(value),
  }
}

/**
 * El primer motivo por el que una contraseña no sirve, en el orden en que
 * conviene decirlo: primero lo que se puede corregir alargándola, después lo
 * que hay que cambiar de raíz.
 */
export function passwordProblem(
  raw: string,
  context?: PasswordContext,
): string | null {
  if (raw.length < MIN_PASSWORD_LENGTH) {
    return `la contraseña necesita al menos ${MIN_PASSWORD_LENGTH} caracteres`
  }
  if (raw.length > MAX_PASSWORD_LENGTH) {
    return 'esa contraseña es demasiado larga'
  }

  const foldedRaw = fold(raw).trim()
  if (
    COMMON.has(foldedRaw) ||
    [...COMMON].some((word) => word.length >= 8 && foldedRaw.includes(word))
  ) {
    return 'esa contraseña es de las más usadas y se adivina sola'
  }
  if (containsCi(raw)) {
    return 'la contraseña no puede llevar un número de cédula'
  }
  if (containsDate(raw)) {
    return 'la contraseña no puede llevar una fecha, como un cumpleaños'
  }
  if (containsPersonalInfo(raw, context)) {
    return 'la contraseña no puede llevar el nombre de la empresa ni tu correo'
  }

  const classes = classesOf(raw)
  const variety = [
    classes.lower,
    classes.upper,
    classes.digit,
    classes.symbol,
  ].filter(Boolean)
  if (variety.length < 2) {
    return 'combiná mayúsculas, minúsculas, números o símbolos: no alcanza con un solo tipo'
  }

  return null
}

/**
 * Valida y devuelve la contraseña tal cual vino. Texto vacío o fuera de rango
 * cae con el mismo mensaje: es lo único que ve quien se equivoca.
 */
export function checkPassword(
  raw: string,
  context?: PasswordContext,
): Result<string> {
  const problem = passwordProblem(raw, context)
  if (problem) return { ok: false, error: problem }
  return { ok: true, value: raw }
}
