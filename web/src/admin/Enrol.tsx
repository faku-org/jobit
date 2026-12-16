import { Loader2 } from '../lib/icons.tsx'
import { useState } from 'react'
import { TotpQr } from '../components/account/TotpQr.tsx'
import { useT } from '../hooks/useLocale.ts'
import type { MessageKey } from '../lib/i18n.ts'
import {
  type Enrolment,
  inviteConfirm,
  inviteStart,
  setupConfirm,
  setupStart,
} from './api.ts'
import { CODE_PATTERN, MIN_PASSWORD } from './fieldCheck.ts'
import { FieldError, FormSummary, useFormCheck } from './FormCheck.tsx'
import { AuthCard, FIELD, LABEL, PRIMARY } from './Login.tsx'

const LABELS: Record<string, MessageKey> = {
  proof: 'admin.setup.proof',
  username: 'admin.setup.username',
  'new-password': 'admin.setup.password',
  code: 'admin.login.code',
}

type Mode = { kind: 'setup' } | { kind: 'invite'; token: string }

/**
 * La primera configuración y el alta por invitación son la misma pantalla: usuario,
 * contraseña y segundo paso. La cuenta no existe hasta confirmar el código; la
 * primera configuración pide además la prueba de que se tiene el servidor.
 */
export function Enrol({
  mode,
  onEntered,
}: {
  mode: Mode
  onEntered: () => void
}) {
  const t = useT()
  const setup = mode.kind === 'setup'
  const [proof, setProof] = useState('')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [code, setCode] = useState('')
  const [enrolment, setEnrolment] = useState<Enrolment | null>(null)
  const [error, setError] = useState('')
  const [sending, setSending] = useState(false)

  const check = useFormCheck(
    enrolment
      ? [{ id: 'code', value: code, pattern: CODE_PATTERN }]
      : [
          ...(setup ? [{ id: 'proof', value: proof }] : []),
          { id: 'username', value: username },
          {
            id: 'new-password',
            value: password,
            trim: false,
            minLength: MIN_PASSWORD,
          },
        ],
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

    if (!enrolment) {
      const started =
        mode.kind === 'setup'
          ? setupStart({ proof, username, password })
          : inviteStart({ token: mode.token, username, password })
      started
        .then((value) => {
          setEnrolment(value)
          setPassword('')
          setProof('')
          check.reset()
        })
        .catch(fail)
        .finally(() => setSending(false))
      return
    }

    const confirmed = setup ? setupConfirm(code) : inviteConfirm(code)
    confirmed
      .then(() => {
        /* El enlace de invitación ya se gastó: que no quede en la barra. */
        if (!setup) window.history.replaceState(null, '', '/admin')
        onEntered()
      })
      .catch((cause: unknown) => {
        fail(cause)
        setCode('')
      })
      .finally(() => setSending(false))
  }

  return (
    <AuthCard
      hint={t(setup ? 'admin.setup.hint' : 'admin.invite.hint')}
      title={t(setup ? 'admin.setup.title' : 'admin.invite.title')}
      onSubmit={submit}
    >
      {enrolment ? (
        <>
          <p className="mt-4 text-xs leading-relaxed text-muted">
            {t('admin.setup.qrHint')}
          </p>
          <div className="mt-3">
            <TotpQr
              expanded={false}
              value={enrolment.otpauth}
              onCollapse={() => {}}
              onExpand={() => {}}
            />
          </div>
          <p className="mt-3 text-caption leading-relaxed text-muted">
            {t('admin.setup.manual')}
          </p>
          <p className="rounded-lg bg-mist px-2 py-1.5 font-mono text-xs tracking-wide text-ink">
            {enrolment.secret}
          </p>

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
      ) : (
        <>
          {setup ? (
            <>
              <label className={LABEL} htmlFor="proof">
                {t('admin.setup.proof')}
              </label>
              <input
                autoComplete="off"
                autoFocus
                className={FIELD}
                id="proof"
                type="password"
                value={proof}
                onChange={(event) => setProof(event.target.value)}
                {...check.bind('proof')}
              />
              <FieldError id="proof" kind={check.kindOf('proof')} />
              <p className="mt-1.5 text-caption leading-relaxed text-muted">
                {t('admin.setup.proofHint')}
              </p>
            </>
          ) : null}

          <label
            className="mt-4 block text-xs font-medium text-soft"
            htmlFor="username"
          >
            {t('admin.setup.username')}
          </label>
          <input
            autoCapitalize="none"
            autoComplete="username"
            autoFocus={!setup}
            className={FIELD}
            id="username"
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            {...check.bind('username')}
          />
          <FieldError id="username" kind={check.kindOf('username')} />

          <label
            className="mt-4 block text-xs font-medium text-soft"
            htmlFor="new-password"
          >
            {t('admin.setup.password')}
          </label>
          <input
            autoComplete="new-password"
            className={FIELD}
            id="new-password"
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            {...check.bind('new-password')}
          />
          <FieldError
            id="new-password"
            invalid="admin.form.invalidPassword"
            kind={check.kindOf('new-password')}
          />
          <p className="mt-1.5 text-caption leading-relaxed text-muted">
            {t('admin.setup.passwordHint')}
          </p>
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
        {t(enrolment ? 'admin.setup.finish' : 'admin.setup.start')}
      </button>
    </AuthCard>
  )
}
