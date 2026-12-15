import { Laptop, LogOut, Pencil, Smartphone, Tablet } from 'lucide-react'
import { type FormEvent, useCallback, useEffect, useRef, useState } from 'react'
import { useLocale, useT } from '../../hooks/useLocale.ts'
import {
  type DeviceSort,
  SORTS,
  SORT_KEY,
  countryName,
  deviceTitle,
  sortDevices,
} from '../../lib/devices.ts'
import { formatDay } from '../../lib/format.ts'
import {
  type Device,
  SESSION_EXPIRED,
  labelDevice,
  listDevices,
  revokeDevice,
  revokeOtherDevices,
} from '../../lib/session.ts'
import {
  accountFieldClass,
  accountPrimaryClass,
  accountQuietClass,
} from './controls.ts'

function DeviceIcon({ device }: { device: Device }) {
  const className = 'size-4 shrink-0 text-onpanel/60'
  if (device.os === 'iPhone' || device.os === 'Android')
    return <Smartphone aria-hidden className={className} />
  if (device.os === 'iPad') return <Tablet aria-hidden className={className} />
  return <Laptop aria-hidden className={className} />
}

interface DevicesSectionProps {
  /** Se cerró la sesión de este mismo navegador: la cuenta ya no está. */
  onSignedOut: () => void
}

/**
 * Los dispositivos con la sesión abierta, ordenables, con nombre a mano y un
 * botón para cerrar cada uno o todos menos este. Pide la lista al montarse: no
 * depende del resto del panel y no se guarda en ningún otro lado.
 */
export function DevicesSection({ onSignedOut }: DevicesSectionProps) {
  const t = useT()
  const locale = useLocale()
  const [devices, setDevices] = useState<Device[] | null>(null)
  const [sort, setSort] = useState<DeviceSort>('lastSeen')
  const [editing, setEditing] = useState<string | null>(null)
  const [draft, setDraft] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  /** En un ref para que un `onSignedOut` nuevo en cada render del padre no
   * dispare otra bajada de la lista. */
  const signedOut = useRef(onSignedOut)
  useEffect(() => {
    signedOut.current = onSignedOut
  })

  const load = useCallback(async () => {
    const result = await listDevices()
    if (!result.ok) {
      /** La sesión de este navegador la cerraron desde otro: ya no hay cuenta. */
      if (result.error === SESSION_EXPIRED) {
        signedOut.current()
        return
      }
      setError(result.error)
      return
    }
    setDevices(result.value.devices)
  }, [])

  /** Se vuelve a pedir al volver a la pestaña: otro navegador pudo entrar o
   * cerrar una sesión mientras esta estaba abierta. */
  useEffect(() => {
    void load()
    const refresh = () => {
      if (document.visibilityState === 'visible') void load()
    }
    document.addEventListener('visibilitychange', refresh)
    window.addEventListener('focus', refresh)
    return () => {
      document.removeEventListener('visibilitychange', refresh)
      window.removeEventListener('focus', refresh)
    }
  }, [load])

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

  const startEditing = (device: Device) => {
    setEditing(device.id)
    setDraft(device.label)
  }

  const saveLabel = (event: FormEvent, device: Device) => {
    event.preventDefault()
    void run(async () => {
      const result = await labelDevice(device.id, draft)
      if (!result.ok) return result.error
      setEditing(null)
      await load()
    })
  }

  const close = (device: Device) =>
    void run(async () => {
      const result = await revokeDevice(device.id)
      if (!result.ok) return result.error
      if (result.value.current) {
        onSignedOut()
        return
      }
      await load()
    })

  const closeOthers = () =>
    void run(async () => {
      const result = await revokeOtherDevices()
      if (!result.ok) return result.error
      setNotice(t('account.devices.revokedOthers', { n: result.value.closed }))
      await load()
    })

  if (devices === null) {
    return (
      <div>
        <p className="text-sm font-semibold text-onpanel">
          {t('account.devices.title')}
        </p>
        <p
          className={`mt-1 text-[0.6875rem] ${error ? 'text-danger-onpanel' : 'text-onpanel-faint'}`}
        >
          {error || t('account.devices.loading')}
        </p>
      </div>
    )
  }

  const sorted = sortDevices(devices, sort, locale)
  const others = devices.filter((device) => !device.current).length

  return (
    <div>
      <p className="text-sm font-semibold text-onpanel">
        {t('account.devices.title')}
      </p>
      <p className="mt-1 text-[0.6875rem] leading-relaxed text-onpanel/70">
        {t('account.devices.hint')}
      </p>

      {devices.length > 1 ? (
        <label className="mt-2 flex items-center gap-2 text-[0.6875rem] text-onpanel-faint">
          {t('account.devices.sort')}
          <select
            className="rounded-lg border border-onpanel/20 bg-onpanel-wash px-2 py-1 text-[0.6875rem] text-onpanel focus:border-sky"
            value={sort}
            onChange={(event) => setSort(event.target.value as DeviceSort)}
          >
            {SORTS.map((value) => (
              <option key={value} value={value}>
                {t(SORT_KEY[value])}
              </option>
            ))}
          </select>
        </label>
      ) : null}

      <ul className="mt-2 divide-y divide-onpanel/10 overflow-hidden rounded-xl border border-onpanel/10">
        {sorted.map((device) => {
          const country = countryName(device.country, locale)
          const detail = [
            device.label ? deviceTitleFallback(device) : '',
            country,
          ]
            .filter(Boolean)
            .join(' · ')

          return (
            <li key={device.id} className="px-3 py-2.5">
              <div className="flex items-start gap-2.5">
                <DeviceIcon device={device} />
                <div className="min-w-0 flex-1">
                  <p className="flex flex-wrap items-center gap-x-2 text-[0.75rem] font-medium text-onpanel">
                    <span className="truncate">
                      {deviceTitle(device) || t('account.devices.unknown')}
                    </span>
                    {device.current ? (
                      <span className="rounded-full bg-sky px-2 py-0.5 text-[0.625rem] font-semibold text-ink">
                        {t('account.devices.current')}
                      </span>
                    ) : null}
                  </p>
                  {detail ? (
                    <p className="text-[0.6875rem] text-onpanel-faint">
                      {detail}
                    </p>
                  ) : null}
                  <p className="text-[0.6875rem] text-onpanel-faint">
                    {t('account.devices.created', {
                      date: formatDay(device.created_at, locale),
                    })}
                    {' · '}
                    {t('account.devices.lastSeen', {
                      date: formatDay(device.last_seen, locale),
                    })}
                  </p>
                </div>
              </div>

              {editing === device.id ? (
                <form
                  className="mt-2 grid gap-1.5"
                  onSubmit={(event) => saveLabel(event, device)}
                >
                  <input
                    aria-label={t('account.devices.renameField')}
                    autoFocus
                    className={accountFieldClass}
                    maxLength={40}
                    placeholder={t('account.devices.renameField')}
                    value={draft}
                    onChange={(event) => setDraft(event.target.value)}
                  />
                  <p className="text-[0.6875rem] text-onpanel-faint">
                    {t('account.devices.renameHint')}
                  </p>
                  <div className="flex gap-2">
                    <button
                      className={accountPrimaryClass}
                      disabled={busy}
                      type="submit"
                    >
                      {t('account.devices.renameSave')}
                    </button>
                    <button
                      className={accountQuietClass}
                      disabled={busy}
                      type="button"
                      onClick={() => setEditing(null)}
                    >
                      {t('account.back')}
                    </button>
                  </div>
                </form>
              ) : (
                <div className="mt-2 flex flex-wrap gap-2">
                  <button
                    className={`${accountQuietClass} px-2 py-1 text-[0.6875rem]`}
                    disabled={busy}
                    type="button"
                    onClick={() => startEditing(device)}
                  >
                    <Pencil aria-hidden className="size-3" />
                    {t('account.devices.rename')}
                  </button>
                  <button
                    className={`${accountQuietClass} px-2 py-1 text-[0.6875rem]`}
                    disabled={busy}
                    type="button"
                    onClick={() => close(device)}
                  >
                    <LogOut aria-hidden className="size-3" />
                    {t('account.devices.revoke')}
                  </button>
                </div>
              )}
            </li>
          )
        })}
      </ul>

      {others > 0 ? (
        <button
          className={`${accountQuietClass} mt-2`}
          disabled={busy}
          type="button"
          onClick={closeOthers}
        >
          {t('account.devices.revokeOthers')}
        </button>
      ) : (
        <p className="mt-2 text-[0.6875rem] text-onpanel-faint">
          {t('account.devices.alone')}
        </p>
      )}

      {notice ? (
        <p className="mt-1.5 text-[0.6875rem] text-onpanel/70" role="status">
          {notice}
        </p>
      ) : null}
      {error ? (
        <p className="mt-1.5 text-[0.6875rem] text-danger-onpanel" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  )
}

/** Cuando tiene nombre a mano, el navegador y el sistema pasan al renglón de abajo. */
function deviceTitleFallback(device: Device): string {
  return [device.browser, device.os].filter(Boolean).join(' · ')
}
