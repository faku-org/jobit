import { isUruguay } from '../sources/treg.ts'
import { getJson, getText, type Ctx } from './http.ts'
import { htmlToText, isoDate } from './text.ts'
import type { FoundOffer } from './types.ts'

type Row = Record<string, unknown>

const isRow = (value: unknown): value is Row =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

const rows = (value: unknown): Row[] =>
  Array.isArray(value) ? value.filter(isRow) : []

function str(row: Row, ...keys: string[]): string {
  for (const key of keys) {
    const value = row[key]
    if (typeof value === 'string' && value.trim()) return value.trim()
    if (typeof value === 'number' && Number.isFinite(value))
      return String(value)
  }
  return ''
}

const joinPlace = (...parts: unknown[]): string =>
  parts
    .filter(
      (part): part is string => typeof part === 'string' && part.trim() !== '',
    )
    .map((part) => part.trim())
    .join(', ')

const remoteOf = (value: unknown): FoundOffer['remote'] =>
  value === true ? 'remote' : null

interface Adapter {
  name: string
  /** Offers of one tenant. Throws when the API cannot be read. */
  offers: (tenant: string, ctx: Ctx) => Promise<FoundOffer[]>
}

const lever: Adapter = {
  name: 'lever',
  async offers(tenant, ctx) {
    const data = await getJson(
      ctx,
      `https://api.lever.co/v0/postings/${encodeURIComponent(tenant)}?mode=json`,
    )
    return rows(data).flatMap((row) => {
      const categories = isRow(row.categories) ? row.categories : {}
      const location = [
        str(categories, 'location'),
        ...(Array.isArray(categories.allLocations)
          ? categories.allLocations.filter((v) => typeof v === 'string')
          : []),
        str(row, 'country'),
      ].join(' | ')
      const url = str(row, 'hostedUrl', 'applyUrl')
      const title = str(row, 'text')
      if (!url || !title) return []
      return [
        {
          id: str(row, 'id') || url,
          title,
          company: null,
          location,
          url,
          date: isoDate(row.createdAt),
          description:
            str(row, 'descriptionPlain') || htmlToText(str(row, 'description')),
          area: str(categories, 'team', 'department') || null,
          remote: str(row, 'workplaceType') === 'remote' ? 'remote' : null,
        },
      ]
    })
  },
}

const greenhouse: Adapter = {
  name: 'greenhouse',
  async offers(tenant, ctx) {
    const data = await getJson(
      ctx,
      `https://boards-api.greenhouse.io/v1/boards/${encodeURIComponent(tenant)}/jobs?content=true`,
    )
    return rows(isRow(data) ? data.jobs : null).flatMap((row) => {
      const url = str(row, 'absolute_url')
      const title = str(row, 'title')
      if (!url || !title) return []
      const departments = rows(row.departments)
      return [
        {
          id: str(row, 'id') || url,
          title,
          company: str(row, 'company_name') || null,
          location: isRow(row.location) ? str(row.location, 'name') : '',
          url,
          date: isoDate(row.first_published) ?? isoDate(row.updated_at),
          description: htmlToText(str(row, 'content')),
          area: departments[0] ? str(departments[0], 'name') || null : null,
          remote: null,
        },
      ]
    })
  },
}

const workable: Adapter = {
  name: 'workable',
  async offers(tenant, ctx) {
    const data = await getJson(
      ctx,
      `https://apply.workable.com/api/v1/widget/accounts/${encodeURIComponent(tenant)}?details=true`,
    )
    const company = isRow(data) ? str(data, 'name') : ''
    return rows(isRow(data) ? data.jobs : null).flatMap((row) => {
      const url = str(row, 'url', 'application_url')
      const title = str(row, 'title')
      if (!url || !title) return []
      return [
        {
          id: str(row, 'shortcode', 'id') || url,
          title,
          company: company || null,
          location: joinPlace(row.city, row.state, row.country),
          url,
          date: isoDate(row.published_on) ?? isoDate(row.created_at),
          description: htmlToText(str(row, 'description')),
          area: str(row, 'department') || null,
          remote: remoteOf(row.telecommuting),
        },
      ]
    })
  },
}

const ashby: Adapter = {
  name: 'ashby',
  async offers(tenant, ctx) {
    const data = await getJson(
      ctx,
      `https://api.ashbyhq.com/posting-api/job-board/${encodeURIComponent(tenant)}`,
    )
    return rows(isRow(data) ? data.jobs : null).flatMap((row) => {
      const url = str(row, 'jobUrl', 'applyUrl')
      const title = str(row, 'title')
      if (!url || !title) return []
      return [
        {
          id: str(row, 'id') || url,
          title,
          company: null,
          location: str(row, 'location'),
          url,
          date: isoDate(row.publishedAt),
          description:
            str(row, 'descriptionPlain') ||
            htmlToText(str(row, 'descriptionHtml')),
          area: str(row, 'department', 'team') || null,
          remote: remoteOf(row.isRemote),
        },
      ]
    })
  },
}

const recruitee: Adapter = {
  name: 'recruitee',
  async offers(tenant, ctx) {
    const data = await getJson(
      ctx,
      `https://${encodeURIComponent(tenant)}.recruitee.com/api/offers/`,
    )
    return rows(isRow(data) ? data.offers : null).flatMap((row) => {
      const url = str(row, 'careers_url', 'careers_apply_url')
      const title = str(row, 'title')
      if (!url || !title) return []
      if (str(row, 'status') && str(row, 'status') !== 'published') return []
      const places = rows(row.locations).map((place) =>
        joinPlace(place.city, place.state, place.country),
      )
      return [
        {
          id: str(row, 'id', 'guid') || url,
          title,
          company: str(row, 'company_name') || null,
          location: places.length
            ? places.join(' | ')
            : joinPlace(row.city, row.state_name, row.country),
          url,
          date: isoDate(row.published_at) ?? isoDate(row.created_at),
          description: [
            htmlToText(str(row, 'description')),
            htmlToText(str(row, 'requirements')),
          ]
            .filter(Boolean)
            .join('\n\n'),
          area: str(row, 'department') || null,
          remote: remoteOf(row.remote),
        },
      ]
    })
  },
}

const MAX_DETAIL_REQUESTS = 40

const bamboohr: Adapter = {
  name: 'bamboohr',
  async offers(tenant, ctx) {
    const base = `https://${encodeURIComponent(tenant)}.bamboohr.com/careers`
    const data = await getJson(ctx, `${base}/list`)
    const list = rows(isRow(data) ? data.result : null)
    const found: FoundOffer[] = []
    for (const [index, row] of list.entries()) {
      const id = str(row, 'id')
      const title = str(row, 'jobOpeningName')
      if (!id || !title) continue
      const place = isRow(row.location) ? row.location : {}
      let description = ''
      let date: string | null = null
      if (index < MAX_DETAIL_REQUESTS) {
        try {
          const detail = await getJson(
            ctx,
            `${base}/${encodeURIComponent(id)}/detail`,
          )
          const opening =
            isRow(detail) &&
            isRow(detail.result) &&
            isRow(detail.result.jobOpening)
              ? detail.result.jobOpening
              : {}
          description = htmlToText(str(opening, 'description'))
          date = isoDate(opening.datePosted)
        } catch {
          // the listing alone is still a valid offer
        }
      }
      found.push({
        id,
        title,
        company: null,
        location: joinPlace(place.city, place.state),
        url: `${base}/${encodeURIComponent(id)}`,
        date,
        description,
        area: str(row, 'departmentLabel') || null,
        remote: remoteOf(row.isRemote),
      })
    }
    return found
  },
}

const smartrecruiters: Adapter = {
  name: 'smartrecruiters',
  async offers(tenant, ctx) {
    const data = await getJson(
      ctx,
      `https://api.smartrecruiters.com/v1/companies/${encodeURIComponent(tenant)}/postings?limit=100`,
    )
    return rows(isRow(data) ? data.content : null).flatMap((row) => {
      const id = str(row, 'id')
      const title = str(row, 'name')
      if (!id || !title) return []
      const place = isRow(row.location) ? row.location : {}
      const department = isRow(row.department)
        ? str(row.department, 'label')
        : ''
      return [
        {
          id,
          title,
          company: isRow(row.company) ? str(row.company, 'name') || null : null,
          location: joinPlace(place.city, place.region, place.country),
          url: `https://jobs.smartrecruiters.com/${encodeURIComponent(tenant)}/${encodeURIComponent(id)}`,
          date: isoDate(row.releasedDate),
          description: '',
          area: department || null,
          remote: remoteOf(place.remote),
        },
      ]
    })
  },
}

/**
 * Gupy renders the openings server-side into __NEXT_DATA__ (`pageProps.jobs`).
 * Only the empty case was seen live (FNC had no openings), so the field names
 * follow Gupy's public job schema and are read defensively.
 */
const gupy: Adapter = {
  name: 'gupy',
  async offers(tenant, ctx) {
    const html = await getText(
      ctx,
      `https://${encodeURIComponent(tenant)}.gupy.io/`,
    )
    const match = html.match(
      /<script id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/,
    )
    if (!match?.[1]) throw new Error('gupy: no __NEXT_DATA__')
    const props = JSON.parse(match[1]) as { props?: { pageProps?: Row } }
    const pageProps = props.props?.pageProps ?? {}
    const career = isRow(pageProps.careerPage) ? pageProps.careerPage : {}
    return rows(pageProps.jobs).flatMap((row) => {
      const id = str(row, 'id')
      const title = str(row, 'name', 'title')
      if (!id || !title) return []
      return [
        {
          id,
          title,
          company: str(row, 'careerPageName') || str(career, 'name') || null,
          location: joinPlace(row.city, row.state, row.country),
          url: str(row, 'jobUrl') || `https://${tenant}.gupy.io/jobs/${id}`,
          date: isoDate(row.publishedDate),
          description: htmlToText(str(row, 'description')),
          area: str(row, 'department') || null,
          remote:
            row.isRemoteWork === true || str(row, 'workplaceType') === 'remote'
              ? 'remote'
              : null,
        },
      ]
    })
  },
}

/** Vendor registrable domain -> adapter. Vendors without one fall to the generic path. */
const ADAPTERS: Record<string, Adapter> = {
  'lever.co': lever,
  'greenhouse.io': greenhouse,
  'workable.com': workable,
  'ashbyhq.com': ashby,
  'recruitee.com': recruitee,
  'bamboohr.com': bamboohr,
  'smartrecruiters.com': smartrecruiters,
  'gupy.io': gupy,
}

/** Splits a page key (`fnc.gupy.io`, `lever.co/acme`) into vendor and tenant. */
export function parseTenantKey(
  key: string,
): { vendor: string; tenant: string } | null {
  if (key.includes('/')) {
    const [vendor, tenant] = key.split('/')
    return vendor && tenant ? { vendor, tenant } : null
  }
  const [tenant, ...rest] = key.split('.')
  return tenant && rest.length >= 1 ? { vendor: rest.join('.'), tenant } : null
}

export function adapterFor(
  key: string,
): { adapter: Adapter; tenant: string } | null {
  const parsed = parseTenantKey(key)
  const adapter = parsed ? ADAPTERS[parsed.vendor] : undefined
  return parsed && adapter ? { adapter, tenant: parsed.tenant } : null
}

/** Offers of an ATS tenant, limited to Uruguay (global boards list every office). */
export async function fetchAtsOffers(
  key: string,
  ctx: Ctx,
): Promise<{ strategy: string; offers: FoundOffer[] } | null> {
  const match = adapterFor(key)
  if (!match) return null
  const all = await match.adapter.offers(match.tenant, ctx)
  return {
    strategy: `ats:${match.adapter.name}`,
    offers: all.filter((offer) => isUruguay(offer.location)),
  }
}
