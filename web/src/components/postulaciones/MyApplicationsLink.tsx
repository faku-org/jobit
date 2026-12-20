import { Inbox } from '../../lib/icons.tsx'
import { useT } from '../../hooks/useLocale.ts'

/** La entrada a `?view=postulaciones` desde Seguimiento. */
export function MyApplicationsLink({ onOpen }: { onOpen: () => void }) {
  const t = useT()
  return (
    <p className="mb-4">
      <a
        className="inline-flex items-center gap-1.5 rounded-lg text-xs font-medium text-brand underline underline-offset-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
        href="/?view=postulaciones"
        onClick={(event) => {
          event.preventDefault()
          onOpen()
        }}
      >
        <Inbox aria-hidden className="size-3.5" />
        {t('applications.link')}
      </a>
    </p>
  )
}
