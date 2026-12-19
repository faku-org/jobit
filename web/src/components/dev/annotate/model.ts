/**
 * Modelo y utilidades de la herramienta de anotación de UI (solo desarrollo).
 *
 * guarda el mismo formato que la versión anterior del overlay: la clave de
 * localStorage y la forma del JSON exportado no cambian, así las anotaciones
 * guardadas siguen sirviendo.
 */

export const STORAGE_KEY = 'wefaber:annotate:v1'

export const KINDS = [
  { value: 'bug', label: 'Bug' },
  { value: 'mejora', label: 'Mejora' },
  { value: 'diseño', label: 'Diseño' },
  { value: 'otro', label: 'Otro' },
] as const

export type AnnotationKind = (typeof KINDS)[number]['value']

export function isKind(value: string): value is AnnotationKind {
  return KINDS.some((kind) => kind.value === value)
}

export interface AnnotationRect {
  x: number
  y: number
  width: number
  height: number
}

export interface AnnotatedElement {
  tag: string
  id: string | null
  classes: string[]
  role: string | null
  ariaLabel: string | null
  testId: string | null
  name: string | null
  text: string
  selector: string
  rect: AnnotationRect
}

export interface Annotation {
  id: string
  page: string
  url: string
  title: string
  /** Se guarda como string para no tocar anotaciones viejas con valores raros. */
  kind: string
  note: string
  element: AnnotatedElement
  createdAt: string
}

export interface ViewportRect {
  x: number
  y: number
  width: number
  height: number
}

/** La caja visible del elemento, en coordenadas del viewport. */
export function viewportRect(element: Element): ViewportRect {
  const rect = element.getBoundingClientRect()
  return {
    x: Math.round(rect.left),
    y: Math.round(rect.top),
    width: Math.round(rect.width),
    height: Math.round(rect.height),
  }
}

function escapeSelector(value: string): string {
  if (typeof CSS !== 'undefined' && typeof CSS.escape === 'function')
    return CSS.escape(value)
  return value.replace(/[^a-zA-Z0-9_-]/g, '\\$&')
}

export function selectorFor(element: Element): string {
  if (element.id) return `#${escapeSelector(element.id)}`
  const parts: string[] = []
  let current: Element | null = element
  let depth = 0
  while (
    current !== null &&
    current.nodeType === 1 &&
    current !== document.body &&
    depth < 6
  ) {
    const node: Element = current
    const tag = node.tagName.toLowerCase()
    if (node.id) {
      parts.unshift(`#${escapeSelector(node.id)}`)
      break
    }
    const parent: Element | null = node.parentElement
    if (parent === null) {
      parts.unshift(tag)
      break
    }
    const siblings = Array.from(parent.children).filter(
      (child) => child.tagName === node.tagName,
    )
    const index = siblings.indexOf(node) + 1
    parts.unshift(siblings.length > 1 ? `${tag}:nth-of-type(${index})` : tag)
    current = parent
    depth++
  }
  return parts.join(' > ')
}

function textOf(element: Element): string {
  const node = element as HTMLElement
  let raw = (node.innerText || node.textContent || '')
    .replace(/\s+/g, ' ')
    .trim()
  if (!raw && 'value' in element)
    raw = String((element as HTMLInputElement).value)
  if (!raw) raw = element.getAttribute('placeholder') ?? ''
  if (!raw) raw = element.getAttribute('aria-label') ?? ''
  if (!raw) raw = element.getAttribute('title') ?? ''
  return raw.slice(0, 120)
}

export function describeElement(element: Element): AnnotatedElement {
  const rect = element.getBoundingClientRect()
  const classes = element.classList
    ? Array.from(element.classList).slice(0, 6)
    : []
  return {
    tag: element.tagName.toLowerCase(),
    id: element.id || null,
    classes,
    role: element.getAttribute('role') || null,
    ariaLabel: element.getAttribute('aria-label') || null,
    testId:
      element.getAttribute('data-testid') ||
      element.getAttribute('data-test') ||
      null,
    name: element.getAttribute('name') || null,
    text: textOf(element),
    selector: selectorFor(element),
    rect: {
      x: Math.round(rect.left + window.scrollX),
      y: Math.round(rect.top + window.scrollY),
      width: Math.round(rect.width),
      height: Math.round(rect.height),
    },
  }
}

/** Etiqueta corta que flota sobre el elemento apuntado. */
export function labelOf(element: Element): string {
  const tag = element.tagName.toLowerCase()
  const base = element.id ? `${tag}#${element.id}` : tag
  const text = textOf(element)
  return text ? `${base} · "${text.slice(0, 48)}"` : base
}

/** Etiqueta del objetivo dentro del editor. */
export function describeTarget(info: AnnotatedElement): string {
  const head = `<${info.tag}${info.id ? `#${info.id}` : ''}>`
  const text = info.text ? ` · "${info.text.slice(0, 60)}"` : ''
  return `${head} · ${info.selector}${text}`
}

export function pageKey(): string {
  return location.pathname + location.search
}

export function createId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function')
    return crypto.randomUUID()
  return `${Date.now()}-${Math.floor(Math.random() * 1e6)}`
}

export function loadAnnotations(): Annotation[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    const parsed: unknown = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? (parsed as Annotation[]) : []
  } catch {
    return []
  }
}

export function saveAnnotations(annotations: Annotation[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(annotations))
  } catch {
    /* sin storage: la sesión sigue en memoria */
  }
}

export function buildMarkdown(annotations: Annotation[]): string {
  const lines: string[] = []
  const groups: Record<string, Annotation[]> = {}
  const order: string[] = []
  for (const annotation of annotations) {
    const group = groups[annotation.page]
    if (!group) {
      groups[annotation.page] = [annotation]
      order.push(annotation.page)
    } else {
      group.push(annotation)
    }
  }
  lines.push(`# Anotaciones de UI — ${document.title || location.host}`)
  lines.push('')
  lines.push(
    `Exportado: ${new Date().toISOString()} · ${annotations.length} anotaciones`,
  )
  lines.push('')
  let index = 0
  for (const page of order) {
    const group = groups[page] ?? []
    lines.push(`## ${page} (${group.length})`)
    lines.push('')
    for (const annotation of group) {
      index++
      const element = annotation.element ?? ({} as Partial<AnnotatedElement>)
      const kind = annotation.kind || 'bug'
      const selector = element.selector ? ` · ${element.selector}` : ''
      lines.push(`${index}. **[${kind}]** <${element.tag ?? '?'}>${selector}`)
      if (element.text)
        lines.push(`   - Texto: "${element.text.replace(/"/g, '\\"')}"`)
      if (annotation.note)
        lines.push(`   - Nota: ${annotation.note.replace(/\n/g, '\n     ')}`)
      lines.push(`   - URL: ${annotation.url}`)
    }
    lines.push('')
  }
  return lines.join('\n')
}

export function buildJson(annotations: Annotation[]): string {
  return JSON.stringify(
    {
      host: location.host,
      title: document.title,
      exportedAt: new Date().toISOString(),
      annotations,
    },
    null,
    2,
  )
}

export function downloadText(name: string, text: string, mime: string): void {
  const blob = new Blob([text], { type: mime })
  const href = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = href
  link.download = name
  document.body.appendChild(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(href), 500)
}

export function exportStamp(): string {
  return new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-')
}

/** Mismo criterio que BackToTop: el sistema o Configuración pueden pedir menos
 * movimiento. */
export function reducesMotion(): boolean {
  return (
    document.documentElement.dataset.motion === 'reduce' ||
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )
}
