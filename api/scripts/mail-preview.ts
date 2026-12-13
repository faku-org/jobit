import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { publicOrigin } from '../src/mail.ts'
import { codeMail, linkMail, renderMail } from '../src/mail-layout.ts'

/**
 * Renderiza una muestra de cada plantilla de correo a `api/.mail-preview/`
 * para abrirla en el navegador y ver cómo queda (la carpeta está en el
 * `.gitignore`: es salida local, no se versiona).
 *
 * Uso: `bun run --cwd api mail:preview`. La alerta se arma con el
 * `alertMail` de verdad; el resto repite los bloques de cada llamador con
 * datos de ejemplo: si cambia un texto en un llamador, hay que reflejarlo
 * acá para que la muestra siga siendo fiel.
 */
process.env.DB_FILE = process.env.DB_FILE ?? ':memory:'
const { alertMail } = await import('../src/alerts.ts')

const origin = publicOrigin()
const company = 'Empresa Ejemplo S.A.'
const verifyUrl = `${origin}/api/empresas/verify?c=empresa-1&k=contact&t=token-de-prueba`
const resetUrl = `${origin}/empresas?recuperar=empresa-1.token-de-prueba`

const samples: Record<string, string> = {
  'codigo-cuenta': codeMail({
    subject: 'Tu código de JobIt',
    heading: 'Confirmá tu correo',
    preheader: 'Tu código para confirmar este correo en JobIt',
    intro: 'Te escribimos este código para confirmar la dirección:',
    code: '123456',
    note: 'Vence en 15 minutos. Si no lo pediste, ignorá este mensaje: sin el código el correo no se guarda.',
    footerNote:
      'Recibiste este correo porque pediste confirmar esta dirección en JobIt.',
  }).html,
  'verificar-correo': linkMail({
    subject: 'Verificá el correo de contacto de tu empresa',
    heading: 'Confirmá el correo de tu empresa',
    preheader: 'Confirmá este correo para tu cuenta de JobIt',
    intro: `${company}: cargaste esta dirección en JobIt y falta confirmarla.`,
    buttonLabel: 'Confirmar correo',
    url: verifyUrl,
    note: 'El enlace vence en 24 horas. Si no fuiste vos, ignorá este mensaje.',
    footerNote:
      'Recibiste este correo porque cargaste esta dirección en una cuenta de empresa de JobIt.',
  }).html,
  'recuperar-acceso': linkMail({
    subject: 'Recuperar el acceso a tu empresa en JobIt',
    heading: 'Recuperá el acceso',
    preheader: 'Pediste recuperar el acceso a tu empresa en JobIt',
    intro: `${company}: pediste un enlace para volver a entrar.`,
    buttonLabel: 'Recuperar acceso',
    url: resetUrl,
    note: 'El enlace vence en 30 minutos y sirve una sola vez. Si no fuiste vos, ignorá este mensaje: tu contraseña no cambia.',
    footerNote:
      'Recibiste este correo porque pediste recuperar el acceso a una cuenta de empresa de JobIt.',
  }).html,
  'codigo-contrasena': codeMail({
    subject: 'Código para cambiar la contraseña',
    heading: 'Código para cambiar la contraseña',
    preheader: 'Tu código para cambiar la contraseña de tu empresa',
    intro: `${company}: poné este código para seguir.`,
    code: '654321',
    note: 'Vence en 15 minutos. Si no fuiste vos, ignorá este mensaje: tu contraseña no cambia.',
    footerNote:
      'Recibiste este correo porque pediste un código para cambiar la contraseña de tu empresa en JobIt.',
  }).html,
  'cuenta-desactivada': linkMail({
    subject: 'Tu cuenta de empresa en JobIt quedó desactivada',
    heading: 'Tu cuenta de empresa quedó desactivada',
    preheader: 'Desactivaste la cuenta: así volvés a entrar',
    intro: `${company}: para volver a entrar, elegí una contraseña nueva:`,
    buttonLabel: 'Elegir una contraseña nueva',
    url: resetUrl,
    note: 'El enlace vence en 30 minutos y sirve una sola vez. Si no fuiste vos, escribinos: no hagas nada con este enlace.',
    footerNote:
      'Recibiste este correo porque desactivaste la cuenta de empresa en JobIt.',
  }).html,
  alertas:
    alertMail(
      { name: company },
      [
        {
          offer_id: 'oferta-1',
          title: 'Vendedor para local de Pocitos',
          kind: 'no_visits',
          detail: 'Nadie la abrió en los últimos 7 días.',
        },
        {
          offer_id: 'oferta-2',
          title: 'Administrativa part-time',
          kind: 'views_no_applies',
          detail:
            'Ayer tuvo 42 vistas, 12 veces el promedio de la semana anterior, y nadie salió al aviso.',
        },
      ],
      'contacto@empresa.example',
    ).html ?? '',
  'aviso-admin': renderMail({
    subject: '[JobIt] Empresa nueva para aprobar: Empresa Ejemplo S.A.',
    preheader: 'Empresa Ejemplo S.A. se registró y espera aprobación.',
    blocks: [
      { type: 'heading', text: 'Empresa nueva para aprobar' },
      {
        type: 'paragraph',
        text: 'Empresa Ejemplo S.A. se registró y espera aprobación.',
      },
      {
        type: 'button',
        label: 'Abrir el panel',
        url: `${origin}/admin`,
      },
    ],
    footerNote:
      'Recibiste este aviso porque JobIt tiene configurado este correo como dirección de administración.',
  }).html,
}

const outDir = join(import.meta.dir, '..', '.mail-preview')
mkdirSync(outDir, { recursive: true })
for (const [name, html] of Object.entries(samples)) {
  writeFileSync(join(outDir, `${name}.html`), html)
  console.log(`[jobit] muestra de correo: ${name}.html`)
}
console.log(`[jobit] muestras en ${outDir}`)
