import { Check, ListChecks, Loader2, Sparkles, X } from '../lib/icons.tsx'
import { useEffect, useState } from 'react'
import {
  type AiStatus,
  type DraftFields,
  type SuggestionSource,
  draftDescription,
  getAiStatus,
  suggestRequirements,
} from './ai-api.ts'
import { useT } from '../hooks/useLocale.ts'

type Kind = 'description' | 'requirements'

interface Proposal {
  kind: Kind
  text: string
  sources: SuggestionSource[]
  truncated: boolean
  /** Nada que sugerir: se avisa y no hay nada que aceptar. */
  empty: boolean
}

interface Props {
  fields: DraftFields
  description: string
  onDescription: (text: string) => void
  onRequirements: (text: string) => void
}

const button =
  'inline-flex items-center gap-1.5 rounded-lg border border-sky/70 bg-surface px-2.5 py-1.5 text-xs font-medium text-ink hover:border-brand hover:bg-mist disabled:opacity-60'

/**
 * Borradores con IA para el formulario de ofertas. La empresa lee el texto,
 * lo acepta o lo descarta: nada se escribe en el formulario sin que lo pida.
 * Si las herramientas no están configuradas no se muestra nada.
 */
export function AiDraftPanel({
  fields,
  description,
  onDescription,
  onRequirements,
}: Props) {
  const t = useT()
  const [status, setStatus] = useState<AiStatus | null>(null)
  const [busy, setBusy] = useState<Kind | null>(null)
  const [error, setError] = useState('')
  const [proposal, setProposal] = useState<Proposal | null>(null)

  useEffect(() => {
    let alive = true
    getAiStatus()
      .then((next) => alive && setStatus(next))
      .catch(() => alive && setStatus(null))
    return () => {
      alive = false
    }
  }, [])

  if (!status?.text.available) return null

  const ready = fields.title.trim().length >= 3

  const run = async (kind: Kind) => {
    if (busy || !ready) return
    setBusy(kind)
    setError('')
    setProposal(null)
    try {
      if (kind === 'description') {
        const out = await draftDescription(fields)
        setProposal({
          kind,
          text: out.text,
          sources: [],
          truncated: out.truncated,
          empty: false,
        })
      } else {
        const out = await suggestRequirements({
          ...fields,
          description: description.trim() || undefined,
        })
        setProposal({
          kind,
          text: out.text,
          sources: out.sources,
          truncated: out.truncated,
          empty: out.empty,
        })
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'no se pudo')
    } finally {
      setBusy(null)
    }
  }

  const accept = () => {
    if (!proposal || proposal.empty) return
    if (proposal.kind === 'description') onDescription(proposal.text)
    else onRequirements(proposal.text)
    setProposal(null)
  }

  const provider = status.text.provider ?? t('ai.providerFallback')
  const who = status.text.model
    ? `${provider} (${status.text.model})`
    : provider

  return (
    <div className="rounded-lg border border-sky/60 bg-mist/60 p-2.5 sm:col-span-2">
      <div className="flex flex-wrap items-center gap-2">
        <button
          className={button}
          disabled={!ready || busy !== null || !status.plan.active}
          type="button"
          onClick={() => void run('description')}
        >
          {busy === 'description' ? (
            <Loader2 aria-hidden className="size-3.5 animate-spin" />
          ) : (
            <Sparkles aria-hidden className="size-3.5" />
          )}
          {t('ai.draft.description')}
        </button>
        <button
          className={button}
          disabled={!ready || busy !== null || !status.plan.active}
          type="button"
          onClick={() => void run('requirements')}
        >
          {busy === 'requirements' ? (
            <Loader2 aria-hidden className="size-3.5 animate-spin" />
          ) : (
            <ListChecks aria-hidden className="size-3.5" />
          )}
          {t('ai.draft.requirements')}
        </button>
      </div>

      <p className="mt-1.5 text-xs leading-snug text-muted">
        {status.plan.active
          ? t('ai.draft.intro', { who })
          : t('ai.draft.inactive')}
        {ready ? '' : ` ${t('ai.draft.needTitle')}`}
      </p>

      {error ? <p className="mt-1.5 text-xs text-danger">{error}</p> : null}

      {proposal ? (
        <div className="mt-2 rounded-lg border border-sky/70 bg-surface p-2.5">
          {proposal.empty ? (
            <p className="text-xs text-soft">{t('ai.draft.empty')}</p>
          ) : (
            <>
              <p className="whitespace-pre-wrap text-sm text-ink">
                {proposal.text}
              </p>
              {proposal.truncated ? (
                <p className="mt-1 text-xs text-muted">
                  {t('ai.draft.truncated')}
                </p>
              ) : null}
              {proposal.sources.length > 0 ? (
                <p className="mt-1.5 text-xs text-muted">
                  {t('ai.draft.sources', {
                    sources: proposal.sources
                      .map((source) =>
                        source.company
                          ? `${source.title} (${source.company})`
                          : source.title,
                      )
                      .join(' · '),
                  })}
                </p>
              ) : null}
            </>
          )}
          <div className="mt-2 flex items-center gap-2">
            {proposal.empty ? null : (
              <button
                className="inline-flex items-center gap-1.5 rounded-lg bg-panel px-2.5 py-1.5 text-xs font-medium text-onpanel"
                type="button"
                onClick={accept}
              >
                <Check aria-hidden className="size-3.5" />
                {t('ai.draft.use')}
              </button>
            )}
            <button
              className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-muted hover:bg-mist"
              type="button"
              onClick={() => setProposal(null)}
            >
              <X aria-hidden className="size-3.5" />
              {t('ai.draft.discard')}
            </button>
          </div>
        </div>
      ) : null}
    </div>
  )
}
