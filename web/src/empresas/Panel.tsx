import { useEffect, useState } from 'react'
import { type Translate, useT } from '../hooks/useLocale.ts'
import {
  type Company,
  EMAIL_KINDS,
  type CompanyEmailKind,
  checkSession,
} from './api.ts'
import { SiteFooter } from '../components/page/SiteFooter.tsx'
import { Dashboard } from './Dashboard.tsx'
import { Login, ResetAccess } from './Login.tsx'
import { PanelHeader } from './PanelHeader.tsx'
import {
  OTHER_COMPANY_NOTICE,
  companyAdminPath,
  decidePanelRoute,
  panelSlugFromPath,
} from './route.ts'

const VERIFIED: Record<CompanyEmailKind, Parameters<Translate>[0]> = {
  billing: 'panel.verify.billing',
  contact: 'panel.verify.contact',
  support: 'panel.verify.support',
  recovery: 'panel.verify.recovery',
}

/** El enlace de verificación vuelve a `/empresas/entrar?verificado=<tipo>`; el
 * de recuperación llega con el id y el token. */
function verificationNotice(t: Translate, value: string): string {
  if (value === 'error') return t('panel.verify.error')
  const kind = EMAIL_KINDS.find((candidate) => candidate === value) as
    | CompanyEmailKind
    | undefined
  return kind ? t(VERIFIED[kind]) : t('panel.verify.ok')
}

function readReset(): { companyId: string; token: string } | null {
  const raw = new URLSearchParams(window.location.search).get('recuperar')
  if (!raw) return null
  const separator = raw.indexOf('.')
  if (separator <= 0) return null
  return { companyId: raw.slice(0, separator), token: raw.slice(separator + 1) }
}

/**
 * La cookie es httpOnly, así que la página no puede mirarla: le pregunta a la
 * API qué empresa está detrás de la sesión y con eso decide qué pintar. Si la
 * URL trae un enlace de recuperación, esa pantalla gana.
 *
 * El panel vive en `/empresas/<slug>/admin`; `/empresas/entrar` es la entrada
 * y `/empresas` el directorio público. Con sesión, cualquier otra dirección
 * se redirige al panel de la propia empresa (decidePanelRoute: es UX, la API
 * ya acota los datos a la sesión). Sin sesión, el slug de la dirección
 * precarga el identificador del ingreso.
 */
export function Panel() {
  const t = useT()
  const [reset, setReset] = useState(readReset)
  const [notice] = useState(() => {
    const verified = new URLSearchParams(window.location.search).get(
      'verificado',
    )
    return verified ? verificationNotice(t, verified) : undefined
  })
  const [otherCompany] = useState(
    () =>
      new URLSearchParams(window.location.search).get('aviso') ===
      OTHER_COMPANY_NOTICE,
  )
  const [company, setCompany] = useState<Company | null | undefined>(undefined)

  useEffect(() => {
    if (reset) return
    checkSession()
      .then((session) => {
        if (!session.company) {
          setCompany(null)
          return
        }
        const route = decidePanelRoute(
          window.location.pathname,
          session.company.slug,
        )
        if (route.kind === 'redirect') {
          window.location.replace(route.to)
          return
        }
        setCompany(session.company)
      })
      .catch(() => setCompany(null))
  }, [reset])

  /* El enlace de recuperación se limpia de la barra de direcciones al terminar:
     si no, recargar pediría el mismo token ya consumido. */
  const finishReset = () => {
    window.history.replaceState(null, '', '/empresas/entrar')
    setCompany(undefined)
    setReset(null)
  }

  /** Al entrar: si la dirección ya es la de esta empresa, el panel sigue acá;
   * si no (entró por `/empresas/entrar` o por la de otra), se navega. */
  const handleEntered = (entered: Company) => {
    const slug = panelSlugFromPath(window.location.pathname)
    if (slug?.toLowerCase() === entered.slug.toLowerCase()) {
      setCompany(entered)
      return
    }
    window.location.assign(companyAdminPath(entered.slug))
  }

  /** Salir (o perder la sesión) vuelve a la entrada genérica. */
  const handleLeft = () => {
    if (panelSlugFromPath(window.location.pathname)) {
      window.location.assign('/empresas/entrar')
      return
    }
    setCompany(null)
  }

  if (reset) {
    return (
      <div className="flex min-h-svh flex-col">
        <PanelHeader />
        <ResetAccess
          companyId={reset.companyId}
          token={reset.token}
          onDone={finishReset}
        />
        <SiteFooter />
      </div>
    )
  }

  /* Ni la entrada ni el panel hasta saber cuál de los dos va: pintar el login
     y sacarlo un instante después se lee como un parpadeo. */
  if (company === undefined) return <div className="min-h-svh" />

  return company ? (
    <>
      {otherCompany ? (
        <div className="mx-auto max-w-3xl px-5 pt-4">
          <p className="rounded-xl border border-sky/60 bg-mist px-3.5 py-2.5 text-xs leading-relaxed text-muted">
            {t('panel.route.otherCompany')}
          </p>
        </div>
      ) : null}
      <Dashboard company={company} onLeft={handleLeft} />
    </>
  ) : (
    <div className="flex min-h-svh flex-col">
      <PanelHeader />
      <Login
        onEntered={handleEntered}
        notice={notice}
        initialIdentifier={panelSlugFromPath(window.location.pathname) ?? ''}
      />
      <SiteFooter />
    </div>
  )
}
