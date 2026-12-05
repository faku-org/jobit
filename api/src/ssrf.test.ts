import { describe, expect, test } from 'bun:test'
import {
  BlockedError,
  type Lookup,
  checkUrl,
  isPublicIp,
  publicAddresses,
} from './ssrf.ts'

const blocked = (raw: string): string | null => {
  try {
    checkUrl(raw)
    return null
  } catch (error) {
    return error instanceof BlockedError ? error.reason : 'other'
  }
}

describe('checkUrl: lo que se rechaza sin resolver nada', () => {
  test('acepta un sitio público en http y https', () => {
    expect(checkUrl('https://ana.dev/').hostname).toBe('ana.dev')
    expect(checkUrl('http://ana.dev/portfolio').protocol).toBe('http:')
    expect(checkUrl('https://ana.dev:443/').hostname).toBe('ana.dev')
    expect(checkUrl('https://93.184.216.34/').hostname).toBe('93.184.216.34')
    expect(
      checkUrl('https://[2606:2800:220:1:248:1893:25c8:1946]/').hostname,
    ).toBe('[2606:2800:220:1:248:1893:25c8:1946]')
  })

  test.each([
    'file:///etc/passwd',
    'ftp://ana.dev/',
    'gopher://ana.dev/',
    'javascript:alert(1)',
    'data:text/html,hola',
    'wss://ana.dev/',
    'blob:https://ana.dev/uuid',
  ])('esquema que no es http(s): %s', (raw) => {
    expect(blocked(raw)).toBe('scheme')
  })

  test('texto que no es una URL', () => {
    expect(blocked('')).toBe('url')
    expect(blocked('ana.dev')).toBe('url')
    expect(blocked('no es una url')).toBe('url')
  })

  test('credenciales embebidas', () => {
    expect(blocked('https://usuario:clave@ana.dev/')).toBe('credentials')
    expect(blocked('https://usuario@ana.dev/')).toBe('credentials')
  })

  test.each([
    'https://ana.dev:22/',
    'https://ana.dev:8080/',
    'http://ana.dev:6379/',
    'https://ana.dev:3000/',
  ])('puerto que no es 80 ni 443: %s', (raw) => {
    expect(blocked(raw)).toBe('port')
  })

  test.each([
    'http://localhost/',
    'http://LOCALHOST/',
    'http://localhost./',
    'http://foo.localhost/',
    'http://intranet/',
    'http://router.local/',
    'http://metadata.google.internal/computeMetadata/v1/',
    'http://db.corp/',
    'http://mi.lan/',
    'http://x.example/',
    'http://x.test/',
    'http://abc.onion/',
  ])('nombre que nunca es público: %s', (raw) => {
    expect(blocked(raw)).toBe('host')
  })

  test.each([
    ['loopback', 'http://127.0.0.1/'],
    ['loopback fuera de 127.0.0.1', 'http://127.1.2.3/'],
    ['sin ruta de red', 'http://0.0.0.0/'],
    ['entero decimal', 'http://2130706433/'],
    ['hexadecimal', 'http://0x7f000001/'],
    ['hexadecimal por octeto', 'http://0x7f.0.0.1/'],
    ['octal', 'http://017700000001/'],
    ['forma corta', 'http://127.1/'],
    ['10/8', 'http://10.0.0.5/'],
    ['172.16/12 abajo', 'http://172.16.0.1/'],
    ['172.16/12 arriba', 'http://172.31.255.254/'],
    ['192.168/16', 'http://192.168.1.1/'],
    ['link-local', 'http://169.254.1.1/'],
    [
      'metadata de AWS, GCP y Azure',
      'http://169.254.169.254/latest/meta-data/',
    ],
    ['metadata de Alibaba (CGNAT)', 'http://100.100.100.200/latest/meta-data/'],
    ['CGNAT', 'http://100.64.0.1/'],
    ['multicast', 'http://224.0.0.1/'],
    ['reservada', 'http://240.0.0.1/'],
    ['broadcast', 'http://255.255.255.255/'],
    ['benchmarking', 'http://198.18.0.1/'],
    ['documentación', 'http://192.0.2.1/'],
    ['IPv6 loopback', 'http://[::1]/'],
    ['IPv6 sin especificar', 'http://[::]/'],
    ['IPv6 mapeada a loopback', 'http://[::ffff:127.0.0.1]/'],
    ['IPv6 mapeada en hexadecimal', 'http://[::ffff:7f00:1]/'],
    ['IPv6 mapeada a metadata', 'http://[::ffff:169.254.169.254]/'],
    ['IPv6 mapeada a 10/8', 'http://[::ffff:10.0.0.1]/'],
    ['IPv6 compatible', 'http://[::127.0.0.1]/'],
    ['IPv6 unique local', 'http://[fd00::1]/'],
    ['metadata de AWS por IPv6', 'http://[fd00:ec2::254]/latest/meta-data/'],
    ['IPv6 link-local', 'http://[fe80::1]/'],
    ['IPv6 multicast', 'http://[ff02::1]/'],
    ['NAT64 a loopback', 'http://[64:ff9b::7f00:1]/'],
    ['NAT64 local', 'http://[64:ff9b:1::1]/'],
    ['6to4 a loopback', 'http://[2002:7f00:1::1]/'],
    ['Teredo', 'http://[2001:0:4136:e378:8000:63bf:3fff:fdd2]/'],
    ['documentación IPv6', 'http://[2001:db8::1]/'],
  ])('IP que no es pública: %s', (_name, raw) => {
    expect(blocked(raw)).toBe('private')
  })

  test('el puerto y el esquema ganan aunque la IP sea pública', () => {
    expect(blocked('ftp://93.184.216.34/')).toBe('scheme')
    expect(blocked('http://93.184.216.34:22/')).toBe('port')
  })
})

describe('isPublicIp', () => {
  test('deja pasar unicast global', () => {
    for (const ip of [
      '8.8.8.8',
      '1.1.1.1',
      '93.184.216.34',
      '172.15.255.255',
      '172.32.0.1',
      '100.63.255.255',
      '100.128.0.1',
      '2606:4700:4700::1111',
      '2a00:1450:4001::200e',
      '::ffff:8.8.8.8',
      '64:ff9b::808:808',
      '2002:808:808::1',
    ]) {
      expect(isPublicIp(ip)).toBe(true)
    }
  })

  test('lo que no se entiende no pasa', () => {
    for (const ip of ['', 'localhost', '1.2.3', '999.1.1.1', 'fe80::1%eth0']) {
      expect(isPublicIp(ip)).toBe(false)
    }
  })
})

describe('publicAddresses: el DNS también se revisa', () => {
  const answer =
    (...addresses: string[]): Lookup =>
    async () =>
      addresses.map((address) => ({
        address,
        family: address.includes(':') ? (6 as const) : (4 as const),
      }))

  test('un nombre que resuelve a una IP pública pasa', async () => {
    expect(await publicAddresses('ana.dev', answer('93.184.216.34'))).toEqual([
      { address: '93.184.216.34', family: 4 },
    ])
  })

  test.each([
    ['loopback', '127.0.0.1'],
    ['red interna', '10.1.2.3'],
    ['metadata', '169.254.169.254'],
    ['IPv6 interna', 'fd00::1'],
    ['IPv6 mapeada', '::ffff:10.0.0.1'],
  ])(
    'un nombre público que resuelve a una IP privada se rechaza: %s',
    async (_name, ip) => {
      await expect(
        publicAddresses('ana.dev', answer(ip)),
      ).rejects.toMatchObject({
        reason: 'private',
      })
    },
  )

  test('una respuesta mezclada se rechaza entera', async () => {
    await expect(
      publicAddresses('ana.dev', answer('93.184.216.34', '10.0.0.1')),
    ).rejects.toMatchObject({ reason: 'private' })
    await expect(
      publicAddresses('ana.dev', answer('10.0.0.1', '93.184.216.34')),
    ).rejects.toMatchObject({ reason: 'private' })
  })

  test('sin respuesta no hay a dónde ir', async () => {
    await expect(publicAddresses('ana.dev', answer())).rejects.toMatchObject({
      reason: 'host',
    })
  })

  test('una IP literal no consulta el DNS', async () => {
    const never: Lookup = async () => {
      throw new Error('no debía consultar el DNS')
    }
    expect(await publicAddresses('[2606:4700:4700::1111]', never)).toHaveLength(
      1,
    )
    await expect(publicAddresses('127.0.0.1', never)).rejects.toMatchObject({
      reason: 'private',
    })
  })
})
