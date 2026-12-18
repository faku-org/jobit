import { useCallback, useEffect, useState } from 'react'
import { useT } from '../hooks/useLocale.ts'
import {
  COMPANY_STATUSES,
  type Company,
  type CompanyInput,
  type CompanyStatus,
  type Counts,
  STATUS_LABEL,
  createCompany,
  deleteCompany,
  listCompanies,
  updateCompany,
} from './api.ts'
import { CompanyForm } from './CompanyForm.tsx'
import { CompanyRow } from './CompanyRow.tsx'

const NO_COUNTS: Counts = { pending: 0, approved: 0, suspended: 0 }

interface Props {
  onFail: (cause: unknown) => void
  onCount: (total: number) => void
}

export function Companies({ onFail, onCount }: Props) {
  const t = useT()
  const [companies, setCompanies] = useState<Company[]>([])
  const [counts, setCounts] = useState<Counts>(NO_COUNTS)
  const [status, setStatus] = useState<CompanyStatus | ''>('')
  const [q, setQ] = useState('')
  const [loading, setLoading] = useState(true)
  const [busyId, setBusyId] = useState<string | null>(null)

  const refresh = useCallback(
    () =>
      listCompanies(status, q)
        .then((data) => {
          setCompanies(data.companies)
          setCounts(data.counts)
          onCount(
            data.counts.pending + data.counts.approved + data.counts.suspended,
          )
        })
        .catch(onFail)
        .finally(() => setLoading(false)),
    [status, q, onFail, onCount],
  )

  useEffect(() => {
    const timer = setTimeout(refresh, q ? 250 : 0)
    return () => clearTimeout(timer)
  }, [refresh, q])

  /** Cada acción sobre una fila termina releyendo el listado: los contadores y
   * el orden dependen del estado, así que cambiarlo mueve la lista entera. */
  const act = (id: string, run: () => Promise<unknown>) => {
    setBusyId(id)
    run()
      .then(refresh)
      .catch(onFail)
      .finally(() => setBusyId(null))
  }

  const create = (input: CompanyInput) => createCompany(input).then(refresh)

  /** La nota se guarda sola al salir de la fila; un error se informa y se
   * puede reintentar desde el estado del campo. */
  const setNotes = async (id: string, notes: string) => {
    setBusyId(id)
    try {
      await updateCompany(id, { notes })
      await refresh()
    } catch (cause) {
      onFail(cause)
      throw cause
    } finally {
      setBusyId(null)
    }
  }

  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        <button
          aria-pressed={status === ''}
          className={`rounded-lg px-2.5 py-1.5 text-xs font-medium max-md:min-h-10 ${status === '' ? 'bg-panel text-onpanel' : 'border border-sky/70 text-ink hover:bg-mist'}`}
          type="button"
          onClick={() => setStatus('')}
        >
          {t('panel.offers.all')}
        </button>
        {COMPANY_STATUSES.map((value) => (
          <button
            key={value}
            aria-pressed={status === value}
            className={`rounded-lg px-2.5 py-1.5 text-xs font-medium max-md:min-h-10 ${status === value ? 'bg-panel text-onpanel' : 'border border-sky/70 text-ink hover:bg-mist'}`}
            type="button"
            onClick={() => setStatus(value)}
          >
            {t(STATUS_LABEL[value])}
            <span className="ml-1.5 tabular-nums opacity-60">
              {counts[value]}
            </span>
          </button>
        ))}

        <input
          aria-label={t('admin.search')}
          className="ml-auto w-44 rounded-lg border border-sky/70 bg-surface px-2.5 py-1.5 text-xs text-ink focus:border-brand"
          placeholder={t('admin.search')}
          type="search"
          value={q}
          onChange={(event) => setQ(event.target.value)}
        />
      </div>

      <div className="mt-4">
        <CompanyForm onCreate={create} />
      </div>

      {loading ? (
        <p className="mt-6 text-xs text-muted">{t('panel.loading')}</p>
      ) : companies.length === 0 ? (
        <p className="mt-6 rounded-xl border border-dashed border-sky/70 px-4 py-8 text-center text-xs text-muted">
          {q || status ? t('admin.emptyFilter') : t('admin.empty')}
        </p>
      ) : (
        <ul className="mt-4 space-y-3">
          {companies.map((company) => (
            <CompanyRow
              key={company.id}
              busy={busyId === company.id}
              company={company}
              onRemove={() => act(company.id, () => deleteCompany(company.id))}
              onSetNotes={(notes) => setNotes(company.id, notes)}
              onSetStatus={(next) =>
                act(company.id, () =>
                  updateCompany(company.id, { status: next }),
                )
              }
            />
          ))}
        </ul>
      )}
    </>
  )
}
