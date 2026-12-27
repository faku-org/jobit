import { KeyRound, Loader2, ShieldCheck } from '../../lib/icons.tsx'
import { useState } from 'react'
import {
  type Account,
  login as sendLogin,
  recover as sendRecover,
  register as sendRegister,
  submitTotp,
} from '../../lib/account.ts'
import { useT } from '../../hooks/useLocale.ts'
import { TermsConsent } from '../account/TermsConsent.tsx'
import { fieldClass } from '../../lib/styles.ts'

interface AccountPanelProps {
  /** Qué se va a hacer apenas haya sesión, dicho antes de pedir nada. */
  reason: string
  onReady: (account: Account) => void
  onCancel: () => void
}

type Mode = 'login' | 'register' | 'totp' | 'recover' | 'codes'

function Field({
  label,
  hint,
  type = 'text',
  value,
  autoComplete,
  onChange,
}: {
  label: string
  hint?: string
  type?: string
  value: string
  autoComplete?: string
  onChange: (value: string) => void
}) {
  return (
    <label className="block">
      <span className="text-xs font-medium text-soft">{label}</span>
      <input
        aria-label={label}
        autoComplete={autoComplete}
        className={`${fieldClass} mt-1 px-3.5 py-2.5`}
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
      {hint ? (
        <span className="mt-1 block text-xs text-muted">{hint}</span>
      ) : null}
    </label>
  )
}

/**
 * La cuenta, como paso del alta de un servicio y no como sección aparte. Pide
 * lo mínimo: un nombre de usuario, un nombre para mostrar y una contraseña. El
 * correo es opcional y se dice con todas las letras qué implica no ponerlo.
 */
export function AccountPanel({ reason, onReady, onCancel }: AccountPanelProps) {
  const t = useT()
  const [mode, setMode] = useState<Mode>('login')
  const [handle, setHandle] = useState('')
  const [displayName, setDisplayName] = useState('')
  const [password, setPassword] = useState('')
  const [email, setEmail] = useState('')
  const [accepted, setAccepted] = useState(false)
  const [code, setCode] = useState('')
  const [codes, setCodes] = useState<string[]>([])
  const [pending, setPending] = useState<Account | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const run = (work: () => Promise<void>) => {
    setBusy(true)
    setError('')
    work()
      .catch((cause: unknown) => {
        setError(
          cause instanceof Error ? cause.message : t('svc.reviews.failed'),
        )
      })
      .finally(() => setBusy(false))
  }

  const submit = (event: React.FormEvent) => {
    event.preventDefault()
    if (busy) return

    if (mode === 'login') {
      return run(async () => {
        const result = await sendLogin(handle, password)
        if (result.status === 'totp_required') setMode('totp')
        else onReady(result.user)
      })
    }

    if (mode === 'register') {
      return run(async () => {
        const created = await sendRegister({
          handle,
          display_name: displayName,
          password,
          accept_terms: accepted,
          ...(email.trim() ? { email: email.trim() } : {}),
        })
        setCodes(created.recovery_codes)
        setPending(created.user)
        setMode('codes')
      })
    }

    if (mode === 'totp') {
      return run(async () => {
        const confirmed = await submitTotp(code)
        onReady(confirmed.user)
      })
    }

    if (mode === 'recover') {
      return run(async () => {
        const recovered = await sendRecover(handle, code)
        onReady(recovered.user)
      })
    }
  }

  if (mode === 'codes') {
    return (
      <div className="rounded-2xl border border-sky/50 bg-surface p-6 shadow-[var(--shadow-hairline)]">
        <h2 className="flex items-center gap-2 text-lead font-semibold text-ink">
          <KeyRound aria-hidden className="size-4 text-brand" />
          {t('account.panel.codesTitle')}
        </h2>
        <p className="mt-1 text-sm text-soft">{t('account.panel.codesHint')}</p>
        <ul className="mt-3 grid grid-cols-2 gap-2 rounded-xl border border-sky/50 bg-mist px-3 py-3 font-mono text-sm text-ink">
          {codes.map((entry) => (
            <li key={entry}>{entry}</li>
          ))}
        </ul>
        <button
          className="mt-4 w-full rounded-xl bg-panel px-4 py-2.5 text-sm font-medium text-onpanel transition-colors hover:bg-brand"
          type="button"
          onClick={() => {
            if (pending) onReady(pending)
          }}
        >
          {t('account.codesKept')}
        </button>
      </div>
    )
  }

  return (
    <form
      className="rounded-2xl border border-sky/50 bg-surface p-6 shadow-[var(--shadow-hairline)]"
      onSubmit={submit}
    >
      <h2 className="flex items-center gap-2 text-lead font-semibold text-ink">
        <ShieldCheck aria-hidden className="size-4 text-brand" />
        {mode === 'register'
          ? t('account.panel.register')
          : mode === 'totp'
            ? t('account.panel.totp')
            : mode === 'recover'
              ? t('account.panel.recover')
              : t('account.panel.login')}
      </h2>
      <p className="mt-1 text-sm text-soft">{reason}</p>

      <div className="mt-4 space-y-3">
        {mode === 'totp' ? (
          <Field
            autoComplete="one-time-code"
            hint={t('account.panel.codeHint')}
            label={t('account.panel.code')}
            value={code}
            onChange={setCode}
          />
        ) : (
          <>
            <Field
              autoComplete="username"
              hint={
                mode === 'register' ? t('account.panel.userHint') : undefined
              }
              label={t('account.panel.user')}
              value={handle}
              onChange={setHandle}
            />

            {mode === 'register' ? (
              <Field
                autoComplete="name"
                label={t('account.panel.name')}
                value={displayName}
                onChange={setDisplayName}
              />
            ) : null}

            {mode === 'recover' ? (
              <Field
                hint={t('account.panel.recoveryHint')}
                label={t('account.panel.recoveryCode')}
                value={code}
                onChange={setCode}
              />
            ) : (
              <Field
                autoComplete={
                  mode === 'login' ? 'current-password' : 'new-password'
                }
                label={t('account.field.password')}
                type="password"
                value={password}
                onChange={setPassword}
              />
            )}

            {mode === 'register' ? (
              <Field
                autoComplete="email"
                hint={t('account.panel.emailHint')}
                label={t('account.panel.email')}
                type="email"
                value={email}
                onChange={setEmail}
              />
            ) : null}

            {mode === 'register' ? (
              <TermsConsent
                checked={accepted}
                className="text-xs text-soft"
                onChange={setAccepted}
              />
            ) : null}
          </>
        )}
      </div>

      {error ? <p className="mt-3 text-xs text-link">{error}</p> : null}

      <div className="mt-4 flex items-center gap-2">
        <button
          className="inline-flex items-center gap-2 rounded-xl bg-panel px-4 py-2.5 text-sm font-medium text-onpanel transition-colors hover:bg-brand disabled:opacity-60"
          disabled={busy}
          type="submit"
        >
          {busy ? (
            <Loader2 aria-hidden className="size-4 animate-spin" />
          ) : null}
          {mode === 'register'
            ? t('account.create')
            : mode === 'totp'
              ? t('account.confirm')
              : t('account.enter')}
        </button>
        <button
          className="rounded-xl px-3 py-2.5 text-sm font-medium text-muted transition-colors hover:text-ink"
          type="button"
          onClick={onCancel}
        >
          {t('confirm.cancel')}
        </button>
      </div>

      {mode === 'totp' ? null : (
        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
          <button
            className="transition-colors hover:text-ink"
            type="button"
            onClick={() => {
              setError('')
              setMode(mode === 'register' ? 'login' : 'register')
            }}
          >
            {mode === 'register'
              ? t('account.panel.haveAccount')
              : t('account.panel.noAccount')}
          </button>
          <button
            className="transition-colors hover:text-ink"
            type="button"
            onClick={() => {
              setError('')
              setMode(mode === 'recover' ? 'login' : 'recover')
            }}
          >
            {mode === 'recover'
              ? t('account.panel.backToLogin')
              : t('account.panel.lostPassword')}
          </button>
        </div>
      )}
    </form>
  )
}
