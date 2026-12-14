/**
 * Qué falta completar en cada paso del ingreso de empresa, en el orden en que
 * se muestran los campos. Puro a propósito: el botón de enviar nunca se
 * deshabilita (DESIGN.md, Formularios), así que al enviar con algo vacío la
 * pantalla muestra este resumen, marca esos campos y lleva el foco al primero.
 *
 * El alta (`register`) ya valida por sección al avanzar, así que acá no pide
 * nada; lo mismo los pasos que no envían (`codes`, `no-totp`, `recover-sent`).
 */
export type LoginStep =
  | 'login'
  | 'register'
  | 'totp'
  | 'setup'
  | 'codes'
  | 'no-totp'
  | 'recover'
  | 'recover-sent'

export type LoginMissingField =
  | 'identifier'
  | 'password'
  | 'code'
  | 'recoverIdentifier'
  | 'recoverCode'

/** Los valores que decide cada paso, tal como están en los campos. */
export interface LoginValues {
  identifier: string
  password: string
  code: string
  recoverIdentifier: string
  recoverCode: string
}

/** El id del control en el DOM, para poder llevar el foco al primer faltante. */
export const LOGIN_FIELD_DOM_ID: Record<LoginMissingField, string> = {
  identifier: 'identifier',
  password: 'password',
  code: 'code',
  recoverIdentifier: 'recover-identifier',
  recoverCode: 'recover-code',
}

/** Los campos vacíos y obligatorios del paso, en orden de pantalla. */
export function loginMissing(
  step: LoginStep,
  values: LoginValues,
): LoginMissingField[] {
  switch (step) {
    case 'login': {
      const missing: LoginMissingField[] = []
      if (values.identifier.trim() === '') missing.push('identifier')
      if (values.password === '') missing.push('password')
      return missing
    }
    case 'totp':
    case 'setup':
      return values.code.trim() === '' ? ['code'] : []
    case 'recover': {
      const missing: LoginMissingField[] = []
      if (values.recoverIdentifier.trim() === '')
        missing.push('recoverIdentifier')
      if (values.recoverCode === '') missing.push('recoverCode')
      return missing
    }
    default:
      return []
  }
}

/**
 * El enlace por correo solo necesita identificar la cuenta: con el correo o
 * el nombre en la URL alcanza, el código de respaldo no hace falta.
 */
export function recoveryEmailMissing(
  recoverIdentifier: string,
): LoginMissingField[] {
  return recoverIdentifier.trim() === '' ? ['recoverIdentifier'] : []
}

export type ResetMissingField = 'password' | 'repeat'

/** El paso de elegir contraseña nueva: qué campos quedaron vacíos. */
export function resetMissing(
  password: string,
  repeat: string,
): ResetMissingField[] {
  const missing: ResetMissingField[] = []
  if (password === '') missing.push('password')
  if (repeat === '') missing.push('repeat')
  return missing
}
