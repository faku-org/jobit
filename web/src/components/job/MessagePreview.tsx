import { Paperclip } from '../../lib/icons.tsx'
import type { ReactNode } from 'react'
import { useT } from '../../hooks/useLocale.ts'

interface MessagePreviewProps {
  /** El mail al que va, o null si el aviso no trae uno y se pega en el aviso. */
  to: string | null
  /** De dónde salió ese mail (el aviso o el sitio de la empresa), si se sabe. */
  toSource?: string | null
  subject: string
  body: string
  attachments: string[]
  /** Lo que la persona tiene que saber de cómo sale (mail, copia, adjuntos). */
  children?: ReactNode
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex gap-3 py-1">
      <dt className="w-14 shrink-0 text-xs font-medium text-muted">{label}</dt>
      <dd className="min-w-0 text-sm break-words text-ink">{children}</dd>
    </div>
  )
}

/**
 * El mensaje completo como lo vería quien lo recibe: a quién va, con qué asunto,
 * el cuerpo ya completado y los adjuntos. Es solo lectura; se arma a la izquierda.
 */
export function MessagePreview({
  to,
  toSource,
  subject,
  body,
  attachments,
  children,
}: MessagePreviewProps) {
  const t = useT()

  return (
    <div>
      <h3 className="text-sm font-semibold text-ink">{t('message.preview')}</h3>
      <p className="mt-1 text-xs text-muted">{t('message.previewLead')}</p>

      <article className="mt-4">
        {/* El destino y el asunto no son el mensaje: van en su bloque aparte,
            blando y con radio de píldora (squircle en el teléfono). */}
        <div className="rounded-3xl bg-mist px-4 py-2.5">
          <dl className="space-y-1">
            <Row label={t('message.to')}>
              {to ?? <span className="text-muted">{t('message.noEmail')}</span>}
              {to !== null && toSource ? (
                <span className="mt-1 block w-fit max-w-full rounded-full border border-sky/60 bg-surface px-2 py-0.5 text-xs break-words text-soft">
                  {toSource}
                </span>
              ) : null}
            </Row>
            {to === null ? null : (
              <Row label={t('message.subject')}>{subject}</Row>
            )}
          </dl>
        </div>

        {body.trim() === '' ? (
          <p className="py-3 text-sm text-muted">{t('message.empty')}</p>
        ) : (
          <pre className="py-3 font-sans text-sm leading-relaxed whitespace-pre-wrap text-ink">
            {body}
          </pre>
        )}

        <div className="mt-3 flex flex-wrap items-center gap-1.5 rounded-3xl bg-mist px-4 py-2.5">
          <Paperclip aria-hidden className="size-3.5 shrink-0 text-muted" />
          <span className="sr-only">{t('message.attachmentsLabel')}</span>
          {attachments.map((name) => (
            <span
              key={name}
              className="max-w-full truncate rounded-lg border border-sky/50 bg-surface px-2 py-0.5 text-xs text-ink"
            >
              {name}
            </span>
          ))}
        </div>
      </article>

      {children ? (
        <p className="mt-3 text-xs leading-relaxed text-muted">{children}</p>
      ) : null}
    </div>
  )
}
