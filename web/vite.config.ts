import type { IncomingMessage, ServerResponse } from 'node:http'
import { resolve } from 'node:path'
import babel from '@rolldown/plugin-babel'
import tailwindcss from '@tailwindcss/vite'
import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import { type Plugin, defineConfig } from 'vite'

/** 127.0.0.1 y no "localhost": la API escucha en IPv4 (HOST por defecto es
 * 127.0.0.1) y macOS resuelve "localhost" a ::1 primero, así que el proxy
 * terminaba en cualquier otro proceso que tuviera el puerto en IPv6. */
const API_TARGET = process.env.API_URL ?? 'http://127.0.0.1:3000'

/**
 * Las rutas con contenido indexable las sirve la API (ver api/src/site.ts),
 * así que en desarrollo también van para allá. En producción las pone nginx.
 *
 * `/empresas` (el directorio) y `/empresas/<slug>` (la pública) van a la API,
 * igual que `/empresa/` (la vieja en singular: la API contesta el 301). Las
 * dos rutas del panel (`/empresas/entrar` y `/empresas/<slug>/admin`) son
 * `empresas.html` local: el plugin de abajo las reescribe antes del proxy y
 * el `bypass` de esta entrada es la segunda barrera, porque el contexto
 * `/empresas` también matchea el `/empresas.html` ya reescrito.
 */
const isPanelBundlePath = (path: string): boolean =>
  path === '/empresas.html' ||
  path === '/empresas/entrar' ||
  /^\/empresas\/[^/]+\/admin\/?$/.test(path)

const PROXY = {
  ...Object.fromEntries(
    [
      '/api',
      '/empleo',
      '/mercado',
      '/emprendedores',
      '/publicar',
      '/rubro',
      '/departamento',
      '/puesto',
      '/servicios',
      '/sitemap.xml',
      '/entrevista',
      '/empresa/',
      '/recursos',
      '/design',
      '/press',
      '/investors',
      '/contacto',
      '/que-es-jobit',
      '/precios',
      '/pricing',
      '/donde-buscar-trabajo-en-uruguay',
      '/comparativas',
      '/trabajo-sin-experiencia',
      '/primer-empleo',
      '/trabajo-para-estudiantes',
      '/trabajo-part-time',
      '/llamados-publicos',
      '/pages.css',
    ].map((route) => [route, { target: API_TARGET, changeOrigin: true }]),
  ),
  '/empresas': {
    target: API_TARGET,
    changeOrigin: true,
    bypass: (req: IncomingMessage) => {
      const path = (req.url ?? '').split('?')[0] ?? ''
      return isPanelBundlePath(path) ? req.url : undefined
    },
  },
}

/** Rutas que en producción nginx sirve desde su propio `<archivo>.html` en vez
 * de dejar que el catch-all devuelva la app. `/empresas` ya no: es el
 * directorio de la API; `entrar` y `<slug>/admin` van por `isPanelBundlePath`. */
const PAGES = new Set(['/terminos', '/privacidad', '/admin'])

/** Misma lista que deploy/nginx.conf location = /. curl manda Accept
 * estrella, no text/plain, así que el User-Agent es lo que decide. */
const CLI_UA =
  /(curl|Wget|HTTPie|aria2|Go-http-client|python-requests|Python-urllib|libwww-perl|axios\/|Lynx|w3m)/i

function wantsCli(req: IncomingMessage): boolean {
  const accept = req.headers.accept ?? ''
  if (/\btext\/plain\b/i.test(accept) && !/\btext\/html\b/i.test(accept))
    return true
  return CLI_UA.test(req.headers['user-agent'] ?? '')
}

/**
 * En producción nginx sirve `/terminos` desde `terminos.html`, las rutas del
 * panel de empresa desde `empresas.html` y `/admin` desde `admin.html`. Sin
 * esto, el dev server y `vite preview` no saben de esa regla y la ruta cae en
 * el catch-all, que devuelve la app entera en vez de la página: se nota como
 * una espera larga y es la diferencia entre local y el servidor, no la página.
 *
 * El panel de una empresa vive en `/empresas/<slug>/admin` y el ingreso en
 * `/empresas/entrar`; los dos son el bundle `empresas.html`. Hay que
 * reescribirlos antes de que el proxy mande `/empresas` a la API (este
 * middleware corre antes que el proxy interno de Vite): el directorio
 * `/empresas` y la pública `/empresas/<slug>` siguen yendo a la API.
 */
function pageRoutes(): Plugin {
  const rewrite = (
    req: IncomingMessage,
    _res: ServerResponse,
    next: () => void,
  ): void => {
    const url = req.url ?? ''
    const path = url.split('?')[0] ?? ''
    if (isPanelBundlePath(path) && path !== '/empresas.html')
      req.url = `/empresas.html${url.slice(path.length)}`
    else if (PAGES.has(path)) req.url = `${path}.html${url.slice(path.length)}`
    next()
  }

  return {
    name: 'jobit-page-routes',
    configureServer: ({ middlewares }) => {
      middlewares.use(rewrite)
    },
    configurePreviewServer: ({ middlewares }) => {
      middlewares.use(rewrite)
    },
  }
}

/**
 * En producción nginx reescribe `/` a `/api/cli` cuando el cliente es curl.
 * Sin esto, el dev server y `vite preview` devuelven el HTML de la app.
 */
function cliRoutes(): Plugin {
  const rewrite = (
    req: IncomingMessage,
    _res: ServerResponse,
    next: () => void,
  ): void => {
    if (!wantsCli(req)) {
      next()
      return
    }
    const url = req.url ?? '/'
    const path = url.split('?')[0] ?? ''
    if (path === '/' || path === '')
      req.url = `/api/cli${url.slice(path.length)}`
    next()
  }

  return {
    name: 'jobit-cli-routes',
    configureServer: ({ middlewares }) => {
      middlewares.use(rewrite)
    },
    configurePreviewServer: ({ middlewares }) => {
      middlewares.use(rewrite)
    },
  }
}

/**
 * Herramienta dev de anotaciones fuera de la SPA: las demás entradas HTML
 * (`admin`, `empresas`, `terminos`, `privacidad`) no pasan por `main.tsx`, así
 * que en desarrollo se les inyecta la entrada de anotaciones. `index.html` ya
 * la monta desde `main.tsx`. En build el plugin no corre y no queda rastro.
 */
function devAnnotateEntry(): Plugin {
  return {
    name: 'jobit-dev-annotate-entry',
    apply: 'serve',
    transformIndexHtml(html, ctx) {
      const file = ctx.filename.replace(/\\/g, '/')
      if (file.endsWith('/index.html')) return html
      return {
        html,
        tags: [
          {
            tag: 'script',
            attrs: { type: 'module', src: '/src/dev/annotate.tsx' },
            injectTo: 'body',
          },
        ],
      }
    },
  }
}

/**
 * Nivel de logs del dev server según `LOG_LEVEL`: el runner de dev pide
 * `warn` (solo errores, sin el banner de arranque ni las recargas del HMR) y
 * `bun run dev` directo en `web/` no cambia. En build no aplica.
 */
function devLogLevel(raw: string | undefined): 'warn' | 'error' | undefined {
  const value = raw?.toLowerCase()
  return value === 'warn' ? 'warn' : value === 'error' ? 'error' : undefined
}

export default defineConfig(({ command }) => ({
  logLevel:
    command === 'serve' ? devLogLevel(process.env.LOG_LEVEL) : undefined,
  plugins: [
    react(),
    babel({ presets: [reactCompilerPreset()] }),
    tailwindcss(),
    pageRoutes(),
    cliRoutes(),
    devAnnotateEntry(),
  ],
  /** El panel es su propia entrada: nadie que entra a buscar trabajo tiene por
   * qué bajarse el código de administrar empresas. Las dos legales son html y
   * nada más, así que tampoco arrastran React. */
  build: {
    /** Navegadores con módulos ES: ni helpers de transpilado ni el polyfill de
     * modulepreload (el que Lighthouse cuenta como "JavaScript antiguo"). */
    target: 'es2022',
    modulePreload: { polyfill: false },
    /** La API lee `.vite/manifest.json` para saber el nombre con hash de la
     * isla que lleva la ficha `/empleo/:id` (api/src/island.ts). */
    manifest: true,
    rollupOptions: {
      input: {
        main: resolve(import.meta.dirname, 'index.html'),
        admin: resolve(import.meta.dirname, 'admin.html'),
        empresas: resolve(import.meta.dirname, 'empresas.html'),
        terminos: resolve(import.meta.dirname, 'terminos.html'),
        privacidad: resolve(import.meta.dirname, 'privacidad.html'),
        /** La isla de la ficha del servidor: su propia entrada, así la app no
         * carga nada de esto y la ficha no carga nada de la app. */
        'job-island': resolve(import.meta.dirname, 'src/islands/job.ts'),
      },
    },
  },
  server: {
    port: Number(process.env.PORT ?? 5173),
    proxy: PROXY,
  },
  /** `vite preview` serves the real build, so it needs the same API proxy. */
  preview: {
    proxy: PROXY,
  },
}))
