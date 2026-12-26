import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Check,
  Loader2,
  ShieldAlert,
  TriangleAlert,
  WifiOff,
} from '../lib/icons.tsx'
import { type FormEvent, useEffect, useRef, useState } from 'react'
import { TermsConsent } from '../components/account/TermsConsent.tsx'
import { useT } from '../hooks/useLocale.ts'
import type { MessageKey } from '../lib/i18n.ts'
import {
  type Company,
  type Challenge,
  checkDuplicate,
  type TotpSetup,
  confirmTotpSetup,
  login,
  recover,
  recoverByEmail,
  register,
  resetPassword,
  startTotpSetup,
  submitTotp,
} from './api.ts'
import { DEFAULT_COUNTRY_ISO, composePhone } from '../lib/countries.ts'
import {
  MIN_PASSWORD,
  passwordOk,
  passwordRules,
  passwordStrength,
} from '../lib/password.ts'
import { isWebsiteInputOk, normalizeWebsiteInput } from '../lib/website.ts'
import { useDraftForm } from '../lib/useDraft.ts'
import { submitWithRetry } from '../lib/offlineSubmit.ts'
import {
  LOGIN_FIELD_DOM_ID,
  loginMissing,
  type LoginMissingField,
  recoveryEmailMissing,
  resetMissing,
} from './loginMissing.ts'
import { BackupCodes } from './BackupCodes.tsx'
import { PhoneField } from './PhoneField.tsx'
import { TotpQr } from './TotpQr.tsx'

/* Con `aria-invalid` el borde pasa al token de error (`danger`): el rojo bajo
   el campo solo no se ve como campo marcado. */
const field =
  'mt-1.5 w-full rounded-xl border border-sky/70 bg-mist px-3 py-2.5 text-sm text-ink focus:border-brand aria-invalid:border-danger'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

type Step =
  | 'login'
  | 'register'
  | 'totp'
  | 'setup'
  | 'codes'
  | 'no-totp'
  | 'recover'
  | 'recover-sent'

/** El alta se divide en secciones: se completa de a una y cada una valida lo suyo. */
type RegisterSectionId = 'empresa' | 'contacto' | 'seguridad'

type RegisterField =
  | 'name'
  | 'website'
  | 'email'
  | 'phone'
  | 'recovery'
  | 'password'
  | 'repeat'
  | 'terms'

const REGISTER_SECTIONS: {
  id: RegisterSectionId
  label: MessageKey
  hint: MessageKey
}[] = [
  {
    id: 'empresa',
    label: 'panel.register.empresa',
    hint: 'panel.register.empresaHint',
  },
  {
    id: 'contacto',
    label: 'panel.register.contacto',
    hint: 'panel.register.contactoHint',
  },
  {
    id: 'seguridad',
    label: 'panel.register.seguridad',
    hint: 'panel.register.seguridadHint',
  },
]

/** Qué campos valida cada sección, en el orden en que se muestran. */
const SECTION_FIELDS: Record<RegisterSectionId, RegisterField[]> = {
  empresa: ['name', 'website'],
  contacto: ['email', 'phone', 'recovery'],
  seguridad: ['password', 'repeat', 'terms'],
}

/** El id del control en el DOM, para poder llevar el foco al primer error. */
const FIELD_DOM_ID: Record<RegisterField, string> = {
  name: 'name',
  website: 'website',
  email: 'email',
  phone: 'phone-national',
  recovery: 'recovery-email',
  password: 'password',
  repeat: 'repeat',
  terms: 'accept-terms',
}

export function Login({
  onEntered,
  notice,
  initialIdentifier = '',
}: {
  onEntered: (company: Company) => void
  notice?: string
  /** El slug de `/empresa/<slug>/admin`: precarga el identificador, editable. */
  initialIdentifier?: string
}) {
  const t = useT()
  const [step, setStep] = useState<Step>('login')
  const [error, setError] = useState('')
  const [sending, setSending] = useState(false)
  /** Se intentó enviar: recién ahí se marcan los campos que faltan. */
  const [submitted, setSubmitted] = useState(false)
  /** Se intentó mandar el enlace por correo sin identificar la cuenta. */
  const [emailAttempted, setEmailAttempted] = useState(false)

  const [identifier, setIdentifier] = useState(initialIdentifier)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phoneIso, setPhoneIso] = useState(DEFAULT_COUNTRY_ISO)
  const [phoneNational, setPhoneNational] = useState('')
  const [website, setWebsite] = useState('')
  const [recoveryEmail, setRecoveryEmail] = useState('')
  /** Los errores se muestran una vez que el campo se tocó, no antes. */
  const [touched, setTouched] = useState<Record<string, boolean>>({})
  const touch = (field: string) =>
    setTouched((current) => ({ ...current, [field]: true }))

  const [password, setPassword] = useState('')
  const [repeat, setRepeat] = useState('')
  const [accepted, setAccepted] = useState(false)
  const [code, setCode] = useState('')

  /** El paso visible del alta. */
  const [registerIndex, setRegisterIndex] = useState(0)
  /** Campo al que hay que llevar el foco tras validar una sección. */
  const [focusField, setFocusField] = useState<RegisterField | null>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  /** Última sección que se mostró, para recién ahí mover el foco. */
  const lastRegisterIndex = useRef(-1)

  const [setup, setSetup] = useState<TotpSetup | null>(null)
  /** Hay un envío esperando conexión: se muestra y el botón queda ocupado. */
  const [offlinePending, setOfflinePending] = useState(false)
  /** Duplicado en vivo del alta: solo sí/no mientras se escribe. */
  const [duplicate, setDuplicate] = useState<{
    email: boolean
    website: boolean
  } | null>(null)
  /** Clave de idempotencia del alta en curso: el mismo envío reintentado
   * (p. ej. tras un corte) no crea otra empresa. */
  const idempotencyKey = useRef<string | null>(null)
  const duplicateSeq = useRef(0)

  /** Borrador del alta e identificador: sobreviven a una recarga, nunca la
   * contraseña ni los códigos. Se limpia al entrar. */
  const registerDraft = useDraftForm(
    'empresa-alta',
    {
      name,
      email,
      website,
      phoneIso,
      phoneNational,
      recoveryEmail,
    },
    (draft) => {
      if (draft.name !== undefined) setName(draft.name)
      if (draft.email !== undefined) setEmail(draft.email)
      if (draft.website !== undefined) setWebsite(draft.website)
      if (draft.phoneIso !== undefined) setPhoneIso(draft.phoneIso)
      if (draft.phoneNational !== undefined)
        setPhoneNational(draft.phoneNational)
      if (draft.recoveryEmail !== undefined)
        setRecoveryEmail(draft.recoveryEmail)
    },
    true,
  )
  const loginDraft = useDraftForm(
    'empresa-login',
    { identifier },
    (draft) => {
      if (draft.identifier !== undefined) setIdentifier(draft.identifier)
    },
    true,
  )
  const [company, setCompany] = useState<Company | null>(null)
  const [codes, setCodes] = useState<string[]>([])
  const [recoverIdentifier, setRecoverIdentifier] = useState('')
  const [recoverCode, setRecoverCode] = useState('')

  /** El desafío no abre sesión: la cookie queda puesta pero se pide el código. */
  const challenge = (result: Challenge) => {
    setCompany(result.company)
    setCode('')
    registerDraft.clear()
    loginDraft.clear()
    idempotencyKey.current = null
    if (result.status === 'totp_unavailable') {
      setStep('no-totp')
      return
    }
    if (result.status === 'totp_required') {
      setStep('totp')
      return
    }
    setSetup(null)
    setStep('setup')
  }

  /** Chequeo de duplicados mientras se escribe, con debounce: el servidor
   * responde solo sí/no y el alta vuelve a verificar al enviar. */
  useEffect(() => {
    if (step !== 'register') return
    const emailValue = EMAIL_RE.test(email.trim()) ? email.trim() : ''
    const websiteValue = isWebsiteInputOk(website) ? website.trim() : ''
    if (!emailValue && !websiteValue) {
      setDuplicate(null)
      return
    }
    const seq = (duplicateSeq.current += 1)
    const timer = setTimeout(() => {
      checkDuplicate({
        email: emailValue || undefined,
        website: websiteValue || undefined,
      })
        .then((result) => {
          if (duplicateSeq.current === seq)
            setDuplicate({
              email: result.email_taken,
              website: result.website_taken,
            })
        })
        .catch(() => {
          /** Sin servidor el aviso no aparece; el alta sí lo va a notar. */
        })
    }, 450)
    return () => clearTimeout(timer)
  }, [step, email, website])

  /** La clave del QR se pide al entrar al paso, una sola vez. */
  const started = useRef(false)
  useEffect(() => {
    if (step !== 'setup' || started.current) return
    started.current = true
    setSending(true)
    startTotpSetup()
      .then(setSetup)
      .catch((cause: unknown) =>
        setError(cause instanceof Error ? cause.message : t('panel.failed')),
      )
      .finally(() => setSending(false))
  }, [step, t])

  /** Cambiar de paso limpia lo que faltaba marcado en el anterior. */
  useEffect(() => {
    setSubmitted(false)
    setEmailAttempted(false)
  }, [step])

  /** Envía esperando conexión si hace falta: sin red, el envío queda
   * pendiente (con aviso y el botón ocupado) y sale cuando vuelve. */
  const run = (task: () => Promise<void>) => {
    setSending(true)
    setError('')
    submitWithRetry(task, { onPending: setOfflinePending })
      .catch((cause: unknown) =>
        setError(cause instanceof Error ? cause.message : t('panel.failed')),
      )
      .finally(() => {
        setSending(false)
        setOfflinePending(false)
      })
  }

  /** Al cambiar de sección el foco va al campo con error o al título del paso. */
  useEffect(() => {
    if (step !== 'register') return
    const changed = lastRegisterIndex.current !== registerIndex
    lastRegisterIndex.current = registerIndex
    if (focusField) {
      document.getElementById(FIELD_DOM_ID[focusField])?.focus()
      setFocusField(null)
      return
    }
    if (changed) panelRef.current?.focus()
  }, [step, registerIndex, focusField])

  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (sending) return

    /* El botón nunca se deshabilita por incompleto: si falta algo, se marca,
       se dice qué falta y el foco va al primer campo vacío. */
    const stepMissing = loginMissing(step, {
      identifier,
      password,
      code,
      recoverIdentifier,
      recoverCode,
    })
    if (stepMissing.length > 0) {
      setSubmitted(true)
      const [first] = stepMissing
      document.getElementById(LOGIN_FIELD_DOM_ID[first!])?.focus()
      return
    }

    if (step === 'login') {
      run(async () => challenge(await login(identifier.trim(), password)))
      return
    }
    if (step === 'register') {
      if (registerIndex < REGISTER_SECTIONS.length - 1) advanceRegister()
      else submitRegister()
      return
    }
    if (step === 'setup') {
      if (!setup) return
      run(async () => {
        const done = await confirmTotpSetup(code)
        setCompany(done.company)
        if (done.recovery_codes && done.recovery_codes.length > 0) {
          setCodes(done.recovery_codes)
          setStep('codes')
          return
        }
        onEntered(done.company)
      })
      return
    }
    if (step === 'totp') {
      run(async () => {
        const done = await submitTotp(code)
        onEntered(done.company)
      })
      return
    }
    if (step === 'recover') {
      run(async () => {
        const done = await recover(recoverIdentifier.trim(), recoverCode)
        onEntered(done.company)
      })
    }
  }

  const sendRecoveryLink = () => {
    if (sending) return
    const missing = recoveryEmailMissing(recoverIdentifier)
    if (missing.length > 0) {
      setEmailAttempted(true)
      document.getElementById('recover-identifier')?.focus()
      return
    }
    run(async () => {
      await recoverByEmail(recoverIdentifier.trim())
      setStep('recover-sent')
    })
  }

  const errors = {
    name: name.trim().length < 2 ? t('panel.identity.nameError') : '',
    email: !EMAIL_RE.test(email.trim())
      ? t('panel.login.badEmail')
      : duplicate?.email
        ? t('panel.login.dupEmail')
        : '',
    website:
      website.trim() !== '' && !isWebsiteInputOk(website.trim())
        ? t('panel.identity.websiteError')
        : duplicate?.website
          ? t('panel.login.dupWebsite')
          : '',
    recovery:
      recoveryEmail.trim() !== '' && !EMAIL_RE.test(recoveryEmail.trim())
        ? t('panel.login.badEmail')
        : '',
    phone:
      phoneNational.trim() !== '' && !/^[\d\s()+-]+$/.test(phoneNational)
        ? t('panel.identity.phoneError')
        : '',
    password: passwordOk(password, { companyName: name, email })
      ? ''
      : t('panel.login.weakPassword'),
    repeat: repeat !== password ? t('panel.security.password.mismatch') : '',
    terms: accepted ? '' : t('account.terms.missing'),
  }

  /** El primer error de una sección, en el orden en que se muestra. */
  const firstErrorOf = (
    id: RegisterSectionId,
  ): { field: RegisterField; message: string } | null => {
    for (const field of SECTION_FIELDS[id]) {
      const message = errors[field]
      if (message) return { field, message }
    }
    return null
  }

  const sectionDone = (id: RegisterSectionId) => firstErrorOf(id) === null

  /** Muestra el error del campo y lo enfoca: la validación corta en el primero. */
  const reveal = (field: RegisterField) => {
    setTouched((current) => ({ ...current, [field]: true }))
    setFocusField(field)
  }

  const goToSection = (index: number) => {
    setRegisterIndex(index)
    setError('')
  }

  /** Avanza un paso validando la sección actual. Si falla, no avanza. */
  const advanceRegister = () => {
    const current = REGISTER_SECTIONS[registerIndex]
    if (!current) return
    const problem = firstErrorOf(current.id)
    if (problem) {
      reveal(problem.field)
      return
    }
    goToSection(registerIndex + 1)
  }

  /** Ir a un paso: hacia atrás siempre; hacia adelante valida las previas. */
  const goToRegisterStep = (index: number) => {
    if (index <= registerIndex) {
      goToSection(index)
      return
    }
    for (let i = registerIndex; i < index; i += 1) {
      const section = REGISTER_SECTIONS[i]
      if (!section) continue
      const problem = firstErrorOf(section.id)
      if (problem) {
        if (i !== registerIndex) goToSection(i)
        reveal(problem.field)
        return
      }
    }
    goToSection(index)
  }

  /** Última sección: valida todo y salta a la primera que falle. */
  const submitRegister = () => {
    for (let i = 0; i < REGISTER_SECTIONS.length; i += 1) {
      const section = REGISTER_SECTIONS[i]
      if (!section) continue
      const problem = firstErrorOf(section.id)
      if (problem) {
        if (i !== registerIndex) goToSection(i)
        reveal(problem.field)
        return
      }
    }
    idempotencyKey.current ??=
      typeof crypto !== 'undefined' && 'randomUUID' in crypto
        ? crypto.randomUUID()
        : `alta-${Date.now()}`
    run(async () =>
      challenge(
        await register({
          name: name.trim(),
          email: email.trim(),
          phone: composePhone(phoneIso, phoneNational) || undefined,
          phone_country: phoneIso,
          website: normalizeWebsiteInput(website) || undefined,
          password,
          recovery_email: recoveryEmail.trim() || undefined,
          idempotency_key: idempotencyKey.current ?? undefined,
          accept_terms: accepted,
        }),
      ),
    )
  }

  /** Lo que falta ahora mismo; en pantalla solo se ve tras intentar enviar. */
  const missing = loginMissing(step, {
    identifier,
    password,
    code,
    recoverIdentifier,
    recoverCode,
  })
  const shownMissing = submitted ? missing : []
  const shownEmailMissing = emailAttempted
    ? recoveryEmailMissing(recoverIdentifier)
    : []
  const missingLabel = (field: LoginMissingField): string =>
    field === 'identifier' || field === 'recoverIdentifier'
      ? t('panel.login.identifier')
      : field === 'password'
        ? t('panel.security.passwordLabel')
        : field === 'code'
          ? t('panel.login.code')
          : t('panel.login.recoveryCode')
  const focusMissing = (field: LoginMissingField) =>
    document.getElementById(LOGIN_FIELD_DOM_ID[field])?.focus()
  /** El resumen en vivo de lo que falta, arriba del botón de enviar. */
  const missingSummary = (
    fields: LoginMissingField[],
    summaryId = 'login-missing-summary',
  ) =>
    fields.length > 0 ? (
      <div
        aria-live="polite"
        className="mt-3 flex gap-1.5 text-xs leading-relaxed text-danger"
        id={summaryId}
      >
        <TriangleAlert aria-hidden className="mt-0.5 size-3.5 shrink-0" />
        <p>
          {t('panel.login.missingSummary')}{' '}
          {fields.map((field, index) => (
            <span key={field}>
              <button
                className="underline underline-offset-2 hover:text-ink"
                type="button"
                onClick={() => focusMissing(field)}
              >
                {missingLabel(field)}
              </button>
              {index < fields.length - 1 ? ', ' : ''}
            </span>
          ))}
          .
        </p>
      </div>
    ) : null

  const registerSection =
    REGISTER_SECTIONS[registerIndex] ?? REGISTER_SECTIONS[0]!

  return (
    <div className="grid flex-1 place-items-center px-5 py-10">
      <div
        className={`w-full ${step === 'register' ? 'max-w-sm sm:max-w-2xl' : 'max-w-sm'}`}
      >
        {notice ? (
          <p className="mb-4 rounded-xl border border-sky/70 bg-wash px-3.5 py-2.5 text-xs leading-relaxed text-ink">
            {notice}
          </p>
        ) : null}

        <form
          className="rounded-2xl border border-sky/60 bg-surface p-6 shadow-[var(--shadow-card)]"
          onSubmit={submit}
        >
          <span className="grid size-10 place-items-center rounded-full bg-panel text-onpanel">
            <Building2 aria-hidden className="size-5" />
          </span>

          <h1 className="mt-4 text-xl font-semibold tracking-tight text-ink">
            {t('panel.login.title')}
          </h1>
          {/* En recuperar, el subtítulo de la tarjeta repetiría la bajada del
              paso («Recuperar acceso»): se muestra solo esa. */}
          {step === 'recover' ? null : (
            <p className="mt-1.5 text-sm leading-relaxed text-muted">
              {t(HINT[step])}
            </p>
          )}

          {step === 'login' ? (
            <>
              <div className="mt-4 rounded-xl bg-mist px-3.5 py-3">
                <p className="text-xs leading-relaxed text-muted">
                  {t('panel.login.intro')}
                </p>
                <a
                  className="mt-2 inline-flex items-center gap-1.5 rounded-lg text-xs font-medium text-link underline underline-offset-2 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                  href="/publicar"
                >
                  {t('island.publish')}
                  <ArrowRight aria-hidden className="size-3.5 shrink-0" />
                </a>
              </div>

              <Field
                autoComplete="username"
                autoFocus
                className="mt-5"
                error={
                  shownMissing.includes('identifier')
                    ? t('panel.login.fieldMissing')
                    : ''
                }
                id="identifier"
                label={t('panel.login.identifier')}
                value={identifier}
                onChange={setIdentifier}
              />
              <Field
                autoComplete="current-password"
                error={
                  shownMissing.includes('password')
                    ? t('panel.login.fieldMissing')
                    : ''
                }
                id="password"
                label={t('panel.security.passwordLabel')}
                type="password"
                value={password}
                onChange={setPassword}
              />
              <div className="mt-4 border-t border-line pt-3">
                <button
                  className="inline-flex items-center gap-1.5 rounded-lg text-xs font-medium text-link underline underline-offset-2 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                  type="button"
                  onClick={() => {
                    setRecoverIdentifier(identifier)
                    setError('')
                    setStep('recover')
                  }}
                >
                  {t('panel.login.forgot')}
                  <ArrowRight aria-hidden className="size-3.5 shrink-0" />
                </button>
              </div>
            </>
          ) : null}

          {step === 'register' ? (
            <>
              <nav aria-label={t('panel.login.steps')} className="mt-5">
                <ol className="flex items-stretch gap-1 rounded-xl bg-mist p-1">
                  {REGISTER_SECTIONS.map((item, index) => {
                    const active = index === registerIndex
                    const done = !active && sectionDone(item.id)
                    return (
                      <li className="min-w-0 flex-1" key={item.id}>
                        <button
                          aria-current={active ? 'step' : undefined}
                          className={`flex w-full items-center justify-center gap-1.5 rounded-lg px-2 py-2 text-xs font-medium transition-colors ${
                            active
                              ? 'bg-panel text-onpanel'
                              : 'text-soft hover:text-ink'
                          }`}
                          type="button"
                          onClick={() => goToRegisterStep(index)}
                        >
                          <span
                            aria-hidden
                            className={`grid size-4 shrink-0 place-items-center rounded-full text-caption ${
                              done
                                ? 'bg-wash text-ink'
                                : active
                                  ? 'bg-onpanel/20 text-onpanel'
                                  : 'bg-sky/40 text-ink'
                            }`}
                          >
                            {done ? <Check className="size-3" /> : index + 1}
                          </span>
                          <span className="truncate">{t(item.label)}</span>
                        </button>
                      </li>
                    )
                  })}
                </ol>
              </nav>

              <p aria-live="polite" className="sr-only">
                {t('panel.login.stepOf', {
                  n: registerIndex + 1,
                  total: REGISTER_SECTIONS.length,
                  section: t(registerSection.label),
                })}
              </p>

              <div
                aria-labelledby={`register-${registerSection.id}`}
                className="mt-5 "
                ref={panelRef}
                role="group"
                tabIndex={-1}
              >
                <h2
                  className="text-sm font-semibold tracking-tight text-ink"
                  id={`register-${registerSection.id}`}
                >
                  {t(registerSection.label)}
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-muted">
                  {t(registerSection.hint)}
                </p>

                {registerSection.id === 'empresa' ? (
                  <div className="mt-3 grid gap-4 sm:grid-cols-2">
                    <Field
                      className=""
                      error={touched.name ? errors.name : ''}
                      id="name"
                      label={t('panel.login.companyName')}
                      value={name}
                      onBlur={() => touch('name')}
                      onChange={setName}
                    />
                    <Field
                      className=""
                      error={touched.website ? errors.website : ''}
                      id="website"
                      label={t('panel.login.website')}
                      placeholder={t('panel.url')}
                      value={website}
                      onBlur={() => touch('website')}
                      onChange={setWebsite}
                    />
                  </div>
                ) : null}

                {registerSection.id === 'contacto' ? (
                  <div className="mt-3 grid gap-4 sm:grid-cols-2">
                    <Field
                      className=""
                      error={touched.email ? errors.email : ''}
                      id="email"
                      label={t('panel.privacy.email')}
                      type="email"
                      value={email}
                      onBlur={() => touch('email')}
                      onChange={setEmail}
                    />
                    <Field
                      className=""
                      error={touched.recovery ? errors.recovery : ''}
                      hint={t('panel.login.recoveryHint')}
                      id="recovery-email"
                      label={t('panel.login.recovery')}
                      type="email"
                      value={recoveryEmail}
                      onBlur={() => touch('recovery')}
                      onChange={setRecoveryEmail}
                    />
                    <div className="sm:col-span-2">
                      <p className="text-xs font-medium text-soft">
                        {t('panel.login.phone')}
                      </p>
                      <PhoneField
                        error={touched.phone ? errors.phone : ''}
                        id="phone-national"
                        iso={phoneIso}
                        national={phoneNational}
                        onIso={setPhoneIso}
                        onNational={(value) => {
                          setPhoneNational(value)
                          touch('phone')
                        }}
                      />
                    </div>
                  </div>
                ) : null}

                {registerSection.id === 'seguridad' ? (
                  <>
                    <PasswordFields
                      password={password}
                      repeat={repeat}
                      context={{ companyName: name, email }}
                      passwordError={touched.password ? errors.password : ''}
                      repeatError={touched.repeat ? errors.repeat : ''}
                      onPassword={setPassword}
                      onRepeat={setRepeat}
                    />
                    <div className="mt-4">
                      <TermsConsent
                        checked={accepted}
                        className="text-xs text-soft"
                        error={touched.terms ? errors.terms : ''}
                        onChange={setAccepted}
                      />
                    </div>
                  </>
                ) : null}
              </div>
            </>
          ) : null}

          {step === 'setup' || step === 'totp' ? (
            <>
              {step === 'setup' ? (
                setup ? (
                  <>
                    <p className="mt-4 text-xs leading-relaxed text-muted">
                      {t('panel.login.totpRequired')}
                    </p>
                    <div className="mt-3">
                      <TotpQr
                        expanded={false}
                        value={setup.otpauth}
                        onCollapse={() => {}}
                        onExpand={() => {}}
                      />
                    </div>
                    <p className="mt-3 text-caption leading-relaxed text-muted">
                      {t('panel.security.totp.manual')}
                    </p>
                    <p className="rounded-lg bg-mist px-2 py-1.5 font-mono text-xs tracking-wide text-ink">
                      {setup.secret}
                    </p>
                  </>
                ) : (
                  <p className="mt-4 text-xs text-muted">
                    {t('panel.login.generating')}
                  </p>
                )
              ) : (
                <p className="mt-4 text-xs leading-relaxed text-muted">
                  {t('panel.login.totpCode')}
                </p>
              )}

              <label
                className="mt-4 block text-xs font-medium text-soft"
                htmlFor="code"
              >
                {t('panel.login.code')}
              </label>
              <input
                aria-describedby={
                  shownMissing.includes('code')
                    ? 'login-missing-summary'
                    : undefined
                }
                aria-invalid={shownMissing.includes('code') || undefined}
                autoComplete="one-time-code"
                autoFocus
                className={field}
                id="code"
                inputMode="numeric"
                placeholder="000000"
                value={code}
                onChange={(event) => setCode(event.target.value)}
              />
            </>
          ) : null}

          {step === 'codes' ? (
            <>
              <p className="mt-4 text-xs leading-relaxed text-muted">
                {t('panel.login.codes')}
              </p>
              <BackupCodes codes={codes} companyName={company?.name ?? ''} />
              <p className="mt-3 text-xs leading-relaxed text-muted">
                {t('panel.login.verifyDomainHint')}
              </p>
              <button
                className="mt-4 inline-flex w-full items-center justify-center rounded-xl bg-panel px-4 py-2.5 text-sm font-medium text-onpanel disabled:opacity-60"
                type="button"
                onClick={() => company && onEntered(company)}
              >
                {t('panel.login.codesSaved')}
              </button>
            </>
          ) : null}

          {step === 'no-totp' ? (
            <>
              <div className="mt-4 rounded-xl border border-sky/70 bg-wash px-3.5 py-3">
                <p className="flex items-center gap-1.5 text-sm font-semibold text-ink">
                  <ShieldAlert aria-hidden className="size-4 shrink-0" />
                  {t('panel.login.noTotpTitle')}
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-ink">
                  {t('panel.login.noTotpBody')}
                </p>
              </div>
              <button
                className="mt-4 inline-flex w-full items-center justify-center rounded-xl bg-panel px-4 py-2.5 text-sm font-medium text-onpanel disabled:opacity-60"
                type="button"
                disabled={!company}
                onClick={() => {
                  if (company) onEntered(company)
                }}
              >
                {t('panel.login.enterPanel')}
              </button>
            </>
          ) : null}

          {step === 'recover' ? (
            <>
              <h2 className="mt-5 text-sm font-semibold tracking-tight text-ink">
                {t('panel.login.recoverTitle')}
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-muted">
                {t('panel.login.recoverLead')}
              </p>

              <div className="mt-4 border-t border-line pt-4">
                <p className="text-xs font-semibold text-ink">
                  {t('panel.login.recoverByCode')}
                </p>
                <Field
                  autoComplete="username"
                  error={
                    shownMissing.includes('recoverIdentifier') ||
                    shownEmailMissing.includes('recoverIdentifier')
                      ? t('panel.login.fieldMissing')
                      : ''
                  }
                  id="recover-identifier"
                  label={t('panel.login.identifier')}
                  value={recoverIdentifier}
                  onChange={setRecoverIdentifier}
                />
                <Field
                  error={
                    shownMissing.includes('recoverCode')
                      ? t('panel.login.fieldMissing')
                      : ''
                  }
                  id="recover-code"
                  label={t('panel.login.recoveryCode')}
                  value={recoverCode}
                  onChange={setRecoverCode}
                />
              </div>

              {error ? (
                <p className="mt-3 text-xs leading-relaxed text-danger">
                  {error}
                </p>
              ) : null}

              {missingSummary(shownMissing)}

              <button
                className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-panel px-4 py-2.5 text-sm font-medium text-onpanel transition-opacity hover:opacity-90 disabled:opacity-60"
                disabled={sending}
                type="submit"
              >
                {sending ? (
                  <Loader2 aria-hidden className="size-4 animate-spin" />
                ) : null}
                {t('panel.login.submit.recover')}
              </button>

              <div className="mt-5 flex items-center gap-3 text-xs text-faint">
                <span aria-hidden className="h-px flex-1 bg-line" />
                {t('panel.login.recoverOr')}
                <span aria-hidden className="h-px flex-1 bg-line" />
              </div>

              <div className="mt-4 rounded-xl bg-mist px-3.5 py-3">
                <p className="text-xs font-semibold text-ink">
                  {t('panel.login.recoverByEmail')}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-muted">
                  {t('panel.login.recoverEmailHint')}
                </p>
                {missingSummary(
                  shownEmailMissing,
                  'login-email-missing-summary',
                )}
                <button
                  className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-sky/70 bg-surface px-4 py-2.5 text-sm font-medium text-ink transition-colors hover:bg-mist focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand disabled:opacity-60"
                  disabled={sending}
                  type="button"
                  onClick={sendRecoveryLink}
                >
                  {sending ? (
                    <Loader2 aria-hidden className="size-4 animate-spin" />
                  ) : null}
                  {t('panel.login.sendLink')}
                </button>
              </div>
            </>
          ) : null}

          {step === 'recover-sent' ? (
            <>
              <h2 className="mt-5 text-sm font-semibold tracking-tight text-ink">
                {t('panel.login.recoverTitle')}
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-muted">
                {t('panel.login.linkSent')}
              </p>
            </>
          ) : null}

          {offlinePending ? (
            <p
              aria-live="polite"
              className="mt-3 flex items-center gap-1.5 text-xs leading-relaxed text-muted"
            >
              <WifiOff aria-hidden className="size-3.5 shrink-0" />
              {t('panel.login.offline')}
            </p>
          ) : null}

          {(duplicate?.email || duplicate?.website) && step === 'register' ? (
            <div className="mt-3 rounded-xl border border-danger/30 bg-danger/10 px-3.5 py-3">
              <p className="flex items-center gap-1.5 text-xs leading-relaxed text-danger">
                <TriangleAlert
                  aria-hidden
                  className="mt-0.5 size-3.5 shrink-0"
                />
                {duplicate.email
                  ? t('panel.login.dupEmail')
                  : t('panel.login.dupWebsite')}
              </p>
              <button
                className="mt-2 inline-flex items-center gap-1.5 rounded-lg text-xs font-medium text-danger underline underline-offset-2 hover:text-ink"
                type="button"
                onClick={() => {
                  setRecoverIdentifier(email.trim())
                  setError('')
                  setStep('recover')
                }}
              >
                {t('panel.login.dupRecover')}
                <ArrowRight aria-hidden className="size-3.5 shrink-0" />
              </button>
            </div>
          ) : null}

          {/* En recuperar el error va junto a su botón, dentro del paso. */}
          {error && step !== 'recover' ? (
            <p className="mt-3 text-xs leading-relaxed text-danger">{error}</p>
          ) : null}

          {step === 'register' ? (
            <div className="mt-5 flex items-center gap-2">
              {registerIndex > 0 ? (
                <button
                  className="inline-flex items-center gap-1.5 rounded-xl border border-sky/70 px-3.5 py-2.5 text-sm font-medium text-ink hover:bg-mist disabled:opacity-60"
                  disabled={sending}
                  type="button"
                  onClick={() => goToSection(registerIndex - 1)}
                >
                  <ArrowLeft aria-hidden className="size-4" />
                  {t('panel.login.back')}
                </button>
              ) : null}
              {registerIndex < REGISTER_SECTIONS.length - 1 ? (
                <button
                  className="ml-auto inline-flex items-center gap-2 rounded-xl bg-panel px-4 py-2.5 text-sm font-medium text-onpanel transition-opacity hover:opacity-90 disabled:opacity-60"
                  disabled={sending}
                  type="submit"
                >
                  {t('panel.login.next')}
                  <ArrowRight aria-hidden className="size-4" />
                </button>
              ) : (
                <button
                  className="ml-auto inline-flex items-center justify-center gap-2 rounded-xl bg-panel px-4 py-2.5 text-sm font-medium text-onpanel transition-opacity hover:opacity-90 disabled:opacity-60"
                  disabled={sending}
                  type="submit"
                >
                  {sending ? (
                    <Loader2 aria-hidden className="size-4 animate-spin" />
                  ) : null}
                  {t('panel.login.create')}
                </button>
              )}
            </div>
          ) : step !== 'codes' &&
            step !== 'no-totp' &&
            step !== 'recover-sent' &&
            step !== 'recover' ? (
            <>
              {missingSummary(shownMissing)}
              <button
                className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-panel px-4 py-2.5 text-sm font-medium text-onpanel transition-opacity hover:opacity-90 disabled:opacity-60"
                disabled={sending}
                type="submit"
              >
                {sending ? (
                  <Loader2 aria-hidden className="size-4 animate-spin" />
                ) : null}
                {t(SUBMIT[step])}
              </button>
            </>
          ) : null}

          {step === 'login' || step === 'register' ? (
            <button
              className="mt-3 w-full text-center text-xs text-muted hover:text-ink"
              type="button"
              onClick={() => {
                if (step === 'login') setRegisterIndex(0)
                setStep(step === 'login' ? 'register' : 'login')
                setError('')
              }}
            >
              {step === 'login'
                ? t('panel.login.noAccount')
                : t('panel.login.hasAccount')}
            </button>
          ) : step === 'recover' || step === 'recover-sent' ? (
            <button
              className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-sky/70 px-3.5 py-2.5 text-sm font-medium text-ink transition-colors hover:bg-mist focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
              type="button"
              onClick={() => {
                setStep('login')
                setError('')
              }}
            >
              <ArrowLeft aria-hidden className="size-4 shrink-0" />
              {t('panel.login.goBack')}
            </button>
          ) : null}
        </form>
      </div>
    </div>
  )
}

const HINT: Record<Step, MessageKey> = {
  login: 'panel.login.hint.login',
  register: 'panel.login.hint.register',
  totp: 'panel.login.hint.totp',
  setup: 'panel.login.hint.setup',
  codes: 'panel.login.hint.codes',
  'no-totp': 'panel.login.noTotpTitle',
  recover: 'panel.login.hint.recover',
  'recover-sent': 'panel.login.hint.sent',
}

const SUBMIT: Record<Step, MessageKey> = {
  login: 'panel.login.submit.login',
  register: 'panel.login.create',
  totp: 'panel.login.submit.totp',
  setup: 'panel.login.submit.setup',
  codes: 'panel.login.submit.codes',
  'no-totp': 'panel.login.enterPanel',
  recover: 'panel.login.submit.recover',
  'recover-sent': 'panel.login.submit.close',
}

function Field({
  id,
  label,
  value,
  onChange,
  type = 'text',
  placeholder,
  hint,
  error,
  onBlur,
  autoFocus,
  autoComplete,
  className = 'mt-4',
}: {
  id: string
  label: string
  value: string
  onChange: (value: string) => void
  type?: string
  placeholder?: string
  hint?: string
  error?: string
  onBlur?: () => void
  autoFocus?: boolean
  autoComplete?: string
  className?: string
}) {
  const messageId = error ? `${id}-error` : hint ? `${id}-hint` : undefined
  return (
    <div className={className}>
      <label className="block text-xs font-medium text-soft" htmlFor={id}>
        {label}
      </label>
      <input
        aria-describedby={messageId}
        aria-invalid={error ? true : undefined}
        autoComplete={autoComplete}
        autoFocus={autoFocus}
        className={field}
        id={id}
        placeholder={placeholder}
        type={type}
        value={value}
        onBlur={onBlur}
        onChange={(event) => onChange(event.target.value)}
      />
      {error ? (
        <p
          className="mt-1 text-caption leading-relaxed text-danger"
          id={messageId}
        >
          {error}
        </p>
      ) : hint ? (
        <p
          className="mt-1 text-caption leading-relaxed text-faint"
          id={messageId}
        >
          {hint}
        </p>
      ) : null}
    </div>
  )
}

function PasswordFields({
  password,
  repeat,
  onPassword,
  onRepeat,
  passwordError,
  repeatError,
  context,
}: {
  password: string
  repeat: string
  onPassword: (value: string) => void
  onRepeat: (value: string) => void
  passwordError?: string
  repeatError?: string
  context?: { companyName?: string; email?: string }
}) {
  const t = useT()
  const rules = passwordRules(password, context)
  const strength = passwordStrength(password, context)
  /** Sin `repeatError` (reset), se avisa apenas las contraseñas ya no coinciden. */
  const shownRepeatError =
    repeatError ??
    (repeat !== '' && repeat !== password
      ? t('panel.security.password.mismatch')
      : '')
  return (
    <>
      <label
        className="mt-4 block text-xs font-medium text-soft"
        htmlFor="password"
      >
        {t('panel.security.passwordLabel')}
      </label>
      <input
        aria-describedby="password-rules"
        aria-invalid={passwordError ? true : undefined}
        autoComplete="new-password"
        className={field}
        id="password"
        type="password"
        value={password}
        onChange={(event) => onPassword(event.target.value)}
      />
      {password ? (
        <div className="mt-2">
          <div
            aria-label={t('panel.login.strength', {
              level: t(strength.levelKey),
            })}
            aria-valuemax={4}
            aria-valuemin={0}
            aria-valuenow={strength.score}
            className="flex gap-1"
            role="meter"
          >
            {[0, 1, 2, 3].map((index) => (
              <span
                aria-hidden
                className={`h-1.5 flex-1 rounded-full ${
                  index < strength.score ? 'bg-brand' : 'bg-sky/40'
                }`}
                key={index}
              />
            ))}
          </div>
          <p className="mt-1 text-caption text-faint" aria-live="polite">
            {t('panel.login.strength', { level: t(strength.levelKey) })}
          </p>
        </div>
      ) : null}
      <ul className="mt-2 space-y-1" id="password-rules">
        {rules.map((rule) => (
          <li
            key={rule.key}
            className={`flex items-center gap-1.5 text-caption ${rule.ok ? 'text-ink' : 'text-faint'}`}
          >
            <span aria-hidden>{rule.ok ? '✓' : '•'}</span>
            {t(rule.key, { n: MIN_PASSWORD })}
          </li>
        ))}
      </ul>

      <label
        className="mt-4 block text-xs font-medium text-soft"
        htmlFor="repeat"
      >
        {t('panel.security.password.repeat')}
      </label>
      <input
        aria-describedby={shownRepeatError ? 'repeat-error' : undefined}
        aria-invalid={shownRepeatError ? true : undefined}
        autoComplete="new-password"
        className={field}
        id="repeat"
        type="password"
        value={repeat}
        onChange={(event) => onRepeat(event.target.value)}
      />
      {shownRepeatError ? (
        <p className="mt-1 text-caption text-danger" id="repeat-error">
          {shownRepeatError}
        </p>
      ) : null}
      <p className="mt-1 text-caption text-faint">
        {t('panel.login.minimum', { n: MIN_PASSWORD })}
      </p>
    </>
  )
}

/** La pantalla a la que llega el enlace del correo de recuperación. */
export function ResetAccess({
  companyId,
  token,
  onDone,
}: {
  companyId: string
  token: string
  onDone: () => void
}) {
  const t = useT()
  const [password, setPassword] = useState('')
  const [repeat, setRepeat] = useState('')
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')
  const [submitted, setSubmitted] = useState(false)

  const missing = resetMissing(password, repeat)
  const shownMissing = submitted ? missing : []

  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (sending) return
    setSubmitted(true)
    if (missing.length > 0) {
      const [first] = missing
      document
        .getElementById(first === 'password' ? 'password' : 'repeat')
        ?.focus()
      return
    }
    if (!passwordOk(password)) {
      document.getElementById('password')?.focus()
      return
    }
    if (repeat !== password) {
      document.getElementById('repeat')?.focus()
      return
    }

    setSending(true)
    setError('')
    resetPassword(companyId, token, password)
      .then(onDone)
      .catch((cause: unknown) =>
        setError(
          cause instanceof Error ? cause.message : t('panel.reset.failed'),
        ),
      )
      .finally(() => setSending(false))
  }

  return (
    <div className="grid flex-1 place-items-center px-5 py-10">
      <form
        className="w-full max-w-sm rounded-2xl border border-sky/60 bg-surface p-6 shadow-[var(--shadow-card)]"
        onSubmit={submit}
      >
        <h1 className="text-xl font-semibold tracking-tight text-ink">
          {t('panel.reset.title')}
        </h1>
        <p className="mt-1.5 text-sm leading-relaxed text-muted">
          {t('panel.reset.hint')}
        </p>
        <PasswordFields
          password={password}
          repeat={repeat}
          passwordError={
            submitted && !passwordOk(password)
              ? t('panel.login.weakPassword')
              : ''
          }
          repeatError={
            submitted && repeat !== password
              ? t('panel.security.password.mismatch')
              : submitted && shownMissing.includes('repeat')
                ? t('panel.login.fieldMissing')
                : ''
          }
          onPassword={setPassword}
          onRepeat={setRepeat}
        />
        {error ? (
          <p className="mt-3 text-xs leading-relaxed text-danger">{error}</p>
        ) : null}
        {shownMissing.length > 0 ? (
          <div
            aria-live="polite"
            className="mt-3 flex gap-1.5 text-xs leading-relaxed text-danger"
          >
            <TriangleAlert aria-hidden className="mt-0.5 size-3.5 shrink-0" />
            <p>
              {t('panel.login.resetMissingSummary')}{' '}
              {shownMissing.map((field, index) => (
                <span key={field}>
                  <button
                    className="underline underline-offset-2 hover:text-ink"
                    type="button"
                    onClick={() =>
                      document
                        .getElementById(
                          field === 'password' ? 'password' : 'repeat',
                        )
                        ?.focus()
                    }
                  >
                    {field === 'password'
                      ? t('panel.security.passwordLabel')
                      : t('panel.security.password.repeat')}
                  </button>
                  {index < shownMissing.length - 1 ? ', ' : ''}
                </span>
              ))}
              .
            </p>
          </div>
        ) : null}
        <button
          className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-panel px-4 py-2.5 text-sm font-medium text-onpanel disabled:opacity-60"
          disabled={sending}
          type="submit"
        >
          {sending ? (
            <Loader2 aria-hidden className="size-4 animate-spin" />
          ) : null}
          {t('panel.reset.submit')}
        </button>
      </form>
    </div>
  )
}
