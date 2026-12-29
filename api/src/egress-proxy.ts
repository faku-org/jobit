import net from 'node:net'

/**
 * El contenedor `jobit-proxy` (docs/contenedores.md, etapa 2): la única salida a
 * internet de la API y de las alertas. Solo abre túneles (`CONNECT`) al puerto
 * 443 de los dominios de esta lista. No ve lo que va adentro (es TLS) y no
 * importa nada del repo: es lo único que hay que leer para saber qué deja pasar.
 *
 * `cambiar.sh` lee la lista de acá: un dominio por línea, entre comillas.
 */
export const DOMAINS = [
  'api.anthropic.com',
  'api.cloudflare.com',
  'api.dlocalgo.com',
  'api-sbx.dlocalgo.com',
  'api.elevenlabs.io',
  'api.indexnow.org',
  'api.resend.com',
  'cotizaciones.bcu.gub.uy',
  'oauth2.googleapis.com',
  'searchconsole.googleapis.com',
  'treg.to',
]

/**
 * La lista más el equipo de Cloudflare Access, exacto: cualquiera puede crear
 * un equipo propio bajo `cloudflareaccess.com`.
 */
export function allowedHosts(team = ''): Set<string> {
  const host = team
    .trim()
    .toLowerCase()
    .replace(/^https:\/\//, '')
    .replace(/\/+$/, '')
  return new Set(
    /^[a-z0-9-]+\.cloudflareaccess\.com$/.test(host)
      ? [...DOMAINS, host]
      : DOMAINS,
  )
}

const MAX_HEAD = 8 * 1024
const HEAD_TIMEOUT_MS = 10_000
/** Una respuesta de IA puede tardar; un túnel mudo más que esto, no sirve. */
const IDLE_TIMEOUT_MS = 5 * 60_000

const reply = (status: string): string =>
  `HTTP/1.1 ${status}\r\ncontent-length: 0\r\nconnection: close\r\n\r\n`

export function createProxy(
  allowed: Set<string>,
  dial: (host: string) => net.Socket = (host) => net.connect(443, host),
): net.Server {
  return net.createServer((client) => {
    let head = Buffer.alloc(0)
    client.on('error', () => client.destroy())
    client.setTimeout(HEAD_TIMEOUT_MS, () => client.destroy())

    const read = (chunk: Buffer): void => {
      head = Buffer.concat([head, chunk])
      const end = head.indexOf('\r\n\r\n')
      if (end < 0) {
        if (head.length > MAX_HEAD) client.destroy()
        return
      }
      client.off('data', read)
      client.pause()

      const line = head.subarray(0, head.indexOf('\r\n')).toString('latin1')
      const host = /^CONNECT ([a-z0-9.-]+):443 HTTP\/1\.[01]$/i
        .exec(line)?.[1]
        ?.toLowerCase()
      if (!host || !allowed.has(host)) {
        // Solo método y destino: un pedido sin túnel lleva la ruta entera.
        const target = /^CONNECT [a-z0-9.:[\]-]{1,200}/i.exec(line)?.[0]
        console.log(`[proxy] rechazado ${target ?? '(no es CONNECT)'}`)
        client.end(reply('403 Forbidden'))
        client.resume()
        return
      }

      const upstream = dial(host)
      upstream.on('error', () => client.end(reply('502 Bad Gateway')))
      client.on('close', () => upstream.destroy())
      upstream.once('connect', () => {
        client.write('HTTP/1.1 200 Connection Established\r\n\r\n')
        const early = head.subarray(end + 4)
        if (early.length > 0) upstream.write(early)
        client.setTimeout(IDLE_TIMEOUT_MS)
        client.pipe(upstream)
        upstream.pipe(client)
        client.resume()
      })
    }
    client.on('data', read)
  })
}

if (import.meta.main) {
  createProxy(allowedHosts(process.env.CF_ACCESS_TEAM_DOMAIN)).listen(
    3128,
    '0.0.0.0',
    () => console.log('[proxy] escuchando en :3128'),
  )
}
