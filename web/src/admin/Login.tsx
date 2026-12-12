import { Loader2, LockKeyhole } from 'lucide-react'
import { useState } from 'react'
import { useT } from '../hooks/useLocale.ts'
import type { MessageKey } from '../lib/i18n.ts'
import { login, loginCode } from './api.ts'
import { CODE_PATTERN } from './fieldCheck.ts'
import { FieldError, FormSummary, useFormCheck } from './FormCheck.tsx'

export const FIELD =
  'mt-1.5 w-full rounded-xl border border-sky/70 bg-mist px-3 py-2.5 text-sm text-ink outline-none focus:border-brand aria-invalid:border-danger'
export const LABEL = 'mt-5 block text-xs font-medium text-soft'
export const PRIMARY =
  'mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-panel px-4 py-2.5 text-sm font-medium text-onpanel transition-opacity hover:opacity-90 disabled:opacity-60'

/** La tarjeta de las pantallas de entrada: ingreso, primera configuración e
 * invitación se ven igual. */
export function AuthCard({
  title,
  hint,
  children,
  onSubmit,
}: {
  title: string
  hint: string
  children: React.ReactNode
  onSubmit: (event: React.FormEvent) => void
}) {
  return (
    <div className="grid min-h-svh place-items-center px-5">
      <form
        className="w-full max-w-sm rounded-2xl border border-sky/60 bg-surface p-6 shadow-[var(--shadow-card)]"
        onSubmit={onSubmit}
      >
        <span className="grid size-10 place-items-center rounded-full bg-brand text-white">
          <LockKeyhole aria-hidden className="size-5" />
        </span>

        <h1 className="mt-4 text-xl font-semibold tracking-tight text-ink">
          {title}
        </h1>
        <p className="mt-1.5 text-sm leading-relaxed text-muted">{hint}</p>
        {children}
      </form>
    </div>
  )
}

const LABELS: Record<string, MessageKey> = {
  username: 'admin.login.username',
  password: 'admin.login.password',
  code: 'admin.login.code',
}

/** Primero usuario y contraseña; recién después el código del segundo paso. */
export function Login({ onEntered }: { onEntered: () => void }) {
  const t = useT()
  const [step, setStep] = useState<'password' | 'code'>('password')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [code, setCode] = useState('')
  const [error, setError] = useState('')
  const [sending, setSending] = useState(false)

  const check = useFormCheck(
    step === 'password'
      ? [
          { id: 'username', value: username },
          { id: 'password', value: password, trim: false },
        ]
      : [{ id: 'code', value: code, pattern: CODE_PATTERN }],
  )

  /* El error del servidor reemplaza al de los campos: con el código recién
     borrado, "falta completar" sería ruido. */
  const fail = (cause: unknown) => {
    check.reset()
    setError(cause instanceof Error ? cause.message : t('admin.login.failed'))
  }

  const submit = (event: React.FormEvent) => {
    event.preventDefault()
    if (sending || !check.attempt()) return

    setSending(true)
    setError('')

    if (step === 'password') {
      login(username, password)
        .then(() => {
          setStep('code')
          setPassword('')
          check.reset()
        })
        .catch((cause: unknown) => {
          fail(cause)
          setPassword('')
        })
        .finally(() => setSending(false))
      return
    }

    loginCode(code)
      .then(onEntered)
      .catch((cause: unknown) => {
        fail(cause)
        setCode('')
      })
      .finally(() => setSending(false))
  }

  return (
    <AuthCard
      hint={t(
        step === 'password' ? 'admin.login.hint' : 'admin.login.codeHint',
      )}
      title={t('admin.login.title')}
      onSubmit={submit}
    >
      {step === 'password' ? (
        <>
          <label className={LABEL} htmlFor="username">
            {t('admin.login.username')}
          </label>
          <input
            autoCapitalize="none"
            autoComplete="username"
            autoFocus
            className={FIELD}
            id="username"
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            {...check.bind('username')}
          />
          <FieldError id="username" kind={check.kindOf('username')} />

          <label
            className="mt-4 block text-xs font-medium text-soft"
            htmlFor="password"
          >
            {t('admin.login.password')}
          </label>
          <input
            autoComplete="current-password"
            className={FIELD}
            id="password"
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            {...check.bind('password')}
          />
          <FieldError id="password" kind={check.kindOf('password')} />
        </>
      ) : (
        <>
          <label className={LABEL} htmlFor="code">
            {t('admin.login.code')}
          </label>
          <input
            autoComplete="one-time-code"
            autoFocus
            className={FIELD}
            id="code"
            inputMode="numeric"
            placeholder="000000"
            value={code}
            onChange={(event) => setCode(event.target.value)}
            {...check.bind('code')}
          />
          <FieldError
            id="code"
            invalid="admin.form.invalidCode"
            kind={check.kindOf('code')}
          />
        </>
      )}

      <FormSummary check={check} labels={LABELS} />

      {error ? (
        <p className="mt-3 text-xs leading-relaxed text-danger" role="alert">
          {error}
        </p>
      ) : null}

      <button
        className={PRIMARY}
        disabled={sending}
        type="submit"
        /* Sin esto el clic le saca el foco al campo, aparece su error, la
           página se corre y el clic cae fuera del botón: no envía nada. */
        onMouseDown={(event) => event.preventDefault()}
      >
        {sending ? (
          <Loader2 aria-hidden className="size-4 animate-spin" />
        ) : null}
        {t(step === 'password' ? 'admin.login.next' : 'admin.login.submit')}
      </button>

      {step === 'code' ? (
        <button
          className="mt-2 w-full rounded-xl px-4 py-2 text-xs font-medium text-muted hover:bg-mist hover:text-ink"
          type="button"
          onClick={() => {
            setStep('password')
            setCode('')
            setError('')
            check.reset()
          }}
        >
          {t('admin.login.back')}
        </button>
      ) : null}
    </AuthCard>
  )
}
