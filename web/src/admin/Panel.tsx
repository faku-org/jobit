import { useEffect, useState } from 'react'
import { useT } from '../hooks/useLocale.ts'
import { Admin } from './Admin.tsx'
import { Enrol } from './Enrol.tsx'
import { AuthCard, Login } from './Login.tsx'
import { checkSession, inviteCheck, panelState } from './api.ts'

type View =
  | { kind: 'loading' }
  | { kind: 'in' }
  | { kind: 'login' }
  | { kind: 'setup' }
  | { kind: 'invite'; token: string }
  /** El enlace de invitación no vale (vencido, usado o inventado). */
  | { kind: 'badInvite' }
  /** Al servidor le falta la clave de cifrado: el panel no abre. */
  | { kind: 'off' }

const inviteToken = (): string =>
  new URLSearchParams(window.location.search).get('invite') ?? ''

/**
 * La cookie es httpOnly, así que la página no puede mirarla: le pregunta a la
 * API si la sesión sigue abierta y, si no, qué toca mostrar: la primera
 * configuración, el alta por invitación o el ingreso.
 */
async function resolve(): Promise<View> {
  const session = await checkSession().then(
    () => true,
    () => false,
  )
  if (session) return { kind: 'in' }

  const state = await panelState().catch(() => null)
  if (!state) return { kind: 'login' }
  if (!state.ready) return { kind: 'off' }
  if (state.setup_required) return { kind: 'setup' }

  const token = inviteToken()
  if (token) {
    const valid = await inviteCheck(token).then(
      () => true,
      () => false,
    )
    return valid ? { kind: 'invite', token } : { kind: 'badInvite' }
  }
  return { kind: 'login' }
}

export function Panel() {
  const t = useT()
  const [view, setView] = useState<View>({ kind: 'loading' })

  useEffect(() => {
    void resolve().then(setView)
  }, [])

  const refresh = () => void resolve().then(setView)

  /* Ni la entrada ni el panel hasta saber cuál de los dos va: pintar el login
     y sacarlo un instante después se lee como un parpadeo. */
  switch (view.kind) {
    case 'loading':
      return <div className="min-h-svh" />
    case 'in':
      return <Admin onLeft={() => setView({ kind: 'login' })} />
    case 'setup':
      return <Enrol mode={{ kind: 'setup' }} onEntered={refresh} />
    case 'invite':
      return (
        <Enrol
          mode={{ kind: 'invite', token: view.token }}
          onEntered={refresh}
        />
      )
    case 'badInvite':
      return (
        <AuthCard
          hint={t('admin.invite.invalid')}
          title={t('admin.invite.title')}
          onSubmit={(event) => {
            event.preventDefault()
            window.location.assign('/admin')
          }}
        >
          <button
            className="mt-5 w-full rounded-xl bg-panel px-4 py-2.5 text-sm font-medium text-onpanel hover:opacity-90"
            type="submit"
          >
            {t('admin.invite.toLogin')}
          </button>
        </AuthCard>
      )
    case 'off':
      return (
        <AuthCard
          hint={t('admin.setup.notReady')}
          title={t('admin.login.title')}
          onSubmit={(event) => event.preventDefault()}
        >
          {null}
        </AuthCard>
      )
    case 'login':
      return <Login onEntered={refresh} />
  }
}
