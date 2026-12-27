import {
  Download,
  KeyRound,
  Lock,
  LogOut,
  Mail,
  MailCheck,
  ShieldCheck,
  ShieldOff,
  TriangleAlert,
  UserRound,
} from '../../lib/icons.tsx'
import { useState } from 'react'
import type { AccountSync } from '../../hooks/useAccountSync.ts'
import { useLocale, useT } from '../../hooks/useLocale.ts'
import { formatDay } from '../../lib/format.ts'
import type { MessageKey } from '../../lib/i18n.ts'
import { type SessionUser, currentUser, logout } from '../../lib/session.ts'
import { AccountDialog, type AccountAction } from './AccountDialog.tsx'
import { DevicesSection } from './DevicesSection.tsx'
import {
  accountDangerClass,
  accountPrimaryClass,
  accountQuietClass,
} from './controls.ts'

interface AccountSectionProps {
  /** Quién está adentro, leído por la isla, que ya está montada cuando esto se
   * abre. Pedirlo acá adentro cambiaba el alto del panel a mitad de la
   * animación y la isla saltaba. */
  user: SessionUser | null
  ready: boolean
  onUser: (user: SessionUser | null) => void
  /** El estado del sync de la cuenta, manejado arriba con el resto del panel. */
  sync: AccountSync
}

/**
 * La cuenta de quien publica. Es lo único de la app que vive en el servidor,
 * así que tiene su propia pestaña: el resto del panel guarda en este navegador,
 * esto no. Cada trámite (alta, ingreso, contraseña, 2FA, borrado) abre el mismo
 * modal, con una pantalla distinta.
 */
export function AccountSection({
  user,
  ready,
  onUser,
  sync,
}: AccountSectionProps) {
  const t = useT()
  const [action, setAction] = useState<AccountAction | null>(null)

  /** Vuelve a leer la cuenta después de un cambio, para no adivinar el estado. */
  const refresh = async (): Promise<void> => {
    try {
      onUser(await currentUser())
    } catch {
      /* Si la API no contesta, se queda con lo que ya sabía. */
    }
  }

  if (!ready) {
    return (
      <p className="text-caption text-onpanel-faint">{t('account.loading')}</p>
    )
  }

  return (
    <>
      {user ? (
        <SignedIn
          user={user}
          sync={sync}
          onAction={setAction}
          onSignedOut={() => onUser(null)}
          onLogout={() => void logout().then(() => onUser(null))}
        />
      ) : (
        <SignedOut onAction={setAction} />
      )}

      {action ? (
        <AccountDialog
          key={action}
          action={action}
          user={user}
          onClose={() => setAction(null)}
          onUser={onUser}
          onRefresh={refresh}
        />
      ) : null}
    </>
  )
}

/** Sin cuenta: decir qué es y ofrecer las tres puertas, con la de recuperar al
 * mismo nivel que las otras. Antes era un renglón subrayado que no se leía. */
function SignedOut({
  onAction,
}: {
  onAction: (action: AccountAction) => void
}) {
  const t = useT()

  return (
    <>
      <div className="flex gap-2.5 rounded-xl bg-onpanel-wash px-3 py-2.5">
        <ShieldCheck aria-hidden className="mt-0.5 size-4 shrink-0 text-sky" />
        <p className="text-caption leading-relaxed text-onpanel/75">
          {t('account.onlyServer')}
        </p>
      </div>

      <div>
        <p className="text-sm font-semibold text-onpanel">
          {t('account.forPublish')}
        </p>
        <p className="mt-1 text-caption leading-relaxed text-onpanel/70">
          {t('account.forPublishHint')}
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <button
            className={accountPrimaryClass}
            type="button"
            onClick={() => onAction('register')}
          >
            {t('account.create')}
          </button>
          <button
            className={accountQuietClass}
            type="button"
            onClick={() => onAction('login')}
          >
            {t('account.enter')}
          </button>
        </div>
      </div>

      <div>
        <p className="text-sm font-semibold text-onpanel">
          {t('account.noAccess')}
        </p>
        <p className="mt-1 text-caption leading-relaxed text-onpanel/70">
          {t('account.noAccessHint')}
        </p>
        <button
          className={`${accountQuietClass} mt-2`}
          type="button"
          onClick={() => onAction('recover')}
        >
          <KeyRound aria-hidden className="size-4 text-sky" />
          {t('account.lostAccess')}
        </button>
      </div>
    </>
  )
}

/** Con sesión: quién es, qué se guarda y los botones que cambian cada cosa. */
function SignedIn({
  user,
  sync,
  onAction,
  onSignedOut,
  onLogout,
}: {
  user: SessionUser
  sync: AccountSync
  onAction: (action: AccountAction) => void
  onSignedOut: () => void
  onLogout: () => void
}) {
  const locale = useLocale()
  const t = useT()

  return (
    <>
      <div className="flex items-center gap-2.5 rounded-xl bg-onpanel-wash px-3 py-2.5">
        <UserRound aria-hidden className="size-4 shrink-0 text-onpanel/60" />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium text-onpanel">
            {user.display_name}
          </p>
          <p className="text-caption text-onpanel-faint">
            @{user.handle} ·{' '}
            {t('account.since', { date: formatDay(user.created_at, locale) })}
          </p>
        </div>
        <span
          className={`shrink-0 rounded-full px-2 py-0.5 text-caption font-semibold ${
            user.totp_enabled
              ? 'bg-sky text-ink'
              : 'bg-onpanel-wash text-onpanel-faint'
          }`}
        >
          {user.totp_enabled ? t('account.totpOn') : t('account.totpOff')}
        </span>
      </div>

      <div>
        <p className="text-sm font-semibold text-onpanel">
          {t('account.serverData')}
        </p>
        <dl className="mt-2 divide-y divide-onpanel/10 overflow-hidden rounded-xl border border-onpanel/10">
          <Row label={t('account.row.handle')} value={`@${user.handle}`} />
          <Row label={t('account.row.name')} value={user.display_name} />
          <Row label={t('account.row.email')} value={emailState(user, t)} />
          <Row
            label={t('account.row.totp')}
            value={
              user.totp_enabled ? t('account.enabled') : t('account.disabled')
            }
          />
          <Row
            label={t('account.row.codes')}
            value={t('account.codesLeft', { n: user.recovery_codes_left })}
          />
          <Row
            label={t('account.row.created')}
            value={formatDay(user.created_at, locale)}
          />
        </dl>
        <p className="mt-2 text-caption leading-relaxed text-onpanel-faint">
          {t('account.privacyNote')}
        </p>
        <div className="mt-2 grid">
          <ActionButton
            icon={Download}
            label={t('account.export')}
            onClick={() => onAction('export')}
          />
        </div>
      </div>

      <div>
        <p className="text-sm font-semibold text-onpanel">
          {t('account.security')}
        </p>
        <div className="mt-2 grid gap-2">
          <ActionButton
            icon={Lock}
            label={t('account.changePassword')}
            onClick={() => onAction('password')}
          />
          <ActionButton
            icon={Mail}
            label={
              user.has_email ? t('account.changeEmail') : t('account.addEmail')
            }
            onClick={() => onAction('email')}
          />
          {user.email_pending || (user.has_email && !user.email_verified) ? (
            <ActionButton
              icon={MailCheck}
              label={t('account.confirmEmail')}
              onClick={() => onAction('email-code')}
            />
          ) : null}
          {user.totp_enabled ? (
            <ActionButton
              icon={ShieldOff}
              label={t('account.totpDisable')}
              onClick={() => onAction('totp-off')}
            />
          ) : (
            <ActionButton
              icon={ShieldCheck}
              label={t('account.totpEnable')}
              onClick={() => onAction('totp-on')}
            />
          )}
          <ActionButton
            icon={LogOut}
            label={t('account.logout')}
            onClick={onLogout}
          />
        </div>
      </div>

      <DevicesSection onSignedOut={onSignedOut} />

      <div>
        <p className="text-sm font-semibold text-onpanel">
          {t('account.sync')}
        </p>
        <label className="mt-2 flex cursor-pointer items-start gap-2.5">
          <input
            checked={sync.enabled && !sync.blocked}
            className="mt-0.5 size-3.5 shrink-0 accent-sky"
            disabled={!sync.known || sync.busy || sync.blocked}
            type="checkbox"
            onChange={(event) =>
              void (event.target.checked ? sync.enable() : sync.disable())
            }
          />
          <span className="text-caption leading-relaxed text-onpanel/75">
            {t('account.syncBefore')}{' '}
            <strong className="font-medium text-onpanel">
              {t('account.syncCipher')}
            </strong>
            {t('account.syncAfter')}
          </span>
        </label>
        {sync.blocked ? (
          <p className="mt-1.5 text-caption leading-relaxed text-onpanel/60">
            {t('settings.privacy.syncBlocked')}
          </p>
        ) : null}
        {sync.error ? (
          <p className="mt-1.5 text-caption leading-relaxed text-danger-onpanel">
            {sync.error}
          </p>
        ) : null}
      </div>

      <div>
        <p className="text-sm font-semibold text-danger">
          {t('account.danger')}
        </p>
        <p className="mt-1 text-caption leading-relaxed text-onpanel/70">
          {t('account.dangerBody')}
        </p>
        <button
          className={`${accountDangerClass} mt-2`}
          type="button"
          onClick={() => onAction('delete')}
        >
          <TriangleAlert aria-hidden className="size-4" />
          {t('account.delete')}
        </button>
      </div>

      {/* Las legales también acá: es donde alguien mira qué se guarda de su
          cuenta y puede querer leer el detalle. */}
      <p className="text-caption text-onpanel/50">
        <a
          className="underline underline-offset-2 transition-colors hover:text-onpanel"
          href="/privacidad"
          rel="noopener noreferrer"
          target="_blank"
        >
          {t('account.policy')}
        </a>
      </p>
    </>
  )
}

/** "Confirmado", "Falta confirmar" o, sin correo, "Sin cargar". */
function emailState(user: SessionUser, t: (key: MessageKey) => string): string {
  if (user.email_verified && !user.email_pending)
    return t('account.emailState.verified')
  if (user.email_pending || user.has_email)
    return t('account.emailState.pending')
  return t('account.notLoaded')
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between gap-3 px-3 py-2">
      <dt className="shrink-0 text-caption text-onpanel-faint">{label}</dt>
      <dd className="min-w-0 truncate text-xs font-medium text-onpanel">
        {value}
      </dd>
    </div>
  )
}

function ActionButton({
  icon: Icon,
  label,
  onClick,
}: {
  icon: typeof Lock
  label: string
  onClick: () => void
}) {
  return (
    <button
      className="inline-flex items-center gap-2 rounded-xl border border-onpanel/15 px-3 py-2 text-left text-xs font-medium text-onpanel/80 transition-colors hover:border-sky hover:text-onpanel"
      type="button"
      onClick={onClick}
    >
      <Icon aria-hidden className="size-3.5 shrink-0 text-sky" />
      {label}
    </button>
  )
}
