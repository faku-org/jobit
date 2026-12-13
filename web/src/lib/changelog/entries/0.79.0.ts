import type { ChangelogEntry } from '../changelog.ts'

/** v0.79.0 · Vuelve el vidrio esmerilado, con fallback sólido */
export const entry: ChangelogEntry = {
  version: '0.79.0',
  audience: 'public',
  date: '2026-12-13',
  title: {
    es: 'Vuelve el vidrio esmerilado a la barra, la isla y las pastillas',
    en: 'Frosted glass returns to the bar, the island and the pills',
    pt: 'O vidro fosco volta à barra, à ilha e às pílulas',
  },
  summary: {
    es: 'La barra inferior del celular (con su velo), la isla, la barra de postular y el desenfoque detrás del botón en la ficha pública vuelven a difuminar lo que pasa atrás, por una sola utilidad compartida y con fallback sólido.',
    en: 'The phone bottom bar (with its veil), the island, the apply bar and the blur behind the button on the public job page soften what passes behind again, through a single shared utility with a solid fallback.',
    pt: 'A barra inferior do celular (com seu véu), a ilha, a barra de candidatura e o desfoque atrás do botão na ficha pública voltam a suavizar o que passa atrás, por um único utilitário compartilhado e com fallback sólido.',
  },
  notes: [
    {
      es: 'Interno: se revirtió la parte de vidrio de #188 (v0.65.0), que el dueño nunca pidió, conservando todo lo demás de ese PR (la ficha sin barra de scroll y la reserva inferior de la pastilla). El blur vive ahora solo en las utilidades `surface-glass` (tinte de token al 80%, el de la casa) y `backdrop-glass` para el velo, en `web/src/index.css`: sin soporte de `backdrop-filter`, con `prefers-reduced-transparency: reduce` o con `forced-colors: active`, la misma superficie vuelve a su fondo sólido de token. Los scrims de los modales siguen sólidos con `--scrim`, como quedaron en #188. `web/src/lib/surfaces.test.ts` ahora exige esa vía compartida en vez de prohibir el blur (#186).',
      en: 'Internal: the glass part of #188 (v0.65.0), which the owner never asked for, was reverted, keeping everything else from that PR (the sheet without a scrollbar and the pill’s bottom reserve). Blur now lives only in the `surface-glass` utility (token tint at 80%, the house recipe) and `backdrop-glass` for the veil, in `web/src/index.css`: without `backdrop-filter` support, with `prefers-reduced-transparency: reduce` or with `forced-colors: active`, the same surface falls back to its solid token background. Modal scrims stay solid with `--scrim`, as #188 left them. `web/src/lib/surfaces.test.ts` now enforces that shared path instead of forbidding blur (#186).',
      pt: 'Interno: a parte de vidro do #188 (v0.65.0), que o dono nunca pediu, foi revertida, mantendo todo o resto desse PR (a ficha sem barra de rolagem e a reserva inferior da pílula). O blur agora vive só nos utilitários `surface-glass` (tom de token a 80%, a receita da casa) e `backdrop-glass` para o véu, em `web/src/index.css`: sem suporte a `backdrop-filter`, com `prefers-reduced-transparency: reduce` ou com `forced-colors: active`, a mesma superfície volta ao seu fundo sólido de token. Os scrims dos modais seguem sólidos com `--scrim`, como o #188 deixou. `web/src/lib/surfaces.test.ts` agora exige esse caminho compartilhado em vez de proibir o blur (#186).',
    },
  ],
  issues: [186],
  where: {
    view: 'all',
    check: {
      es: 'En el teléfono, la barra inferior difumina el contenido que pasa por abajo y la isla igual en escritorio; con transparencia reducida del sistema, ambas se ven sólidas.',
      en: 'On the phone, the bottom bar softens the content passing underneath, and the island does the same on desktop; with the system’s reduced transparency, both look solid.',
      pt: 'No celular, a barra inferior suaviza o conteúdo que passa por baixo, e a ilha faz o mesmo no desktop; com a transparência reduzida do sistema, ambas ficam sólidas.',
    },
  },
}
