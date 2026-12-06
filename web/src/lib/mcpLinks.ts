/**
 * Enlaces y comandos para conectar un cliente MCP a JobIt en un clic. Funciones
 * puras: no tocan el DOM ni la red, así que se prueban sin navegador.
 *
 * Formatos verificados en la documentación de cada cliente:
 * - Cursor: `cursor://anysphere.cursor-deeplink/mcp/install?name=…&config=<base64 del JSON>`
 *   (cursor.com/docs/mcp/install-links). El base64 se escapa con
 *   `encodeURIComponent` porque puede traer `+`, `/` y `=`.
 * - VS Code: `vscode:mcp/install?<JSON con encodeURIComponent>`
 *   (code.visualstudio.com/docs/copilot/guides/mcp-developer-guide).
 * - Claude: no hay enlace público; se agrega como conector personalizado con la
 *   URL. Claude Code usa `claude mcp add --transport http`.
 */

export const MCP_SERVER_NAME = 'jobit'

/**
 * Origen público del MCP hosteado. Los enlaces y comandos que se le dan al
 * usuario apuntan acá, nunca a `window.location.origin` (en desarrollo sería
 * localhost). Se puede cambiar al compilar con `VITE_PUBLIC_ORIGIN`
 * (ver `web/.env.example`).
 */
export const PUBLIC_ORIGIN: string =
  import.meta.env?.VITE_PUBLIC_ORIGIN || 'https://jobs.wefaber.net'

export const CLAUDE_CONNECTORS_URL = 'https://claude.ai/settings/connectors'

export function mcpUrl(origin: string): string {
  return new URL('/mcp', origin).href
}

/** base64 de un texto UTF-8 (`btoa` solo acepta Latin-1). */
export function base64Utf8(text: string): string {
  let binary = ''
  for (const byte of new TextEncoder().encode(text)) {
    binary += String.fromCharCode(byte)
  }
  return btoa(binary)
}

export function cursorInstallUrl(origin: string): string {
  const config = base64Utf8(JSON.stringify({ url: mcpUrl(origin) }))
  return `cursor://anysphere.cursor-deeplink/mcp/install?name=${MCP_SERVER_NAME}&config=${encodeURIComponent(config)}`
}

export function vscodeInstallUrl(origin: string): string {
  const config = JSON.stringify({
    name: MCP_SERVER_NAME,
    type: 'http',
    url: mcpUrl(origin),
  })
  return `vscode:mcp/install?${encodeURIComponent(config)}`
}

export function claudeCodeCommand(origin: string): string {
  return `claude mcp add --transport http ${MCP_SERVER_NAME} ${mcpUrl(origin)}`
}
