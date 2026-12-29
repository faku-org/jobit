/**
 * Saca etiquetas HTML recorriendo el texto una sola vez, sin regex sobre las
 * etiquetas. El contenido de script y style se descarta, y los párrafos, saltos
 * de línea y ítems de lista se conservan como texto plano.
 */
export function stripTags(value: string, separator = ''): string {
  const lower = value.toLowerCase()
  let out = ''
  let i = 0
  while (i < value.length) {
    const lt = value.indexOf('<', i)
    if (lt === -1) {
      out += value.slice(i)
      break
    }
    out += value.slice(i, lt)
    const gt = value.indexOf('>', lt + 1)
    if (gt === -1) break
    const raw = lower.slice(lt + 1, gt).trim()
    const closing = raw.startsWith('/')
    const name = raw.replace(/^\/+/, '').match(/^[a-z0-9]+/)?.[0] ?? ''
    if (!closing && (name === 'script' || name === 'style')) {
      const close = lower.indexOf(`</${name}`, gt + 1)
      if (close === -1) break
      const closeGt = value.indexOf('>', close)
      if (closeGt === -1) break
      i = closeGt + 1
      continue
    }
    if (
      closing &&
      ['p', 'li', 'div', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'tr'].includes(
        name,
      )
    ) {
      out += '\n'
    } else if (name === 'br') {
      out += '\n'
    } else if (!closing && name === 'li') {
      out += '- '
    } else {
      out += separator
    }
    i = gt + 1
  }
  return out
}
