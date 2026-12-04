import { htmlToText, isoDate, shortHash } from './text.ts'
import type { FoundOffer } from './types.ts'

type Json = Record<string, unknown>

const isObj = (value: unknown): value is Json =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

const asText = (value: unknown): string =>
  typeof value === 'string'
    ? value.trim()
    : typeof value === 'number'
      ? String(value)
      : ''

/** Every JSON-LD node on the page, with @graph and arrays flattened. */
export function jsonLdNodes(html: string): Json[] {
  const nodes: Json[] = []
  const visit = (value: unknown): void => {
    if (Array.isArray(value)) return value.forEach(visit)
    if (!isObj(value)) return
    nodes.push(value)
    if (value['@graph']) visit(value['@graph'])
  }
  const pattern =
    /<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi
  for (const match of html.matchAll(pattern)) {
    try {
      visit(JSON.parse((match[1] ?? '').trim()))
    } catch {
      // a broken block must not hide the valid ones
    }
  }
  return nodes
}

const isJobPosting = (node: Json): boolean => {
  const type = node['@type']
  return Array.isArray(type)
    ? type.includes('JobPosting')
    : type === 'JobPosting'
}

function placeText(value: unknown): string {
  if (Array.isArray(value))
    return value.map(placeText).filter(Boolean).join(' | ')
  if (!isObj(value)) return asText(value)
  const address = isObj(value.address) ? value.address : value
  return [
    address.addressLocality,
    address.addressRegion,
    address.addressCountry,
  ]
    .map((part) => (isObj(part) ? asText(part.name) : asText(part)))
    .filter(Boolean)
    .join(', ')
}

/** schema.org JobPosting nodes to offers. Expired postings (validThrough) are dropped. */
export function extractJsonLd(
  html: string,
  pageUrl: string,
  now: Date,
): FoundOffer[] {
  const offers: FoundOffer[] = []
  for (const node of jsonLdNodes(html).filter(isJobPosting)) {
    const title = asText(node.title) || asText(node.name)
    if (!title) continue
    const until = isoDate(node.validThrough)
    if (until && new Date(until) < now) continue

    const org = isObj(node.hiringOrganization)
      ? asText(node.hiringOrganization.name)
      : ''
    const identifier = isObj(node.identifier)
      ? asText(node.identifier.value)
      : asText(node.identifier)
    const url = asText(node.url) || pageUrl
    const location = placeText(node.jobLocation)
    offers.push({
      id: identifier || shortHash(`${url}|${title}|${location}`),
      title,
      company: org || null,
      location,
      url,
      date: isoDate(node.datePosted),
      description: htmlToText(asText(node.description)),
      area: asText(node.occupationalCategory) || asText(node.industry) || null,
      remote:
        asText(node.jobLocationType).toUpperCase() === 'TELECOMMUTE'
          ? 'remote'
          : null,
    })
  }
  return offers
}

/** Visible text length once scripts, styles and tags are gone. */
export function visibleTextLength(html: string): number {
  return htmlToText(html.replace(/<head[\s\S]*?<\/head>/i, '')).length
}

/**
 * True when the HTML is a JS shell: an app mount point and almost no text.
 * Such a page has its offers only after rendering, so plain fetch cannot see them.
 */
export function looksJsRendered(html: string): boolean {
  const shell =
    /<div[^>]+id=["'](root|app|__next|__nuxt)["']/i.test(html) ||
    /<app-root|ng-version|data-reactroot|<noscript>[^<]*(enable|habilit|activ)[^<]*javascript/i.test(
      html,
    )
  return shell && visibleTextLength(html) < 800
}
