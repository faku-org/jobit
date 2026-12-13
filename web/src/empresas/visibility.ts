import type { MessageKey } from '../lib/i18n.ts'
import type { Company } from './api.ts'

/**
 * Qué ve el público de una empresa, derivado del estado real de la cuenta
 * (el mismo criterio que `public_visible` en `api/src/empresas.ts`):
 * aprobada, con segundo paso y, si cargó un sitio, con el dominio verificado.
 * El panel lo muestra en el encabezado como una línea quieta, con la causa a
 * mano cuando la página está oculta.
 */
export type PanelVisibility =
  | 'visible'
  | 'domain'
  | 'totp'
  | 'pending'
  | 'suspended'

export type VisibilityInput = Pick<
  Company,
  'status' | 'totp_enabled' | 'website' | 'website_verification'
> & { public_visible?: boolean }

export function panelVisibility(company: VisibilityInput): PanelVisibility {
  if (company.status === 'suspended') return 'suspended'
  if (company.status === 'pending') return 'pending'
  if (!company.totp_enabled) return 'totp'
  if (company.website && !company.website_verification?.verified) {
    return 'domain'
  }
  // La API ya lo calcula; si dice que no, hay algo que el panel no ve (la
  // clave de cifrado, por ejemplo): se cuenta como el segundo paso.
  return company.public_visible === false ? 'totp' : 'visible'
}

export const VISIBILITY_TEXT: Record<
  PanelVisibility,
  { label: MessageKey; hint: MessageKey }
> = {
  visible: { label: 'panel.vis.visible', hint: 'panel.vis.visibleHint' },
  domain: { label: 'panel.vis.domain', hint: 'panel.vis.domainHint' },
  totp: { label: 'panel.vis.totp', hint: 'panel.vis.totpHint' },
  pending: { label: 'panel.vis.pending', hint: 'panel.vis.pendingHint' },
  suspended: {
    label: 'panel.vis.suspended',
    hint: 'panel.vis.suspendedHint',
  },
}
