import { KeyRound, Loader2, Trash2 } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { useT } from '../../hooks/useLocale.ts'
import type { MessageKey } from '../../lib/i18n.ts'
import { Unauthorized } from '../api.ts'
import {
  type AiStatus,
  type AiTool,
  aiErrorKey,
  getAiStatus,
  removeAiKey,
  saveAiKey,
} from '../ai-api.ts'
import {
  AreaCard,
  inputClass,
  labelClass,
  primaryButton,
  quietButton,
} from './shared.tsx'

type Kind = 'text' | 'voice'

const KIND_LABEL: Record<Kind, MessageKey> = {
  text: 'ai.key.textLabel',
  voice: 'ai.key.voiceLabel',
}

/**
 * Las claves propias de IA de la empresa (BYOK): una de texto y una de voz.
 * Se guardan cifradas en el servidor y nunca vuelven: acá solo se dice si hay
 * una cargada. La clave tipeada vive solo en el campo hasta guardar.
 */
export function AreaAi({ onFail }: { onFail: (cause: unknown) => void }) {
  const t = useT()
  const [status, setStatus] = useState<AiStatus | null>(null)
  const [error, setError] = useState('')

  const fail = useCallback(
    (cause: unknown) => {
      if (cause instanceof Unauthorized) {
        onFail(cause)
        return
      }
      const key = aiErrorKey(cause)
      setError(
        key
          ? t(key)
          : cause instanceof Error
            ? cause.message
            : t('panel.failed'),
      )
    },
    [onFail, t],
  )

  const refresh = useCallback(
    () => getAiStatus().then(setStatus).catch(fail),
    [fail],
  )

  useEffect(() => {
    void refresh()
  }, [refresh])

  return (
    <AreaCard title={t('ai.key.title')} description={t('ai.key.description')}>
      {!status ? (
        <p className="flex items-center gap-2 text-xs text-muted">
          <Loader2 aria-hidden className="size-3.5 animate-spin" />
          {t('panel.loading')}
        </p>
      ) : (
        <div className="space-y-5">
          {!status.plan.active ? (
            <p className="rounded-xl bg-mist px-3 py-2.5 text-[11px] leading-relaxed text-soft">
              {t('ai.key.planInactive')}
            </p>
          ) : null}
          {error ? <p className="text-xs text-red-600">{error}</p> : null}
          <KeyRow
            kind="text"
            stored={status.keys.text}
            tool={status.text}
            onChanged={() => void refresh()}
            onFail={fail}
          />
          <KeyRow
            kind="voice"
            stored={status.keys.voice}
            tool={status.voice}
            onChanged={() => void refresh()}
            onFail={fail}
          />
        </div>
      )}
    </AreaCard>
  )
}

function KeyRow({
  kind,
  stored,
  tool,
  onChanged,
  onFail,
}: {
  kind: Kind
  stored: boolean
  tool: AiTool
  onChanged: () => void
  onFail: (cause: unknown) => void
}) {
  const t = useT()
  const [value, setValue] = useState('')
  const [busy, setBusy] = useState<'save' | 'remove' | null>(null)
  const [done, setDone] = useState<MessageKey | null>(null)

  const inUse = tool.available
    ? tool.byok
      ? t('ai.key.usingOwn', { model: tool.model ?? '' })
      : t('ai.key.usingPlatform', { model: tool.model ?? '' })
    : t('ai.key.unavailable')

  const save = (event: React.FormEvent) => {
    event.preventDefault()
    const key = value.trim()
    if (busy || key === '') return
    setBusy('save')
    setDone(null)
    saveAiKey(kind, key)
      .then(() => {
        setValue('')
        setDone('ai.key.saved')
        onChanged()
      })
      .catch(onFail)
      .finally(() => setBusy(null))
  }

  const remove = () => {
    if (busy || !stored) return
    setBusy('remove')
    setDone(null)
    removeAiKey(kind)
      .then(() => {
        setValue('')
        setDone('ai.key.removed')
        onChanged()
      })
      .catch(onFail)
      .finally(() => setBusy(null))
  }

  return (
    <form onSubmit={save}>
      <label className={labelClass} htmlFor={`ai-key-${kind}`}>
        {t(KIND_LABEL[kind])}
      </label>
      <input
        autoComplete="off"
        className={inputClass}
        id={`ai-key-${kind}`}
        placeholder={t('ai.key.placeholder')}
        type="password"
        value={value}
        onChange={(event) => {
          setValue(event.target.value)
          setDone(null)
        }}
      />
      <p className="mt-1.5 text-[11px] leading-relaxed text-muted">
        {stored ? t('ai.key.stored') : t('ai.key.notStored')} {inUse}
      </p>
      {done ? (
        <p className="mt-1 text-[11px] text-emerald-700">{t(done)}</p>
      ) : null}
      <div className="mt-2.5 flex items-center gap-2">
        <button
          className={primaryButton}
          disabled={busy !== null || value.trim() === ''}
          type="submit"
        >
          {busy === 'save' ? (
            <Loader2 aria-hidden className="size-3.5 animate-spin" />
          ) : (
            <KeyRound aria-hidden className="size-3.5" />
          )}
          {t('ai.key.save')}
        </button>
        {stored ? (
          <button
            className={`${quietButton} text-red-700 hover:bg-red-50`}
            disabled={busy !== null}
            type="button"
            onClick={remove}
          >
            {busy === 'remove' ? (
              <Loader2 aria-hidden className="size-3.5 animate-spin" />
            ) : (
              <Trash2 aria-hidden className="size-3.5" />
            )}
            {t('ai.key.remove')}
          </button>
        ) : null}
      </div>
    </form>
  )
}
