import { type ReactNode, useId } from 'react'

/**
 * Un interruptor con su explicación al lado: lo que hace y cuándo conviene.
 * Compartido por Configuración y Privacidad para que un interruptor se vea
 * igual en los dos lados.
 */
export function Switch({
  checked,
  disabled = false,
  label,
  hint,
  onChange,
}: {
  checked: boolean
  /** Apagado y sin tocar: lo que manda el modo ZDR. */
  disabled?: boolean
  label: string
  hint: ReactNode
  onChange: (checked: boolean) => void
}) {
  const hintId = useId()

  return (
    <div className="flex items-start justify-between gap-4">
      <div className="min-w-0">
        <p
          className={`text-sm font-medium ${disabled ? 'text-onpanel-muted' : 'text-onpanel'}`}
        >
          {label}
        </p>
        <p
          className="mt-0.5 text-xs leading-relaxed text-onpanel-muted"
          id={hintId}
        >
          {hint}
        </p>
      </div>
      <button
        aria-checked={checked}
        aria-describedby={hintId}
        aria-label={label}
        className={`relative mt-0.5 h-7 w-12 shrink-0 rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky ${
          checked ? 'bg-sky' : 'bg-onpanel-wash'
        } ${disabled ? 'cursor-not-allowed opacity-50' : ''}`}
        disabled={disabled}
        role="switch"
        type="button"
        onClick={() => onChange(!checked)}
      >
        <span
          aria-hidden
          className={`absolute top-1 left-1 size-5 rounded-full transition-transform ${
            checked ? 'translate-x-5 bg-ink' : 'bg-onpanel'
          }`}
        />
      </button>
    </div>
  )
}
