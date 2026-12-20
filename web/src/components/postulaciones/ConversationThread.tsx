import { Loader2, Send } from '../../lib/icons.tsx'
import { useEffect, useState } from 'react'
import { useT } from '../../hooks/useLocale.ts'
import type {
  ChatMessage,
  ConversationAction,
  ConversationThread as Thread,
} from '../../lib/postulaciones.ts'
import { fieldClass } from '../../lib/styles.ts'

export type Side = 'company' | 'applicant'

/** Lo que una punta necesita para hablar: lo pone quien monta el hilo. */
export interface ConversationClient {
  load: () => Promise<Thread>
  send: (body: string) => Promise<ChatMessage>
  act: (action: ConversationAction) => Promise<Thread>
}

const otherSide = (side: Side): Side =>
  side === 'company' ? 'applicant' : 'company'

const actionClass =
  'inline-flex items-center gap-1.5 rounded-lg border border-sky/70 px-2.5 py-1.5 text-xs font-medium text-ink hover:bg-mist focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand disabled:opacity-50'

/**
 * El hilo de una postulación, para las dos puntas. Los mensajes viajan
 * cifrados y se guardan así; acá se ven ya abiertos. Conservar la
 * conversación más allá de la purga de 30 días pide propuesta de una punta y
 * aceptación de la otra (`kept`): mientras tanto cualquiera puede cortarla y
 * borrar los mensajes del servidor.
 */
export function ConversationThread({
  client,
  side,
}: {
  client: ConversationClient
  side: Side
}) {
  const t = useT()
  const [thread, setThread] = useState<Thread | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [draft, setDraft] = useState('')
  const [busy, setBusy] = useState(false)
  const [confirmingCut, setConfirmingCut] = useState(false)

  useEffect(() => {
    let alive = true
    client
      .load()
      .then((loaded) => {
        if (alive) setThread(loaded)
      })
      .catch(() => {
        if (alive) setError(t('conversation.error'))
      })
      .finally(() => {
        if (alive) setLoading(false)
      })
    return () => {
      alive = false
    }
    // El cliente cambia en cada render del padre; el hilo se pide una vez.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const act = async (action: ConversationAction) => {
    if (busy) return
    setBusy(true)
    setError('')
    setConfirmingCut(false)
    try {
      setThread(await client.act(action))
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : t('conversation.error'))
    } finally {
      setBusy(false)
    }
  }

  const send = async () => {
    const body = draft.trim()
    if (body === '' || busy || !thread) return
    setBusy(true)
    setError('')
    try {
      const message = await client.send(body)
      setThread({ ...thread, messages: [...thread.messages, message] })
      setDraft('')
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : t('conversation.error'))
    } finally {
      setBusy(false)
    }
  }

  if (loading) {
    return (
      <p className="mt-3 text-xs text-muted">{t('conversation.loading')}</p>
    )
  }
  if (!thread) {
    return (
      <p className="mt-3 text-xs text-danger" role="alert">
        {error || t('conversation.error')}
      </p>
    )
  }

  const blocked = thread.blocked_by !== ''
  const other = otherSide(side)

  return (
    <section className="mt-3 grid gap-2.5 border-t border-sky/50 pt-3">
      {thread.messages.length === 0 ? (
        <p className="text-xs text-muted">{t('conversation.empty')}</p>
      ) : (
        <ul className="grid gap-1.5">
          {thread.messages.map((message) => (
            <li
              key={message.id}
              className={`max-w-[85%] rounded-lg px-2.5 py-2 text-xs ${
                message.side === side
                  ? 'justify-self-end bg-brand/15 text-ink'
                  : 'justify-self-start bg-mist text-ink'
              }`}
            >
              <span className="block font-medium text-muted">
                {message.side === side
                  ? t('conversation.you')
                  : t('conversation.other')}{' '}
                · {message.sent_on}
              </span>
              <span className="whitespace-pre-wrap">{message.body}</span>
            </li>
          ))}
        </ul>
      )}

      {blocked ? (
        <p className="text-xs font-medium text-danger" role="status">
          {t('conversation.blocked')}
        </p>
      ) : null}
      {thread.kept ? (
        <p className="text-xs text-soft" role="status">
          {t('conversation.keptNote')}
        </p>
      ) : thread.proposed_by === other ? (
        <p className="text-xs text-soft" role="status">
          {t('conversation.proposed')}
        </p>
      ) : thread.proposed_by === side ? (
        <p className="text-xs text-soft" role="status">
          {t('conversation.waiting')}
        </p>
      ) : null}

      <div className="flex flex-wrap items-center gap-2">
        {!thread.kept && thread.proposed_by === '' ? (
          <button
            className={actionClass}
            disabled={busy || blocked}
            type="button"
            onClick={() => void act('propose')}
          >
            {t('conversation.propose')}
          </button>
        ) : null}
        {!thread.kept && thread.proposed_by === other ? (
          <>
            <button
              className={actionClass}
              disabled={busy || blocked}
              type="button"
              onClick={() => void act('accept')}
            >
              {t('conversation.accept')}
            </button>
            <button
              className={actionClass}
              disabled={busy}
              type="button"
              onClick={() => void act('decline')}
            >
              {t('conversation.decline')}
            </button>
          </>
        ) : null}
        {!thread.kept && thread.proposed_by === side ? (
          <button
            className={actionClass}
            disabled={busy}
            type="button"
            onClick={() => void act('decline')}
          >
            {t('conversation.retract')}
          </button>
        ) : null}
        <button
          className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-danger hover:bg-mist focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand disabled:opacity-50"
          disabled={busy || thread.messages.length === 0}
          type="button"
          onClick={() =>
            confirmingCut ? void act('cut') : setConfirmingCut(true)
          }
        >
          {confirmingCut ? t('conversation.cutSure') : t('conversation.cut')}
        </button>
        {busy ? (
          <Loader2 aria-hidden className="size-3.5 animate-spin text-faint" />
        ) : null}
      </div>

      {error ? (
        <p className="text-xs text-danger" role="alert">
          {error}
        </p>
      ) : null}

      {!blocked ? (
        <form
          className="flex items-end gap-2"
          onSubmit={(event) => {
            event.preventDefault()
            void send()
          }}
        >
          <label className="min-w-0 flex-1">
            <span className="sr-only">{t('conversation.placeholder')}</span>
            <input
              className={`${fieldClass} px-3 py-2`}
              maxLength={1000}
              placeholder={t('conversation.placeholder')}
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
            />
          </label>
          <button
            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-panel px-3 py-2 text-xs font-medium text-onpanel transition-colors hover:bg-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand disabled:opacity-50"
            disabled={busy || draft.trim() === ''}
            type="submit"
          >
            <Send aria-hidden className="size-3.5" />
            {t('conversation.send')}
          </button>
        </form>
      ) : null}
    </section>
  )
}
