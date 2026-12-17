import { Check, Copy, Link2, UserMinus } from '../lib/icons.tsx'
import { useCallback, useEffect, useState } from 'react'
import { useT } from '../hooks/useLocale.ts'
import {
  type AdminAccount,
  type AdminInvite,
  createInvite,
  listAdmins,
  revokeAdmin,
} from './api.ts'

const day = (iso: string): string => iso.slice(0, 10)

/**
 * Las cuentas del panel: quién hay, quién invitó a quién y cuál está revocada.
 * El enlace de invitación sale una sola vez, apenas se crea: en el servidor
 * queda solo su sha256.
 */
export function Admins({ onFail }: { onFail: (cause: unknown) => void }) {
  const t = useT()
  const [accounts, setAccounts] = useState<AdminAccount[] | null>(null)
  const [invite, setInvite] = useState<AdminInvite | null>(null)
  const [copied, setCopied] = useState(false)
  const [confirming, setConfirming] = useState('')
  const [busy, setBusy] = useState(false)

  const load = useCallback(() => {
    listAdmins()
      .then((value) => setAccounts(value.admins))
      .catch(onFail)
  }, [onFail])

  useEffect(load, [load])

  const link = invite
    ? `${window.location.origin}/admin?invite=${encodeURIComponent(invite.token)}`
    : ''

  const makeInvite = () => {
    if (busy) return
    setBusy(true)
    setCopied(false)
    createInvite()
      .then(setInvite)
      .catch(onFail)
      .finally(() => setBusy(false))
  }

  const copy = () => {
    void navigator.clipboard.writeText(link).then(() => setCopied(true))
  }

  const revoke = (id: string) => {
    if (busy) return
    setBusy(true)
    revokeAdmin(id)
      .then(() => {
        setConfirming('')
        load()
      })
      .catch(onFail)
      .finally(() => setBusy(false))
  }

  return (
    <section>
      <h2 className="text-sm font-semibold text-ink">
        {t('admin.admins.title')}
      </h2>
      <p className="mt-1 text-xs leading-relaxed text-muted">
        {t('admin.admins.hint')}
      </p>

      <div className="mt-4 rounded-2xl border border-sky/60 bg-surface p-4">
        <button
          className="inline-flex items-center gap-1.5 rounded-xl bg-panel px-3.5 py-2 text-xs font-medium text-onpanel hover:opacity-90 disabled:opacity-60"
          disabled={busy}
          type="button"
          onClick={makeInvite}
        >
          <Link2 aria-hidden className="size-3.5" />
          {t('admin.admins.invite')}
        </button>

        {invite ? (
          <div className="mt-3">
            <p className="text-xs leading-relaxed text-muted">
              {t('admin.admins.inviteReady')}
            </p>
            <div className="mt-2 flex items-center gap-2">
              <input
                readOnly
                aria-label={t('admin.admins.inviteLink')}
                className="min-w-0 flex-1 rounded-lg border border-sky/70 bg-mist px-2.5 py-2 font-mono text-caption text-ink"
                value={link}
                onFocus={(event) => event.currentTarget.select()}
              />
              <button
                className="inline-flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-2 text-xs font-medium text-ink hover:bg-mist"
                type="button"
                onClick={copy}
              >
                {copied ? (
                  <Check aria-hidden className="size-3.5" />
                ) : (
                  <Copy aria-hidden className="size-3.5" />
                )}
                {t(copied ? 'admin.admins.copied' : 'admin.admins.copy')}
              </button>
            </div>
            <p className="mt-1.5 text-caption text-muted">
              {t('admin.admins.inviteExpires', {
                date: invite.expires_at.slice(0, 16).replace('T', ' '),
              })}
            </p>
          </div>
        ) : null}
      </div>

      <ul className="mt-4 divide-y divide-sky/50 rounded-2xl border border-sky/60 bg-surface">
        {(accounts ?? []).map((entry) => (
          <li
            key={entry.id}
            className="flex flex-wrap items-center gap-x-4 gap-y-1 px-4 py-3"
          >
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium text-ink">
                {entry.username}
                {entry.self ? (
                  <span className="ml-2 text-caption font-normal text-muted">
                    {t('admin.admins.you')}
                  </span>
                ) : null}
              </p>
              <p className="mt-0.5 text-caption text-muted">
                {t('admin.admins.created', { date: day(entry.created_at) })}
                {entry.invited_by
                  ? ` · ${t('admin.admins.invitedBy', { name: entry.invited_by })}`
                  : ''}
              </p>
            </div>

            {entry.revoked_at ? (
              <span className="rounded-full bg-mist px-2.5 py-1 text-caption font-medium text-muted">
                {t('admin.admins.revoked', { date: day(entry.revoked_at) })}
              </span>
            ) : entry.self ? null : confirming === entry.id ? (
              <span className="flex items-center gap-1.5">
                <button
                  className="rounded-lg bg-danger-solid px-2.5 py-1.5 text-xs font-medium text-ondanger hover:opacity-90 disabled:opacity-60"
                  disabled={busy}
                  type="button"
                  onClick={() => revoke(entry.id)}
                >
                  {t('admin.admins.revokeYes')}
                </button>
                <button
                  className="rounded-lg px-2.5 py-1.5 text-xs font-medium text-muted hover:bg-mist hover:text-ink"
                  type="button"
                  onClick={() => setConfirming('')}
                >
                  {t('admin.admins.cancel')}
                </button>
              </span>
            ) : (
              <button
                className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-muted hover:bg-mist hover:text-ink"
                type="button"
                onClick={() => setConfirming(entry.id)}
              >
                <UserMinus aria-hidden className="size-3.5" />
                {t('admin.admins.revoke')}
              </button>
            )}
          </li>
        ))}
      </ul>

      {confirming ? (
        <p className="mt-2 text-caption leading-relaxed text-muted">
          {t('admin.admins.revokeConfirm')}
        </p>
      ) : null}
    </section>
  )
}
