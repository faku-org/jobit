import { useT } from '../../hooks/useLocale.ts'

interface TermsConsentProps {
  checked: boolean
  onChange: (checked: boolean) => void
  /** Los tonos de quien la usa: el panel de cuenta y el de empresa no comparten. */
  className: string
  /** El formulario valida y muestra el error él mismo. Sin esto lo hace el
   * navegador, con `required`. */
  error?: string
}

const ID = 'accept-terms'

const link =
  'text-link underline underline-offset-2 transition-colors hover:text-ink'

/** La casilla de los Términos y la Política, igual en las tres altas. Nace sin
 * marcar siempre: no se guarda en borradores, y la API la vuelve a exigir. */
export function TermsConsent({
  checked,
  onChange,
  className,
  error,
}: TermsConsentProps) {
  const t = useT()

  return (
    <div>
      <label
        className={`flex min-h-11 cursor-pointer items-start gap-2 leading-relaxed sm:min-h-0 ${className}`}
      >
        <input
          aria-required
          required={error === undefined}
          aria-describedby={error ? `${ID}-error` : undefined}
          aria-invalid={error ? true : undefined}
          checked={checked}
          className="mt-0.5 size-4 shrink-0 accent-brand"
          id={ID}
          type="checkbox"
          onChange={(event) => onChange(event.target.checked)}
        />
        <span>
          {t('account.terms.accept')}{' '}
          <a
            className={link}
            href="/terminos"
            rel="noopener noreferrer"
            target="_blank"
          >
            {t('account.terms.terms')}
          </a>{' '}
          {t('account.terms.and')}{' '}
          <a
            className={link}
            href="/privacidad"
            rel="noopener noreferrer"
            target="_blank"
          >
            {t('account.terms.privacy')}
          </a>
          .
        </span>
      </label>
      {error ? (
        <p
          className="mt-1 text-caption leading-relaxed text-danger"
          id={`${ID}-error`}
        >
          {error}
        </p>
      ) : null}
    </div>
  )
}
