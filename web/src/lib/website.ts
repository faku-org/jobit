/**
 * Lo que alguien escribe como sitio, del lado del navegador. La regla es la
 * del servidor (`api/src/website.ts`): `empresa.com.uy` alcanza, sin
 * `https://`; http, www y barra final se aceptan tal cual vinieron.
 */

function withScheme(raw: string): string {
  return /^https?:\/\//i.test(raw) ? raw : `https://${raw}`
}

/** Normaliza a URL completa, o `null` si no es un dominio http(s) válido. */
export function normalizeWebsiteInput(
  value: string | undefined | null,
): string | null {
  const raw = (value ?? '').trim()
  if (!raw) return ''
  if (/\s/.test(raw)) return null
  if (/^[a-z][a-z0-9+.-]*:(?!\d)/i.test(raw) && !/^https?:\/\//i.test(raw))
    return null
  try {
    const url = new URL(withScheme(raw))
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return null
    if (!url.hostname.includes('.')) return null
    return url.toString()
  } catch {
    return null
  }
}

export const isWebsiteInputOk = (value: string): boolean =>
  value.trim() === '' || normalizeWebsiteInput(value) !== null

/** El dominio pelado: minúsculas, sin esquema, sin `www.`, sin ruta. */
export function websiteDomainOf(value: string | undefined | null): string {
  const raw = (value ?? '').trim().toLowerCase()
  if (!raw) return ''
  try {
    return new URL(withScheme(raw)).hostname.replace(/^www\./, '')
  } catch {
    return ''
  }
}
