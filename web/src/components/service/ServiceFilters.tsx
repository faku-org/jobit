import { categoryLabel } from '@jobit/worker/categories'
import { Search, X } from '../../lib/icons.tsx'
import { type Translate, useLocale, useT } from '../../hooks/useLocale.ts'
import {
  type Currency,
  type ServiceFacet,
  type ServiceFilters as Filters,
  type ServiceSort,
  SERVICE_SORT_KEY,
  formatPrice,
  type Rate,
} from '../../lib/services.ts'
import { WORK_MODE_KEY } from '../../lib/format.ts'
import { htmlLang } from '../../lib/i18n.ts'
import { fieldClass } from '../../lib/styles.ts'
import type { WorkMode } from '../../lib/types.ts'
import { type Option, Select } from '../ui/Select.tsx'

interface ServiceFiltersProps {
  filters: Filters
  categories: ServiceFacet[]
  departments: ServiceFacet[]
  /** La tasa con la que se pudo comparar precios; null apaga el orden por
   * precio en vez de ordenar por una cuenta que no se puede hacer. */
  rate: Rate | null
  priceSort: boolean
  isDirty: boolean
  onChange: (filters: Filters) => void
  onReset: () => void
}

const MODE_OPTIONS = (t: Translate): Option[] => [
  { value: '', label: t('filters.modeAll') },
  { value: 'onsite', label: t(WORK_MODE_KEY.onsite) },
  { value: 'remote', label: t(WORK_MODE_KEY.remote) },
  { value: 'hybrid', label: t(WORK_MODE_KEY.hybrid) },
]

const RATING_OPTIONS = (t: Translate): Option[] => [
  { value: '', label: t('svc.filters.ratingAny') },
  { value: '3', label: t('svc.filters.rating3') },
  { value: '4', label: t('svc.filters.rating4') },
  { value: '4.5', label: t('svc.filters.rating45') },
]

/** Los topes de precio ya escritos en cada moneda. */
const PRICE_LIMITS: Record<Currency, number[]> = {
  UYU: [500, 1000, 3000, 10000],
  USD: [20, 50, 100, 500],
}

const priceOptions = (t: Translate, currency: Currency): Option[] => [
  { value: '', label: t('svc.filters.priceAny') },
  ...PRICE_LIMITS[currency].map((amount) => ({
    value: String(amount),
    label: t('svc.filters.priceUpTo', {
      price: formatPrice({
        kind: 'base',
        label: '',
        amount,
        currency,
        unit: '',
        notes: '',
      }),
    }),
  })),
]

const CURRENCY_OPTIONS = (t: Translate): Option[] => [
  { value: 'UYU', label: t('svc.filters.pesos') },
  { value: 'USD', label: t('svc.filters.dolares') },
]

const facetOptions = (
  facets: ServiceFacet[],
  allLabel: string,
  label = (v: string) => v,
): Option[] => [
  { value: '', label: allLabel },
  ...facets.map((facet) => ({
    value: facet.value,
    label: `${label(facet.value)} (${facet.count})`,
  })),
]

/** Los mismos filtros que la sección de ofertas, con lo que un servicio tiene
 * y una oferta no: el precio, la moneda en la que se lee y la calificación. */
export function ServiceFilters({
  filters,
  categories,
  departments,
  rate,
  priceSort,
  isDirty,
  onChange,
  onReset,
}: ServiceFiltersProps) {
  const locale = useLocale()
  const t = useT()
  const sortOptions: Option[] = [
    { value: 'recent', label: t(SERVICE_SORT_KEY.recent) },
    { value: 'rating', label: t(SERVICE_SORT_KEY.rating) },
    /** Sin tasa la API no puede comparar pesos con dólares, así que la opción
     * no se ofrece en vez de ofrecerse y no hacer nada. */
    ...(priceSort
      ? [{ value: 'price', label: t(SERVICE_SORT_KEY.price) }]
      : []),
  ]

  return (
    <div className="rounded-2xl border border-sky/50 bg-surface p-3 shadow-[var(--shadow-hairline)]">
      <div className="relative">
        <Search
          aria-hidden
          className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-brand"
        />
        <input
          aria-label={t('svc.filters.search')}
          className={`${fieldClass} py-2.5 pr-10 pl-10 placeholder:text-faint`}
          placeholder={t('svc.filters.placeholder')}
          type="text"
          value={filters.q}
          onChange={(event) => onChange({ ...filters, q: event.target.value })}
        />
        {filters.q ? (
          <button
            aria-label={t('svc.filters.clearSearch')}
            className="absolute top-1/2 right-3 -translate-y-1/2 rounded-lg p-0.5 text-faint transition-colors hover:text-ink"
            type="button"
            onClick={() => onChange({ ...filters, q: '' })}
          >
            <X aria-hidden className="size-4" />
          </button>
        ) : null}
      </div>

      <div className="mt-3 grid gap-2 sm:grid-cols-3">
        <Select
          label={t('filters.category')}
          options={facetOptions(
            categories,
            t('filters.categoryAll'),
            categoryLabel,
          )}
          value={filters.category}
          onChange={(value) => onChange({ ...filters, category: value })}
        />
        <Select
          label={t('svc.filters.department')}
          options={facetOptions(departments, t('filters.departmentAll'))}
          value={filters.department}
          onChange={(value) => onChange({ ...filters, department: value })}
        />
        <Select
          label={t('svc.filters.mode')}
          options={MODE_OPTIONS(t)}
          value={filters.mode}
          onChange={(value) =>
            onChange({ ...filters, mode: value as WorkMode | '' })
          }
        />
        <Select
          label={t('svc.filters.price')}
          options={priceOptions(t, filters.currency)}
          value={filters.priceMax === null ? '' : String(filters.priceMax)}
          onChange={(value) =>
            onChange({ ...filters, priceMax: value ? Number(value) : null })
          }
        />
        <Select
          label={t('svc.filters.currency')}
          options={CURRENCY_OPTIONS(t)}
          value={filters.currency}
          onChange={(value) =>
            onChange({
              ...filters,
              currency: value as Currency,
              priceMax: null,
            })
          }
        />
        <Select
          label={t('svc.filters.rating')}
          options={RATING_OPTIONS(t)}
          value={filters.ratingMin === null ? '' : String(filters.ratingMin)}
          onChange={(value) =>
            onChange({ ...filters, ratingMin: value ? Number(value) : null })
          }
        />
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <div className="w-44">
          <Select
            label={t('svc.filters.sort')}
            options={sortOptions}
            value={filters.sort}
            onChange={(value) =>
              onChange({ ...filters, sort: value as ServiceSort })
            }
          />
        </div>

        {filters.currency === 'USD' && rate ? (
          <p className="text-xs text-muted">
            {t('svc.filters.rate', {
              rate: new Intl.NumberFormat(htmlLang(locale), {
                maximumFractionDigits: 0,
              }).format(rate.usd_uyu),
            })}
          </p>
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
