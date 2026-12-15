/**
 * Contexto reciente para un reporte de feedback: las últimas acciones de la
 * persona en la app (clics, cambios de campos, navegaciones), solo en memoria.
 * Nunca guarda lo que la persona escribió en un campo: de un `change` solo
 * viaja la etiqueta del campo.
 */

export type FeedbackActionKind = 'click' | 'change' | 'navigate'

export interface FeedbackAction {
  at: string
  kind: FeedbackActionKind
  label: string
  path?: string
}

export interface FeedbackContext {
  title?: string
  viewport?: { width: number; height: number }
  scroll?: { x: number; y: number }
  actions: FeedbackAction[]
}

export const MAX_FEEDBACK_ACTIONS = 12
const MAX_LABEL = 60
const MAX_PATH = 200
const MAX_TITLE = 160
const DEDUPE_WINDOW_MS = 500

/** Forma mínima de un elemento que las helpers puras necesitan (testeable con fakes). */
export interface ElementLike {
  tagName?: string
  textContent?: string | null
  title?: string
  name?: string
  placeholder?: string
  type?: string
  getAttribute?: (name: string) => string | null
  closest?: (selector: string) => ElementLike | null
}

function attr(element: ElementLike, name: string): string {
  if (typeof element.getAttribute === 'function') {
    return (element.getAttribute(name) ?? '').trim()
  }
  const key = name === 'aria-label' ? 'ariaLabel' : name
  const value = (element as Record<string, unknown>)[key]
  return typeof value === 'string' ? value.trim() : ''
}

export function cleanLabel(
  text: string | null | undefined,
  max = MAX_LABEL,
): string {
  return (text ?? '').trim().replace(/\s+/g, ' ').slice(0, max)
}

/** Etiqueta visible de un elemento interactivo: aria-label, texto, title/name, tag. */
export function labelOfElement(
  element: ElementLike | null | undefined,
): string {
  if (element === null || element === undefined) return ''
  return (
    cleanLabel(attr(element, 'aria-label')) ||
    cleanLabel(element.textContent) ||
    cleanLabel(attr(element, 'title') || element.title) ||
    cleanLabel(attr(element, 'name') || element.name) ||
    cleanLabel((element.tagName ?? '').toLowerCase(), 32)
  )
}

/** Etiqueta de un campo: nunca el valor tipeado. */
export function fieldLabelOfElement(
  element: ElementLike | null | undefined,
): string {
  if (element === null || element === undefined) return ''
  const fromLabel =
    typeof element.closest === 'function'
      ? cleanLabel(element.closest('label')?.textContent)
      : ''
  return (
    cleanLabel(attr(element, 'aria-label')) ||
    fromLabel ||
    cleanLabel(attr(element, 'placeholder') || element.placeholder) ||
    cleanLabel(attr(element, 'name') || element.name) ||
    cleanLabel((element.tagName ?? '').toLowerCase(), 32)
  )
}

export function isSensitiveField(
  element: ElementLike | null | undefined,
): boolean {
  if (element === null || element === undefined) return false
  const type = cleanLabel(
    attr(element, 'type') || element.type,
    32,
  ).toLowerCase()
  if (type === 'password') return true
  const autocomplete = attr(element, 'autocomplete').toLowerCase()
  return autocomplete.includes('password')
}

/**
 * Agrega una acción al buffer (máx. `MAX_FEEDBACK_ACTIONS`), descartando el
 * duplicado idéntico dentro de la ventana corta. Muta y devuelve el buffer.
 */
export function pushAction(
  buffer: FeedbackAction[],
  action: FeedbackAction,
): FeedbackAction[] {
  const last = buffer[buffer.length - 1]
  if (
    last !== undefined &&
    last.kind === action.kind &&
    last.label === action.label &&
    last.path === action.path
  ) {
    const gap = Date.parse(action.at) - Date.parse(last.at)
    if (Number.isFinite(gap) && gap >= 0 && gap < DEDUPE_WINDOW_MS)
      return buffer
  }
  buffer.push(action)
  while (buffer.length > MAX_FEEDBACK_ACTIONS) buffer.shift()
  return buffer
}

function pathOf(location: Location): string {
  return `${location.pathname}${location.search}`.slice(0, MAX_PATH)
}

function copyActions(source: readonly FeedbackAction[]): FeedbackAction[] {
  return source.map((action) => ({ ...action }))
}

/**
 * Arma el contexto para enviar: título, viewport, scroll y las acciones
 * recientes. Sin DOM (SSR/tests) devuelve solo las acciones dadas.
 */
export function buildFeedbackContext(
  actions: readonly FeedbackAction[],
  env?: {
    title?: string
    viewport?: { width: number; height: number }
    scroll?: { x: number; y: number }
  },
): FeedbackContext {
  const fromEnv: {
    title?: string
    viewport?: { width: number; height: number }
    scroll?: { x: number; y: number }
  } = env ?? {
    title: typeof document !== 'undefined' ? document.title : undefined,
    viewport:
      typeof window !== 'undefined'
        ? { width: window.innerWidth, height: window.innerHeight }
        : undefined,
    scroll:
      typeof window !== 'undefined'
        ? { x: Math.round(window.scrollX), y: Math.round(window.scrollY) }
        : undefined,
  }
  const title = cleanLabel(fromEnv.title, MAX_TITLE)
  return {
    ...(title === '' ? {} : { title }),
    ...(fromEnv.viewport ? { viewport: fromEnv.viewport } : {}),
    ...(fromEnv.scroll ? { scroll: fromEnv.scroll } : {}),
    actions: copyActions(actions),
  }
}

const actions: FeedbackAction[] = []
let installed = false

function record(kind: FeedbackActionKind, label: string, path?: string): void {
  pushAction(actions, {
    at: new Date().toISOString(),
    kind,
    label: cleanLabel(label),
    ...(path ? { path: path.slice(0, MAX_PATH) } : {}),
  })
}

function insideFeedbackTool(target: EventTarget | null): boolean {
  return (
    target instanceof Element && target.closest('[data-feedback-tool]') !== null
  )
}

const INTERACTIVE =
  'button, a, input, select, textarea, label, summary, [role="button"], [role="link"], [role="tab"], [role="menuitem"], [role="checkbox"], [role="radio"], [role="combobox"], [role="textbox"], [tabindex]'

function recordNavigate(): void {
  const title = cleanLabel(document.title, 80)
  record('navigate', title || pathOf(location), pathOf(location))
}

/** Instala una sola vez los listeners globales. No-op sin DOM o si ya está instalado. */
export function installFeedbackContextTracker(): void {
  if (installed) return
  if (typeof window === 'undefined' || typeof document === 'undefined') return
  installed = true

  document.addEventListener(
    'click',
    (event) => {
      const target = event.target
      if (!(target instanceof Element) || insideFeedbackTool(target)) return
      const interactive = target.closest(INTERACTIVE)
      if (interactive === null) return
      if (isSensitiveField(interactive)) return
      record('click', labelOfElement(interactive), pathOf(location))
    },
    true,
  )

  document.addEventListener(
    'change',
    (event) => {
      const target = event.target
      if (!(target instanceof Element) || insideFeedbackTool(target)) return
      if (
        target.tagName !== 'INPUT' &&
        target.tagName !== 'SELECT' &&
        target.tagName !== 'TEXTAREA'
      )
        return
      if (isSensitiveField(target)) return
      record('change', fieldLabelOfElement(target), pathOf(location))
    },
    true,
  )

  window.addEventListener('popstate', recordNavigate)
  window.addEventListener('hashchange', recordNavigate)

  const originalPush = history.pushState.bind(history)
  const originalReplace = history.replaceState.bind(history)
  let lastPath = pathOf(location)
  const afterNav = () => {
    const path = pathOf(location)
    if (path === lastPath) return
    lastPath = path
    recordNavigate()
  }
  history.pushState = (...args: Parameters<History['pushState']>) => {
    const result = originalPush(...args)
    afterNav()
    return result
  }
  history.replaceState = (...args: Parameters<History['replaceState']>) => {
    const result = originalReplace(...args)
    afterNav()
    return result
  }
}

/** El contexto tal como está ahora, con las acciones recientes en memoria. */
export function collectFeedbackContext(): FeedbackContext {
  return buildFeedbackContext(actions)
}
