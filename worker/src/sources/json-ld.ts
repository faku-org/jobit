/** Helpers para leer el bloque JSON-LD `JobPosting` de una página de detalle. */
type Row = Record<string, unknown>

const isRow = (value: unknown): value is Row =>
  value !== null && typeof value === 'object' && !Array.isArray(value)

function nodesOf(payload: unknown): Row[] {
  if (payload === null || typeof payload !== 'object') return []
  if (Array.isArray(payload)) return payload.filter(isRow)
  const graph = (payload as Row)['@graph']
  if (Array.isArray(graph)) return graph.filter(isRow)
  return [payload as Row]
}

/** El bloque JSON-LD `JobPosting` del detalle, o null. */
export function jobPostingFromHtml(html: string): Row | null {
  const scripts = html.matchAll(
    /<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/g,
  )
  for (const script of scripts) {
    try {
      const nodes = nodesOf(JSON.parse(script[1] ?? ''))
      const found = nodes.find((node) => {
        const type = node['@type']
        return (
          type === 'JobPosting' ||
          (Array.isArray(type) && type.includes('JobPosting'))
        )
      })
      if (found) return found
    } catch {
      /* un bloque roto no invalida los otros */
    }
  }
  return null
}
