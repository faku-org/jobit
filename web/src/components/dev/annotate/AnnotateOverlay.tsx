import { AnnotateDock } from './AnnotateDock.tsx'
import { AnnotateEditor } from './AnnotateEditor.tsx'
import { AnnotateFlash, AnnotatePickBox } from './AnnotateHighlight.tsx'
import { AnnotatePanel } from './AnnotatePanel.tsx'
import { useAnnotate } from './useAnnotate.ts'

function AnnotateToast({ message }: { message: string | null }) {
  return (
    <div
      aria-live="polite"
      className={`pointer-events-none fixed bottom-[calc(5rem+env(safe-area-inset-bottom))] left-1/2 z-40 -translate-x-1/2 rounded-full bg-panel px-3.5 py-2 text-xs font-medium text-onpanel shadow-[var(--shadow-panel)] transition-opacity duration-200 ${
        message ? 'opacity-100' : 'opacity-0'
      }`}
      role="status"
    >
      {message}
    </div>
  )
}

/**
 * Overlay de anotación de UI, solo para desarrollo. Vive en el DOM normal con
 * tokens de JobIt; la capa raíz es `pointer-events-none` y solo sus controles
 * reciben puntero. Todo lo propio queda bajo `data-annotate-tool` para que el
 * selector de elementos lo ignore.
 */
export function AnnotateOverlay() {
  const annotate = useAnnotate()
  return (
    <div
      className="pointer-events-none fixed inset-0 z-[95]"
      data-annotate-tool
    >
      {annotate.pickHighlight ? (
        <AnnotatePickBox highlight={annotate.pickHighlight} />
      ) : null}
      {annotate.flash ? (
        <AnnotateFlash
          flashKey={annotate.flash.key}
          rect={annotate.flash.rect}
        />
      ) : null}

      <AnnotateDock
        count={annotate.annotations.length}
        panelOpen={annotate.panelOpen}
        picking={annotate.picking}
        onTogglePanel={annotate.togglePanel}
        onTogglePicking={annotate.togglePicking}
      />

      {annotate.panelOpen ? (
        <AnnotatePanel
          annotations={annotate.annotations}
          onClear={annotate.clearAnnotations}
          onClose={() => annotate.setPanelOpen(false)}
          onCopyMarkdown={annotate.copyMarkdown}
          onEdit={annotate.openEditEditor}
          onExportJson={annotate.exportJson}
          onExportMarkdown={annotate.exportMarkdown}
          onGo={annotate.goToAnnotation}
          onRemove={annotate.removeAnnotation}
        />
      ) : null}

      {annotate.editor ? (
        <AnnotateEditor
          key={annotate.editor.annotationId ?? 'new'}
          editor={annotate.editor}
          onCancel={annotate.closeEditor}
          onSave={annotate.saveEditor}
        />
      ) : null}

      <AnnotateToast message={annotate.toast} />
    </div>
  )
}
