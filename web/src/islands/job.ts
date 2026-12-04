/**
 * Isla de la ficha `/empleo/:id` que sirve la API (`api/src/pages.ts`). La
 * ficha es HTML suelto para quien llega de un buscador; esto es lo único que
 * corre ahí, y solo si la persona ya usa JobIt en este navegador.
 *
 * La entrada es mínima a propósito: mira el almacenamiento local y, si no hay
 * perfil, no baja nada más. Con perfil, trae `job-fit.tsx` (React, motion, el
 * aura) y monta "En qué encajás" en el hueco que dejó el servidor. Nada de lo
 * que se lee acá sale del navegador.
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
