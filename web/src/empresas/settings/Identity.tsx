import { BadgeCheck, Check, Copy, Loader2, ShieldAlert } from 'lucide-react'
import { useState } from 'react'
import { useT } from '../../hooks/useLocale.ts'
import { splitPhone, composePhone } from '../../lib/countries.ts'
import { useDraftForm } from '../../lib/useDraft.ts'
import { isWebsiteInputOk, normalizeWebsiteInput } from '../../lib/website.ts'
import type { Company } from '../api.ts'
import { updateCompany, verifyWebsite } from '../api.ts'
import { PhoneField } from '../PhoneField.tsx'
import { BrandColorPicker } from './BrandColorPicker.tsx'
import { DirectoryCardPreview } from './DirectoryCardPreview.tsx'
import { HighlightTags } from './HighlightTags.tsx'
import {
  AreaCard,
  Saved,
  inputClass,
  labelClass,
  primaryButton,
  quietButton,
} from './shared.tsx'

interface AreaProps {
  company: Company
  onUpdated: (company: Company) => void
  onFail: (cause: unknown) => void
}

export function AreaIdentity({ company, onUpdated, onFail }: AreaProps) {
  const t = useT()
  const seed = splitPhone(company.phone, company.phone_country)
  const [name, setName] = useState(company.name)
  const [iso, setIso] = useState(seed.iso)
  const [national, setNational] = useState(seed.national)
  const [website, setWebsite] = useState(company.website)
  const [tagline, setTagline] = useState(company.tagline ?? '')
  const [size, setSize] = useState(company.size ?? '')
  const [brandColor, setBrandColor] = useState(company.brand_color ?? '')
  const [highlightItems, setHighlightItems] = useState<string[]>(
    company.highlights ?? [],
  )
  const [touched, setTouched] = useState<Record<string, boolean>>({})
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  /** Borrador de esta tarjeta: sobrevive a una recarga y se limpia al
   * guardar. Color y destacados quedan fuera a propósito (su propio flujo). */
  const identityDraft = useDraftForm(
    'empresa-identidad',
    {
      name,
      website,
      iso,
      national,
      tagline,
      size,
    },
    (draft) => {
      if (draft.name !== undefined) setName(draft.name)
      if (draft.website !== undefined) setWebsite(draft.website)
      if (draft.iso !== undefined) setIso(draft.iso)
      if (draft.national !== undefined) setNational(draft.national)
      if (draft.tagline !== undefined) setTagline(draft.tagline)
      if (draft.size !== undefined) setSize(draft.size)
    },
  )

  const nameError = name.trim().length < 2 ? t('panel.identity.nameError') : ''
  const websiteError =
    website.trim() !== '' && !isWebsiteInputOk(website.trim())
      ? t('panel.identity.websiteError')
      : ''
  const phoneError =
    national.trim() !== '' && !/^[\d\s()+-]+$/.test(national)
      ? t('panel.identity.phoneError')
      : ''
  const taglineError =
    tagline.trim().length > 60 ? t('panel.identity.taglineError') : ''
  const brandColorError =
    brandColor.trim() !== '' && !/^#[0-9a-f]{6}$/i.test(brandColor.trim())
      ? t('panel.identity.brandColorError')
      : ''
  const highlights = highlightItems.map((item) => item.trim()).filter(Boolean)
  const highlightsError =
    highlights.length > 3 || highlights.some((item) => item.length > 24)
      ? t('panel.identity.highlightsError')
      : ''
  const logoUrl = company.logo
    ? `${company.logo}?v=${encodeURIComponent(company.updated_at)}`
    : ''
  const bannerUrl = company.banner
    ? `${company.banner}?v=${encodeURIComponent(company.updated_at)}`
    : ''
  const sizeLabel =
    size === '1'
      ? t('panel.identity.size1')
      : size === '2-10'
        ? t('panel.identity.size2')
        : size === '11-50'
          ? t('panel.identity.size11')
          : size === '51-200'
            ? t('panel.identity.size51')
            : size === '201-1000'
              ? t('panel.identity.size201')
              : size === '1000+'
                ? t('panel.identity.size1000')
                : ''
  const ready =
    !nameError &&
    !websiteError &&
    !phoneError &&
    !taglineError &&
    !brandColorError &&
    !highlightsError &&
    !saving

  const save = (event: React.FormEvent) => {
    event.preventDefault()
    if (!ready) {
      setTouched({
        name: true,
        website: true,
        phone: true,
        tagline: true,
        brandColor: true,
        highlights: true,
      })
      return
    }

    setSaving(true)
    setSaved(false)
    updateCompany({
      name: name.trim(),
      phone: composePhone(iso, national),
      phone_country: iso,
      website: normalizeWebsiteInput(website) ?? website.trim(),
      tagline: tagline.trim(),
      size,
      brand_color: brandColor.trim().toLowerCase(),
      highlights,
    })
      .then((result) => {
        identityDraft.clear()
        onUpdated(result.company)
        setSaved(true)
      })
      .catch(onFail)
      .finally(() => setSaving(false))
  }

  return (
    <AreaCard
      title={t('panel.area.identity')}
      description={t('panel.identity.description')}
    >
      <form onSubmit={save}>
        <label className={labelClass} htmlFor="name">
          {t('panel.identity.name')}
        </label>
        <input
          aria-invalid={touched.name && nameError ? true : undefined}
          className={inputClass}
          id="name"
          type="text"
          value={name}
          onBlur={() => setTouched((current) => ({ ...current, name: true }))}
          onChange={(event) => setName(event.target.value)}
        />
        {touched.name && nameError ? (
          <p className="mt-1 text-[11px] text-red-600">{nameError}</p>
        ) : null}

        <span className={`${labelClass} mt-4 block`}>
          {t('panel.privacy.phone')}
        </span>
        <PhoneField
          error={touched.phone ? phoneError : ''}
          iso={iso}
          national={national}
          onIso={setIso}
          onNational={(value) => {
            setNational(value)
            setTouched((current) => ({ ...current, phone: true }))
          }}
        />

        <label className={`${labelClass} mt-4`} htmlFor="website">
          {t('panel.privacy.website')}
        </label>
        <input
          aria-invalid={touched.website && websiteError ? true : undefined}
          className={inputClass}
          id="website"
          inputMode="url"
          placeholder={t('panel.url')}
          type="text"
          value={website}
          onBlur={() =>
            setTouched((current) => ({ ...current, website: true }))
          }
          onChange={(event) => {
            setWebsite(event.target.value)
            setTouched((current) => ({ ...current, website: true }))
          }}
        />
        {touched.website && websiteError ? (
          <p className="mt-1 text-[11px] text-red-600">{websiteError}</p>
        ) : null}

        <label className={`${labelClass} mt-4`} htmlFor="tagline">
          {t('panel.identity.tagline')}
        </label>
        <input
          aria-invalid={touched.tagline && taglineError ? true : undefined}
          className={inputClass}
          id="tagline"
          maxLength={60}
          type="text"
          value={tagline}
          onBlur={() =>
            setTouched((current) => ({ ...current, tagline: true }))
          }
          onChange={(event) => setTagline(event.target.value)}
        />
        <p className="mt-1 text-[11px] leading-relaxed text-soft">
          {t('panel.identity.taglineHelp')}
        </p>
        {touched.tagline && taglineError ? (
          <p className="mt-1 text-[11px] text-red-600">{taglineError}</p>
        ) : null}

        <label className={`${labelClass} mt-4`} htmlFor="companySize">
          {t('panel.identity.size')}
        </label>
        <select
          className={inputClass}
          id="companySize"
          value={size}
          onChange={(event) => setSize(event.target.value)}
        >
          <option value="">{t('panel.identity.sizeNone')}</option>
          <option value="1">{t('panel.identity.size1')}</option>
          <option value="2-10">{t('panel.identity.size2')}</option>
          <option value="11-50">{t('panel.identity.size11')}</option>
          <option value="51-200">{t('panel.identity.size51')}</option>
          <option value="201-1000">{t('panel.identity.size201')}</option>
          <option value="1000+">{t('panel.identity.size1000')}</option>
        </select>

        <span className={`${labelClass} mt-4 block`}>
          {t('panel.identity.brandColor')}
        </span>
        <div className="mt-1.5 flex items-start gap-2">
          <BrandColorPicker
            bannerUrl={bannerUrl}
            logoUrl={logoUrl}
            value={brandColor}
            onChange={(next) => {
              setBrandColor(next)
              setTouched((current) => ({ ...current, brandColor: true }))
            }}
          />
          <input
            aria-invalid={
              touched.brandColor && brandColorError ? true : undefined
            }
            aria-label={t('panel.identity.brandColor')}
            className={`${inputClass.replace('mt-1.5 ', '')} h-10.5 flex-1`}
            id="brandColor"
            type="text"
            value={brandColor}
            onBlur={() =>
              setTouched((current) => ({ ...current, brandColor: true }))
            }
            onChange={(event) => setBrandColor(event.target.value)}
          />
          <button
            className={`${quietButton} h-10.5 shrink-0`}
            type="button"
            onClick={() => setBrandColor('')}
          >
            {t('panel.identity.brandColorNone')}
          </button>
        </div>
        <p className="mt-1 text-[11px] leading-relaxed text-soft">
          {t('panel.identity.brandColorHelp')}
        </p>
        {touched.brandColor && brandColorError ? (
          <p className="mt-1 text-[11px] text-red-600">{brandColorError}</p>
        ) : null}

        <div
          aria-label={t('panel.identity.brandColorPreview')}
          className="mt-3"
          role="img"
        >
          <div aria-hidden="true">
            <DirectoryCardPreview
              bannerUrl={bannerUrl}
              brandColor={brandColor}
              highlights={highlights}
              logoUrl={logoUrl}
              name={name}
              sizeLabel={sizeLabel}
              tagline={tagline}
            />
          </div>
        </div>

        <label className={`${labelClass} mt-4`} htmlFor="highlights">
          {t('panel.identity.highlights')}
        </label>
        <HighlightTags
          id="highlights"
          invalid={touched.highlights && highlightsError ? true : undefined}
          value={highlightItems}
          onBlur={() =>
            setTouched((current) => ({ ...current, highlights: true }))
          }
          onChange={(next) => {
            setHighlightItems(next)
            setTouched((current) => ({ ...current, highlights: true }))
          }}
        />
        <p className="mt-1 text-[11px] leading-relaxed text-soft">
          {t('panel.identity.highlightsHelp')}
        </p>
        {touched.highlights && highlightsError ? (
          <p className="mt-1 text-[11px] text-red-600">{highlightsError}</p>
        ) : null}

        <div className="mt-4 flex items-center gap-3">
          <button className={primaryButton} disabled={!ready} type="submit">
            {saving ? (
              <Loader2 aria-hidden className="size-4 animate-spin" />
            ) : null}
            {t('panel.save')}
          </button>
          <Saved show={saved} />
        </div>
      </form>

      {company.website ? (
        <WebsiteVerification
          company={company}
          onUpdated={onUpdated}
          onFail={onFail}
        />
      ) : null}
    </AreaCard>
  )
}

function WebsiteVerification({ company, onUpdated, onFail }: AreaProps) {
  const t = useT()
  const [busy, setBusy] = useState(false)
  const [copied, setCopied] = useState(false)
  const [message, setMessage] = useState('')
  const verification = company.website_verification

  if (!verification) return null

  const check = () => {
    setBusy(true)
    setMessage('')
    verifyWebsite()
      .then((result) => {
        onUpdated(result.company)
        setMessage(
          result.verified
            ? t('panel.verifyDomain.ok')
            : (result.error ?? t('panel.verifyDomain.notFound')),
        )
      })
      .catch(onFail)
      .finally(() => setBusy(false))
  }

  const copy = () => {
    void navigator.clipboard.writeText(verification.record_value).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    })
  }

  return (
    <div className="mt-5 rounded-xl border border-sky/60 bg-mist p-3.5">
      <div className="flex items-center gap-2">
        {verification.verified ? (
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-medium text-emerald-800">
            <BadgeCheck aria-hidden className="size-3" />
            {t('panel.verifyDomain.verified')}
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-medium text-amber-800">
            <ShieldAlert aria-hidden className="size-3" />
            {t('panel.emails.unverified')}
          </span>
        )}
      </div>

      {!verification.verified ? (
        <p className="mt-2 text-[11px] leading-relaxed text-amber-900">
          {t('panel.verifyDomain.notPublic')}
        </p>
      ) : null}

      <p className="mt-2 text-[11px] leading-relaxed text-soft">
        {t('panel.verifyDomain.before')}{' '}
        <strong className="font-medium">{verification.host}</strong>
        {t('panel.verifyDomain.after')}
      </p>

      <dl className="mt-2 space-y-1.5">
        <div>
          <dt className="text-xs font-semibold text-muted">
            {t('panel.verifyDomain.name')}
          </dt>
          <dd className="font-mono text-[11px] break-all text-ink">
            {verification.record_name}
          </dd>
        </div>
        <div>
          <dt className="text-xs font-semibold text-muted">
            {t('panel.verifyDomain.value')}
          </dt>
          <dd className="flex items-start gap-2">
            <code className="min-w-0 flex-1 font-mono text-[11px] break-all text-ink">
              {verification.record_value}
            </code>
            <button
              className="shrink-0 rounded-lg border border-sky/70 p-1.5 text-muted hover:bg-surface hover:text-ink"
              type="button"
              onClick={copy}
            >
              {copied ? (
                <Check aria-hidden className="size-3.5" />
              ) : (
                <Copy aria-hidden className="size-3.5" />
              )}
            </button>
          </dd>
        </div>
      </dl>

      {message ? (
        <p className="mt-2 text-[11px] leading-relaxed text-soft">{message}</p>
      ) : null}

      <button
        className={`${quietButton} mt-3`}
        disabled={busy}
        type="button"
        onClick={check}
      >
        {busy ? (
          <Loader2 aria-hidden className="size-3.5 animate-spin" />
        ) : null}
        {t('panel.verifyDomain.check')}
      </button>
    </div>
  )
}
