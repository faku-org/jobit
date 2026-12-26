/**
 * Páginas públicas que la API sirve como HTML suelto (SSR) y que en
 * desarrollo se piden a través del proxy de Vite. La herramienta de
 * desarrollo las lista para poder abrirlas sin adivinar direcciones.
 *
 * La ficha de oferta usa un id real del tablero como ejemplo; el overlay
 * intenta reemplazarlo por la primera oferta actual de `/api/jobs` y, si no
 * hay API o no hay ofertas, queda este.
 */
export const SAMPLE_JOB_ID = '66f3f46c1b3f'

export interface DirectLink {
  label: string
  href: string
}

export interface DirectLinkGroup {
  id: string
  title: string
  links: DirectLink[]
}

/** Arma las secciones de links directos con el id de oferta pedido. */
export function directLinks(jobId: string = SAMPLE_JOB_ID): DirectLinkGroup[] {
  const id = jobId.trim() || SAMPLE_JOB_ID
  return [
    {
      id: 'oferta',
      title: 'Ficha de oferta directa',
      links: [
        {
          label: 'Oferta directa (SSR + isla)',
          href: `/empleo/${encodeURIComponent(id)}`,
        },
      ],
    },
    {
      id: 'listados',
      title: 'Listados',
      links: [
        { label: 'Puesto · vendedor', href: '/puesto/vendedor' },
        { label: 'Rubro · ventas', href: '/rubro/ventas' },
        {
          label: 'Departamento · Montevideo',
          href: '/departamento/Montevideo',
        },
        { label: 'Mercado', href: '/mercado' },
        { label: 'Emprender', href: '/emprender' },
        { label: 'Emprender · comercio', href: '/emprender/comercio' },
        { label: 'Servicios', href: '/servicios' },
        { label: 'Directorio de empresas', href: '/empresas' },
      ],
    },
    {
      id: 'marca',
      title: 'Páginas de marca',
      links: [
        { label: 'Publicar', href: '/publicar' },
        { label: 'Design', href: '/design' },
        { label: 'Prensa', href: '/press' },
        { label: 'Inversores', href: '/investors' },
        { label: 'Contacto', href: '/contacto' },
      ],
    },
  ]
}
