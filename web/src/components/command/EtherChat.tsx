import {
  ArrowLeft,
  Loader2,
  Lock,
  MessageSquarePlus,
  SendHorizontal,
  Sparkles,
  X,
} from '../../lib/icons.tsx'
import {
  type FormEvent,
  type KeyboardEvent,
  useEffect,
  useRef,
  useState,
} from 'react'
import { useT } from '../../hooks/useLocale.ts'
import { askEther, isAbortError } from '../../lib/api.ts'
import {
  ETHER_MAX_MESSAGE,
  type EtherGate,
  type EtherStatus,
  type EtherStatusState,
  canSendEther,
  etherErrorKey,
  etherGate,
  readEtherConsent,
  writeEtherConsent,
} from '../../lib/ether.ts'
import type { MessageKey } from '../../lib/i18n.ts'

export interface EtherChatProps {
  status: EtherStatus | null
  statusState: EtherStatusState
  titleId: string
  onRefreshStatus: () => void
  onRemaining: (remaining: number) => void
  onBack: () => void
  onClose: () => void
}

export interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  text: string
}

const FOCUS =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand'

const iconButton = `grid size-9 pointer-coarse:size-11 shrink-0 place-items-center rounded-full text-muted transition-colors hover:bg-mist hover:text-ink ${FOCUS}`

/** El orbe de Ether, armado solo con tokens del tema. */
export function EtherMark({ size = 'md' }: { size?: 'sm' | 'md' }) {
  return (
    <span
      aria-hidden
      className={`grid shrink-0 place-items-center rounded-full bg-panel text-onpanel ring-1 ring-brand/30 ${
        size === 'sm' ? 'size-6' : 'size-8'
      }`}
    >
      <Sparkles className={size === 'sm' ? 'size-3' : 'size-4'} />
    </span>
  )
}

function GateState({
  gate,
  limit,
  onRetry,
}: {
  gate: Exclude<EtherGate, 'ready'>
  limit: number
  onRetry: () => void
}) {
  const t = useT()
  const content: Partial<Record<Exclude<EtherGate, 'ready'>, MessageKey>> = {
    loading: 'ether.chat.loadingStatus',
    error: 'ether.chat.statusError',
    anonymous: 'ether.chat.needSignIn',
    needsPremium: 'ether.chat.needPremium',
    unavailable: 'ether.chat.unavailable',
  }
  return (
    <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-2.5 px-6 py-10 text-center">
      {gate === 'loading' ? (
        <Loader2 aria-hidden className="size-5 animate-spin text-brand" />
      ) : gate === 'anonymous' ? (
        <span className="grid size-10 place-items-center rounded-full bg-wash text-muted">
          <Lock aria-hidden className="size-5" />
        </span>
      ) : (
        <EtherMark />
      )}
      <p
        className="max-w-sm text-sm leading-relaxed text-soft"
        role={gate === 'loading' ? 'status' : undefined}
      >
        {gate === 'limit'
          ? t('ether.chat.limitReached', { limit })
          : content[gate]
            ? t(content[gate])
            : ''}
      </p>
      {gate === 'error' ? (
        <button
          className={`mt-1 rounded-xl border border-sky/60 bg-surface px-3 py-1.5 text-xs font-medium text-ink transition-colors hover:border-brand ${FOCUS}`}
          type="button"
          onClick={onRetry}
        >
          {t('ether.chat.retry')}
        </button>
      ) : null}
    </div>
  )
}

/** Lista de mensajes: texto plano con saltos, sin HTML crudo. */
export function EtherConversation({
  messages,
  sending,
  errorKey,
}: {
  messages: readonly ChatMessage[]
  sending: boolean
  errorKey: MessageKey | null
}) {
  const t = useT()
  return (
    <div
      aria-label={t('ether.chat.messages')}
      aria-live="polite"
      className="min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain px-3 py-3 sm:px-4"
      role="log"
    >
      {messages.map((message) => (
        <div
          key={message.id}
          className={`flex ${
            message.role === 'user' ? 'justify-end' : 'justify-start'
          }`}
        >
          <div
            className={`max-w-[88%] rounded-2xl px-3 py-2 text-sm leading-relaxed whitespace-pre-wrap ${
              message.role === 'user'
                ? 'rounded-br-md bg-panel text-onpanel'
                : 'rounded-bl-md bg-mist text-ink'
            }`}
          >
            <span className="sr-only">
              {message.role === 'user'
                ? `${t('ether.chat.youLabel')}: `
                : `${t('ether.chat.etherLabel')}: `}
            </span>
            {message.text}
          </div>
        </div>
      ))}
      {sending ? (
        <div className="flex justify-start" role="status">
          <div className="inline-flex items-center gap-2 rounded-2xl rounded-bl-md bg-mist px-3 py-2 text-sm text-soft">
            <Loader2 aria-hidden className="size-4 animate-spin text-brand" />
            {t('ether.chat.sending')}
          </div>
        </div>
      ) : null}
      {errorKey ? (
        <p
          className="rounded-xl border border-danger/30 bg-danger/8 px-3 py-2 text-xs leading-relaxed text-danger"
          role="alert"
        >
          {t(errorKey)}
        </p>
      ) : null}
    </div>
  )
}

export function EtherChat({
  status,
  statusState,
  titleId,
  onRefreshStatus,
  onRemaining,
  onBack,
  onClose,
}: EtherChatProps) {
  const t = useT()
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [input, setInput] = useState('')
  const [accepted, setAccepted] = useState(readEtherConsent)
  const [sending, setSending] = useState(false)
  const [errorKey, setErrorKey] = useState<MessageKey | null>(null)
  const textarea = useRef<HTMLTextAreaElement>(null)
  const backButton = useRef<HTMLButtonElement>(null)
  const request = useRef<AbortController | null>(null)
  const serial = useRef(0)
  const focusedOnce = useRef(false)

  const gate = etherGate(status, statusState)
  const remaining = status?.remaining ?? 0
  const ready = gate === 'ready'
  const canSend = ready && canSendEther(input, { accepted, sending, remaining })

  const focusReady = () => {
    if (ready && accepted) textarea.current?.focus()
  }

  useEffect(() => {
    if (ready && accepted) {
      textarea.current?.focus()
      focusedOnce.current = true
      return
    }
    if (!focusedOnce.current) {
      backButton.current?.focus()
      focusedOnce.current = true
    }
  }, [ready, accepted])

  useEffect(
    () => () => {
      request.current?.abort()
    },
    [],
  )

  const nextId = (prefix: string): string => {
    serial.current += 1
    return `${prefix}-${serial.current}`
  }

  const setConsent = (checked: boolean) => {
    setAccepted(checked)
    writeEtherConsent(checked)
  }

  const clearChat = () => {
    request.current?.abort()
    request.current = null
    setMessages([])
    setInput('')
    setErrorKey(null)
    setSending(false)
    focusReady()
  }

  const submit = async () => {
    if (!canSend) return
    const text = input.trim()
    const controller = new AbortController()
    request.current?.abort()
    request.current = controller
    setInput('')
    setErrorKey(null)
    setMessages((current) => [
      ...current,
      { id: nextId('user'), role: 'user', text },
    ])
    setSending(true)
    try {
      const answer = await askEther(text, controller.signal)
      if (controller.signal.aborted) return
      setMessages((current) => [
        ...current,
        { id: nextId('assistant'), role: 'assistant', text: answer.answer },
      ])
      onRemaining(answer.remaining)
    } catch (cause) {
      if (controller.signal.aborted || isAbortError(cause)) return
      setErrorKey(etherErrorKey(cause))
    } finally {
      if (!controller.signal.aborted) {
        setSending(false)
        onRefreshStatus()
      }
    }
  }

  const onSubmit = (event: FormEvent) => {
    event.preventDefault()
    void submit()
  }

  const onInputKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (
      event.key !== 'Enter' ||
      event.shiftKey ||
      event.nativeEvent.isComposing
    )
      return
    event.preventDefault()
    void submit()
  }

  const header = (
    <header className="flex items-center gap-2 border-b border-sky/40 px-3 py-3 sm:px-4">
      <button
        ref={backButton}
        aria-label={t('command.back')}
        className={iconButton}
        type="button"
        onClick={onBack}
      >
        <ArrowLeft aria-hidden className="size-4" />
      </button>
      <EtherMark />
      <div className="min-w-0 flex-1">
        <h2
          className="truncate text-title font-semibold tracking-tight text-ink"
          id={titleId}
        >
          {t('ether.chat.title')}
        </h2>
        <p className="truncate text-caption text-muted">
          {gate === 'ready' || gate === 'limit'
            ? t('ether.chat.remaining', {
                remaining: status?.remaining ?? 0,
                limit: status?.dailyLimit ?? 0,
              })
            : t('ether.chat.subtitle')}
        </p>
      </div>
      {messages.length > 0 ? (
        <button
          aria-label={t('ether.chat.new')}
          className={`inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full px-2.5 text-xs font-medium text-muted transition-colors hover:bg-mist hover:text-ink pointer-coarse:min-h-11 ${FOCUS}`}
          type="button"
          onClick={clearChat}
        >
          <MessageSquarePlus aria-hidden className="size-4" />
          <span className="hidden sm:inline">{t('ether.chat.new')}</span>
        </button>
      ) : null}
      <button
        aria-label={t('command.close')}
        className={iconButton}
        type="button"
        onClick={onClose}
      >
        <X aria-hidden className="size-4" />
      </button>
    </header>
  )

  const showChat = gate === 'ready' || (gate === 'limit' && messages.length > 0)
  const blockingGate: Exclude<EtherGate, 'ready'> | null =
    gate === 'ready' ? null : gate

  return (
    <>
      {header}
      {showChat ? (
        <div className="flex min-h-0 flex-1 flex-col">
          {messages.length === 0 && !sending ? (
            <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-2 px-6 py-8 text-center">
              <EtherMark />
              <p className="max-w-sm text-sm leading-relaxed text-soft">
                {t('ether.chat.intro')}
              </p>
            </div>
          ) : (
            <EtherConversation
              errorKey={errorKey}
              messages={messages}
              sending={sending}
            />
          )}
          {gate === 'limit' ? (
            <p
              className="border-t border-sky/40 px-3 py-2 text-xs leading-relaxed text-soft sm:px-4"
              role="status"
            >
              {t('ether.chat.limitInline')}
            </p>
          ) : null}
          <div className="border-t border-sky/40 px-3 py-3 sm:px-4">
            {!accepted ? (
              <div className="mb-2 rounded-xl border border-sky/50 bg-mist px-3 py-2.5">
                <p className="text-xs font-semibold text-ink">
                  {t('ether.chat.consentTitle')}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-soft">
                  {t('ether.chat.consent')}
                </p>
              </div>
            ) : null}
            <label className="mb-2 flex items-start gap-2 text-xs leading-relaxed text-soft">
              <input
                checked={accepted}
                className="mt-0.5 size-4 shrink-0 accent-[var(--color-brand)]"
                type="checkbox"
                onChange={(event) => setConsent(event.target.checked)}
              />
              <span>{t('ether.chat.accept')}</span>
            </label>
            <form onSubmit={onSubmit}>
              <div className="flex items-end gap-2">
                <label className="min-w-0 flex-1">
                  <span className="sr-only">{t('ether.chat.placeholder')}</span>
                  <textarea
                    ref={textarea}
                    aria-label={t('ether.chat.placeholder')}
                    className="min-h-20 w-full resize-none rounded-xl border border-sky/60 bg-surface px-3 py-2 text-sm leading-relaxed text-ink transition-colors placeholder:text-faint hover:border-brand focus:border-brand focus:ring-4 focus:ring-brand/15 disabled:opacity-60"
                    disabled={!accepted || sending || !ready}
                    maxLength={ETHER_MAX_MESSAGE}
                    placeholder={t('ether.chat.placeholder')}
                    rows={2}
                    value={input}
                    onChange={(event) => setInput(event.target.value)}
                    onKeyDown={onInputKeyDown}
                  />
                </label>
                <button
                  className={`inline-flex min-h-10 shrink-0 items-center justify-center gap-1.5 rounded-xl bg-panel px-3 text-sm font-medium text-onpanel transition-opacity hover:opacity-90 disabled:opacity-50 pointer-coarse:min-h-11 ${FOCUS}`}
                  disabled={!canSend}
                  type="submit"
                >
                  {sending ? (
                    <Loader2 aria-hidden className="size-4 animate-spin" />
                  ) : (
                    <SendHorizontal aria-hidden className="size-4" />
                  )}
                  <span>{t('ether.chat.send')}</span>
                </button>
              </div>
              <div className="mt-1.5 flex items-center justify-between gap-2 text-caption text-muted">
                <span>{t('ether.chat.keyHint')}</span>
                <span className="shrink-0 tabular-nums">
                  {input.length}/{ETHER_MAX_MESSAGE}
                </span>
              </div>
            </form>
            {accepted ? (
              <p className="mt-1.5 text-caption text-muted">
                {t('ether.chat.providerNote')}
              </p>
            ) : null}
          </div>
        </div>
      ) : blockingGate ? (
        <GateState
          gate={blockingGate}
          limit={status?.dailyLimit ?? 0}
          onRetry={onRefreshStatus}
        />
      ) : null}
    </>
  )
}
