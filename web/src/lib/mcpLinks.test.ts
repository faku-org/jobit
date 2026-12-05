import { describe, expect, test } from 'bun:test'
import {
  CLAUDE_CONNECTORS_URL,
  MCP_SERVER_NAME,
  PUBLIC_ORIGIN,
  base64Utf8,
  claudeCodeCommand,
  cursorInstallUrl,
  mcpUrl,
  vscodeInstallUrl,
} from './mcpLinks.ts'

const ORIGIN = 'https://jobs.wefaber.net'

describe('PUBLIC_ORIGIN', () => {
  test('es un origen http(s) sin path', () => {
    const url = new URL(PUBLIC_ORIGIN)
    expect(['http:', 'https:']).toContain(url.protocol)
    expect(url.pathname).toBe('/')
  })
})

describe('mcpUrl', () => {
  test('arma la URL del endpoint sobre el origen', () => {
    expect(mcpUrl(ORIGIN)).toBe('https://jobs.wefaber.net/mcp')
  })

  test('ignora el path del origen', () => {
    expect(mcpUrl('http://localhost:3000/algo')).toBe(
      'http://localhost:3000/mcp',
    )
  })
})

describe('base64Utf8', () => {
  test('codifica texto no ASCII como UTF-8', () => {
    const text = '{"nombre":"Ñandú ✓"}'
    const decoded = new TextDecoder().decode(
      Uint8Array.from(atob(base64Utf8(text)), (char) => char.charCodeAt(0)),
    )
    expect(decoded).toBe(text)
  })
})

describe('cursorInstallUrl', () => {
  test('usa el esquema y la ruta del deep link de Cursor', () => {
    const url = new URL(cursorInstallUrl(ORIGIN))
    expect(url.protocol).toBe('cursor:')
    expect(url.host).toBe('anysphere.cursor-deeplink')
    expect(url.pathname).toBe('/mcp/install')
  })

  test('el nombre es jobit y la config es base64 del JSON con la URL', () => {
    const url = new URL(cursorInstallUrl(ORIGIN))
    expect(url.searchParams.get('name')).toBe(MCP_SERVER_NAME)
    const config = url.searchParams.get('config') ?? ''
    expect(JSON.parse(atob(config))).toEqual({
      url: 'https://jobs.wefaber.net/mcp',
    })
  })

  test('el base64 viaja escapado en la query (puede traer +, / o =)', () => {
    const link = cursorInstallUrl(ORIGIN)
    const raw = link.slice(link.indexOf('config=') + 'config='.length)
    expect(raw).not.toMatch(/[+/=]/)
    const config = new URL(link).searchParams.get('config') ?? ''
    expect(JSON.parse(atob(config))).toEqual({
      url: 'https://jobs.wefaber.net/mcp',
    })
  })
})

describe('vscodeInstallUrl', () => {
  test('usa vscode:mcp/install con el JSON url-encoded', () => {
    const link = vscodeInstallUrl(ORIGIN)
    expect(link.startsWith('vscode:mcp/install?')).toBe(true)
    const json = decodeURIComponent(link.slice('vscode:mcp/install?'.length))
    expect(JSON.parse(json)).toEqual({
      name: 'jobit',
      type: 'http',
      url: 'https://jobs.wefaber.net/mcp',
    })
  })

  test('el JSON no deja caracteres crudos que rompan la query', () => {
    const query = vscodeInstallUrl(ORIGIN).slice('vscode:mcp/install?'.length)
    expect(query).not.toMatch(/[{}":\s]/)
  })
})

describe('claudeCodeCommand', () => {
  test('agrega el servidor por HTTP en Claude Code', () => {
    expect(claudeCodeCommand(ORIGIN)).toBe(
      'claude mcp add --transport http jobit https://jobs.wefaber.net/mcp',
    )
  })
})

describe('constantes', () => {
  test('la página de conectores de Claude es la de claude.ai', () => {
    expect(CLAUDE_CONNECTORS_URL).toBe('https://claude.ai/settings/connectors')
  })
})
