import net from 'node:net'
import { afterAll, beforeAll, describe, expect, test } from 'bun:test'
import { allowedHosts, createProxy } from './egress-proxy.ts'

// El destino es un eco local: lo que se prueba es a quién se le abre el túnel.
const echo = net.createServer((socket) => socket.pipe(socket))
const dialed: string[] = []
const proxy = createProxy(new Set(['api.resend.com']), (host) => {
  dialed.push(host)
  return net.connect((echo.address() as net.AddressInfo).port, '127.0.0.1')
})

const listen = (server: net.Server) =>
  new Promise<void>((done) => server.listen(0, '127.0.0.1', done))

beforeAll(async () => {
  await listen(echo)
  await listen(proxy)
})
afterAll(() => {
  proxy.close()
  echo.close()
})

/** Manda `request` al proxy y junta la respuesta hasta ver `until` o el corte. */
function talk(request: string, until = 'ping'): Promise<string> {
  return new Promise((done, fail) => {
    const { port } = proxy.address() as net.AddressInfo
    const socket = net.connect(port, '127.0.0.1', () => socket.write(request))
    let got = ''
    socket.on('data', (chunk) => {
      got += chunk
      if (got.includes(until)) socket.end()
    })
    socket.on('close', () => done(got))
    socket.on('error', fail)
  })
}

describe('proxy de salida', () => {
  test('abre el túnel a un dominio de la lista', async () => {
    const got = await talk('CONNECT api.resend.com:443 HTTP/1.1\r\n\r\nping')
    expect(got).toStartWith('HTTP/1.1 200')
    expect(got).toEndWith('ping')
    expect(dialed).toEqual(['api.resend.com'])
  })

  test.each([
    'CONNECT example.com:443 HTTP/1.1',
    'CONNECT 1.1.1.1:443 HTTP/1.1',
    'CONNECT api.resend.com:80 HTTP/1.1',
    'CONNECT api.resend.com.example.com:443 HTTP/1.1',
    'CONNECT user@api.resend.com:443 HTTP/1.1',
    'GET http://api.resend.com/ HTTP/1.1',
  ])('rechaza %s', async (line) => {
    const before = dialed.length
    expect(await talk(`${line}\r\n\r\n`)).toStartWith('HTTP/1.1 403')
    expect(dialed).toHaveLength(before)
  })

  test('el equipo de Access entra exacto y nada más de ese dominio', () => {
    const hosts = allowedHosts('https://mi-equipo.cloudflareaccess.com/')
    expect(hosts.has('mi-equipo.cloudflareaccess.com')).toBe(true)
    expect(hosts.has('otro.cloudflareaccess.com')).toBe(false)
    expect(allowedHosts('example.com').has('example.com')).toBe(false)
  })
})
