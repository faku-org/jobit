import type { ChangelogEntry } from '../changelog.ts'

/** Casillas con tick animado en toda la app (#307). */
export const entry: ChangelogEntry = {
  version: '0.91.0',
  date: '2026-12-21',
  audience: 'public',
  title: {
    es: 'Casillas animadas al marcarse y desmarcarse',
    en: 'Checkboxes animate when checked and unchecked',
    pt: 'Caixas animadas ao marcar e desmarcar',
  },
  summary: {
    es: 'Todos los checkboxes de la app marcan y desmarcan con una animación corta y un tick visible, también en tema oscuro y con «Reducir movimiento».',
    en: 'Every checkbox in the app checks and unchecks with a short animation and a visible tick, including in dark theme and under “Reduce motion”.',
    pt: 'Todas as caixas da app marcam e desmarcam com uma animação curta e um tique visível, também no tema escuro e com «Reduzir movimento».',
  },
  notes: [
    {
      es: 'El tick aparece en 120 ms con el azul de la app y se lee igual de claro cuando el sistema o «Reducir movimiento» piden menos movimiento; el borde toma el color del texto que rodea la casilla, así se ve bien sobre tarjetas claras, la isla oscura y los paneles de empresa, y conserva el foco de teclado y el estado deshabilitado.',
      en: 'The tick appears in 120 ms in the app blue and stays just as clear when the system or “Reduce motion” asks for less motion; the border takes the color of the text around the checkbox, so it reads well on light cards, the dark island and company panels, and keeps keyboard focus and the disabled state.',
      pt: 'O tique aparece em 120 ms com o azul da app e fica igual de claro quando o sistema ou «Reduzir movimento» pedem menos movimento; a borda assume a cor do texto ao redor da caixa, então se vê bem em cartões claros, na ilha escura e nos painéis de empresa, e mantém o foco do teclado e o estado desabilitado.',
    },
  ],
  issues: [307],
  where: {
    view: 'settings',
    section: 'fuentes',
    check: {
      es: 'Abrí Configuración → Qué buscás → Fuentes y marcá o desmarcá «Incluir ofertas sin sueldo publicado» o una fuente por API; probá también con tema oscuro y «Reducir movimiento».',
      en: 'Open Settings → What you’re looking for → Sources and check or uncheck “Include offers without a published salary” or an API source; try it in dark theme and with “Reduce motion”.',
      pt: 'Abra Configurações → O que você busca → Fontes e marque ou desmarque «Incluir vagas sem salário publicado» ou uma fonte por API; teste também no tema escuro e com «Reduzir movimento».',
    },
  },
}
