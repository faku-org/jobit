import { useT } from '../../hooks/useLocale.ts'
import {
  Check,
  Code2,
  Loader2,
  Plus,
  TriangleAlert,
  X,
} from '../../lib/icons.tsx'
import { type FormEvent, useState } from 'react'
import {
  type CustomFeed,
  type FeedError,
  type FeedResult,
  MAX_FEEDS,
  isFeedUrl,
  newFeedId,
} from '../../lib/feed.ts'
import type { MessageKey } from '../../lib/i18n.ts'

const ERROR_KEY: Record<FeedError, MessageKey> = {
  url: 'profile.sources.error.url',
  http: 'profile.sources.error.http',
  shape: 'profile.sources.error.shape',
  empty: 'profile.sources.error.empty',
  timeout: 'profile.sources.error.timeout',
  network: 'profile.sources.error.network',
}

interface CustomSourcesProps {
  feeds: CustomFeed[]
  /** What each enabled feed answered on the last read. */
  results: FeedResult[]
  loading: boolean
  onChange: (feeds: CustomFeed[]) => void
}

const inputClass =
  'w-full rounded-lg border border-onpanel/20 bg-onpanel/5 px-2.5 py-1.5 text-xs text-onpanel transition-colors placeholder:text-onpanel-faint focus:border-sky'

const EXAMPLE = `{
  "jobs": [
    {
      "title": "Backend developer",
      "apply_url": "https://…",
      "company": "Distribuidora del Sur",
      "department": "Montevideo",
      "category": "tecnologia",
      "date_posted": "2026-09-01",
      "remote": "remote",
      "level": "mid",
      "salary": { "min": 90000, "currency": "UYU" },
      "description": "…"
    }
  ]
}`

/**
 * The bundled boards are scraped by the worker, so adding one is a code
 * change. This is the way out for somebody who can publish a feed themselves:
 * a URL returning the app's own job shape, read straight from the browser and
 * shown in its own group so its provenance is never in doubt.
 */
export function CustomSources({
  feeds,
  results,
  loading,
  onChange,
}: CustomSourcesProps) {
  const t = useT()
  const [url, setUrl] = useState('')
  const [label, setLabel] = useState('')

  const full = feeds.length >= MAX_FEEDS
  const valid = isFeedUrl(url.trim())

  const add = (event: FormEvent) => {
    event.preventDefault()
    if (!valid || full) return
    const trimmed = url.trim()
    if (feeds.some((feed) => feed.url === trimmed)) return

    onChange([
      ...feeds,
      {
        id: newFeedId(),
        url: trimmed,
        label: label.trim().slice(0, 40) || new URL(trimmed).hostname,
        enabled: true,
      },
    ])
    setUrl('')
    setLabel('')
  }

  const update = (id: string, patch: Partial<CustomFeed>) =>
    onChange(
      feeds.map((feed) => (feed.id === id ? { ...feed, ...patch } : feed)),
    )

  const resultOf = (id: string) =>
    results.find((result) => result.feedId === id)

  return (
    <div>
      <p className="inline-flex items-center gap-1.5 text-sm font-semibold text-onpanel">
        <Code2 aria-hidden className="size-3" />
        {t('profile.sources.title')}
        {feeds.length > 0 ? (
          <span className="tabular-nums">({feeds.length})</span>
        ) : null}
      </p>

      <p className="mt-2 text-caption leading-relaxed text-onpanel-muted">
        {t('profile.sources.hintBefore')}{' '}
        <code className="text-onpanel/70">jobs</code>
        {t('profile.sources.hintAfter')}
      </p>

      {feeds.length > 0 ? (
        <ul className="mt-3 space-y-2">
          {feeds.map((feed) => {
            const result = resultOf(feed.id)
            return (
              <li
                key={feed.id}
                className="rounded-xl bg-onpanel-wash px-2.5 py-2"
              >
                <div className="flex items-center gap-2">
                  <input
                    aria-label={t('profile.sources.use', { label: feed.label })}
                    checked={feed.enabled}
                    className="size-3.5 shrink-0 accent-sky"
                    type="checkbox"
                    onChange={(event) =>
                      update(feed.id, { enabled: event.target.checked })
                    }
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-medium text-onpanel">
                      {feed.label}
                    </p>
                    <p className="truncate text-caption text-onpanel-faint">
                      {feed.url}
                    </p>
                  </div>
                  <button
                    aria-label={t('profile.sources.remove', {
                      label: feed.label,
                    })}
                    className="shrink-0 rounded-lg p-1 text-onpanel-muted transition-colors hover:bg-onpanel/15 hover:text-onpanel"
                    type="button"
                    onClick={() =>
                      onChange(feeds.filter((item) => item.id !== feed.id))
                    }
                  >
                    <X aria-hidden className="size-3.5" />
                  </button>
                </div>

                {feed.enabled ? (
                  <p className="mt-1.5 flex items-center gap-1.5 pl-5.5 text-caption">
                    {loading && !result ? (
                      <>
                        <Loader2
                          aria-hidden
                          className="size-3 animate-spin text-onpanel-muted"
                        />
                        <span className="text-onpanel-muted">
                          {t('profile.sources.loading')}
                        </span>
                      </>
                    ) : result?.error ? (
                      <>
                        <TriangleAlert
                          aria-hidden
                          className="size-3 shrink-0 text-sky"
                        />
                        <span className="text-onpanel/70">
                          {t(ERROR_KEY[result.error as FeedError], {
                            status: result.status ?? '',
                          })}
                        </span>
                      </>
                    ) : result ? (
                      <>
                        <Check
                          aria-hidden
                          className="size-3 shrink-0 text-sky"
                        />
                        <span className="text-onpanel/60 tabular-nums">
                          {t('profile.sources.count', {
                            n: result.jobs.length,
                          })}
                        </span>
                      </>
                    ) : null}
                  </p>
                ) : null}
              </li>
            )
          })}
        </ul>
      ) : null}

      {full ? (
        <p className="mt-3 text-caption text-onpanel-faint">
          {t('profile.sources.full', { max: MAX_FEEDS })}
        </p>
      ) : (
        <form className="mt-3 space-y-1.5" onSubmit={add}>
          <input
            aria-label={t('profile.sources.urlLabel')}
            className={inputClass}
            placeholder={t('profile.sources.urlPlaceholder')}
            type="url"
            value={url}
            onChange={(event) => setUrl(event.target.value)}
          />
          <div className="flex gap-1.5">
            <input
              aria-label={t('profile.sources.nameLabel')}
              className={inputClass}
              maxLength={40}
              placeholder={t('profile.sources.namePlaceholder')}
              type="text"
              value={label}
              onChange={(event) => setLabel(event.target.value)}
            />
            <button
              className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-onpanel-wash px-2.5 text-xs font-medium text-onpanel/80 transition-colors hover:bg-onpanel/20 hover:text-onpanel disabled:opacity-40"
              disabled={!valid}
              type="submit"
            >
              <Plus aria-hidden className="size-3.5" />
              {t('profile.sources.add')}
            </button>
          </div>
        </form>
      )}

      <details className="mt-3">
        <summary className="cursor-pointer text-caption font-medium text-onpanel-muted transition-colors hover:text-onpanel">
          {t('profile.sources.formatToggle')}
        </summary>
        <pre className="mt-2 overflow-x-auto rounded-lg bg-onpanel-wash p-2.5 text-caption leading-relaxed text-onpanel/75">
          {EXAMPLE}
        </pre>
        <p className="mt-1.5 text-caption leading-relaxed text-onpanel-faint">
          {t('profile.sources.formatOnly')} <code>title</code>{' '}
          {t('profile.sources.formatAnd')} <code>apply_url</code>{' '}
          {t('profile.sources.formatRequired')} <code>category</code>{' '}
          {t('profile.sources.formatCategory')} <code>level</code>{' '}
          {t('profile.sources.formatLevel')} <code>remote</code>{' '}
          {t('profile.sources.formatRemote')} <code>job_type</code>{' '}
          {t('profile.sources.formatJobType')}
        </p>
      </details>
    </div>
  )
}
