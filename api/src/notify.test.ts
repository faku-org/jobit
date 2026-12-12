import { afterEach, describe, expect, it, spyOn } from 'bun:test'
import { companyRegistered, notifyEnabled, offerPublished } from './notify.ts'

/* El correo completo sale al log solo en desarrollo; sin esto el test
   dependía de que otro archivo de la suite dejara la variable puesta. */
process.env.ADMIN_INSECURE_COOKIES = 'true'

const saved = {
  notify: process.env.ADMIN_NOTIFY_EMAIL,
  key: process.env.RESEND_API_KEY,
}

afterEach(() => {
  for (const [name, value] of [
    ['ADMIN_NOTIFY_EMAIL', saved.notify],
    ['RESEND_API_KEY', saved.key],
  ] as const) {
    if (value === undefined) delete process.env[name]
    else process.env[name] = value
  }
})

/** Sin clave de Resend el correo se escribe en el log: alcanza para espiarlo. */
function capture(run: () => void): string[] {
  delete process.env.RESEND_API_KEY
  const log = spyOn(console, 'log').mockImplementation(() => {})
  try {
    run()
    return log.mock.calls.map((call) => String(call[0]))
  } finally {
    log.mockRestore()
  }
}

describe('notifyAdmin', () => {
  it('queda apagado sin ADMIN_NOTIFY_EMAIL', () => {
    delete process.env.ADMIN_NOTIFY_EMAIL
    expect(notifyEnabled()).toBe(false)
    expect(capture(() => companyRegistered('Acme'))).toEqual([])
  })

  it('avisa de una empresa nueva con el nombre y el panel', () => {
    process.env.ADMIN_NOTIFY_EMAIL = 'admin@example.com'
    const [line] = capture(() => companyRegistered('Acme'))
    expect(line).toContain('admin@example.com')
    expect(line).toContain('Empresa nueva para aprobar: Acme')
    /* El cuerpo abre con el título del aviso, antes del detalle. */
    expect(line).toContain('\nEmpresa nueva para aprobar\n\nAcme se registró')
    expect(line).toContain('/admin')
  })

  it('no deja pasar saltos de línea del nombre al asunto', () => {
    process.env.ADMIN_NOTIFY_EMAIL = 'admin@example.com'
    const [line] = capture(() => offerPublished('Acme\nBcc: x', 'Dev\r\nfoo'))
    expect(line?.split('\n')[0]).toBe(
      '[jobit] correo para admin@example.com: [JobIt] Oferta publicada: Dev foo',
    )
  })
})
