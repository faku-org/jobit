import type { Job } from './types.ts'

const normalize = (value: string): string =>
  value
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()

/** "FNC S.A." and "FNC" are one employer: legal suffixes do not tell them apart. */
const LEGAL_SUFFIX =
  /\b(s a|sa|s r l|srl|s a s|sas|ltda|limitada|uruguay|uy)\b/g

const companyKey = (company: string | null): string =>
  normalize(company ?? '')
    .replace(LEGAL_SUFFIX, ' ')
    .replace(/\s+/g, ' ')
    .trim()

/** Same role, same employer, same place: one card, several apply links.
 *
 * Without a published employer there is no evidence the offers are the same,
 * and the merge would hide different postings behind one card: Empleo.com.uy
 * lists five different "Recepcionista" offers in Montevideo and signs none of
 * them. The apply URL keeps those apart; two cards for one offer is the cheaper
 * mistake. */
const fingerprint = (job: Job): string => {
  const company = companyKey(job.company)

  return [
    normalize(job.title),
    company,
    normalize(job.city ?? job.department ?? ''),
    company ? '' : job.apply_url,
  ].join('|')
}

/**
 * Collapses reposts and cross-postings. The offer with the richest description
 * wins; the rest survive as duplicate apply links on the winner.
 */
export function dedupe(jobs: Job[]): Job[] {
  const groups = new Map<string, Job[]>()

  for (const job of jobs) {
    const key = fingerprint(job)
    const group = groups.get(key)
    if (group) group.push(job)
    else groups.set(key, [job])
  }

  const merged: Job[] = []

  for (const group of groups.values()) {
    const [primary, ...rest] = [...group].sort(
      (a, b) =>
        b.description.length - a.description.length ||
        b.date_posted.localeCompare(a.date_posted),
    )
    if (!primary) continue

    /* El ganador manda, pero no se pierde lo que solo traía otro duplicado:
       el primer valor no vacío del grupo (sin mutar las ofertas). */
    const groupJobs = [primary, ...rest]
    const firstValue = <K extends keyof Job>(key: K): Job[K] | undefined =>
      groupJobs.find((job) => job[key])?.[key]
    const emailOwner = groupJobs.find((job) => job.contact_email)
    const questions = groupJobs.find(
      (job) => job.source_questions && job.source_questions.length > 0,
    )

    merged.push({
      ...primary,
      ...(firstValue('company_url')
        ? { company_url: firstValue('company_url') }
        : {}),
      ...(firstValue('company_logo_url')
        ? { company_logo_url: firstValue('company_logo_url') }
        : {}),
      ...(firstValue('apply_mode')
        ? { apply_mode: firstValue('apply_mode') }
        : {}),
      ...(firstValue('external_apply_url')
        ? { external_apply_url: firstValue('external_apply_url') }
        : {}),
      ...(questions?.source_questions
        ? { source_questions: questions.source_questions }
        : {}),
      ...(emailOwner?.contact_email
        ? {
            contact_email: emailOwner.contact_email,
            contact_email_source: emailOwner.contact_email_source ?? null,
          }
        : {}),
      duplicates: rest.map((job) => ({
        source: job.source,
        apply_url: job.apply_url,
      })),
    })
  }

  return merged
}
