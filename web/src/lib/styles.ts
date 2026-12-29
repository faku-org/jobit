/** Class strings shared by more than one component, kept in one place so the
 * chips, fields and icon buttons cannot drift apart. */

export const chipClass =
  'inline-flex items-center gap-1.5 rounded-full px-2.5 max-md:px-4 py-1 text-xs font-medium'

export const mutedChip = `${chipClass} bg-wash text-muted`

export const fieldClass =
  'w-full rounded-xl border border-sky/60 bg-surface text-sm text-ink transition-colors hover:border-brand focus:border-brand focus:ring-4 focus:ring-brand/15'

/** 36 px con mouse, 44 px con el dedo (el mínimo de la casa). */
export const iconButtonClass =
  'inline-flex size-9 pointer-coarse:size-11 items-center justify-center rounded-xl border border-sky/60 text-muted transition-colors hover:border-brand hover:text-ink'

/** A floating panel: the dropdown list and the tag menu. */
export const popoverClass =
  'absolute z-40 rounded-xl border border-sky/60 bg-surface p-1 shadow-[var(--shadow-panel)]'

/** A row inside a popover menu. */
export const menuItemClass =
  'flex min-h-10 pointer-coarse:min-h-11 w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-medium text-soft transition-colors hover:bg-mist hover:text-ink'
