import {
  Download,
  Inbox,
  MessageCircle,
  Printer,
  Trash2,
} from '../../lib/icons.tsx'
import { useCallback, useEffect, useState } from 'react'
import { useT } from '../../hooks/useLocale.ts'
import { useSession } from '../../hooks/useSession.ts'
import {
  buildApplicationMarkdown,
  conversationAction,
  dismissNotice,
  fetchConversation,
  fetchMyApplicationDetail,
  fetchMyApplications,
  hasLocalCopy,
  loadLocalCopy,
  LocalCopyError,
  type LocalApplicationCopy,
  type MyApplication,
  type MyApplicationDetail,
  type MyApplications,
  sendConversationMessage,
  withdrawApplication,
} from '../../lib/postulaciones.ts'
import { answerLabel } from '../../lib/questions.ts'
import { fieldClass } from '../../lib/styles.ts'
import { PageHeader } from '../page/PageHeader.tsx'
import { ConversationThread } from './ConversationThread.tsx'

const EMPTY: MyApplications = { applications: [], notices: [] }

const smallButton =
  'inline-flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand'

/**
 * Lo que la persona mandó con preguntas y lo que la empresa descartó. Es una
 * página con su enlace (`?view=postulaciones`), no un modal. Acá no se muestran
 * las respuestas en la lista: están cifradas en el servidor y la persona ya las
 * sabe; se pueden exportar (Markdown, o imprimir/guardar PDF) o guardar en una
 * copia local cifrada con frase propia que solo vive en este dispositivo.
 * La conversación con la empresa se abre por postulación.
 */
export function MyApplicationsPage({ onBack }: { onBack: () => void }) {
  const t = useT()
  const { user, ready } = useSession()
  const [data, setData] = useState<MyApplications>(EMPTY)
  const [state, setState] = useState<'loading' | 'ready' | 'error'>('loading')
  const [confirming, setConfirming] = useState('')
  const [openConversation, setOpenConversation] = useState<string | null>(null)
  const [exportError, setExportError] = useState('')
  const [printDetail, setPrintDetail] = useState<MyApplicationDetail | null>(
    null,
  )
  const [copyExists] = useState(() => hasLocalCopy())
  const [copyPassphrase, setCopyPassphrase] = useState('')
  const [localEntries, setLocalEntries] = useState<
    LocalApplicationCopy[] | null
  >(null)
  const [localError, setLocalError] = useState('')

  const load = useCallback(async () => {
    const result = await fetchMyApplications()
    if (result.ok) {
      setData(result.value)
      setState('ready')
    } else {
      setState('error')
    }
  }, [])

  useEffect(() => {
    if (!ready || !user) return
    void load()
  }, [ready, user, load])

  const withdraw = async (id: string) => {
    if (confirming !== id) {
      setConfirming(id)
      return
    }
    setConfirming('')
    await withdrawApplication(id)
    await load()
  }

  const dismiss = async (id: string) => {
    await dismissNotice(id)
    await load()
  }

  /** Hasta cuándo se conserva, en palabras (la misma cuenta de la lista). */
  const stateText = (application: MyApplication): string =>
    application.kept
      ? t('applications.kept')
      : application.retained_until
        ? t('applications.until', { day: application.retained_until })
        : t('applications.open')

  const detailFor = async (id: string): Promise<MyApplicationDetail | null> => {
    setExportError('')
    const result = await fetchMyApplicationDetail(id)
    if (!result.ok) {
      setExportError(t('applications.exportError'))
      return null
    }
    return result.value
  }

  const exportMarkdown = async (application: MyApplication) => {
    const detail = await detailFor(application.id)
    if (!detail) return
    const text = buildApplicationMarkdown(detail, {
      sentText: t('applications.sentOn', { day: detail.created_on }),
      stateText: stateText(detail),
      messageText: t('apply.message'),
      questionsText: t('questions.title'),
    })
    const slug = detail.offer_title
      .normalize('NFD')
      .replace(/\p{Diacritic}/gu, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
    const url = URL.createObjectURL(
      new Blob([text], { type: 'text/markdown;charset=utf-8' }),
    )
    const link = document.createElement('a')
    link.href = url
    link.download = `postulacion-${slug || detail.offer_id}.md`
    link.click()
    URL.revokeObjectURL(url)
  }

  const printAsPdf = async (application: MyApplication) => {
    const detail = await detailFor(application.id)
    if (!detail) return
    setPrintDetail(detail)
    // La vista imprimible se monta con este estado; el navegador abre el
    // diálogo con «Guardar como PDF» entre las opciones.
    requestAnimationFrame(() => window.print())
  }

  const openLocalCopy = async () => {
    setLocalError('')
    if (!copyPassphrase) {
      setLocalError(t('applications.localPassphraseRequired'))
      return
    }
    try {
      setLocalEntries(await loadLocalCopy(copyPassphrase))
    } catch (cause) {
      setLocalEntries(null)
      setLocalError(
        cause instanceof LocalCopyError && cause.kind === 'unavailable'
          ? t('applications.localUnavailable')
          : t('applications.localWrong'),
      )
    }
  }

  return (
    <div className="mt-6 max-w-2xl space-y-5">
      <PageHeader
        icon={<Inbox aria-hidden className="size-5" />}
        lead={t('applications.lead')}
        title={t('applications.title')}
        onBack={onBack}
      />

      {ready && !user ? (
        <p className="text-sm text-muted">
          {t('applications.login')}{' '}
          <a
            className="font-medium text-link underline underline-offset-2"
            href="/?view=settings"
          >
            {t('apply.settings')}
          </a>
        </p>
      ) : null}

      {user && state === 'loading' ? (
        <p className="text-sm text-muted">{t('applications.loading')}</p>
      ) : null}
      {user && state === 'error' ? (
        <p className="text-sm text-danger" role="alert">
          {t('applications.error')}
        </p>
      ) : null}

      {exportError ? (
        <p className="text-sm text-danger" role="alert">
          {exportError}
        </p>
      ) : null}

      {data.notices.length > 0 ? (
        <section className="space-y-2">
          <h2 className="text-sm font-semibold text-ink">
            {t('applications.notices')}
          </h2>
          <ul className="space-y-2">
            {data.notices.map((notice) => (
              <li
                key={notice.id}
                className="flex items-start justify-between gap-3 rounded-xl border border-sky/50 bg-surface px-4 py-3 text-sm text-ink"
              >
                <span>
                  {t('applications.discarded', { title: notice.offer_title })}
                </span>
                <button
                  className="shrink-0 rounded-lg text-xs font-medium text-brand underline underline-offset-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                  type="button"
                  onClick={() => void dismiss(notice.id)}
                >
                  {t('applications.dismiss')}
                </button>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {user && state === 'ready' && data.applications.length === 0 ? (
        <p className="text-sm text-muted">{t('applications.empty')}</p>
      ) : null}

      {data.applications.length > 0 ? (
        <ul className="space-y-3">
          {data.applications.map((application) => (
            <li
              key={application.id}
              className="rounded-2xl border border-sky/50 bg-surface p-4 shadow-[var(--shadow-card)]"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-ink">
                    {application.offer_title}
                  </p>
                  <p className="truncate text-xs text-muted">
                    {application.company_name} ·{' '}
                    {t('applications.sentOn', { day: application.created_on })}
                  </p>
                </div>
                <button
                  className={`${smallButton} ${
                    confirming === application.id
                      ? 'bg-danger-solid text-ondanger'
                      : 'text-muted hover:text-ink'
                  }`}
                  type="button"
                  onClick={() => void withdraw(application.id)}
                >
                  <Trash2 aria-hidden className="size-3.5" />
                  {confirming === application.id
                    ? t('applications.withdrawSure')
                    : t('applications.withdraw')}
                </button>
              </div>
              <p className="mt-2 text-xs text-soft">{stateText(application)}</p>
              <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                <button
                  className={`${smallButton} border border-sky/70 text-ink hover:bg-mist`}
                  type="button"
                  onClick={() => void exportMarkdown(application)}
                >
                  <Download aria-hidden className="size-3.5" />
                  {t('applications.exportMd')}
                </button>
                <button
                  className={`${smallButton} border border-sky/70 text-ink hover:bg-mist`}
                  type="button"
                  onClick={() => void printAsPdf(application)}
                >
                  <Printer aria-hidden className="size-3.5" />
                  {t('applications.printPdf')}
                </button>
                <button
                  aria-expanded={openConversation === application.id}
                  className={`${smallButton} border border-sky/70 text-ink hover:bg-mist`}
                  type="button"
                  onClick={() =>
                    setOpenConversation((current) =>
                      current === application.id ? null : application.id,
                    )
                  }
                >
                  <MessageCircle aria-hidden className="size-3.5" />
                  {t('applications.conversation')}
                </button>
              </div>
              {openConversation === application.id ? (
                <ConversationThread
                  client={{
                    load: async () => {
                      const result = await fetchConversation(application.id)
                      if (!result.ok) throw new Error(result.error)
                      return result.value
                    },
                    send: async (body) => {
                      const result = await sendConversationMessage(
                        application.id,
                        body,
                      )
                      if (!result.ok) throw new Error(result.error)
                      return result.value
                    },
                    act: async (action) => {
                      const result = await conversationAction(
                        application.id,
                        action,
                      )
                      if (!result.ok) throw new Error(result.error)
                      void load()
                      return result.value
                    },
                  }}
                  side="applicant"
                />
              ) : null}
            </li>
          ))}
        </ul>
      ) : null}

      {user ? (
        <section className="space-y-2 rounded-2xl border border-sky/50 bg-surface p-4">
          <h2 className="text-sm font-semibold text-ink">
            {t('applications.localTitle')}
          </h2>
          <p className="text-xs text-soft">{t('applications.localHint')}</p>
          {copyExists ? (
            <form
              className="flex flex-wrap items-end gap-2"
              onSubmit={(event) => {
                event.preventDefault()
                if (!copyPassphrase) {
                  setLocalError(t('applications.localPassphraseRequired'))
                  event.currentTarget
                    .querySelector<HTMLInputElement>('input')
                    ?.focus()
                  return
                }
                void openLocalCopy()
              }}
            >
              <label className="grid min-w-52 flex-1 gap-1 text-xs text-muted">
                <span>{t('applications.localPassphrase')}</span>
                <input
                  autoComplete="off"
                  aria-invalid={localError ? true : undefined}
                  className={`${fieldClass} px-3 py-2`}
                  type="password"
                  value={copyPassphrase}
                  onChange={(event) => {
                    setCopyPassphrase(event.target.value)
                    if (localError) setLocalError('')
                  }}
                />
              </label>
              <button
                className={`${smallButton} bg-panel px-3 py-2 text-onpanel hover:bg-brand`}
                type="submit"
              >
                {t('applications.localOpen')}
              </button>
            </form>
          ) : (
            <p className="text-xs text-muted">{t('applications.localEmpty')}</p>
          )}
          {localError ? (
            <p className="text-xs text-danger" role="alert">
              {localError}
            </p>
          ) : null}
          {localEntries ? (
            <ul className="grid gap-2">
              {localEntries.map((entry) => (
                <li
                  key={entry.application_id}
                  className="rounded-lg border border-sky/50 bg-mist px-3 py-2.5 text-xs text-ink"
                >
                  <p className="font-medium">
                    {entry.offer_title ?? entry.offer_id} · {entry.saved_on}
                  </p>
                  <dl className="mt-1.5 grid gap-1">
                    {entry.questions.map((question) => (
                      <div key={question.id} className="flex gap-2">
                        <dt className="max-w-[45%] shrink-0 text-muted">
                          {question.label}
                        </dt>
                        <dd>
                          {answerLabel(question, entry.answers[question.id])}
                        </dd>
                      </div>
                    ))}
                  </dl>
                  {entry.message ? (
                    <p className="mt-1.5 whitespace-pre-wrap">
                      {entry.message}
                    </p>
                  ) : null}
                </li>
              ))}
            </ul>
          ) : null}
        </section>
      ) : null}

      {printDetail ? (
        <section className="jobit-print-area space-y-3 rounded-2xl border border-sky/50 bg-surface p-4 text-ink">
          <div className="flex items-start justify-between gap-3 print:hidden">
            <h2 className="text-sm font-semibold">
              {t('applications.printPdf')}
            </h2>
            <button
              className={`${smallButton} border border-sky/70 text-ink hover:bg-mist`}
              type="button"
              onClick={() => setPrintDetail(null)}
            >
              {t('applications.dismiss')}
            </button>
          </div>
          <h3 className="text-base font-semibold">{printDetail.offer_title}</h3>
          <p className="text-xs text-muted">
            {printDetail.company_name} ·{' '}
            {t('applications.sentOn', { day: printDetail.created_on })} ·{' '}
            {t('applications.state')}: {stateText(printDetail)}
          </p>
          <dl className="grid gap-1.5 text-sm">
            {printDetail.questions.map((question) => (
              <div key={question.id} className="flex gap-2">
                <dt className="max-w-[45%] shrink-0 text-muted">
                  {question.label}
                </dt>
                <dd>
                  {answerLabel(question, printDetail.answers[question.id])}
                </dd>
              </div>
            ))}
          </dl>
          {printDetail.message ? (
            <div>
              <h4 className="text-xs font-semibold text-muted">
                {t('apply.message')}
              </h4>
              <p className="mt-1 text-sm whitespace-pre-wrap">
                {printDetail.message}
              </p>
            </div>
          ) : null}
        </section>
      ) : null}
    </div>
  )
}
