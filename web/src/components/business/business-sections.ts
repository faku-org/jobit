import type { MessageKey } from '../../lib/i18n.ts'

/** Las secciones de Emprendedores, agrupadas como se ven en el índice. El `id`
 * es también el ancla (`?view=business#monotributo`). */
export const BUSINESS_GROUPS = [
  {
    label: 'business.group.indicators',
    sections: [
      'pais',
      'precios',
      'sueldos',
      'irpf',
      'impuestos',
      'monotributo',
    ],
  },
  { label: 'business.group.market', sections: ['mercado'] },
  { label: 'business.group.advisory', sections: ['asesoria'] },
] as const satisfies readonly {
  label: MessageKey
  sections: readonly string[]
}[]

export type BusinessSection =
  (typeof BUSINESS_GROUPS)[number]['sections'][number]

export const BUSINESS_SECTIONS: readonly BusinessSection[] =
  BUSINESS_GROUPS.flatMap((group) => [...group.sections])

export const DEFAULT_SECTION: BusinessSection = 'pais'

export const SECTION_TEXT: Record<
  BusinessSection,
  { label: MessageKey; lead: MessageKey }
> = {
  pais: { label: 'business.country', lead: 'business.country.lead' },
  precios: { label: 'business.prices', lead: 'business.prices.lead' },
  sueldos: { label: 'business.wages', lead: 'business.wages.lead' },
  irpf: { label: 'business.irpf', lead: 'business.irpf.lead' },
  impuestos: { label: 'business.taxes', lead: 'business.taxes.lead' },
  monotributo: { label: 'business.mono', lead: 'business.mono.lead' },
  mercado: { label: 'business.market', lead: 'business.market.lead' },
  asesoria: { label: 'business.advisory', lead: 'business.advisory.lead' },
}

/** La sección que nombra un ancla, o null si no nombra ninguna. */
export function sectionFromHash(hash: string): BusinessSection | null {
  const id = hash.replace(/^#/, '')
  return BUSINESS_SECTIONS.find((section) => section === id) ?? null
}
