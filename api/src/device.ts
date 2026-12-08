/**
 * Qué dispositivo es cada sesión, para la lista de la cuenta.
 *
 * Lo único que sale de acá son tres textos cortos: navegador, sistema y país.
 * El user agent entero y la IP se leen, se resumen y se tiran: ninguno de los
 * dos llega a la base. El país viene de la cabecera que pone el edge de
 * Cloudflare (`CF-IPCountry`), así que ni siquiera hace falta mirar la IP.
 */
export interface ClientInfo {
  browser: string
  os: string
  /** ISO 3166-1 alfa-2 en mayúsculas, o '' si el edge no lo dice. */
  country: string
}

const MAX_LABEL = 40

/** El orden importa: Edge, Opera y Samsung dicen "Chrome" y Chrome dice "Safari". */
const BROWSERS: [string, RegExp][] = [
  ['Edge', /\b(?:Edg|EdgA|EdgiOS|Edge)\//],
  ['Opera', /\b(?:OPR|OPT|Opera)\//],
  ['Samsung Internet', /\bSamsungBrowser\//],
  ['Firefox', /\b(?:Firefox|FxiOS)\//],
  ['Brave', /\bBrave\//],
  ['Chrome', /\b(?:Chrome|CriOS|Chromium)\//],
  ['Safari', /\bSafari\//],
]

/** iPadOS 13+ se presenta como Mac y no hay forma de distinguirlo: queda Mac. */
const SYSTEMS: [string, RegExp][] = [
  ['iPhone', /\biPhone\b/],
  ['iPad', /\biPad\b/],
  ['Android', /\bAndroid\b/],
  ['Windows', /\bWindows\b/],
  ['macOS', /\bMac OS X\b|\bMacintosh\b/],
  ['ChromeOS', /\bCrOS\b/],
  ['Linux', /\bLinux\b|\bX11\b/],
]

export function describeClient(headers: Headers): ClientInfo {
  const agent = headers.get('user-agent') ?? ''
  const browser = BROWSERS.find(([, pattern]) => pattern.test(agent))?.[0] ?? ''
  const os = SYSTEMS.find(([, pattern]) => pattern.test(agent))?.[0] ?? ''

  /** XX es "sin dato" y T1 es Tor: ninguno dice dónde está nadie. */
  const raw = (headers.get('cf-ipcountry') ?? '').trim().toUpperCase()
  const country =
    /^[A-Z]{2}$/.test(raw) && raw !== 'XX' && raw !== 'T1' ? raw : ''

  return { browser, os, country }
}

/** El nombre que la persona le pone a mano: se colapsan espacios y se recorta. */
export function cleanLabel(raw: string): string {
  return raw.trim().replace(/\s+/g, ' ').slice(0, MAX_LABEL)
}
