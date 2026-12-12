import { JOB_TYPE_KEY, isNotYetOpen, relativeDate } from './format.ts'
import { type Locale, type MessageKey, translate } from './i18n.ts'
import type { Job } from './types.ts'

const DAY_MS = 86_400_000
const MAX_TIPS = 5
const MIN_TIPS = 3

/** Used only to round out an offer that says little about itself. */
const GENERIC_TIPS: MessageKey[] = ['tips.generic.pdf', 'tips.generic.why']

const daysSince = (iso: string, now: number): number | null => {
  const posted = Date.parse(iso)
  return Number.isNaN(posted) ? null : Math.floor((now - posted) / DAY_MS)
}

/**
 * Advice for this offer in particular, in priority order and capped, so the
 * modal never turns into a wall of generic career tips.
 */
export function applyTips(
  job: Job,
  locale: Locale = 'es',
  now: number = Date.now(),
): string[] {
  const tips: string[] = []
  const age = daysSince(job.date_posted, now)

  if (job.no_experience) {
    tips.push(translate(locale, 'tips.noExperience'))
  } else if (job.experience_years_min !== null) {
    const years = job.experience_years_min
    tips.push(
      years === 1
        ? translate(locale, 'tips.experience.one')
        : translate(locale, 'tips.experience.other', { n: years }),
    )
  }

  if (job.requirements) tips.push(translate(locale, 'tips.requirements'))

  /* Un llamado que todavía no abrió no es "recién publicado": su fecha es
     la apertura futura, y decir que te postules hoy sería mentira. */
  if (age !== null && age <= 2 && !isNotYetOpen(job.opens_at, now)) {
    tips.push(translate(locale, 'tips.fresh'))
  } else if (age !== null && age >= 21) {
    tips.push(
      translate(locale, 'tips.old', {
        when: relativeDate(job.date_posted, locale, now),
      }),
    )
  }

  if (job.remote) {
    tips.push(
      translate(
        locale,
        job.remote === 'remote' ? 'tips.remote' : 'tips.hybrid',
      ),
    )
  }

  if (job.schedule) {
    tips.push(translate(locale, 'tips.schedule', { schedule: job.schedule }))
  }

  if (job.salary) {
    tips.push(translate(locale, 'tips.salary'))
  } else if (job.job_type) {
    tips.push(
      translate(locale, 'tips.noSalary', {
        jobType: translate(locale, JOB_TYPE_KEY[job.job_type]).toLowerCase(),
      }),
    )
  }

  if (job.vacancies !== null && job.vacancies > 1) {
    tips.push(translate(locale, 'tips.vacancies', { n: job.vacancies }))
  }

  if (job.duplicates.length > 0) tips.push(translate(locale, 'tips.duplicates'))

  if (!job.company) tips.push(translate(locale, 'tips.noCompany'))

  for (const tip of GENERIC_TIPS) {
    if (tips.length >= MIN_TIPS) break
    tips.push(translate(locale, tip))
  }

  return tips.slice(0, MAX_TIPS)
}
