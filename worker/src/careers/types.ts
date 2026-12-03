import type { Remote } from '../types.ts'

/** One offer as read from a company's own site, before it becomes a JobStub. */
export interface RawOffer {
  /** Stable within the page: the ATS id, the JSON-LD identifier or a URL hash. */
  id: string
  title: string
  company: string | null
  /** Free text; the Uruguay filter and the departamento both read it. */
  location: string
  url: string
  /** Publication date as the site states it, ISO. Null when it does not say. */
  date: string | null
  /** First run that saw the offer: stands in for the date when the site has none. */
  first_seen: string
  description: string
  area: string | null
  remote: Remote | null
}

/** Offer before the orchestrator stamps first_seen. */
export type FoundOffer = Omit<RawOffer, 'first_seen'>

/**
 * ok            offers found
 * no-offers     page read fine and it has no open positions
 * unstructured  static page without JSON-LD; needs Firecrawl to extract
 * needs-render  JS-rendered page; needs Firecrawl to render it
 * blocked-robots robots.txt disallows the path
 * error         network/HTTP/parse failure (retried next run)
 */
export type PageStatus =
  | 'ok'
  | 'no-offers'
  | 'unstructured'
  | 'needs-render'
  | 'blocked-robots'
  | 'error'

export interface PageState {
  key: string
  url: string
  company: string
  checked_at: string
  status: PageStatus
  /** `ats:lever`, `jsonld`, `firecrawl`, ... */
  strategy: string | null
  error: string | null
  /** Consecutive failed runs; offers survive until maxFailures is reached. */
  failures: number
  offers: RawOffer[]
}

export interface StateFile {
  updated_at: string
  pages: Record<string, PageState>
}

export interface PageOutcome {
  status: PageStatus
  strategy: string | null
  offers: FoundOffer[]
  error: string | null
}
