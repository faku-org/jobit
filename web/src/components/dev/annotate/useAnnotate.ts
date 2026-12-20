import { useCallback, useEffect, useRef, useState } from 'react'
import {
  type AnnotatedElement,
  type Annotation,
  type AnnotationKind,
  type ViewportRect,
  buildJson,
  buildMarkdown,
  createId,
  describeElement,
  describeTarget,
  downloadText,
  exportStamp,
  isKind,
  labelOf,
  loadAnnotations,
  pageKey,
  reducesMotion,
  saveAnnotations,
  viewportRect,
} from './model.ts'

export interface EditorState {
  mode: 'new' | 'edit'
  title: string
  target: string
  kind: AnnotationKind
  note: string
  element: AnnotatedElement | null
  annotationId: string | null
}

export interface PickHighlight {
  rect: ViewportRect
  label: string
}

export interface FlashState {
  rect: ViewportRect
  key: number
}

const OWN_SELECTOR = '[data-annotate-tool]'

function isOurs(element: Element | null): boolean {
  return element !== null && element.closest(OWN_SELECTOR) !== null
}

function elementAt(x: number, y: number): Element | null {
  let element = document.elementFromPoint(x, y)
  if (element && element.shadowRoot) {
    const inner = element.shadowRoot.elementFromPoint(x, y)
    if (inner) element = inner
  }
  return element
}

export function useAnnotate() {
  const [annotations, setAnnotations] = useState<Annotation[]>(() =>
    loadAnnotations(),
  )
  const [picking, setPicking] = useState(false)
  const [pickHighlight, setPickHighlight] = useState<PickHighlight | null>(null)
  const [panelOpen, setPanelOpen] = useState(false)
  const [editor, setEditor] = useState<EditorState | null>(null)
  const [flash, setFlash] = useState<FlashState | null>(null)
  const [toast, setToast] = useState<string | null>(null)
  const hoveredRef = useRef<Element | null>(null)
  const toastTimer = useRef<number | undefined>(undefined)
  const flashTimer = useRef<number | undefined>(undefined)

  const say = useCallback((message: string) => {
    setToast(message)
    window.clearTimeout(toastTimer.current)
    toastTimer.current = window.setTimeout(() => setToast(null), 1600)
  }, [])

  const stopPicking = useCallback(() => {
    setPicking(false)
    setPickHighlight(null)
    hoveredRef.current = null
  }, [])

  const togglePicking = useCallback(() => {
    if (picking) stopPicking()
    else setPicking(true)
  }, [picking, stopPicking])

  const openNewEditor = useCallback((element: Element) => {
    const info = describeElement(element)
    setPicking(false)
    setPickHighlight(null)
    hoveredRef.current = null
    setEditor({
      mode: 'new',
      title: 'Nueva anotación',
      target: describeTarget(info),
      kind: 'bug',
      note: '',
      element: info,
      annotationId: null,
    })
  }, [])

  const openEditEditor = useCallback((annotation: Annotation) => {
    setPicking(false)
    setPickHighlight(null)
    hoveredRef.current = null
    setEditor({
      mode: 'edit',
      title: 'Editar anotación',
      target: annotation.element
        ? describeTarget(annotation.element)
        : `#${annotation.id}`,
      kind: isKind(annotation.kind) ? annotation.kind : 'bug',
      note: annotation.note,
      element: null,
      annotationId: annotation.id,
    })
  }, [])

  /* Modo selección: el puntero marca el elemento y el clic abre el editor.
     Los controles propios (data-annotate-tool) siguen funcionando. */
  useEffect(() => {
    if (!picking) return
    const previousCursor = document.documentElement.style.cursor
    document.documentElement.style.cursor = 'crosshair'
    const clearHover = () => {
      hoveredRef.current = null
      setPickHighlight(null)
    }
    const refresh = () => {
      const element = hoveredRef.current
      if (element === null || !element.isConnected) {
        clearHover()
        return
      }
      setPickHighlight({ rect: viewportRect(element), label: labelOf(element) })
    }
    const onMove = (event: PointerEvent) => {
      const element = elementAt(event.clientX, event.clientY)
      if (element === null || isOurs(element)) {
        clearHover()
        return
      }
      hoveredRef.current = element
      setPickHighlight({ rect: viewportRect(element), label: labelOf(element) })
    }
    const onClick = (event: MouseEvent) => {
      const target = event.target
      if (target instanceof Element && isOurs(target)) return
      const element = elementAt(event.clientX, event.clientY)
      if (element === null || isOurs(element)) return
      event.preventDefault()
      event.stopPropagation()
      event.stopImmediatePropagation()
      openNewEditor(element)
    }
    document.addEventListener('pointermove', onMove, true)
    document.addEventListener('click', onClick, true)
    window.addEventListener('scroll', refresh, true)
    window.addEventListener('resize', refresh)
    return () => {
      document.documentElement.style.cursor = previousCursor
      document.removeEventListener('pointermove', onMove, true)
      document.removeEventListener('click', onClick, true)
      window.removeEventListener('scroll', refresh, true)
      window.removeEventListener('resize', refresh)
    }
  }, [picking, openNewEditor])

  /* Atajos globales: Alt+Shift+A prende o apaga la selección y Esc cierra en
     orden (editor, selección, panel). */
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (
        event.altKey &&
        event.shiftKey &&
        (event.key === 'A' || event.key === 'a')
      ) {
        event.preventDefault()
        togglePicking()
        return
      }
      if (event.key !== 'Escape') return
      if (editor !== null) {
        setEditor(null)
        return
      }
      if (picking) {
        stopPicking()
        return
      }
      if (panelOpen) setPanelOpen(false)
    }
    document.addEventListener('keydown', onKey, true)
    return () => document.removeEventListener('keydown', onKey, true)
  }, [editor, picking, panelOpen, togglePicking, stopPicking])

  useEffect(() => {
    return () => {
      window.clearTimeout(toastTimer.current)
      window.clearTimeout(flashTimer.current)
    }
  }, [])

  const saveEditor = (kind: AnnotationKind, note: string) => {
    if (editor === null) return
    const trimmed = note.trim()
    if (editor.mode === 'new' && editor.element !== null) {
      const annotation: Annotation = {
        id: createId(),
        page: pageKey(),
        url: location.href,
        title: document.title,
        kind,
        note: trimmed,
        element: editor.element,
        createdAt: new Date().toISOString(),
      }
      const next = [...annotations, annotation]
      setAnnotations(next)
      saveAnnotations(next)
      setEditor(null)
      setPanelOpen(true)
      say('Anotación guardada')
      return
    }
    if (editor.mode === 'edit' && editor.annotationId !== null) {
      const next = annotations.map((annotation) =>
        annotation.id === editor.annotationId
          ? { ...annotation, kind, note: trimmed }
          : annotation,
      )
      setAnnotations(next)
      saveAnnotations(next)
      setEditor(null)
      say('Anotación actualizada')
    }
  }

  const removeAnnotation = (id: string) => {
    const next = annotations.filter((annotation) => annotation.id !== id)
    setAnnotations(next)
    saveAnnotations(next)
  }

  const clearAnnotations = () => {
    if (annotations.length === 0) return
    if (window.confirm(`¿Borrar las ${annotations.length} anotaciones?`)) {
      setAnnotations([])
      saveAnnotations([])
      say('Anotaciones borradas')
    }
  }

  const goToAnnotation = useCallback(
    (annotation: Annotation) => {
      if (!annotation.element) return
      let target: Element | null = null
      try {
        target = document.querySelector(annotation.element.selector)
      } catch {
        /* selector inválido o de otra versión de la página */
      }
      if (target === null) {
        say('Elemento no encontrado en esta página')
        return
      }
      target.scrollIntoView({
        block: 'center',
        behavior: reducesMotion() ? 'auto' : 'smooth',
      })
      const rect = viewportRect(target)
      setFlash({
        rect: {
          x: rect.x - 4,
          y: rect.y - 4,
          width: rect.width + 8,
          height: rect.height + 8,
        },
        key: Date.now(),
      })
      window.clearTimeout(flashTimer.current)
      flashTimer.current = window.setTimeout(() => setFlash(null), 1300)
    },
    [say],
  )

  const exportMarkdown = () => {
    downloadText(
      `anotaciones-${exportStamp()}.md`,
      buildMarkdown(annotations),
      'text/markdown',
    )
    say('Markdown exportado')
  }

  const exportJson = () => {
    downloadText(
      `anotaciones-${exportStamp()}.json`,
      buildJson(annotations),
      'application/json',
    )
    say('JSON exportado')
  }

  const copyMarkdown = () => {
    if (
      typeof navigator !== 'undefined' &&
      typeof navigator.clipboard?.writeText === 'function'
    ) {
      void navigator.clipboard.writeText(buildMarkdown(annotations)).then(
        () => say('Markdown copiado'),
        () => say('No se pudo copiar'),
      )
    } else {
      say('No se pudo copiar')
    }
  }

  return {
    annotations,
    picking,
    pickHighlight,
    panelOpen,
    editor,
    flash,
    toast,
    togglePicking,
    stopPicking,
    openEditEditor,
    closeEditor: () => setEditor(null),
    saveEditor,
    removeAnnotation,
    clearAnnotations,
    goToAnnotation,
    exportMarkdown,
    exportJson,
    copyMarkdown,
    setPanelOpen,
    togglePanel: () => setPanelOpen((open) => !open),
  }
}
