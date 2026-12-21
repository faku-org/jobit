import { useState } from 'react'
import { useT } from '../../hooks/useLocale.ts'
import { useAutosave } from '../../lib/useAutosave.ts'
import { SaveStatus } from '../../components/ui/SaveStatus.tsx'
import { PRIVACY_LABEL, type Privacy, updateCompany } from '../api.ts'
import type { Company } from '../api.ts'
import { AreaCard } from './shared.tsx'

interface AreaProps {
  company: Company
  onUpdated: (company: Company) => void
  onFail: (cause: unknown) => void
}

const KEYS = Object.keys(PRIVACY_LABEL) as (keyof Privacy)[]

export function AreaPrivacy({ company, onUpdated, onFail }: AreaProps) {
  const t = useT()
  const [privacy, setPrivacy] = useState<Privacy>(company.privacy)
  const autosave = useAutosave({
    value: privacy,
    save: (next) =>
      updateCompany({ privacy: next }).then((result) => {
        onUpdated(result.company)
      }),
    onError: onFail,
  })

  return (
    <AreaCard
      title={t('panel.area.privacy')}
      description={t('panel.privacy.description')}
    >
      <ul className="space-y-3">
        {KEYS.map((key) => (
          <li key={key}>
            <label className="flex cursor-pointer items-start gap-2.5">
              <input
                checked={privacy[key]}
                className="mt-0.5 size-4 shrink-0 accent-brand"
                type="checkbox"
                onChange={(event) =>
                  setPrivacy((current) => ({
                    ...current,
                    [key]: event.target.checked,
                  }))
                }
              />
              <span>
                <span className="block text-sm font-medium text-ink">
                  {t(PRIVACY_LABEL[key].label)}
                </span>
                <span className="block text-caption leading-relaxed text-muted">
                  {t(PRIVACY_LABEL[key].hint)}
                </span>
              </span>
            </label>
          </li>
        ))}
      </ul>

      <div className="mt-4">
        <SaveStatus onRetry={autosave.retry} state={autosave.state} />
      </div>
    </AreaCard>
  )
}
