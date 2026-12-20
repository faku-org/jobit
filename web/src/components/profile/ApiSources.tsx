import {
  Check,
  KeyRound,
  Loader2,
  Plug,
  TriangleAlert,
} from '../../lib/icons.tsx'
import { useT } from '../../hooks/useLocale.ts'
import type { FeedResult } from '../../lib/feed.ts'
import { sourcesForCountry } from '../../lib/sources/index.ts'
import type { MessageKey } from '../../lib/i18n.ts'
import type { SourceError, SourceSettings } from '../../lib/sources/types.ts'

interface ApiSourcesProps {
  sources: SourceSettings[]
  /** What each enabled source answered on the last read. */
  results: FeedResult[]
  loading: boolean
  /** País activo de la instancia; filtra las fuentes que no lo cubren. */
  country?: string
  onChange: (sources: SourceSettings[]) => void
}

const inputClass =
  'w-full rounded-lg border border-onpanel/20 bg-onpanel/5 px-2.5 py-1.5 text-xs text-onpanel transition-colors placeholder:text-onpanel-faint focus:border-sky'

const ERROR_KEY: Record<SourceError, MessageKey> = {
  sin_clave: 'apiSource.error.sinClave',
  clave_invalida: 'apiSource.error.claveInvalida',
  sin_cupo: 'apiSource.error.sinCupo',
  sin_respuesta: 'apiSource.error.sinRespuesta',
  sin_ofertas: 'apiSource.error.sinOfertas',
  formato_raro: 'apiSource.error.formatoRaro',
}

/**
 * Fuentes que se consultan por su API con la clave de la persona. Es otra cosa
 * que los feeds propios: acá la clave se pega una vez y queda en este
 * navegador; lo único que sale de él es la consulta hacia el proxy de JobIt,
 * que la reenvía al proveedor sin guardarla ni registrarla.
 */
export function ApiSources({
  sources,
  results,
  loading,
  country,
  onChange,
}: ApiSourcesProps) {
  const t = useT()
  const apiSources = sourcesForCountry(country)

  const update = (id: string, patch: Partial<SourceSettings>) =>
    onChange(
      sources.map((source) =>
        source.id === id ? { ...source, ...patch } : source,
      ),
    )

  return (
    <div>
      <p className="inline-flex items-center gap-1.5 text-sm font-semibold text-onpanel">
        <Plug aria-hidden className="size-3" />
        {t('apiSource.title')}
      </p>

      <p className="mt-2 text-caption leading-relaxed text-onpanel-muted">
        {t('apiSource.hint')}
      </p>

      <ul className="mt-3 space-y-2">
        {apiSources.map((adapter) => {
          const settings = sources.find((source) => source.id === adapter.id)
          const enabled = settings?.enabled === true
          const key = settings?.key ?? ''
          const result = results.find((item) => item.feedId === adapter.id)
          const name = adapter.name

          return (
            <li
              key={adapter.id}
              className="rounded-xl bg-onpanel-wash px-2.5 py-2"
            >
              <div className="flex items-center gap-2">
                <input
                  aria-label={t('apiSource.enable', { name })}
                  checked={enabled}
                  className="size-3.5 shrink-0 accent-sky"
                  disabled={!adapter.needsKey || key.trim() === ''}
                  type="checkbox"
                  onChange={(event) =>
                    update(adapter.id, { enabled: event.target.checked })
                  }
                />
                <p className="min-w-0 flex-1 truncate text-xs font-medium text-onpanel">
                  {name}
                </p>
                <a
                  className="shrink-0 text-caption font-medium text-onpanel-muted underline-offset-2 transition-colors hover:text-onpanel hover:underline"
                  href={adapter.keyUrl}
                  rel="noreferrer noopener"
                  target="_blank"
                >
                  {t('apiSource.getKey')}
                </a>
              </div>

              <div className="mt-1.5 flex items-center gap-1.5 pl-5.5">
                <KeyRound
                  aria-hidden
                  className="size-3 shrink-0 text-onpanel-muted"
                />
                <input
                  aria-label={t('apiSource.keyLabel', { name })}
                  autoComplete="off"
                  className={inputClass}
                  placeholder={t('apiSource.keyPlaceholder', { name })}
                  type="password"
                  value={key}
                  onChange={(event) =>
                    update(adapter.id, {
                      key: event.target.value,
                      enabled:
                        event.target.value.trim() === ''
                          ? false
                          : settings?.enabled === true,
                    })
                  }
                />
              </div>

              {enabled ? (
                <p className="mt-1.5 flex items-center gap-1.5 pl-5.5 text-caption">
                  {loading && !result ? (
                    <>
                      <Loader2
                        aria-hidden
                        className="size-3 animate-spin text-onpanel-muted"
                      />
                      <span className="text-onpanel-muted">
                        {t('apiSource.loading')}
                      </span>
                    </>
                  ) : result?.error ? (
                    <>
                      <TriangleAlert
                        aria-hidden
                        className="size-3 shrink-0 text-sky"
                      />
                      <span className="text-onpanel/70">
                        {t(ERROR_KEY[result.error as SourceError])}
                      </span>
                    </>
                  ) : result ? (
                    <>
                      <Check aria-hidden className="size-3 shrink-0 text-sky" />
                      <span className="text-onpanel/60 tabular-nums">
                        {t('apiSource.count', { n: result.jobs.length })}
                      </span>
                    </>
                  ) : null}
                </p>
              ) : null}
            </li>
          )
        })}
      </ul>

      <p className="mt-2 text-caption leading-relaxed text-onpanel-faint">
        {t('apiSource.private')}
      </p>
    </div>
  )
}
