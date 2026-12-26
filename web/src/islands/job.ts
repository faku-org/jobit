/**
 * Isla de la ficha `/empleo/:id` que sirve la API (`api/src/pages.ts`). La
 * ficha es HTML suelto para quien llega de un buscador; esto es lo único que
 * corre ahí, y solo si la persona ya usa JobIt en este navegador.
 *
 * La entrada es mínima a propósito: mira el almacenamiento local y, si no hay
 * perfil, no baja nada más. Con perfil, trae `job-fit.tsx` (React, motion, el
 * aura) y monta "En qué encajás" en el hueco que dejó el servidor. Nada de lo
 * que se lee acá sale del navegador.
 *
 * También atiende el botón "Ver en el mapa" del bloque de lugar, con o sin
 * perfil: el primer toque trae `job-map.tsx` (MapLibre) y despliega el mapa; los
 * siguientes lo muestran y lo ocultan. Hasta ese toque la página no pide nada a
 * terceros.
 */

const KEY = 'jobit.prefs.v1'

const filled = (value: unknown): boolean =>
  Array.isArray(value) && value.length > 0

/** Lo mismo que `profileCount > 0`, sin importar el módulo del perfil: una
 * visita sin cuenta no tiene por qué bajar el catálogo de carreras. */
function hasProfile(): boolean {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return false
    const profile = (JSON.parse(raw) as { profile?: Record<string, unknown> })
      .profile
    if (typeof profile !== 'object' || profile === null) return false
    return (
      (typeof profile.education === 'string' && profile.education !== '') ||
      filled(profile.degrees) ||
      filled(profile.courses) ||
      filled(profile.skills) ||
      typeof profile.experienceYears === 'number'
    )
  } catch {
    return false
  }
}

const container = document.getElementById('job-fit')
const data = document.getElementById('job-data')

if (container && data && hasProfile()) {
  void import('./job-fit.tsx').then((island) =>
    island.mount(container, data.textContent ?? ''),
  )
}

const open = document.querySelector<HTMLButtonElement>('[data-map-open]')
const slot = document.querySelector<HTMLElement>('[data-map-slot]')

if (open && slot) {
  let loaded = false
  const label = open.querySelector<HTMLElement>('[data-map-label]')
  const note = document.querySelector<HTMLElement>('[data-map-note]')

  open.addEventListener('click', () => {
    const show = slot.hidden
    slot.hidden = !show
    open.setAttribute('aria-expanded', String(show))
    if (label)
      label.textContent =
        (show ? open.dataset.closeLabel : open.dataset.openLabel) ??
        label.textContent
    if (note) note.hidden = show
    if (!show || loaded) return

    loaded = true
    const lat = Number(slot.dataset.lat)
    const lng = Number(slot.dataset.lng)
    void import('./job-map.tsx')
      .then((island) => island.mountMap(slot, { lat, lng }))
      .catch(() => {
        /* Sin red o sin WebGL: queda el enlace externo, que siempre está. */
        loaded = false
        slot.hidden = true
        open.setAttribute('aria-expanded', 'false')
      })
  })
}

const commuteOpen = document.querySelector<HTMLButtonElement>(
  '[data-commute-open]',
)
const commuteSlot = document.querySelector<HTMLElement>('[data-commute-slot]')

if (commuteOpen && commuteSlot) {
  let loaded = false
  const label = commuteOpen.querySelector<HTMLElement>('[data-commute-label]')

  commuteOpen.addEventListener('click', () => {
    const show = commuteSlot.hidden
    commuteSlot.hidden = !show
    commuteOpen.setAttribute('aria-expanded', String(show))
    if (label)
      label.textContent =
        (show
          ? commuteOpen.dataset.closeLabel
          : commuteOpen.dataset.openLabel) ?? label.textContent
    if (!show || loaded) return

    loaded = true
    const data = document.getElementById('job-data')?.textContent ?? ''
    void import('./job-commute.tsx')
      .then((island) => island.mountCommute(commuteSlot, data))
      .catch(() => {
        loaded = false
        commuteSlot.hidden = true
        commuteOpen.setAttribute('aria-expanded', 'false')
      })
  })
}
