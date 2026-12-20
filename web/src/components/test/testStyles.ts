/* Los botones del test. Todos miden 44 px con dedo (`pointer-coarse`), como
   pide DESIGN.md, y comparten el anillo de foco de la marca. */
export const primaryButton =
  'inline-flex min-h-10 pointer-coarse:min-h-11 items-center justify-center gap-2 rounded-xl bg-panel px-4 py-2 text-sm font-semibold text-onpanel transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand'
export const secondaryButton =
  'inline-flex min-h-10 pointer-coarse:min-h-11 items-center justify-center gap-2 rounded-xl border border-sky/60 px-4 py-2 text-sm font-medium text-ink transition-colors hover:bg-mist focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand'
export const dangerButton =
  'inline-flex min-h-10 pointer-coarse:min-h-11 items-center justify-center gap-2 rounded-xl border border-danger/40 bg-danger/8 px-4 py-2 text-sm font-medium text-danger transition-colors hover:bg-danger/16 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand'
export const linkButton =
  'inline-flex min-h-8 pointer-coarse:min-h-11 items-center gap-1.5 rounded-lg text-xs font-medium text-muted transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand'
export const titleClass =
  'text-xl font-semibold tracking-tight text-ink focus:outline-none sm:text-2xl'
