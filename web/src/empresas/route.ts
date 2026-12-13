/**
 * La ruta del panel de una empresa: `/empresas/<slug>/admin`.
 *
 * `<slug>` es el nombre de la empresa en la URL (el mismo de su página
 * pública `/empresas/<slug>`). `/empresas` es el directorio público de
 * empresas; `/empresas/entrar` es la entrada genérica (alta, recuperación,
 * enlaces de correo); `/admin` a secas es solo el panel del equipo de JobIt
 * y nunca aloja una empresa.
 */

/** Valor de `?aviso=` cuando la dirección pedida era de otra empresa. */
export const OTHER_COMPANY_NOTICE = 'otra-empresa'

/** El slug de la dirección `/empresas/<slug>/admin[/]`, o null si no es esa. */
export function panelSlugFromPath(pathname: string): string | null {
  const match = /^\/empresas\/([^/]+)\/admin\/?$/.exec(pathname)
  if (!match?.[1]) return null
  try {
    return decodeURIComponent(match[1])
  } catch {
    return match[1]
  }
}

/** La dirección del panel de una empresa, desde su slug. */
export function companyAdminPath(slug: string): string {
  return `/empresas/${encodeURIComponent(slug)}/admin`
}

/**
 * A dónde va el panel según la dirección y la sesión.
 *
 * Es solo UX: la API ya acota todo dato a la empresa de la sesión, así que
 * mostrar el panel ajeno no filtraría nada; aun así no se enseña, porque
 * confundiría a quien entró.
 */
export type PanelRoute =
  | { kind: 'panel' }
  | { kind: 'login'; prefill: string }
  | { kind: 'redirect'; to: string }

export function decidePanelRoute(
  pathname: string,
  sessionSlug: string | null,
): PanelRoute {
  const slug = panelSlugFromPath(pathname)
  if (!sessionSlug) {
    /* Sin sesión se muestra el ingreso igual, exista o no la empresa: la
       dirección no revela si hay una cuenta con ese slug. El slug precarga
       el identificador, editable. */
    return { kind: 'login', prefill: slug ?? '' }
  }
  if (slug && slug.toLowerCase() === sessionSlug.toLowerCase()) {
    return { kind: 'panel' }
  }
  if (slug) {
    return {
      kind: 'redirect',
      to: `${companyAdminPath(sessionSlug)}?aviso=${OTHER_COMPANY_NOTICE}`,
    }
  }
  return { kind: 'redirect', to: companyAdminPath(sessionSlug) }
}
