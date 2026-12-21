import {
  Check,
  Link2,
  Lock,
  QrCode,
  Smartphone,
  Unlink,
} from '../../lib/icons.tsx'
import { type FormEvent, useEffect, useId, useRef, useState } from 'react'
import { encode } from 'uqr'
import type { DeviceSync } from '../../hooks/useDeviceSync.ts'
import { useT } from '../../hooks/useLocale.ts'
import {
  clearPendingCode,
  formatCode,
  pairingUrl,
  takePendingCode,
} from '../../lib/deviceSync.ts'
import { type Privacy, locked } from '../../lib/privacy.ts'
import {
  accountFieldClass,
  accountPrimaryClass,
  accountQuietClass,
} from './controls.ts'

/** El azul de la marca sobre blanco, como el QR del segundo paso. */
const DARK = '#0d47a1'

function LinkQr({
  value,
  label,
  centered,
}: {
  value: string
  label: string
  centered?: boolean
}) {
  const qr = encode(value, { ecc: 'M', border: 2 })
  const path = qr.data
    .map((row, y) =>
      row.map((on, x) => (on ? `M${x} ${y}h1v1h-1z` : '')).join(''),
    )
    .join('')

  return (
    <div
      className={`w-fit rounded-xl bg-white p-2.5 ${centered ? 'mx-auto' : ''}`.trim()}
    >
      <svg
        aria-label={label}
        className="block size-44"
        role="img"
        shapeRendering="crispEdges"
        viewBox={`0 0 ${qr.size} ${qr.size}`}
      >
        <rect fill="#ffffff" height={qr.size} width={qr.size} />
        <path d={path} fill={DARK} />
      </svg>
    </div>
  )
}

/** El tiempo que le queda al código, `m:ss`. */
function Remaining({ expiresAt }: { expiresAt: number }) {
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(timer)
  }, [])

  const seconds = Math.max(0, Math.ceil((expiresAt - now) / 1000))
  const text = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`
  return <span className="tabular-nums">{text}</span>
}

const noteClass = 'text-caption leading-relaxed text-onpanel/70'

/**
 * Vincular dispositivos con un QR o un código, sin cuenta
 * (`docs/sync-dispositivos.md`). Devuelve bloques sueltos: Configuración los
 * reparte en columnas y el onboarding los apila.
 */
export function DeviceSyncSection({
  sync,
  privacy,
  centered = false,
}: {
  sync: DeviceSync
  privacy: Privacy
  /** El bloque del QR (el QR, el código y lo que viene con él) va centrado:
   * lo pide el onboarding, donde la tarjeta es una sola columna angosta.
   * Configuración lo deja alineado a la izquierda, como está. */
  centered?: boolean
}) {
  const t = useT()
  const errorId = useId()
  const [typed, setTyped] = useState(() => takePendingCode() ?? '')
  const [missing, setMissing] = useState(false)
  const typedRef = useRef<HTMLInputElement>(null)
  const frozen = locked(privacy)
  const stuck = sync.blocked || sync.busy

  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (typed.trim() === '') {
      setMissing(true)
      typedRef.current?.focus()
      return
    }
    void sync.claim(typed).then((ok) => {
      if (!ok) return
      clearPendingCode()
      setTyped('')
      setMissing(false)
    })
  }

  return (
    <>
      {sync.blocked ? (
        <p className={`flex items-start gap-1.5 ${noteClass}`}>
          <Lock aria-hidden className="mt-0.5 size-3 shrink-0" />
          {frozen ? t('deviceSync.blockedZdr') : t('deviceSync.blockedOff')}
        </p>
      ) : null}

      {sync.notice ? (
        <p
          className="flex items-start gap-1.5 text-xs leading-relaxed text-onpanel"
          role="status"
        >
          <Check aria-hidden className="mt-0.5 size-3.5 shrink-0 text-sky" />
          {t(`deviceSync.notice.${sync.notice}`)}
        </p>
      ) : null}

      {sync.error ? (
        <p className="text-xs leading-relaxed text-danger-onpanel" role="alert">
          {sync.error}
        </p>
      ) : null}

      {sync.linked ? (
        <div className="space-y-1">
          <p className="flex items-center gap-1.5 text-sm font-medium text-onpanel">
            <Link2 aria-hidden className="size-4 text-sky" />
            {t('deviceSync.linked.title')}
          </p>
          <p className={noteClass}>{t('deviceSync.linked.body')}</p>
          {sync.blocked ? (
            <p className={noteClass}>{t('deviceSync.linked.dormant')}</p>
          ) : null}
        </div>
      ) : null}

      <div className="space-y-2.5">
        <p className="flex items-center gap-1.5 text-sm font-medium text-onpanel">
          <QrCode aria-hidden className="size-4 text-sky" />
          {sync.linked
            ? t('deviceSync.show.another')
            : t('deviceSync.show.title')}
        </p>
        <p className={noteClass}>{t('deviceSync.show.hint')}</p>

        {sync.pairing ? (
          <div
            className={`space-y-2.5 ${centered ? 'text-center' : ''}`.trim()}
            data-centered={centered ? 'true' : undefined}
          >
            <LinkQr
              centered={centered}
              label={t('deviceSync.code.qrLabel')}
              value={pairingUrl(window.location.origin, sync.pairing.code)}
            />
            <p className="text-caption text-onpanel-faint">
              {t('deviceSync.code.label')}
            </p>
            <p
              className="font-mono text-2xl font-semibold tracking-[0.2em] text-onpanel select-all"
              translate="no"
            >
              {formatCode(sync.pairing.code)}
            </p>
            <p className={noteClass}>
              {t('deviceSync.code.expires', { time: '' })}
              <Remaining expiresAt={sync.pairing.expiresAt} />
            </p>
            <p className={noteClass}>{t('deviceSync.code.warning')}</p>
            <button
              className={accountQuietClass}
              type="button"
              onClick={() => void sync.cancelPairing()}
            >
              {t('deviceSync.code.cancel')}
            </button>
          </div>
        ) : (
          <button
            className={accountPrimaryClass}
            disabled={stuck}
            type="button"
            onClick={() => void sync.startPairing()}
          >
            <QrCode aria-hidden className="size-4" />
            {t('deviceSync.show.action')}
          </button>
        )}
      </div>

      {sync.linked ? null : (
        <form className="space-y-2.5" onSubmit={submit}>
          <p className="flex items-center gap-1.5 text-sm font-medium text-onpanel">
            <Smartphone aria-hidden className="size-4 text-sky" />
            {t('deviceSync.enter.title')}
          </p>
          <p className={noteClass}>{t('deviceSync.enter.hint')}</p>
          <input
            ref={typedRef}
            aria-describedby={missing ? errorId : undefined}
            aria-invalid={missing ? true : undefined}
            aria-label={t('deviceSync.enter.label')}
            autoCapitalize="characters"
            autoComplete="off"
            autoCorrect="off"
            className={`${accountFieldClass} font-mono tracking-[0.2em] uppercase`}
            disabled={stuck}
            enterKeyHint="go"
            maxLength={12}
            placeholder="ABCD-EFGH"
            spellCheck={false}
            translate="no"
            type="text"
            value={typed}
            onChange={(event) => {
              setTyped(event.target.value)
              if (event.target.value.trim() !== '') setMissing(false)
            }}
          />
          {missing ? (
            <p
              className="text-xs leading-relaxed text-danger-onpanel"
              id={errorId}
            >
              {t('deviceSync.enter.missing')}
            </p>
          ) : null}
          <button
            className={accountPrimaryClass}
            disabled={stuck}
            type="submit"
          >
            <Link2 aria-hidden className="size-4" />
            {t('deviceSync.enter.action')}
          </button>
        </form>
      )}

      {sync.linked ? (
        <div className="space-y-2">
          <button
            className={accountQuietClass}
            disabled={sync.busy}
            type="button"
            onClick={() => void sync.unlink()}
          >
            <Unlink aria-hidden className="size-4" />
            {t('deviceSync.unlink.action')}
          </button>
          <p className={noteClass}>
            {sync.blocked
              ? t('deviceSync.unlink.hintBlocked')
              : t('deviceSync.unlink.hint')}
          </p>
        </div>
      ) : null}
    </>
  )
}
