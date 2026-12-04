/**
 * La misma política que valida la API, del lado del navegador para poder
 * mostrarla en vivo. El servidor la vuelve a aplicar: esto es comodidad, no
 * seguridad.
 */
export const MIN_PASSWORD = 10

export interface PasswordRule {
  label: string
  ok: boolean
}

import type { MessageKey } from './i18n.ts'

/**
 * Las reglas, con su clave del diccionario y su texto en español: el panel de
 * empresas todavía lee `label`, hasta que esa zona se migre.
 */
export function passwordRules(
  value: string,
): { key: MessageKey; label: string; ok: boolean }[] {
  const classes = [/[a-z]/, /[A-Z]/, /\d/, /[^A-Za-z0-9]/].filter((pattern) =>
    pattern.test(value),
  ).length

  return [
    {
      key: 'account.rule.length',
      label: `Al menos ${MIN_PASSWORD} caracteres`,
      ok: value.length >= MIN_PASSWORD,
    },
    {
      key: 'account.rule.classes',
      label: 'Mayúsculas, minúsculas, números o símbolos (dos tipos)',
      ok: classes >= 2,
    },
  ]
}

export const passwordOk = (value: string): boolean =>
  passwordRules(value).every((rule) => rule.ok)
