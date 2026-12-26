import { Check, Copy, ShieldCheck } from '../../lib/icons.tsx'
import { useEffect, useRef, useState } from 'react'
import { useT } from '../../hooks/useLocale.ts'
import { buscoJobsFields, buscoJobsText } from '../../lib/buscojobs.ts'
import { presentationMessage } from '../../lib/message.ts'
import type { Profile } from '../../lib/profile.ts'
import type { Resume } from '../../lib/resume.ts'
import { panelButtonClass, panelInputClass } from './PanelControls.tsx'

interface BuscoJobsCopyProps {
  profile: Profile
  resume: Resume
  onChangeResume: (resume: Resume) => void
}

/**
 * "Copiar para BuscoJobs": el perfil ordenado como los formularios de
 * candidato de BuscoJobs, con un botón por campo (copia solo el valor) y uno
 * para todo con etiquetas. También arma un mensaje de presentación corto con
 * el mismo perfil. Nada sale del navegador.
 */
export function BuscoJobsCopy({
  profile,
  resume,
  onChangeResume,
}: BuscoJobsCopyProps) {
  const t = useT()
  const [copied, setCopied] = useState<string | null>(null)
  const [error, setError] = useState('')
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(
    () => () => {
      if (timer.current !== null) clearTimeout(timer.current)
    },
    [],
  )

  const fields = buscoJobsFields(profile, resume, t)
  const allText = buscoJobsText(fields, t)
  const presentation = presentationMessage(resume)

  const copy = async (key: string, value: string) => {
    if (value === '') return
    try {
      await navigator.clipboard.writeText(value)
      setCopied(key)
      setError('')
      if (timer.current !== null) clearTimeout(timer.current)
      timer.current = setTimeout(() => setCopied(null), 1800)
    } catch {
      setCopied(null)
      setError(t('buscojobs.copyFailed'))
    }
  }

  const copyLabel = (key: string): string =>
    copied === key ? t('buscojobs.copied') : t('buscojobs.copy')

  return (
    <div className="space-y-4">
      <p className="text-caption leading-relaxed text-onpanel-muted">
        {t('buscojobs.intro')}
      </p>

      <div>
        <label
          className="text-sm font-semibold text-onpanel"
          htmlFor="buscojobs-name"
        >
          {t('message.name')}
        </label>
        <input
          autoComplete="name"
          className={`${panelInputClass} mt-2`}
          id="buscojobs-name"
          maxLength={80}
          placeholder={t('message.namePlaceholder')}
          type="text"
          value={resume.name}
          onChange={(event) =>
            onChangeResume({ ...resume, name: event.target.value })
          }
        />
        <p className="mt-1.5 text-caption leading-relaxed text-onpanel-faint">
          {t('buscojobs.nameHint')}
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          className={`${panelButtonClass} disabled:opacity-40`}
          disabled={allText === ''}
          type="button"
          onClick={() => void copy('all', allText)}
        >
          {copied === 'all' ? (
            <Check aria-hidden className="size-3.5" />
          ) : (
            <Copy aria-hidden className="size-3.5" />
          )}
          {copied === 'all' ? t('buscojobs.copied') : t('buscojobs.copyAll')}
        </button>
        <span className="inline-flex items-center gap-1 text-caption leading-relaxed text-onpanel-faint">
          <ShieldCheck aria-hidden className="size-3 shrink-0" />
          {t('buscojobs.local')}
        </span>
      </div>

      {error !== '' ? (
        <p className="text-caption text-danger" role="alert">
          {error}
        </p>
      ) : null}

      <ul className="grid gap-2.5 sm:grid-cols-2">
        {fields.map((field) => (
          <li
            className="rounded-xl border border-onpanel-wash p-3"
            key={field.id}
          >
            <div className="flex items-start justify-between gap-2">
              <p className="text-sm font-semibold text-onpanel">
                {t(field.label)}
              </p>
              <button
                aria-label={t('buscojobs.copyAria', {
                  field: t(field.label),
                })}
                className={`${panelButtonClass} min-h-8 px-2 sm:min-h-8`}
                disabled={field.value === ''}
                type="button"
                onClick={() => void copy(field.id, field.value)}
              >
                {copied === field.id ? (
                  <Check aria-hidden className="size-3" />
                ) : (
                  <Copy aria-hidden className="size-3" />
                )}
                {copyLabel(field.id)}
              </button>
            </div>
            <p
              className={`mt-1.5 text-xs leading-relaxed break-words whitespace-pre-line ${
                field.value === '' ? 'text-onpanel-faint' : 'text-onpanel/80'
              }`}
            >
              {field.value === '' ? t('buscojobs.empty') : field.value}
            </p>
          </li>
        ))}
      </ul>

      <p className="text-caption leading-relaxed text-onpanel-faint">
        {t('buscojobs.missingContact')}
      </p>

      <section className="space-y-2 rounded-xl border border-onpanel-wash p-3">
        <h3 className="text-sm font-semibold text-onpanel">
          {t('buscojobs.messageTitle')}
        </h3>
        <p className="text-caption leading-relaxed text-onpanel-muted">
          {t('buscojobs.messageHint')}
        </p>
        <p className="rounded-lg bg-onpanel-wash px-3 py-2.5 text-xs leading-relaxed text-onpanel/80">
          {presentation}
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <button
            aria-label={t('buscojobs.copyMessageAria')}
            className={panelButtonClass}
            type="button"
            onClick={() => void copy('message', presentation)}
          >
            {copied === 'message' ? (
              <Check aria-hidden className="size-3.5" />
            ) : (
              <Copy aria-hidden className="size-3.5" />
            )}
            {copyLabel('message')}
          </button>
          <span className="text-caption leading-relaxed text-onpanel-faint">
            {t('buscojobs.messageOffers')}
          </span>
        </div>
      </section>
    </div>
  )
}
