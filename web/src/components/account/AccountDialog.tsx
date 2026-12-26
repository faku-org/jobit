import { Copy, Download, X } from '../../lib/icons.tsx'
import { m } from 'motion/react'
import {
  type FormEvent,
  Suspense,
  lazy,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react'
import { createPortal } from 'react-dom'
import { useT } from '../../hooks/useLocale.ts'
import { type MessageKey } from '../../lib/i18n.ts'
import { islandTransition, press } from '../../lib/motion.ts'
import { TermsConsent } from './TermsConsent.tsx'
import { MIN_PASSWORD, passwordOk, passwordRules } from '../../lib/password.ts'
import { iconButtonClass } from '../../lib/styles.ts'
import {
  type SessionUser,
  type TotpSetup,
  confirmEmail,
  confirmTotp,
  deleteMe,
  disableTotp,
  exportMe,
  login,
  patchMe,
  recover,
  register,
  resendEmail,
  startTotp,
  submitTotp,
} from '../../lib/session.ts'
import {
  accountDangerClass,
  accountFieldClass,
  accountPrimaryClass,
  accountQuietClass,
} from './controls.ts'

/** El generador de QR pesa y solo hace falta al activar el segundo paso: baja
 * en su propio chunk, no con la app entera. */
const TotpQr = lazy(() =>
  import('./TotpQr.tsx').then((module) => ({ default: module.TotpQr })),
)

/**
 * Cada trámite de la cuenta es una pantalla del mismo modal. Nada de esto se
 * dibuja dentro del panel: crear, entrar o borrar la cuenta son decisiones, no
 * ajustes, y merecen una ventana que tape el resto mientras se toman.
 */
export type AccountAction =
  | 'register'
  | 'login'
  | 'recover'
  | 'password'
  | 'email'
  | 'email-code'
  | 'totp-on'
  | 'totp-off'
  | 'export'
  | 'delete'

type View = AccountAction | 'totp' | 'codes'

interface AccountDialogProps {
  action: AccountAction
  user: SessionUser | null
  onClose: () => void
  /** La sesión cambió (alta, ingreso o borrado): el panel se entera acá. */
  onUser: (user: SessionUser | null) => void
  /** Cambió algo del perfil guardado: se vuelve a leer sin adivinar. */
  onRefresh: () => Promise<void>
}

const HEADING: Record<View, { title: MessageKey; hint: MessageKey }> = {
  register: {
    title: 'account.view.register.title',
    hint: 'account.view.register.hint',
  },
  login: {
    title: 'account.view.login.title',
    hint: 'account.view.login.hint',
  },
  totp: {
    title: 'account.view.totp.title',
    hint: 'account.view.totp.hint',
  },
  recover: {
    title: 'account.view.recover.title',
    hint: 'account.view.recover.hint',
  },
  codes: {
    title: 'account.view.codes.title',
    hint: 'account.view.codes.hint',
  },
  password: {
    title: 'account.view.password.title',
    hint: 'account.view.password.hint',
  },
  email: {
    title: 'account.view.email.title',
    hint: 'account.view.email.hint',
  },
  'email-code': {
    title: 'account.view.emailCode.title',
    hint: 'account.view.emailCode.hint',
  },
  'totp-on': {
    title: 'account.view.totpOn.title',
    hint: 'account.view.totpOn.hint',
  },
  'totp-off': {
    title: 'account.view.totpOff.title',
    hint: 'account.view.totpOff.hint',
  },
  export: {
    title: 'account.view.export.title',
    hint: 'account.view.export.hint',
  },
  delete: {
    title: 'account.view.delete.title',
    hint: 'account.view.delete.hint',
  },
}

const SUBMIT_LABEL: Record<View, MessageKey> = {
  register: 'account.create',
  login: 'account.enter',
  totp: 'account.confirm',
  recover: 'account.recover',
  codes: 'account.codesKept',
  password: 'account.save',
  email: 'account.save',
  'email-code': 'account.confirm',
  'totp-on': 'account.enable',
  'totp-off': 'account.disable',
  export: 'account.download',
  delete: 'account.deleteAll',
}

/** Los códigos en un archivo: es la forma en que de verdad se guardan. Copiarlos
 * a mano es donde alguien se equivoca y después no puede entrar. */
function downloadCodes(
  codes: string[],
  handle: string,
  t: (key: MessageKey, params?: Record<string, string | number>) => string,
): void {
  const head = [
    t('account.file.title'),
    handle ? t('account.file.account', { handle }) : '',
    '',
    t('account.file.line1'),
    t('account.file.line2'),
  ].join('\n')
  saveFile(
    `${head}\n\n${codes.join('\n')}\n`,
    'text/plain;charset=utf-8',
    `jobit-codigos-${handle || 'de-respaldo'}.txt`,
  )
}

function saveFile(content: string, type: string, name: string): void {
  const url = URL.createObjectURL(new Blob([content], { type }))
  const link = document.createElement('a')
  link.href = url
  link.download = name
  link.click()
  URL.revokeObjectURL(url)
}

export function AccountDialog({
  action,
  user,
  onClose,
  onUser,
  onRefresh,
}: AccountDialogProps) {
  const t = useT()
  const [view, setView] = useState<View>(action)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [codes, setCodes] = useState<string[]>([])
  const [setup, setSetup] = useState<TotpSetup | null>(null)
  const [confirmed, setConfirmed] = useState(false)
  const [accepted, setAccepted] = useState(false)

  const [handle, setHandle] = useState('')
  const [displayName, setDisplayName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [repeat, setRepeat] = useState('')
  const [next, setNext] = useState('')
  const [code, setCode] = useState('')

  /** El modal juega su salida y recién ahí pide que lo desmonten. */
  const [closing, setClosing] = useState(false)
  const close = useCallback(() => setClosing(true), [])
  /** El QR ampliado: el mismo Escape que lo cierra no debe cerrar el modal. */
  const [qrZoom, setQrZoom] = useState(false)

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      if (qrZoom) {
        setQrZoom(false)
        return
      }
      close()
    }

    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKeyDown)

    return () => {
      document.body.style.overflow = previous
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [close, qrZoom])

  /** La clave del segundo paso se pide al abrir. El ref evita el doble pedido
   * con el que StrictMode monta los efectos en desarrollo. */
  const started = useRef(false)
  useEffect(() => {
    if (view !== 'totp-on' || started.current) return
    started.current = true
    setBusy(true)
    startTotp()
      .then((result) => {
        if (!result.ok) {
          setError(result.error)
          return
        }
        setSetup(result.value)
      })
      .finally(() => setBusy(false))
  }, [view])

  /** Un correo que ya estaba guardado y nunca se confirmó no tiene código a la
   * espera: al abrir la pantalla se pide uno. El ref evita el doble pedido de
   * StrictMode. */
  const emailAsked = useRef(false)
  useEffect(() => {
    if (action !== 'email-code' || user?.email_pending || emailAsked.current)
      return
    emailAsked.current = true
    setBusy(true)
    resendEmail()
      .then((result) => {
        if (!result.ok) setError(result.error)
      })
      .finally(() => setBusy(false))
  }, [action, user?.email_pending])

  /** Corre una acción con el botón bloqueado y un solo lugar donde cae el error. */
  const run = async (task: () => Promise<string | void>): Promise<void> => {
    setBusy(true)
    setError('')
    setNotice('')
    try {
      const problem = await task()
      if (problem) setError(problem)
    } finally {
      setBusy(false)
    }
  }

  const submit = (event: FormEvent) => {
    event.preventDefault()
    void run(async () => {
      switch (view) {
        case 'register': {
          const result = await register({
            handle,
            display_name: displayName,
            password,
            email,
            accept_terms: accepted,
          })
          if (!result.ok) return result.error
          onUser(result.value.user)
          setCodes(result.value.recovery_codes)
          setView('codes')
          return
        }
        case 'login': {
          const result = await login(handle, password)
          if (!result.ok) return result.error
          if (result.value.status === 'totp_required') {
            setCode('')
            setView('totp')
            return
          }
          onUser(result.value.user)
          close()
          return
        }
        case 'totp': {
          const result = await submitTotp(code)
          if (!result.ok) return result.error
          onUser(result.value.user)
          close()
          return
        }
        case 'recover': {
          const result = await recover(handle, code)
          if (!result.ok) return result.error
          onUser(result.value.user)
          close()
          return
        }
        case 'password': {
          const result = await patchMe({
            current_password: password,
            new_password: next,
          })
          if (!result.ok) return result.error
          await onRefresh()
          close()
          return
        }
        case 'email': {
          const result = await patchMe({ email })
          if (!result.ok) return result.error
          await onRefresh()
          /** Quitar el correo termina acá; cargar uno pide demostrar que llega. */
          if (email.trim() === '') {
            close()
            return
          }
          setCode('')
          setView('email-code')
          return
        }
        case 'email-code': {
          const result = await confirmEmail(code)
          if (!result.ok) return result.error
          await onRefresh()
          close()
          return
        }
        case 'totp-on': {
          if (!setup) return t('account.generating')
          const result = await confirmTotp(code)
          if (!result.ok) return result.error
          await onRefresh()
          close()
          return
        }
        case 'totp-off': {
          const result = await disableTotp(password)
          if (!result.ok) return result.error
          await onRefresh()
          close()
          return
        }
        case 'export': {
          const result = await exportMe(password)
          if (!result.ok) return result.error
          saveFile(
            JSON.stringify(result.value, null, 2),
            'application/json',
            `jobit-${user?.handle ?? 'cuenta'}.json`,
          )
          close()
          return
        }
        case 'delete': {
          const result = await deleteMe(password)
          if (!result.ok) return result.error
          onUser(null)
          close()
          return
        }
        case 'codes':
          close()
      }
    })
  }

  const ready =
    view === 'register'
      ? handle !== '' &&
        displayName !== '' &&
        passwordOk(password) &&
        repeat === password
      : view === 'login'
        ? handle !== '' && password !== ''
        : view === 'totp'
          ? code !== ''
          : view === 'recover'
            ? handle !== '' && code !== ''
            : view === 'password'
              ? password !== '' && next !== '' && passwordOk(next)
              : view === 'email'
                ? email !== ''
                : view === 'email-code'
                  ? code.trim().length === 6
                  : view === 'totp-on'
                    ? setup !== null && code !== ''
                    : view === 'totp-off' || view === 'export'
                      ? password !== ''
                      : view === 'delete'
                        ? password !== '' && confirmed
                        : true

  const heading = HEADING[view]
  const field = accountFieldClass

  return createPortal(
    <div className="fixed inset-0 z-70 flex items-end justify-center sm:items-center sm:p-6">
      <m.div
        animate={{ opacity: closing ? 0 : 1 }}
        aria-hidden
        className="absolute inset-0 bg-[var(--scrim)]"
        initial={{ opacity: 0 }}
        onClick={close}
      />

      <m.div
        animate={
          closing
            ? { opacity: 0, y: 24, scale: 0.98 }
            : { opacity: 1, y: 0, scale: 1 }
        }
        aria-labelledby="account-dialog-title"
        aria-modal
        className="on-card relative flex h-[100svh] w-full max-w-md flex-col overflow-hidden rounded-t-3xl border border-sky/50 bg-surface shadow-[var(--shadow-panel)] sm:h-auto sm:max-h-[85svh] sm:rounded-3xl"
        initial={{ opacity: 0, y: 24, scale: 0.98 }}
        role="dialog"
        transition={islandTransition}
        onAnimationComplete={() => {
          if (closing) onClose()
        }}
      >
        <header className="flex items-start gap-3 border-b border-sky/40 px-5 py-4">
          <div className="min-w-0 flex-1">
            <h2
              className="text-title leading-snug font-semibold tracking-tight text-ink"
              id="account-dialog-title"
            >
              {t(heading.title)}
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-muted">
              {t(heading.hint)}
            </p>
          </div>
          <m.button
            aria-label={t('account.close')}
            className={iconButtonClass}
            type="button"
            whileTap={press}
            onClick={close}
          >
            <X aria-hidden className="size-4" />
          </m.button>
        </header>

        <form className="flex min-h-0 flex-1 flex-col" onSubmit={submit}>
          <div className="min-h-0 flex-1 space-y-2.5 overflow-y-auto px-5 py-5">
            {view === 'register' || view === 'login' ? (
              <input
                autoComplete="username"
                className={field}
                placeholder={
                  view === 'register'
                    ? t('account.field.handleRegister')
                    : t('account.field.handle')
                }
                value={handle}
                onChange={(event) => setHandle(event.target.value)}
              />
            ) : null}

            {view === 'register' ? (
              <>
                <input
                  autoComplete="name"
                  className={field}
                  placeholder={t('account.field.visibleName')}
                  value={displayName}
                  onChange={(event) => setDisplayName(event.target.value)}
                />
                <p className="text-caption leading-relaxed text-muted">
                  {t('account.field.handleHint')}
                </p>
                <input
                  autoComplete="new-password"
                  className={field}
                  placeholder={t('account.field.password')}
                  type="password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                />
                <PasswordRules value={password} />
                <input
                  autoComplete="new-password"
                  className={field}
                  placeholder={t('account.field.repeat')}
                  type="password"
                  value={repeat}
                  onChange={(event) => setRepeat(event.target.value)}
                />
                {repeat !== '' && repeat !== password ? (
                  <p className="text-caption leading-relaxed text-danger-onpanel">
                    {t('account.field.passwordMismatch')}
                  </p>
                ) : null}
                <input
                  autoComplete="email"
                  className={field}
                  placeholder={t('account.field.emailRegister')}
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                />
                <TermsConsent
                  checked={accepted}
                  className="text-caption text-onpanel/75"
                  onChange={setAccepted}
                />
              </>
            ) : null}

            {view === 'login' ? (
              <>
                <input
                  autoComplete="current-password"
                  className={field}
                  placeholder={t('account.field.password')}
                  type="password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                />
                <button
                  className="self-start text-caption font-medium text-link underline underline-offset-2 transition-colors hover:text-ink"
                  type="button"
                  onClick={() => {
                    setError('')
                    setView('recover')
                  }}
                >
                  {t('account.forgot')}
                </button>
              </>
            ) : null}

            {view === 'totp' ? (
              <>
                <p className="text-caption leading-relaxed text-muted">
                  Tu cuenta tiene segundo paso: además de la contraseña hace
                  falta este código.
                </p>
                <input
                  autoComplete="one-time-code"
                  className={field}
                  inputMode="numeric"
                  placeholder="000000"
                  value={code}
                  onChange={(event) => setCode(event.target.value)}
                />
              </>
            ) : null}

            {view === 'recover' ? (
              <>
                <input
                  autoComplete="username"
                  className={field}
                  placeholder={t('account.field.handle')}
                  value={handle}
                  onChange={(event) => setHandle(event.target.value)}
                />
                <input
                  className={field}
                  placeholder={t('account.field.recoveryCode')}
                  value={code}
                  onChange={(event) => setCode(event.target.value)}
                />
              </>
            ) : null}

            {view === 'codes' ? (
              <>
                <p className="text-caption leading-relaxed text-muted">
                  {t('account.codesHint')}
                </p>
                <ul className="grid grid-cols-2 gap-1.5">
                  {codes.map((value) => (
                    <li
                      key={value}
                      className="rounded-lg bg-onpanel-wash px-2 py-1 font-mono text-xs tracking-wide text-onpanel"
                    >
                      {value}
                    </li>
                  ))}
                </ul>
              </>
            ) : null}

            {view === 'password' ? (
              <>
                <input
                  autoComplete="current-password"
                  className={field}
                  placeholder={t('account.field.currentPassword')}
                  type="password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                />
                <input
                  autoComplete="new-password"
                  className={field}
                  placeholder={t('account.field.newPassword')}
                  type="password"
                  value={next}
                  onChange={(event) => setNext(event.target.value)}
                />
                <PasswordRules value={next} />
              </>
            ) : null}

            {view === 'email' ? (
              <>
                <input
                  autoComplete="email"
                  className={field}
                  placeholder={t('account.field.email')}
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                />
                <p className="text-caption leading-relaxed text-muted">
                  {user?.has_email
                    ? t('account.emailReplace')
                    : t('account.emailOnlyCodes')}
                </p>
                <p className="text-caption leading-relaxed text-muted">
                  {t('account.emailNotice')}
                </p>
              </>
            ) : null}

            {view === 'email-code' ? (
              <>
                <input
                  autoComplete="one-time-code"
                  className={field}
                  inputMode="numeric"
                  maxLength={6}
                  placeholder={t('account.field.emailCode')}
                  value={code}
                  onChange={(event) =>
                    setCode(event.target.value.replace(/\D/g, ''))
                  }
                />
                <button
                  className="self-start text-caption font-medium text-link underline underline-offset-2 transition-colors hover:text-ink disabled:opacity-60"
                  disabled={busy}
                  type="button"
                  onClick={() =>
                    void run(async () => {
                      const result = await resendEmail()
                      if (!result.ok) return result.error
                      setNotice(t('account.emailResent'))
                    })
                  }
                >
                  {t('account.emailResend')}
                </button>
                {notice ? (
                  <p
                    className="text-caption leading-relaxed text-muted"
                    role="status"
                  >
                    {notice}
                  </p>
                ) : null}
              </>
            ) : null}

            {view === 'totp-on' ? (
              setup ? (
                <>
                  <p className="text-caption leading-relaxed text-muted">
                    {t('account.scan')}
                  </p>
                  <Suspense
                    fallback={
                      <div className="mx-auto size-44 rounded-xl bg-white" />
                    }
                  >
                    <TotpQr
                      expanded={qrZoom}
                      value={setup.otpauth}
                      onCollapse={() => setQrZoom(false)}
                      onExpand={() => setQrZoom(true)}
                    />
                  </Suspense>
                  <p className="text-caption leading-relaxed text-muted">
                    {t('account.cantScan')}
                  </p>
                  <p className="rounded-lg bg-onpanel-wash px-2 py-1.5 font-mono text-xs tracking-wide text-onpanel">
                    {setup.secret}
                  </p>
                  <details className="text-caption text-onpanel/60">
                    <summary className="cursor-pointer">
                      {t('account.otpauth')}
                    </summary>
                    <p className="mt-1 break-all rounded-lg bg-onpanel-wash px-2 py-1.5 font-mono text-caption">
                      {setup.otpauth}
                    </p>
                  </details>
                  <input
                    autoComplete="one-time-code"
                    className={field}
                    inputMode="numeric"
                    placeholder="000000"
                    value={code}
                    onChange={(event) => setCode(event.target.value)}
                  />
                </>
              ) : (
                <p className="text-caption leading-relaxed text-muted">
                  {t('account.generating')}
                </p>
              )
            ) : null}

            {view === 'totp-off' ? (
              <input
                autoComplete="current-password"
                className={field}
                placeholder={t('account.field.yourPassword')}
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
              />
            ) : null}

            {view === 'export' ? (
              <>
                <p className="text-caption leading-relaxed text-muted">
                  {t('account.exportBody')}
                </p>
                <input
                  autoComplete="current-password"
                  className={field}
                  placeholder={t('account.field.yourPassword')}
                  type="password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                />
              </>
            ) : null}

            {view === 'delete' ? (
              <>
                <p className="text-caption leading-relaxed text-muted">
                  {t('account.deleteBody')}
                </p>
                <input
                  autoComplete="current-password"
                  className={field}
                  placeholder={t('account.field.yourPassword')}
                  type="password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                />
                <label className="flex items-center gap-2 text-caption text-onpanel/70">
                  <input
                    checked={confirmed}
                    className="size-3.5 accent-brand"
                    type="checkbox"
                    onChange={(event) => setConfirmed(event.target.checked)}
                  />
                  {t('account.deleteConfirm')}
                </label>
              </>
            ) : null}

            {error ? (
              <p className="text-caption leading-relaxed text-danger-onpanel">
                {error}
              </p>
            ) : null}
          </div>

          <div className="flex flex-wrap gap-2 border-t border-sky/40 px-5 pt-4 pb-[calc(1rem+env(safe-area-inset-bottom))] sm:pb-4">
            {view === 'codes' ? (
              <>
                <button
                  className={accountPrimaryClass}
                  type="button"
                  onClick={() => downloadCodes(codes, handle, t)}
                >
                  <Download aria-hidden className="size-3.5" />
                  {t('account.download')}
                </button>
                <button
                  className={accountQuietClass}
                  type="button"
                  onClick={() =>
                    void navigator.clipboard.writeText(codes.join('\n'))
                  }
                >
                  <Copy aria-hidden className="size-3.5" />
                  {t('account.copy')}
                </button>
                <button
                  className={accountQuietClass}
                  type="button"
                  onClick={close}
                >
                  {t(SUBMIT_LABEL.codes)}
                </button>
              </>
            ) : (
              <>
                <button
                  className={
                    view === 'delete' ? accountDangerClass : accountPrimaryClass
                  }
                  disabled={busy || !ready}
                  type="submit"
                >
                  {busy ? t('account.busy') : t(SUBMIT_LABEL[view])}
                </button>
                <button
                  className={accountQuietClass}
                  disabled={busy}
                  type="button"
                  onClick={close}
                >
                  {t('account.back')}
                </button>
              </>
            )}
          </div>
        </form>
      </m.div>
    </div>,
    document.body,
  )
}

/** Las reglas en vivo, mientras se escribe. La API las vuelve a exigir igual. */
function PasswordRules({ value }: { value: string }) {
  const t = useT()

  return (
    <ul className="space-y-1">
      {passwordRules(value).map((rule) => (
        <li
          key={rule.key}
          className={`flex items-center gap-1.5 text-caption leading-relaxed ${rule.ok ? 'text-link' : 'text-onpanel-faint'}`}
        >
          <span aria-hidden>{rule.ok ? '✓' : '•'}</span>
          {t(rule.key, { n: MIN_PASSWORD })}
        </li>
      ))}
      <li className="text-caption leading-relaxed text-onpanel-faint">
        {t('account.minChars', { n: MIN_PASSWORD })}
      </li>
    </ul>
  )
}
