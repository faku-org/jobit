import { ExternalLink } from '../../lib/icons.tsx'
import { useState } from 'react'
import { useT } from '../../hooks/useLocale.ts'
import { useAutosave } from '../../lib/useAutosave.ts'
import { SaveStatus } from '../../components/ui/SaveStatus.tsx'
import {
  SOCIAL_LABEL,
  SOCIAL_NETWORKS,
  type SocialNetwork,
  updateCompany,
} from '../api.ts'
import type { Company } from '../api.ts'
import { SocialIcon } from '../SocialIcons.tsx'
import { AreaCard } from './shared.tsx'

interface AreaProps {
  company: Company
  onUpdated: (company: Company) => void
  onFail: (cause: unknown) => void
}

const field =
  'w-full rounded-xl border border-sky/70 bg-mist px-3 py-2.5 text-sm text-ink focus:border-brand'

export function AreaSocials({ company, onUpdated, onFail }: AreaProps) {
  const t = useT()
  const [values, setValues] = useState<Record<SocialNetwork, string>>(() => {
    const out = {} as Record<SocialNetwork, string>
    for (const network of SOCIAL_NETWORKS)
      out[network] = company.socials[network] ?? ''
    return out
  })
  const autosave = useAutosave({
    value: values,
    delay: 900,
    save: (next) =>
      updateCompany({ socials: next }).then((result) => {
        onUpdated(result.company)
      }),
    onError: onFail,
  })

  return (
    <AreaCard
      title={t('panel.socials.title')}
      description={t('panel.socials.description')}
    >
      <div className="space-y-3">
        {SOCIAL_NETWORKS.map((network) => {
          const resolved = company.socials[network]
          return (
            <div key={network}>
              <div className="flex items-center gap-2">
                <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-mist text-muted">
                  <SocialIcon className="size-4" network={network} />
                </span>
                <input
                  aria-label={SOCIAL_LABEL[network]}
                  className={field}
                  placeholder={t('panel.socials.placeholder', {
                    network: SOCIAL_LABEL[network],
                  })}
                  value={values[network]}
                  onChange={(event) =>
                    setValues((current) => ({
                      ...current,
                      [network]: event.target.value,
                    }))
                  }
                />
              </div>
              {resolved ? (
                <a
                  className="mt-1 ml-11 inline-flex items-center gap-1 text-caption text-link underline underline-offset-2 hover:text-ink"
                  href={resolved}
                  rel="noopener noreferrer"
                  target="_blank"
                >
                  <ExternalLink aria-hidden className="size-3" />
                  {resolved}
                </a>
              ) : null}
            </div>
          )
        })}
      </div>

      <div className="mt-4">
        <SaveStatus onRetry={autosave.retry} state={autosave.state} />
      </div>
    </AreaCard>
  )
}
