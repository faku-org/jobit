import { spawnSync } from 'node:child_process'
import {
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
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
 * El snippet del gate lo genera `deploy/refresh-cloudflare-ips.sh` (ver
 * docs/deploy.md); acá se exige que nginx lo incluya y corte con 403, que
 * ningún location reemplace la cadena de X-Forwarded-For, y que el script
 * siga emitiendo todos los rangos oficiales de Cloudflare en los dos snippets
 * (realip y gate) sin depender de la red.
 */
const nginx = readFileSync(
  new URL('../../deploy/nginx.conf', import.meta.url),
  'utf8',
)
const script = fileURLToPath(
  new URL('../../deploy/refresh-cloudflare-ips.sh', import.meta.url),
).replaceAll('\\', '/')

// Rangos oficiales publicados por Cloudflare (cloudflare.com/ips-v4 y /ips-v6).
// Si Cloudflare agrega o quita alguno, se actualiza este fixture y el script
// tiene que emitir exactamente los mismos en ambos snippets.
const CLOUDFLARE_V4 = [
  '173.245.48.0/20',
  '103.21.244.0/22',
  '103.22.200.0/22',
  '103.31.4.0/22',
  '141.101.64.0/18',
  '108.162.192.0/18',
  '190.93.240.0/20',
  '188.114.96.0/20',
  '197.234.240.0/22',
  '198.41.128.0/17',
  '162.158.0.0/15',
  '104.16.0.0/13',
  '104.24.0.0/14',
  '172.64.0.0/13',
  '131.0.72.0/22',
] as const
const CLOUDFLARE_V6 = [
  '2400:cb00::/32',
  '2606:4700::/32',
  '2803:f800::/32',
  '2405:b500::/32',
  '2405:8100::/32',
  '2a06:98c0::/29',
  '2c0f:f248::/32',
] as const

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

describe('refresh-cloudflare-ips.sh', () => {
  test('genera los dos snippets con todos los rangos oficiales', () => {
    const dir = mkdtempSync(join(tmpdir(), 'jobit-cloudflare-'))
    try {
      mkdirSync(join(dir, 'out'))
      writeFileSync(join(dir, 'ips-v4.txt'), `${CLOUDFLARE_V4.join('\n')}\n`)
      writeFileSync(join(dir, 'ips-v6.txt'), `${CLOUDFLARE_V6.join('\n')}\n`)
      const result = spawnSync('bash', [script], {
        cwd: dir,
        encoding: 'utf8',
        env: {
          ...process.env,
          CLOUDFLARE_IPS_V4_FILE: 'ips-v4.txt',
          CLOUDFLARE_IPS_V6_FILE: 'ips-v6.txt',
          CLOUDFLARE_REALIP_CONF: 'out/cloudflare-realip.conf',
          CLOUDFLARE_EDGE_GATE_CONF: 'out/cloudflare-edge-gate.conf',
        },
      })
      expect(result.status, result.stderr).toBe(0)

      const realip = readFileSync(
        join(dir, 'out', 'cloudflare-realip.conf'),
        'utf8',
      )
      const gate = readFileSync(
        join(dir, 'out', 'cloudflare-edge-gate.conf'),
        'utf8',
      )
      for (const ip of [...CLOUDFLARE_V4, ...CLOUDFLARE_V6]) {
        expect(realip).toContain(`set_real_ip_from ${ip};`)
        expect(gate).toContain(`    ${ip} 1;`)
      }
      expect(realip).toContain('real_ip_header CF-Connecting-IP;')
      expect(gate).toContain('geo $cf_peer_addr $cf_edge_allowed {')
      expect(gate).toContain('127.0.0.1/32 1;')
      expect(gate).toContain('::1/128 1;')
      expect(readdirSync(join(dir, 'out')).sort()).toEqual([
        'cloudflare-edge-gate.conf',
        'cloudflare-realip.conf',
      ])
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  })
})
