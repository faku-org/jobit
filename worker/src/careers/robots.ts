interface Rule {
  allow: boolean
  pattern: RegExp
  length: number
}

/** `*` wildcard and `$` anchor, as in the robots.txt spec. */
function toPattern(path: string): RegExp {
  const escaped = path.replace(/[.+?^{}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*')
  return new RegExp(`^${escaped}`)
}

/**
 * Rules that apply to `agent`: its own group if there is one, else `*`.
 * Longest matching path wins; Allow beats Disallow on a tie.
 */
export function parseRobots(text: string, agent: string): Rule[] {
  const groups: { agents: string[]; rules: Rule[] }[] = []
  let current: { agents: string[]; rules: Rule[] } | null = null
  let lastWasAgent = false

  for (const raw of text.split(/\r?\n/)) {
    const line = raw.replace(/#.*/, '').trim()
    const colon = line.indexOf(':')
    if (colon < 0) continue
    const field = line.slice(0, colon).trim().toLowerCase()
    const value = line.slice(colon + 1).trim()

    if (field === 'user-agent') {
      if (!current || !lastWasAgent) {
        current = { agents: [], rules: [] }
        groups.push(current)
      }
      current.agents.push(value.toLowerCase())
      lastWasAgent = true
      continue
    }
    lastWasAgent = false
    if (!current || (field !== 'allow' && field !== 'disallow')) continue
    if (!value) continue // "Disallow:" with no path allows everything
    current.rules.push({
      allow: field === 'allow',
      pattern: toPattern(value),
      length: value.length,
    })
  }

  const name = agent.toLowerCase()
  const own = groups.find((group) =>
    group.agents.some((a) => a !== '*' && name.includes(a)),
  )
  const star = groups.find((group) => group.agents.includes('*'))
  return (own ?? star)?.rules ?? []
}

export function isAllowed(rules: Rule[], pathAndQuery: string): boolean {
  let best: Rule | null = null
  for (const rule of rules) {
    if (!rule.pattern.test(pathAndQuery)) continue
    if (
      !best ||
      rule.length > best.length ||
      (rule.length === best.length && rule.allow)
    ) {
      best = rule
    }
  }
  return best ? best.allow : true
}
