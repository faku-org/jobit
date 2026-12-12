import type { Locale } from './i18n.ts'
import type { Device } from './session.ts'

/** La lista de dispositivos de la cuenta: cómo se nombra y cómo se ordena. */

export type DeviceSort = 'lastSeen' | 'created' | 'name' | 'browser' | 'country'

export const SORTS: DeviceSort[] = [
  'lastSeen',
  'created',
  'name',
  'browser',
  'country',
]

export const SORT_KEY = {
  lastSeen: 'account.devices.sort.lastSeen',
  created: 'account.devices.sort.created',
  name: 'account.devices.sort.name',
  browser: 'account.devices.sort.browser',
  country: 'account.devices.sort.country',
} as const

/** "Mi celu" si la persona le puso nombre; si no, "Safari · iPhone". */
export function deviceTitle(device: Device): string {
  if (device.label) return device.label
  return [device.browser, device.os].filter(Boolean).join(' · ')
}

/** El país en el idioma de la pantalla: "Uruguay", "Uruguay", "Uruguai". */
export function countryName(code: string, locale: Locale): string {
  if (!code) return ''
  try {
    return new Intl.DisplayNames([locale], { type: 'region' }).of(code) ?? code
  } catch {
    return code
  }
}

/** Ordena sin tocar el original. Lo más reciente primero; los textos de la A a
 * la Z, y lo que no tiene dato (país vacío, sin nombre) al final. */
export function sortDevices(
  devices: Device[],
  by: DeviceSort,
  locale: Locale,
): Device[] {
  const text = (value: string): string => value.toLocaleLowerCase(locale)
  const byText =
    (pick: (device: Device) => string) => (a: Device, b: Device) => {
      const one = text(pick(a))
      const other = text(pick(b))
      if (one === other) return b.last_seen.localeCompare(a.last_seen)
      if (one === '') return 1
      if (other === '') return -1
      return one.localeCompare(other, locale)
    }

  const copy = [...devices]
  switch (by) {
    case 'lastSeen':
      return copy.sort((a, b) => b.last_seen.localeCompare(a.last_seen))
    case 'created':
      return copy.sort((a, b) => b.created_at.localeCompare(a.created_at))
    case 'name':
      return copy.sort(byText((device) => device.label))
    case 'browser':
      return copy.sort(byText((device) => device.browser))
    case 'country':
      return copy.sort(byText((device) => countryName(device.country, locale)))
  }
}
