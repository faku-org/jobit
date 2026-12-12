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
  tone = 'panel',
  onChange,
}: {
  checked: boolean
  /** Apagado y sin tocar: lo que manda el modo privado total. */
  disabled?: boolean
  label: string
  hint: ReactNode
  /** `panel`: sobre el panel azul oscuro. `surface`: sobre tarjeta clara. */
  tone?: 'panel' | 'surface'
  onChange: (checked: boolean) => void
}) {
  const hintId = useId()
  const surface = tone === 'surface'
  const labelTone = surface
    ? disabled
      ? 'text-faint'
      : 'text-ink'
    : disabled
      ? 'text-onpanel-muted'
      : 'text-onpanel'

  return (
    <div className="flex items-start justify-between gap-4">
      <div className="min-w-0">
        <p className={`text-sm font-medium ${labelTone}`}>{label}</p>
        <p
          className={`mt-0.5 text-xs leading-relaxed ${surface ? 'text-muted' : 'text-onpanel-muted'}`}
          id={hintId}
        >
          {hint}
        </p>
      </div>
      <button
        aria-checked={checked}
        aria-describedby={hintId}
        aria-label={label}
        className={`relative mt-0.5 h-7 w-12 shrink-0 rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 ${
          surface ? 'focus-visible:outline-link' : 'focus-visible:outline-sky'
        } ${
          checked
            ? surface
              ? 'bg-ink'
              : 'bg-sky'
            : surface
              ? 'bg-surface ring-2 ring-faint ring-inset'
              : 'bg-onpanel-wash'
        } ${disabled ? 'cursor-not-allowed opacity-50' : ''}`}
        disabled={disabled}
        role="switch"
        type="button"
        onClick={() => onChange(!checked)}
      >
        <span
          aria-hidden
          className={`absolute top-1 left-1 size-5 rounded-full transition-transform ${
            checked ? 'translate-x-5 ' : ''
          }${
            surface
              ? checked
                ? 'bg-surface'
                : 'bg-faint'
              : checked
                ? 'bg-ink'
                : 'bg-onpanel'
          }`}
        />
      </button>
    </div>
  )
}
