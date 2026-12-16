import {
  Bookmark,
  Building2,
  ChevronDown,
  EyeOff,
  Landmark,
  SlidersHorizontal,
  Sparkles,
  Target,
  X,
} from '../../lib/icons.tsx'
import { m } from 'motion/react'
import { useState } from 'react'
import { useBelowMd } from '../../hooks/useBelowMd.ts'
import { type Translate, useT } from '../../hooks/useLocale.ts'
import { JOB_TYPE_KEY, LEVEL_KEY, WORK_MODE_KEY } from '../../lib/format.ts'
import {
  type Facet,
  type Filters,
  type JobType,
  type Level,
  type WorkMode,
  desktopHiddenFilterCount,
} from '../../lib/types.ts'
import type { SearchToken } from '../../lib/search.ts'
import { type Option, Select } from '../ui/Select.tsx'
import { FilterSheet } from './FilterSheet.tsx'
import { SearchField } from './SearchField.tsx'
import { rubroLabel } from '../../lib/rubros.ts'
import { press } from '../../lib/motion.ts'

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
  /** Cuántas ofertas quedan con los filtros, ya en texto ("12 ofertas"). Solo
   * en el botón de la hoja; sin dato dice "Ver ofertas". */
  resultLabel?: string
  /** Debajo de `md` los filtros viven en una hoja: esta la abre o la cierra. */
  sheetOpen: boolean
  onSheetClose: () => void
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
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors max-md:min-h-10 ${
        active
          ? 'border-panel bg-panel text-onpanel'
          : 'border-sky/60 bg-surface text-muted hover:border-brand hover:text-ink'
      }`}
      type="button"
      whileTap={press}
      onClick={onClick}
    >
      <Icon aria-hidden className="size-3.5" />
      {children}
    </m.button>
  )
}

/** Un filtro activo como pastilla; la X lo quita. Igual para un atajo del
 * buscador y para un filtro del tablero. */
function RemovableChip({
  label,
  onRemove,
}: {
  label: string
  onRemove: () => void
}) {
  const t = useT()

  return (
    <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-sky/40 px-2.5 py-1 text-xs font-medium whitespace-nowrap text-ink">
      {label}
      <button
        aria-label={t('filters.removeToken', { label })}
        className="relative -my-1 -mr-1.5 grid size-7 place-items-center rounded-full text-muted transition-colors after:absolute after:-inset-1.5 pointer-coarse:after:-inset-2 hover:bg-surface hover:text-ink"
        type="button"
        onClick={onRemove}
      >
        <X aria-hidden className="size-3" />
      </button>
    </span>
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
  resultLabel,
  sheetOpen,
  onSheetClose,
  onChange,
  onToggleReviewDiscarded,
  onToggleSimilar,
  onReset,
}: FilterBarProps) {
  const t = useT()
  const belowMd = useBelowMd()
  /** Escritorio: el resto de los filtros vive detrás de este toggle. */
  const [moreOpen, setMoreOpen] = useState(false)
  const hiddenCount =
    desktopHiddenFilterCount(filters, { includeState: showState }) +
    (onlySimilar ? 1 : 0)

  /* Filtros del tablero que se ven como pastilla debajo de `md`, en el orden
   * en que la barra los muestra. Cada uno vacía su propio campo. */
  const activeChips: { key: string; label: string; onRemove: () => void }[] = []
  if (filters.category !== '') {
    const facet = categories.find((entry) => entry.value === filters.category)
    activeChips.push({
      key: 'category',
      label: rubroLabel(filters.category, facet?.label ?? filters.category, t),
      onRemove: () => onChange({ ...filters, category: '', company: '' }),
    })
  }
  if (filters.department !== '') {
    activeChips.push({
      key: 'department',
      label:
        departments.find((entry) => entry.value === filters.department)
          ?.label ?? filters.department,
      onRemove: () => onChange({ ...filters, department: '' }),
    })
  }
  if (filters.company !== '') {
    activeChips.push({
      key: 'company',
      label:
        employers.find((entry) => entry.value === filters.company)?.label ??
        filters.company,
      onRemove: () => onChange({ ...filters, company: '' }),
    })
  }
  if (filters.myCompanies) {
    activeChips.push({
      key: 'myCompanies',
      label: t('filters.myCompanies'),
      onRemove: () => onChange({ ...filters, myCompanies: false }),
    })
  }
  if (filters.jobType !== '') {
    activeChips.push({
      key: 'jobType',
      label:
        JOB_TYPE_OPTIONS(t).find((entry) => entry.value === filters.jobType)
          ?.label ?? filters.jobType,
      onRemove: () => onChange({ ...filters, jobType: '' }),
    })
  }
  if (filters.level !== '') {
    activeChips.push({
      key: 'level',
      label:
        LEVEL_OPTIONS(t).find((entry) => entry.value === filters.level)
          ?.label ?? filters.level,
      onRemove: () => onChange({ ...filters, level: '' }),
    })
  }
  if (filters.mode !== '') {
    activeChips.push({
      key: 'mode',
      label:
        MODE_OPTIONS(t).find((entry) => entry.value === filters.mode)?.label ??
        filters.mode,
      onRemove: () => onChange({ ...filters, mode: '' }),
    })
  }
  if (filters.days !== null) {
    activeChips.push({
      key: 'days',
      label:
        DAYS_OPTIONS(t).find((entry) => entry.value === String(filters.days))
          ?.label ?? String(filters.days),
      onRemove: () => onChange({ ...filters, days: null }),
    })
  }
  if (filters.stateOnly) {
    activeChips.push({
      key: 'stateOnly',
      label: t('filters.state'),
      onRemove: () => onChange({ ...filters, stateOnly: false }),
    })
  }
  if (filters.noExperience) {
    activeChips.push({
      key: 'noExperience',
      label: t('filters.noExperience'),
      onRemove: () => onChange({ ...filters, noExperience: false }),
    })
  }

  /* Los selectores y las pastillas de alternar son los mismos en la barra de
   * escritorio y en la hoja: se arman una vez y se montan donde toca. */
  const primarySelects = (
    <>
      {showCategory ? (
        <Select
          label={t('filters.category')}
          options={facetOptions(categories, t('filters.categoryAll'), (facet) =>
            rubroLabel(facet.value, facet.label, t),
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
    </>
  )

  const extraSelects = (
    <>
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
    </>
  )

  const stateToggles = (
    <>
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
    </>
  )

  const primaryToggle = (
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
  )

  const secondaryToggles = (
    <>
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
    </>
  )

  return (
    <div className="rounded-2xl border border-sky/50 bg-surface p-3 shadow-[var(--shadow-hairline)]">
      <SearchField
        employers={employers}
        value={filters.q}
        onChange={(q) => onChange({ ...filters, q })}
      />

      {/* Escritorio: los atajos del buscador, como siempre. */}
      {searchTokens.length > 0 ? (
        <div className="mt-2 hidden flex-wrap gap-1.5 md:flex">
          {searchTokens.map((token) => (
            <RemovableChip
              key={token.raw}
              label={token.label}
              onRemove={() => onRemoveToken(token.raw)}
            />
          ))}
        </div>
      ) : null}

      {/* Teléfono: una sola fila con lo que está puesto, desplazable. */}
      {searchTokens.length > 0 || activeChips.length > 0 ? (
        <div className="mt-2 flex gap-1.5 overflow-x-auto pb-0.5 md:hidden">
          {searchTokens.map((token) => (
            <RemovableChip
              key={token.raw}
              label={token.label}
              onRemove={() => onRemoveToken(token.raw)}
            />
          ))}
          {activeChips.map((chip) => (
            <RemovableChip
              key={chip.key}
              label={chip.label}
              onRemove={chip.onRemove}
            />
          ))}
        </div>
      ) : null}

      <div className="hidden md:block">
        {/* Una sola fila: Rubro, Departamento, Sin experiencia y Más filtros. */}
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <div className="grid min-w-0 flex-1 gap-2 sm:grid-cols-2">
            {primarySelects}
          </div>

          {primaryToggle}

          <button
            aria-controls="desktop-more-filters"
            aria-expanded={moreOpen}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
              moreOpen || hiddenCount > 0
                ? 'border-panel bg-panel text-onpanel'
                : 'border-sky/60 bg-surface text-muted hover:border-brand hover:text-ink'
            }`}
            type="button"
            onClick={() => setMoreOpen((open) => !open)}
          >
            <SlidersHorizontal aria-hidden className="size-3.5" />
            {hiddenCount > 0
              ? t('filters.moreActive', { n: hiddenCount })
              : t('filters.more')}
            <ChevronDown
              aria-hidden
              className={`size-3.5 transition-transform ${moreOpen ? 'rotate-180' : ''}`}
            />
          </button>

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

        {moreOpen ? (
          <div className="mt-3" id="desktop-more-filters">
            <div className="grid gap-2 sm:grid-cols-3">{extraSelects}</div>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              {stateToggles}
              {secondaryToggles}
            </div>
          </div>
        ) : null}
      </div>

      <FilterSheet
        clearLabel={t('filters.clear')}
        closeLabel={t('filters.sheetClose')}
        doneLabel={
          resultLabel
            ? t('filters.showResults', { label: resultLabel })
            : t('filters.showAll')
        }
        open={sheetOpen && belowMd}
        title={t('filters.sheetTitle')}
        onClear={onReset}
        onClose={onSheetClose}
      >
        <div className="grid gap-2">
          {primarySelects}
          {extraSelects}
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          {primaryToggle}
          {stateToggles}
          {secondaryToggles}
        </div>
      </FilterSheet>
    </div>
  )
}
