import {
  Bookmark,
  Building2,
  EyeOff,
  Landmark,
  Sparkles,
  Target,
  X,
} from 'lucide-react'
import { m } from 'motion/react'
import { type Translate, useT } from '../../hooks/useLocale.ts'
import { JOB_TYPE_KEY, LEVEL_KEY, WORK_MODE_KEY } from '../../lib/format.ts'
import type {
  Facet,
  Filters,
  JobType,
  Level,
  WorkMode,
} from '../../lib/types.ts'
import type { SearchToken } from '../../lib/search.ts'
import { type Option, Select } from '../ui/Select.tsx'
import { SearchField } from './SearchField.tsx'
import { rubroLabel } from '../../lib/rubros.ts'

/** Id del bloque de filtros: el control de la isla (debajo de `md`) baja hasta él. */
export const FILTERS_ANCHOR_ID = 'board-filters'

interface FilterBarProps {
  filters: Filters
  categories: Facet[]
  departments: Facet[]
  /** Empresas del rubro elegido (o del tablero), para el selector. */
  employers: Facet[]
  /** Cuántas empresas guardó la persona como "donde trabajé". */
  myCompaniesCount: number
  /** Atajos reconocidos en el buscador, para mostrarlos y poder quitarlos. */
  searchTokens: SearchToken[]
  onRemoveToken: (raw: string) => void
  noExperienceCount: number
  /** How many offers were discarded, and whether this view can review them.
   * Discarding is meaningless where nothing can be discarded, so the control
   * is absent there instead of present and inert. */
  discardedCount: number
  canReviewDiscarded: boolean
  reviewingDiscarded: boolean
  matchCount: number
  hasPreferences: boolean
  onlySimilar: boolean
  isDirty: boolean
  /** The saved view filters by rubro with its own chips, so it hides this one. */
  showCategory: boolean
  /** "Estado" (los llamados de Uruguay Concursa) filtra Ofertas; las guardadas
   * ya son una lista cerrada y no lo muestran. */
  showState: boolean
  onChange: (filters: Filters) => void
  onToggleReviewDiscarded: () => void
  onToggleSimilar: () => void
  onReset: () => void
}

const LEVEL_OPTIONS = (t: Translate): Option[] => [
  { value: '', label: t('filters.levelAll') },
  { value: 'entry', label: t(LEVEL_KEY.entry) },
  { value: 'mid', label: t(LEVEL_KEY.mid) },
  { value: 'senior', label: t(LEVEL_KEY.senior) },
]

const MODE_OPTIONS = (t: Translate): Option[] => [
  { value: '', label: t('filters.modeAll') },
  { value: 'onsite', label: t(WORK_MODE_KEY.onsite) },
  { value: 'remote', label: t(WORK_MODE_KEY.remote) },
  { value: 'hybrid', label: t(WORK_MODE_KEY.hybrid) },
]

const JOB_TYPE_OPTIONS = (t: Translate): Option[] => [
  { value: '', label: t('filters.jobTypeAll') },
  { value: 'full_time', label: t(JOB_TYPE_KEY.full_time) },
  { value: 'part_time', label: t(JOB_TYPE_KEY.part_time) },
  { value: 'internship', label: t(JOB_TYPE_KEY.internship) },
]

const DAYS_OPTIONS = (t: Translate): Option[] => [
  { value: '', label: t('filters.daysAll') },
  { value: '3', label: t('filters.days3') },
  { value: '7', label: t('filters.days7') },
  { value: '14', label: t('filters.days14') },
  { value: '30', label: t('filters.days30') },
]

const facetOptions = (
  facets: Facet[],
  allLabel: string,
  name: (facet: Facet) => string = (facet) => facet.label,
): Option[] => [
  { value: '', label: allLabel },
  ...facets.map((facet) => ({
    value: facet.value,
    label: `${name(facet)} (${facet.count})`,
  })),
]

function Toggle({
  active,
  icon: Icon,
  children,
  onClick,
}: {
  active: boolean
  icon: typeof Bookmark
  children: React.ReactNode
  onClick: () => void
}) {
  return (
    <m.button
      aria-pressed={active}
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
        active
          ? 'border-panel bg-panel text-onpanel'
          : 'border-sky/60 bg-surface text-muted hover:border-brand hover:text-ink'
      }`}
      type="button"
      whileTap={{ scale: 0.95 }}
      onClick={onClick}
    >
      <Icon aria-hidden className="size-3.5" />
      {children}
    </m.button>
  )
}

export function FilterBar({
  filters,
  categories,
  departments,
  employers,
  myCompaniesCount,
  searchTokens,
  onRemoveToken,
  noExperienceCount,
  discardedCount,
  canReviewDiscarded,
  reviewingDiscarded,
  matchCount,
  hasPreferences,
  onlySimilar,
  isDirty,
  showCategory,
  showState,
  onChange,
  onToggleReviewDiscarded,
  onToggleSimilar,
  onReset,
}: FilterBarProps) {
  const t = useT()

  return (
    <div className="rounded-2xl border border-sky/50 bg-surface p-3 shadow-[var(--shadow-hairline)]">
      <SearchField
        employers={employers}
        value={filters.q}
        onChange={(q) => onChange({ ...filters, q })}
      />

      {searchTokens.length > 0 ? (
        <div className="mt-2 flex flex-wrap gap-1.5">
          {searchTokens.map((token) => (
            <span
              key={token.raw}
              className="inline-flex items-center gap-1 rounded-full bg-sky/40 px-2.5 py-1 text-xs font-medium text-ink"
            >
              {token.label}
              <button
                aria-label={t('filters.removeToken', { label: token.label })}
                className="text-muted transition-colors hover:text-ink"
                type="button"
                onClick={() => onRemoveToken(token.raw)}
              >
                <X aria-hidden className="size-3" />
              </button>
            </span>
          ))}
        </div>
      ) : null}

      <div className="mt-3 grid gap-2 sm:grid-cols-3">
        {showCategory ? (
          <Select
            label={t('filters.category')}
            options={facetOptions(
              categories,
              t('filters.categoryAll'),
              (facet) => rubroLabel(facet.value, facet.label, t),
            )}
            value={filters.category}
            onChange={(value) =>
              onChange({ ...filters, category: value, company: '' })
            }
          />
        ) : null}
        <Select
          label={t('filters.department')}
          options={facetOptions(departments, t('filters.departmentAll'))}
          value={filters.department}
          onChange={(value) => onChange({ ...filters, department: value })}
        />
        {employers.length > 0 ? (
          <Select
            label={t('filters.company')}
            options={facetOptions(employers, t('filters.companyAll'))}
            value={filters.myCompanies ? '' : filters.company}
            onChange={(value) =>
              onChange({ ...filters, company: value, myCompanies: false })
            }
          />
        ) : null}
        <Select
          label={t('filters.jobType')}
          options={JOB_TYPE_OPTIONS(t)}
          value={filters.jobType}
          onChange={(value) =>
            onChange({ ...filters, jobType: value as JobType | '' })
          }
        />
        <Select
          label={t('filters.level')}
          options={LEVEL_OPTIONS(t)}
          value={filters.level}
          onChange={(value) =>
            onChange({ ...filters, level: value as Level | '' })
          }
        />
        <Select
          label={t('filters.mode')}
          options={MODE_OPTIONS(t)}
          value={filters.mode}
          onChange={(value) =>
            onChange({ ...filters, mode: value as WorkMode | '' })
          }
        />
        <Select
          label={t('filters.days')}
          options={DAYS_OPTIONS(t)}
          value={filters.days === null ? '' : String(filters.days)}
          onChange={(value) =>
            onChange({ ...filters, days: value ? Number(value) : null })
          }
        />
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        {showState ? (
          <Toggle
            active={filters.stateOnly}
            icon={Landmark}
            onClick={() =>
              onChange({ ...filters, stateOnly: !filters.stateOnly })
            }
          >
            {t('filters.state')}
          </Toggle>
        ) : null}

        {hasPreferences ? (
          <Toggle active={onlySimilar} icon={Target} onClick={onToggleSimilar}>
            {t('filters.similar')}
            {matchCount > 0 ? ` (${matchCount})` : ''}
          </Toggle>
        ) : null}

        <Toggle
          active={filters.noExperience}
          icon={Sparkles}
          onClick={() =>
            onChange({ ...filters, noExperience: !filters.noExperience })
          }
        >
          {t('filters.noExperience')}
          {noExperienceCount > 0 ? ` (${noExperienceCount})` : ''}
        </Toggle>

        {myCompaniesCount > 0 ? (
          <Toggle
            active={filters.myCompanies}
            icon={Building2}
            onClick={() =>
              onChange({
                ...filters,
                myCompanies: !filters.myCompanies,
                company: '',
              })
            }
          >
            {t('filters.myCompanies')} ({myCompaniesCount})
          </Toggle>
        ) : null}

        {canReviewDiscarded && discardedCount > 0 ? (
          <Toggle
            active={reviewingDiscarded}
            icon={EyeOff}
            onClick={onToggleReviewDiscarded}
          >
            {reviewingDiscarded
              ? t('filters.backToOffers')
              : t('filters.reviewDiscarded', { n: discardedCount })}
          </Toggle>
        ) : null}

        {isDirty ? (
          <button
            className="ml-auto inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-muted transition-colors hover:bg-mist hover:text-ink"
            type="button"
            onClick={onReset}
          >
            <X aria-hidden className="size-3.5" />
            {t('filters.clear')}
          </button>
        ) : null}
      </div>
    </div>
  )
}
