import { readFileSync } from 'node:fs'
import { describe, expect, test } from 'bun:test'

/**
 * Guardarraíles del origen detrás de Cloudflare.
 *
 * Todo el modelo de proxy de este servicio descansa en dos supuestos:
 *
 * 1. Al origen solo llega el edge de Cloudflare (o el propio host, para el
 *    health check local). Sin el gate, cualquiera que conozca la IP del
 *    servidor pide directo, se saltea el WAF y los límites del edge, y
 *    puede escribir cabeceras como `CF-Connecting-IP` a su antojo: la API
 *    las creería porque fueron escritas para el edge.
 * 2. `X-Forwarded-For` se agrega, nunca se reemplaza: la entrada que vale
 *    es la última, la que nginx agregó. Si un location pasa el header del
 *    cliente tal cual (`$http_x_forwarded_for`), la primera entrada vuelve
 *    a ser falsificable y con ella se reinicia cada límite por IP (ver
 *    `clientKey` en `limit.ts` y sus tests).
 *
 * El snippet del gate lo genera el host (`~/deploy/refresh-cloudflare-ips.sh`,
 * ver docs/deploy.md); acá solo se exige que nginx lo incluya y corte con
 * 403, y que ningún location reemplace la cadena de X-Forwarded-For.
 */
const nginx = readFileSync(
  new URL('../../deploy/nginx.conf', import.meta.url),
  'utf8',
)

describe('proxy trust (deploy/nginx.conf)', () => {
  test('incluye el gate del edge de Cloudflare', () => {
    expect(nginx).toContain(
      'include /etc/nginx/snippets/cloudflare-edge-gate.conf;',
    )
  })

  test('corta con 403 lo que no viene del edge ni del propio host', () => {
    expect(nginx).toContain('if ($cf_edge_allowed = 0) { return 403; }')
  })

  test('X-Forwarded-For siempre se agrega, nunca se reemplaza', () => {
    const directives = [
      ...nginx.matchAll(/proxy_set_header\s+X-Forwarded-For\s+([^;]+);/gi),
    ]
    expect(directives.length).toBeGreaterThan(0)
    for (const directive of directives) {
      expect(directive[1]?.trim()).toBe('$proxy_add_x_forwarded_for')
    }
  })

  test('ninguna cabecera del cliente pasa tal cual como X-Forwarded-For', () => {
    expect(nginx).not.toContain('$http_x_forwarded_for')
  })
})
