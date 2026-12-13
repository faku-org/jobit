import { publicOrigin, sendMail } from './mail.ts'
import { renderMail } from './mail-layout.ts'

/**
 * Avisa al admin de que hay algo para mirar en el panel (una empresa que se
 * registró y espera aprobación, una oferta que salió publicada).
 *
 * Es opcional y está apagado por defecto: sin `ADMIN_NOTIFY_EMAIL` no hace
 * nada. El aviso lleva solo el nombre de la empresa y un enlace al panel, nunca
 * un dato de contacto ni el contenido de la oferta, y no se guarda en ningún
 * lado: sale por el mismo canal de correo que las verificaciones.
 *
 * Un aviso que falla no puede tirar abajo la acción que lo originó, así que
 * nunca lanza y quien llama no lo espera.
 */
const target = (): string => (process.env.ADMIN_NOTIFY_EMAIL ?? '').trim()

export const notifyEnabled = (): boolean => target() !== ''

/** Una sola línea: el nombre lo escribió un tercero y va a un asunto. */
const oneLine = (value: string): string =>
  value.replace(/\s+/g, ' ').trim().slice(0, 80)

export function notifyAdmin(
  subject: string,
  detail: string,
  heading: string,
): void {
  const to = target()
  if (!to) return

  void sendMail({
    to,
    ...renderMail({
      subject: `[JobIt] ${oneLine(subject)}`,
      preheader: oneLine(detail),
      blocks: [
        { type: 'heading', text: heading },
        { type: 'paragraph', text: detail },
        {
          type: 'button',
          label: 'Abrir el panel',
          url: `${publicOrigin()}/admin`,
        },
      ],
      footerNote:
        'Recibiste este aviso porque JobIt tiene configurado este correo como dirección de administración.',
    }),
  }).catch(() => {})
}

export const companyRegistered = (name: string): void =>
  notifyAdmin(
    `Empresa nueva para aprobar: ${name}`,
    `${oneLine(name)} se registró y espera aprobación.`,
    'Empresa nueva para aprobar',
  )

export const offerPublished = (company: string, title: string): void =>
  notifyAdmin(
    `Oferta publicada: ${title}`,
    `${oneLine(company)} publicó "${oneLine(title)}".`,
    'Oferta publicada',
  )
