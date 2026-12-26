import {
  Archive,
  Clapperboard,
  Eye,
  Inbox,
  ListChecks,
  Loader2,
  Megaphone,
  Pencil,
  Send,
  Trash2,
} from '../lib/icons.tsx'
import { useCallback, useEffect, useState } from 'react'
import { useLocale, useT } from '../hooks/useLocale.ts'
import {
  type BoostPricing,
  fetchBoostPricing,
  formatServiceDay,
} from '../lib/services.ts'
import { chipClass } from '../lib/styles.ts'
import {
  CATEGORIES,
  type Company,
  type Offer,
  OFFER_STATUSES,
  OFFER_STATUS_LABEL,
  type OfferInput,
  type OfferStatus,
  createOffer,
  deleteOffer,
  listOffers,
  saveQuestions,
  startOfferBoost,
  updateOffer,
} from './api.ts'
import type { Translate } from '../hooks/useLocale.ts'
import type { Question } from '../lib/questions.ts'
import { rubroLabel } from '../lib/rubros.ts'
import { OfferApplications } from './OfferApplications.tsx'
import { OfferForm } from './OfferForm.tsx'
import { offerOpenForBoost } from './offerBoost.ts'
import { OfferQuestionsPanel } from './OfferQuestions.tsx'
import { VideoPanel } from './VideoPanel.tsx'

/** Lo que se vende de a una vez desde el panel. */
const BOOST_DAYS = 7

const NO_COUNTS: Record<OfferStatus, number> = {
  draft: 0,
  published: 0,
  archived: 0,
}

const BADGE: Record<OfferStatus, string> = {
  draft: 'bg-wash text-muted',
  published: 'bg-wash text-ink',
  archived: 'bg-wash text-ink',
}

const label = (slug: string, t: Translate): string => {
  const category = CATEGORIES.find((entry) => entry.slug === slug)
  return category === undefined
    ? slug
    : rubroLabel(category.slug, category.label, t)
}

const money = (value: number | null): string =>
  value === null ? '' : `$ ${value.toLocaleString('es-UY')}`

function salary(offer: Offer, t: Translate): string {
  if (offer.salary_min !== null && offer.salary_max !== null) {
    return t('panel.offers.salaryRange', {
      from: money(offer.salary_min),
      to: money(offer.salary_max),
    })
  }
  if (offer.salary_min !== null)
    return t('panel.offers.salaryFrom', { value: money(offer.salary_min) })
  if (offer.salary_max !== null)
    return t('panel.offers.salaryUpTo', { value: money(offer.salary_max) })
  return ''
}

function Row({
  offer,
  busy,
  canPublish,
  boostPrice,
  onBoost,
  onSetStatus,
  onSave,
  onRemove,
  onFail,
}: {
  offer: Offer
  busy: boolean
  canPublish: boolean
  /** Lo que sale el destacado; null con el cobro apagado. */
  boostPrice: number | null
  onBoost: () => void
  onSetStatus: (status: OfferStatus) => void
  onSave: (input: OfferInput) => Promise<void>
  onRemove: () => void
  onFail: (cause: unknown) => void
}) {
  const t = useT()
  const locale = useLocale()
  /** Un borrado no se deshace, así que el botón pide una segunda vez. */
  const [confirming, setConfirming] = useState(false)
  const [editing, setEditing] = useState(false)
  const [questionsOpen, setQuestionsOpen] = useState(false)
  const [applying, setApplying] = useState(false)
  const [videoOpen, setVideoOpen] = useState(false)

  const meta = [
    label(offer.category, t),
    [offer.city, offer.department].filter(Boolean).join(', '),
    salary(offer, t),
    offer.no_experience ? t('panel.offers.noExperience') : '',
  ].filter(Boolean)

  if (editing) {
    return (
      <li>
        <OfferForm
          initial={offer}
          onClose={() => setEditing(false)}
          onSubmit={onSave}
        />
      </li>
    )
  }

  return (
    <li className="rounded-xl border border-sky/60 bg-surface p-4 shadow-[var(--shadow-hairline)]">
      <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
        <h3 className="text-sm font-semibold tracking-tight text-ink">
          {offer.title}
        </h3>
        <span
          className={`rounded-lg px-1.5 py-0.5 text-caption font-medium ${BADGE[offer.status]}`}
        >
          {t(OFFER_STATUS_LABEL[offer.status])}
        </span>
        {offer.featured ? (
          <span className={`${chipClass} bg-mist text-link`}>
            <Megaphone aria-hidden className="size-3.5" />
            {t('panel.offers.featuredUntil', {
              date: formatServiceDay(offer.boost_until, locale),
            })}
          </span>
        ) : null}
        {busy ? (
          <Loader2 aria-hidden className="size-3.5 animate-spin text-faint" />
        ) : null}
      </div>

      {meta.length > 0 ? (
        <p className="mt-1 text-xs text-muted">{meta.join(' · ')}</p>
      ) : null}

      <div className="mt-2.5 flex flex-wrap items-center gap-2">
        <button
          className="inline-flex items-center gap-1.5 rounded-lg border border-sky/70 px-2.5 py-1.5 text-xs font-medium text-ink hover:bg-mist"
          disabled={busy}
          type="button"
          onClick={() => setEditing(true)}
        >
          <Pencil aria-hidden className="size-3.5" />
          {t('panel.offers.edit')}
        </button>

        {offer.status !== 'published' ? (
          <button
            className="inline-flex items-center gap-1.5 rounded-lg border border-sky/70 px-2.5 py-1.5 text-xs font-medium text-ink hover:bg-mist disabled:opacity-50"
            disabled={busy || !canPublish}
            title={canPublish ? undefined : t('panel.offers.notApproved')}
            type="button"
            onClick={() => onSetStatus('published')}
          >
            <Send aria-hidden className="size-3.5" />
            {t('panel.offers.publish')}
          </button>
        ) : null}

        {offer.status !== 'draft' ? (
          <button
            className="inline-flex items-center gap-1.5 rounded-lg border border-sky/70 px-2.5 py-1.5 text-xs font-medium text-ink hover:bg-mist"
            disabled={busy}
            type="button"
            onClick={() => onSetStatus('draft')}
          >
            <Eye aria-hidden className="size-3.5" />
            {t('panel.offers.backToDraft')}
          </button>
        ) : null}

        {offer.status !== 'archived' ? (
          <button
            className="inline-flex items-center gap-1.5 rounded-lg border border-sky/70 px-2.5 py-1.5 text-xs font-medium text-ink hover:bg-mist"
            disabled={busy}
            type="button"
            onClick={() => onSetStatus('archived')}
          >
            <Archive aria-hidden className="size-3.5" />
            {t('panel.offers.archive')}
          </button>
        ) : null}

        {boostPrice !== null && canPublish && offerOpenForBoost(offer) ? (
          <button
            className="inline-flex items-center gap-1.5 rounded-lg border border-sky/70 px-2.5 py-1.5 text-xs font-medium text-ink hover:bg-mist disabled:opacity-50"
            disabled={busy}
            type="button"
            onClick={onBoost}
          >
            <Megaphone aria-hidden className="size-3.5" />
            {t('panel.offers.boost', {
              days: BOOST_DAYS,
              price: boostPrice.toLocaleString('es-UY'),
            })}
          </button>
        ) : null}

        <button
          aria-expanded={questionsOpen}
          className="inline-flex items-center gap-1.5 rounded-lg border border-sky/70 px-2.5 py-1.5 text-xs font-medium text-ink hover:bg-mist"
          type="button"
          onClick={() => setQuestionsOpen((open) => !open)}
        >
          <ListChecks aria-hidden className="size-3.5" />
          {t('panel.offers.questions')}
        </button>

        <button
          aria-expanded={applying}
          className="inline-flex items-center gap-1.5 rounded-lg border border-sky/70 px-2.5 py-1.5 text-xs font-medium text-ink hover:bg-mist"
          type="button"
          onClick={() => setApplying((open) => !open)}
        >
          <Inbox aria-hidden className="size-3.5" />
          {t('panel.offers.applications')}
        </button>

        <button
          aria-expanded={videoOpen}
          className={`inline-flex items-center gap-1.5 rounded-lg border border-sky/70 px-2.5 py-1.5 text-xs font-medium text-ink hover:bg-mist ${videoOpen ? 'bg-mist' : ''}`}
          disabled={busy}
          type="button"
          onClick={() => setVideoOpen((open) => !open)}
        >
          <Clapperboard aria-hidden className="size-3.5" />
          {t('ai.video.title')}
        </button>

        <button
          className="ml-auto inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-danger hover:bg-danger/10"
          disabled={busy}
          type="button"
          onBlur={() => setConfirming(false)}
          onClick={() => (confirming ? onRemove() : setConfirming(true))}
        >
          <Trash2 aria-hidden className="size-3.5" />
          {confirming ? t('panel.confirm') : t('panel.delete')}
        </button>
      </div>
      {questionsOpen ? <OfferQuestionsPanel offerId={offer.id} /> : null}
      {applying ? <OfferApplications offerId={offer.id} /> : null}
      {videoOpen ? <VideoPanel offerId={offer.id} onFail={onFail} /> : null}
    </li>
  )
}

export function Offers({
  company,
  onFail,
}: {
  company: Company
  onFail: (cause: unknown) => void
}) {
  const t = useT()
  const [offers, setOffers] = useState<Offer[]>([])
  const [counts, setCounts] = useState(NO_COUNTS)
  const [status, setStatus] = useState<OfferStatus | ''>('')
  const [loading, setLoading] = useState(true)
  const [busyId, setBusyId] = useState<string | null>(null)
  const [pricing, setPricing] = useState<BoostPricing | null>(null)

  useEffect(() => {
    fetchBoostPricing()
      .then(setPricing)
      .catch(() => {})
  }, [])

  const boost = (id: string) => {
    const offer = offers.find((entry) => entry.id === id)
    if (!offer || !offerOpenForBoost(offer)) return
    setBusyId(id)
    startOfferBoost(id, BOOST_DAYS)
      .then(({ url }) => {
        window.location.href = url
      })
      .catch((cause: unknown) => {
        setBusyId(null)
        onFail(cause)
      })
  }

  const refresh = useCallback(
    () =>
      listOffers()
        .then((data) => {
          setOffers(data.offers)
          setCounts(data.counts)
        })
        .catch(onFail)
        .finally(() => setLoading(false)),
    [onFail],
  )

  useEffect(() => {
    void refresh()
  }, [refresh])

  const act = (id: string, run: () => Promise<unknown>) => {
    setBusyId(id)
    run()
      .then(refresh)
      .catch(onFail)
      .finally(() => setBusyId(null))
  }

  const create = (input: OfferInput, questions: Question[]) =>
    createOffer(input)
      .then((offer) =>
        questions.length > 0 ? saveQuestions(offer.id, questions) : null,
      )
      .then(() => refresh())

  const canPublish = company.status === 'approved'
  const visible =
    status === '' ? offers : offers.filter((offer) => offer.status === status)

  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        <button
          className={`rounded-lg px-2.5 py-1.5 text-xs font-medium ${status === '' ? 'bg-panel text-onpanel' : 'border border-sky/70 text-ink hover:bg-mist'}`}
          type="button"
          onClick={() => setStatus('')}
        >
          {t('panel.offers.all')}
        </button>
        {OFFER_STATUSES.map((value) => (
          <button
            key={value}
            className={`rounded-lg px-2.5 py-1.5 text-xs font-medium ${status === value ? 'bg-panel text-onpanel' : 'border border-sky/70 text-ink hover:bg-mist'}`}
            type="button"
            onClick={() => setStatus(value)}
          >
            {t(OFFER_STATUS_LABEL[value])}
            <span className="ml-1.5 tabular-nums opacity-60">
              {counts[value]}
            </span>
          </button>
        ))}
      </div>

      <div className="mt-4">
        <OfferForm onSubmit={create} />
      </div>

      {loading ? (
        <p className="mt-6 text-xs text-muted">{t('panel.loading')}</p>
      ) : visible.length === 0 ? (
        <p className="mt-6 rounded-xl border border-dashed border-sky/70 px-4 py-8 text-center text-xs text-muted">
          {status ? t('panel.offers.emptyFilter') : t('panel.offers.empty')}
        </p>
      ) : (
        <ul className="mt-4 space-y-3">
          {visible.map((offer) => (
            <Row
              key={offer.id}
              busy={busyId === offer.id}
              canPublish={canPublish}
              boostPrice={
                pricing?.available ? pricing.pricePerDayUyu * BOOST_DAYS : null
              }
              offer={offer}
              onBoost={() => boost(offer.id)}
              onRemove={() => act(offer.id, () => deleteOffer(offer.id))}
              onFail={onFail}
              onSave={(input) => updateOffer(offer.id, input).then(refresh)}
              onSetStatus={(next) =>
                act(offer.id, () => updateOffer(offer.id, { status: next }))
              }
            />
          ))}
        </ul>
      )}
    </>
  )
}
