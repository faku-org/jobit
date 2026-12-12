import type { ReactNode } from 'react'

/**
 * Una tarjeta de Configuración: título, una línea que dice para qué sirve y
 * su contenido, sobre fondo claro. Las tarjetas de un grupo van una debajo de
 * la otra, en una sola columna legible, y la página scrollea normal.
 *
 * El contenido son los controles del perfil, escritos para la isla oscura:
 * `.on-card` (`index.css`) les da sus colores de tarjeta clara sin tocarlos, y
 * siguen al tema y al alto contraste porque salen de los mismos tokens.
 *
 * `scroll-mt` deja el título por debajo de la barra fija cuando un enlace de
 * la página (`#cv`) o el índice lo traen a la vista.
 */
export function ConfigPanel({
  id,
  title,
  hint,
  children,
}: {
  /** El ancla que un enlace puede nombrar (`?view=settings#cv`). */
  id: string
  title: string
  hint?: ReactNode
  children: ReactNode
}) {
  return (
    <section
      aria-labelledby={`${id}-title`}
      className="on-card scroll-mt-28 rounded-2xl border border-sky/50 bg-surface p-5 text-ink shadow-[var(--shadow-card)] sm:p-6"
      id={id}
    >
      <header>
        <h2
          className="text-base font-semibold tracking-tight text-ink"
          id={`${id}-title`}
        >
          {title}
        </h2>
        {hint ? (
          <p className="mt-1 text-xs leading-relaxed text-muted">{hint}</p>
        ) : null}
      </header>
      <div className="mt-5 flex flex-col gap-5">{children}</div>
    </section>
  )
}
