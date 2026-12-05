/**
 * El idioma para lo que no es la app: los paneles de empresa y de admin, y la
 * ficha del servidor. Ahí `useDisplay` no monta, así que nadie escribe
 * `data-locale` en `<html>`; esto lo pone antes del primer pintado de React,
 * con lo que esta persona ya eligió en Preferencias en este navegador.
 *
 * Sin preferencias guardadas (o si el JSON no se deja leer) queda el español,
 * que es el idioma de origen y el de `<html lang>` en las plantillas.
 */

import { DEFAULT_LOCALE, htmlLang, isLocale } from './i18n.ts'

/** La misma clave que `jobit.prefs.v1` en `hooks/useJobPrefs.ts`. */
const STORAGE_KEY = 'jobit.prefs.v1'

export function applyStoredLocale(): void {
  let raw: string | null = null
  try {
    raw = localStorage.getItem(STORAGE_KEY)
  } catch {
    /* almacenamiento bloqueado: español */
  }

  let locale: unknown = null
  if (raw) {
    try {
      locale = (JSON.parse(raw) as { display?: { locale?: unknown } }).display
        ?.locale
    } catch {
      /* preferencias ilegibles: español */
    }
  }

  const root = document.documentElement
  if (!isLocale(locale) || locale === DEFAULT_LOCALE) {
    root.lang = htmlLang(DEFAULT_LOCALE)
    delete root.dataset.locale
    return
  }

  root.lang = htmlLang(locale)
  root.dataset.locale = locale
}
