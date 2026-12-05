/**
 * La misma política que valida la API, del lado del navegador para poder
 * mostrarla en vivo. El servidor la vuelve a aplicar: esto es comodidad, no
 * seguridad.
 */
export const MIN_PASSWORD = 10

import type { MessageKey } from './i18n.ts'

export interface PasswordRule {
  key: MessageKey
  ok: boolean
}

/** Las reglas, con su clave del diccionario: el texto lo pone cada pantalla. */
export function passwordRules(value: string): PasswordRule[] {
  const classes = [/[a-z]/, /[A-Z]/, /\d/, /[^A-Za-z0-9]/].filter((pattern) =>
    pattern.test(value),
  ).length

  return [
    { key: 'account.rule.length', ok: value.length >= MIN_PASSWORD },
    { key: 'account.rule.classes', ok: classes >= 2 },
  ]
}

export const passwordOk = (value: string): boolean =>
  passwordRules(value).every((rule) => rule.ok)
