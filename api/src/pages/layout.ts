import { footer } from './footer.ts'
import { STYLESHEET_PATH } from './stylesheet.ts'
import { escapeHtml, publicOrigin } from './html.ts'

export interface PageMeta {
  title: string
  description: string
  path: string
  /** Uno o varios bloques JSON-LD: una ficha puede marcar el servicio y, con
   * el mismo proveedor, quién está atrás. */
  jsonLd?: Record<string, unknown> | Record<string, unknown>[] | null
}

export interface LayoutOptions {
  /** Páginas de marca: contenedor de 64rem en vez de la columna de lectura. */
  wide?: boolean
  /** Directorio de empresas: contenedor más ancho, para tarjetas de 4 por fila. */
  xwide?: boolean
}

/**
 * Pinta el tema que eligió la persona (`jobit.prefs.v1`, igual que `web/index.html`)
 * antes del primer render. Sin esto una página de marca en tema oscuro parpadea
 * en claro. No hay CSP en `deploy/nginx.conf`, así que el script inline corre.
 */
const THEME_SCRIPT = `<script>try{var s=JSON.parse(localStorage.getItem('jobit.prefs.v1')||'{}'),d=s.display||{},r=document.documentElement,t=s.theme==='light'||s.theme==='dark'?s.theme:matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';r.dataset.theme=t;if([90,115,130].includes(d.scale))r.dataset.scale=String(d.scale);if(d.reduceMotion===true)r.dataset.motion='reduce';if(d.highContrast===true||matchMedia('(prefers-contrast: more)').matches)r.dataset.contrast='more';}catch(e){}</script>`

/**
 * La cabecera de todas las páginas del servidor: la misma marca y las mismas
 * pastillas que la isla de la app (marca en squircle, "JobIt" + beta, vidrio
 * `surface-glass` con fallback sólido en `css/base.css`) y el panel de empresa
 * (`web/src/empresas/PanelHeader.tsx`). Los enlaces van relativos: navegar
 * nunca salta al dominio de producción, ni en local.
 */
const siteHeader = (path: string): string => {
  const current = (href: string) =>
    path === href || (href === '/empresas' && path.startsWith('/empresas/'))
      ? ' aria-current="page"'
      : ''
  return `<header class="site-header"><div class="site-header-in">
<a class="brand-lockup" href="/" aria-label="JobIt — Buscar ofertas"><span class="brand-mark" aria-hidden="true"><img src="/icon-64.png" alt="" width="32" height="32"></span><span class="brand-text"><span class="brand-name">JobIt<span class="brand-beta">beta</span></span><span class="brand-tag">Ofertas de trabajo en Uruguay</span></span></a>
<nav class="site-nav" aria-label="Navegación principal"><a href="/"${current('/')}>Buscar ofertas</a><a href="/empresas"${current('/empresas')}>Empresas</a><a class="site-nav-cta" href="/publicar"${current('/publicar')}>Publicar ofertas</a></nav>
</div></header>`
}

export function layout(
  meta: PageMeta,
  body: string,
  options: LayoutOptions = {},
): string {
  const origin = publicOrigin()
  const url = `${origin}${meta.path}`
  const blocks = meta.jsonLd
    ? Array.isArray(meta.jsonLd)
      ? meta.jsonLd
      : [meta.jsonLd]
    : []
  const jsonLd = blocks
    // `<` escapado: un nombre con `</script>` no puede cerrar el bloque.
    .map(
      (block) =>
        `<script type="application/ld+json">${JSON.stringify(block).replace(/</g, '\\u003c')}</script>`,
    )
    .join('')

  return `<!doctype html>
<html lang="es-UY">
<head>
<meta charset="utf-8"/>
<meta name="viewport" content="width=device-width, initial-scale=1.0"/>
<title>${escapeHtml(meta.title)}</title>
<meta name="description" content="${escapeHtml(meta.description)}"/>
<link rel="canonical" href="${escapeHtml(url)}"/>
<meta name="robots" content="index, follow, max-image-preview:large"/>
<meta property="og:type" content="website"/>
<meta property="og:site_name" content="JobIt"/>
<meta property="og:locale" content="es_UY"/>
<meta property="og:url" content="${escapeHtml(url)}"/>
<meta property="og:title" content="${escapeHtml(meta.title)}"/>
<meta property="og:description" content="${escapeHtml(meta.description)}"/>
<meta property="og:image" content="${escapeHtml(origin)}/og.png"/>
<meta name="twitter:card" content="summary_large_image"/>
<meta name="twitter:title" content="${escapeHtml(meta.title)}"/>
<meta name="twitter:description" content="${escapeHtml(meta.description)}"/>
<link rel="icon" type="image/png" href="/logo.png"/>
${THEME_SCRIPT}
${jsonLd}
<link rel="stylesheet" href="${STYLESHEET_PATH}"/>
</head>
<body>
<a class="skip" href="#main">Ir al contenido</a>
${siteHeader(meta.path)}
<main class="wrap${options.wide ? ' wide' : ''}${options.xwide ? ' xwide' : ''}" id="main">
${body}
</main>
${footer()}
</body>
</html>`
}
