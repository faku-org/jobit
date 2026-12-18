import { useCallback, useEffect, useRef, useState } from 'react'
import { Check, Loader2, Trash2 } from '../../lib/icons.tsx'
import {
  type AiProvider,
  isValidAiKey,
  loadAiKeys,
  removeAiKey,
  saveAiKey,
} from '../../lib/byok.ts'
import { useAiKeys } from '../../hooks/useAiKey.ts'
import { useT } from '../../hooks/useLocale.ts'
import type { MessageKey } from '../../lib/i18n.ts'

const PROVIDERS: readonly {
  id: AiProvider
  label: MessageKey
  hint: MessageKey
}[] = [
  {
    id: 'anthropic',
    label: 'settings.ai.anthropic',
    hint: 'settings.ai.anthropicHint',
  },
  {
    id: 'elevenlabs',
    label: 'settings.ai.elevenlabs',
    hint: 'settings.ai.elevenlabsHint',
  },
]

type Status = 'idle' | 'saving' | 'saved' | 'invalid' | 'error'

const SAVE_DELAY_MS = 450

/**
 * Claves propias de IA en este navegador (BYOK de quien busca trabajo).
 * Autosave con espera corta: no hay botón "Guardar". Cada campo valida mientras
 * se escribe y al salir, muestra Guardando… / Guardado / error con reintento y
 * la clave queda solo en `localStorage`. Quitarla sí es una acción explícita.
 */
export function AiKeysBlock() {
  const t = useT()
  const saved = useAiKeys()
  const [values, setValues] = useState<Record<AiProvider, string>>(() => {
    const keys = loadAiKeys()
    return {
      anthropic: keys.anthropic ?? '',
      elevenlabs: keys.elevenlabs ?? '',
    }
  })
  const [statuses, setStatuses] = useState<Record<AiProvider, Status>>({
    anthropic: 'idle',
    elevenlabs: 'idle',
  })
  const timers = useRef<
    Record<AiProvider, ReturnType<typeof setTimeout> | null>
  >({ anthropic: null, elevenlabs: null })
  const pending = useRef<Record<AiProvider, string | null>>({
    anthropic: null,
    elevenlabs: null,
  })

  useEffect(
    () => () => {
      for (const provider of ['anthropic', 'elevenlabs'] as const) {
        if (timers.current[provider]) clearTimeout(timers.current[provider])
      }
    },
    [],
  )

  const setStatus = (provider: AiProvider, status: Status) =>
    setStatuses((current) => ({ ...current, [provider]: status }))

  const commit = useCallback((provider: AiProvider, raw: string) => {
    const key = raw.trim()
    if (key !== '' && !isValidAiKey(key)) {
      setStatuses((current) => ({ ...current, [provider]: 'invalid' }))
      return
    }
    const ok = key === '' ? removeAiKey(provider) : saveAiKey(provider, key)
    setStatuses((current) => ({
      ...current,
      [provider]: ok ? 'saved' : 'error',
    }))
  }, [])

  const schedule = (provider: AiProvider, raw: string) => {
    if (timers.current[provider]) clearTimeout(timers.current[provider])
    const key = raw.trim()
    if (key !== '' && !isValidAiKey(key)) {
      pending.current[provider] = null
      setStatus(provider, 'invalid')
      return
    }
    setStatus(provider, 'saving')
    pending.current[provider] = raw
    timers.current[provider] = setTimeout(() => {
      timers.current[provider] = null
      pending.current[provider] = null
      commit(provider, raw)
    }, SAVE_DELAY_MS)
  }

  const flush = (provider: AiProvider) => {
    const timer = timers.current[provider]
    const raw = pending.current[provider]
    if (!timer || raw === null) return
    clearTimeout(timer)
    timers.current[provider] = null
    pending.current[provider] = null
    commit(provider, raw)
  }

  const remove = (provider: AiProvider) => {
    if (timers.current[provider]) clearTimeout(timers.current[provider])
    timers.current[provider] = null
    pending.current[provider] = null
    const ok = removeAiKey(provider)
    setValues((current) => ({ ...current, [provider]: '' }))
    setStatus(provider, ok ? 'idle' : 'error')
  }

  const retry = (provider: AiProvider) => {
    setStatus(provider, 'saving')
    commit(provider, values[provider])
  }

  return (
    <div className="flex flex-col gap-5">
      <p className="text-xs leading-relaxed text-muted">
        {t('settings.ai.localOnly')}
      </p>

      {PROVIDERS.map((provider) => {
        const status = statuses[provider.id]
        const value = values[provider.id]
        const hasStored = Boolean(saved[provider.id])
        const statusText =
          status === 'saving'
            ? t('settings.ai.saving')
            : status === 'saved'
              ? t('settings.ai.saved')
              : status === 'invalid'
                ? t('settings.ai.invalid')
                : status === 'error'
                  ? t('settings.ai.storageError')
                  : hasStored
                    ? t('settings.ai.stored')
                    : t('settings.ai.notStored')

        return (
          <div key={provider.id} className="flex flex-col gap-1.5">
            <label
              className="text-sm font-medium text-ink"
              htmlFor={`ai-key-${provider.id}`}
            >
              {t(provider.label)}
            </label>
            <input
              aria-describedby={`ai-key-${provider.id}-hint`}
              aria-invalid={status === 'invalid' ? true : undefined}
              autoComplete="off"
              className="w-full rounded-xl border border-sky/70 bg-mist px-3 py-2 text-sm text-ink focus:border-brand"
              id={`ai-key-${provider.id}`}
              placeholder={t('settings.ai.placeholder')}
              spellCheck={false}
              type="password"
              value={value}
              onBlur={() => flush(provider.id)}
              onChange={(event) => {
                const next = event.target.value
                setValues((current) => ({
                  ...current,
                  [provider.id]: next,
                }))
                schedule(provider.id, next)
              }}
            />
            <p
              className="text-caption leading-relaxed text-muted"
              id={`ai-key-${provider.id}-hint`}
            >
              {t(provider.hint)}
            </p>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <p
                aria-live="polite"
                className={`flex items-center gap-1.5 text-caption ${
                  status === 'invalid' || status === 'error'
                    ? 'text-danger'
                    : 'text-muted'
                }`}
              >
                {status === 'saving' ? (
                  <Loader2 aria-hidden className="size-3 animate-spin" />
                ) : status === 'saved' ? (
                  <Check aria-hidden className="size-3" />
                ) : null}
                {statusText}
                {status === 'error' ? (
                  <button
                    className="text-link underline underline-offset-2"
                    type="button"
                    onClick={() => retry(provider.id)}
                  >
                    {t('settings.ai.retry')}
                  </button>
                ) : null}
              </p>

              {hasStored ? (
                <button
                  className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-caption font-medium text-danger transition-colors hover:bg-danger/10"
                  type="button"
                  onClick={() => remove(provider.id)}
                >
                  <Trash2 aria-hidden className="size-3.5" />
                  {t('settings.ai.remove')}
                </button>
              ) : null}
            </div>
          </div>
        )
      })}
    </div>
  )
}
