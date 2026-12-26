import { departmentOf } from '@jobit/worker/departments'
import { type Role, roleOf } from '@jobit/worker/roles'
import {
  type SalarySummary,
  monthlyPayOf,
  summarize,
} from '@jobit/worker/salary'
import { skillsOf } from '@jobit/worker/skills'
import type { Job, JobType, Level, WorkMode } from './types.ts'

const DAY_MS = 86_400_000

/** Se reexportan: el resto de la API los importa desde acá. */
export { type SalarySummary, monthlyPayOf, summarize }

export interface RoleStat {
  slug: string
  label: string
  count: number
  /** The rubro most of these offers sit in, for context. */
  category: string
  categoryLabel: string
  noExperience: number
  salary: SalarySummary | null
}

export interface CategoryStat {
  value: string
  label: string
  count: number
  noExperience: number
  salary: SalarySummary | null
}

export interface DepartmentStat {
  value: string
  count: number
  salary: SalarySummary | null
}

export interface Breakdown {
  value: string
  count: number
}

export interface SkillStat {
  slug: string
  label: string
  count: number
  salary: SalarySummary | null
}

/**
 * What the whole board looks like right now, with no reference to any person:
 * this is the one screen in the app that is about the market and not about you.
 */
export interface MarketReport {
  count: number
  scraped_at: string
  /** Offers posted in the last 7 and 30 days, to say how fresh the board is. */
  fresh7: number
  fresh30: number
  noExperience: number
  /** Offers that publish a credible salary, out of the total. */
  withSalary: number
  salary: SalarySummary | null
  sources: Breakdown[]
  roles: RoleStat[]
  categories: CategoryStat[]
  departments: DepartmentStat[]
  skills: SkillStat[]
  levels: Breakdown[]
  modes: Breakdown[]
  jobTypes: Breakdown[]
  /** Rubros where the most offers ask for no experience, as a share. */
  entryFriendly: {
    value: string
    label: string
    count: number
    share: number
  }[]
}

function tally<T extends string>(
  jobs: Job[],
  pick: (job: Job) => T | null,
): Breakdown[] {
  const counts = new Map<string, number>()
  for (const job of jobs) {
    const value = pick(job)
    if (value !== null) counts.set(value, (counts.get(value) ?? 0) + 1)
  }
  return [...counts.entries()]
    .map(([value, count]) => ({ value, count }))
    .sort((a, b) => b.count - a.count)
}

/** Groups jobs by a key, keeping the order the groups first appeared in. */
function groupBy<K>(jobs: Job[], key: (job: Job) => K | null): Map<K, Job[]> {
  const groups = new Map<K, Job[]>()
  for (const job of jobs) {
    const value = key(job)
    if (value === null) continue
    const bucket = groups.get(value)
    if (bucket) bucket.push(job)
    else groups.set(value, [job])
  }
  return groups
}

function salaryOf(jobs: Job[]): SalarySummary | null {
  const values: number[] = []
  for (const job of jobs) {
    const pay = monthlyPayOf(job)
    if (pay !== null) values.push(pay)
  }
  return summarize(values)
}

const countNoExperience = (jobs: Job[]): number =>
  jobs.filter((job) => job.no_experience).length

/** The rubro most of a role's offers sit in, so a puesto can be placed. */
function dominantCategory(jobs: Job[]): { value: string; label: string } {
  const counts = new Map<string, { label: string; count: number }>()
  for (const job of jobs) {
    const entry = counts.get(job.category)
    if (entry) entry.count++
    else counts.set(job.category, { label: job.category_label, count: 1 })
  }
  const best = [...counts.entries()].sort((a, b) => b[1].count - a[1].count)[0]
  return best
    ? { value: best[0], label: best[1].label }
    : { value: '', label: 'Sin rubro' }
}

function roleStats(jobs: Job[]): RoleStat[] {
  const groups = groupBy<Role>(jobs, (job) => roleOf(job.title))

  return [...groups.entries()]
    .map(([role, group]) => {
      const category = dominantCategory(group)
      return {
        slug: role.slug,
        label: role.label,
        count: group.length,
        category: category.value,
        categoryLabel: category.label,
        noExperience: countNoExperience(group),
        salary: salaryOf(group),
      }
    })
    .sort((a, b) => b.count - a.count)
}

function categoryStats(jobs: Job[]): CategoryStat[] {
  const groups = groupBy(jobs, (job) => job.category || null)

  return [...groups.entries()]
    .map(([value, group]) => ({
      value,
      label: group[0]?.category_label ?? value,
      count: group.length,
      noExperience: countNoExperience(group),
      salary: salaryOf(group),
    }))
    .sort((a, b) => b.count - a.count)
}

function departmentStats(jobs: Job[]): DepartmentStat[] {
  const groups = groupBy(jobs, (job) =>
    departmentOf(job.department ?? undefined),
  )

  return [...groups.entries()]
    .map(([value, group]) => ({
      value,
      count: group.length,
      salary: salaryOf(group),
    }))
    .sort((a, b) => b.count - a.count)
}

/** Una habilidad mencionada en una sola oferta es anécdota, no demanda. */
const MIN_SKILL_OFFERS = 5

/**
 * Las habilidades que más se piden. Se mira título, descripción y requisitos:
 * una empresa puede nombrar "Excel" en cualquiera de los tres, y todas cuentan.
 */
function skillStats(jobs: Job[]): SkillStat[] {
  const groups = new Map<string, { label: string; jobs: Job[] }>()

  for (const job of jobs) {
    const text = `${job.title} ${job.description} ${job.requirements ?? ''}`
    for (const skill of skillsOf(text)) {
      const entry = groups.get(skill.slug)
      if (entry) entry.jobs.push(job)
      else groups.set(skill.slug, { label: skill.label, jobs: [job] })
    }
  }

  return [...groups.entries()]
    .map(([slug, entry]) => ({
      slug,
      label: entry.label,
      count: entry.jobs.length,
      salary: salaryOf(entry.jobs),
    }))
    .filter((entry) => entry.count >= MIN_SKILL_OFFERS)
    .sort((a, b) => b.count - a.count)
}

/**
 * Where somebody with no experience actually has a chance: rubros ranked by
 * the share of their offers that ask for none, not by how many they publish.
 * A rubro with three such offers out of four is more useful to know about than
 * one with forty out of a thousand.
 */
function entryFriendly(
  categories: CategoryStat[],
): MarketReport['entryFriendly'] {
  const MIN_OFFERS = 20

  return categories
    .filter((entry) => entry.count >= MIN_OFFERS && entry.noExperience > 0)
    .map((entry) => ({
      value: entry.value,
      label: entry.label,
      count: entry.noExperience,
      share: entry.noExperience / entry.count,
    }))
    .sort((a, b) => b.share - a.share)
}

const isNewerThan = (job: Job, days: number, now: number): boolean => {
  const posted = Date.parse(job.date_posted)
  return !Number.isNaN(posted) && now - posted <= days * DAY_MS
}

/**
 * Las ofertas de un rubro (por slug). Sin rubro, o con uno vacío, es el tablero
 * entero: así la vista de Mercado puede filtrar todo a la vez con el mismo informe.
 */
export function jobsOfCategory(jobs: Job[], category?: string): Job[] {
  if (!category) return jobs
  return jobs.filter((job) => job.category === category)
}

export interface MarketScope {
  category?: string | undefined
  department?: string | undefined
}

/**
 * Las ofertas de un rubro, de un departamento o de los dos cruzados. Un
 * departamento que no existe no trae ninguna: devolver el tablero entero haría
 * pasar los números de todo el país por los de un lugar.
 */
export function jobsInScope(
  jobs: Job[],
  { category, department }: MarketScope,
): Job[] {
  const inCategory = jobsOfCategory(jobs, category)
  if (!department) return inCategory
  const place = departmentOf(department)
  if (place === null) return []
  return inCategory.filter(
    (job) => departmentOf(job.department ?? undefined) === place,
  )
}

export function buildMarketReport(
  jobs: Job[],
  scrapedAt: string,
  now: number = Date.now(),
): MarketReport {
  const categories = categoryStats(jobs)

  return {
    count: jobs.length,
    scraped_at: scrapedAt,
    fresh7: jobs.filter((job) => isNewerThan(job, 7, now)).length,
    fresh30: jobs.filter((job) => isNewerThan(job, 30, now)).length,
    noExperience: countNoExperience(jobs),
    withSalary: jobs.filter((job) => monthlyPayOf(job) !== null).length,
    salary: salaryOf(jobs),
    sources: tally(jobs, (job) => job.source || null),
    roles: roleStats(jobs),
    categories,
    departments: departmentStats(jobs),
    skills: skillStats(jobs),
    levels: tally<Level>(jobs, (job) => job.level),
    modes: tally<WorkMode>(jobs, (job) => job.remote ?? 'onsite'),
    jobTypes: tally<JobType>(jobs, (job) => job.job_type),
    entryFriendly: entryFriendly(categories),
  }
}
