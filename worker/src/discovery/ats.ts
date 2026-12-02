/**
 * Hosted applicant-tracking systems (multi-tenant). The registrable domain is
 * the vendor's, so deduping on it would keep one tenant and silently drop the
 * rest. For these hosts the page key is the tenant instead:
 *   - `subdomain`: `fnc.gupy.io`            -> key `fnc.gupy.io`
 *   - `path`:      `jobs.lever.co/acme/...` -> key `lever.co/acme`
 * A URL on the vendor with no tenant (the vendor's home, a search page) is dropped.
 * Add a vendor here when a new ATS shows up in the output.
 */
export type TenantMode = 'subdomain' | 'path'

export const ATS_HOSTS: Readonly<Record<string, TenantMode>> = {
  'gupy.io': 'subdomain',
  'bamboohr.com': 'subdomain',
  'teamtailor.com': 'subdomain',
  'recruitee.com': 'subdomain',
  'factorialhr.com': 'subdomain',
  'pandape.com': 'subdomain',
  'myworkdayjobs.com': 'subdomain',
  'personio.com': 'subdomain',
  'personio.de': 'subdomain',
  'hirehive.com': 'subdomain',
  'applytojob.com': 'subdomain',
  'zohorecruit.com': 'subdomain',
  'pinpointhq.com': 'subdomain',
  'breezy.hr': 'subdomain',
  'lever.co': 'path',
  'greenhouse.io': 'path',
  'workable.com': 'path',
  'smartrecruiters.com': 'path',
  'ashbyhq.com': 'path',
  'jobvite.com': 'path',
  'humand.co': 'path',
  'kenjo.io': 'path',
}

/** Leftmost labels that are never a tenant. */
const NON_TENANT_LABELS = new Set([
  'www',
  'jobs',
  'careers',
  'apply',
  'boards',
  'job-boards',
])

/**
 * Tenant key for a URL on an ATS host, or `null` when the URL has no tenant.
 * `registrable` is the URL's registrable domain; only call for ATS hosts.
 */
export function tenantKey(
  url: URL,
  registrable: string,
  mode: TenantMode,
): string | null {
  if (mode === 'subdomain') {
    const label = url.hostname.toLowerCase().split('.')[0] ?? ''
    if (
      !label ||
      NON_TENANT_LABELS.has(label) ||
      url.hostname.toLowerCase() === registrable
    )
      return null
    return `${label}.${registrable}`
  }
  const segment = (url.pathname.split('/')[1] ?? '').toLowerCase()
  if (!segment || !/^[a-z0-9][a-z0-9._-]*$/.test(segment)) return null
  return `${registrable}/${segment}`
}
