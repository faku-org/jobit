import type { ChangelogEntry } from '../changelog.ts'

/** v0.88.2 · Accesibilidad, foco visible y consistencia visual */
export const entry: ChangelogEntry = {
  version: '0.88.2',
  audience: 'public',
  date: '2026-12-15',
  title: {
    es: 'Accesibilidad y consistencia visual',
    en: 'Accessibility and visual consistency',
    pt: 'Acessibilidade e consistência visual',
  },
  summary: {
    es: 'Todos los controles muestran el foco de la casa al navegar con teclado y la app suma un enlace para saltar al contenido. Los avisos y estados usan los tokens del sistema en los cuatro temas, el gráfico de métricas de la empresa pasa a un solo color y las calificaciones y postulaciones validan lo que falta sin deshabilitar el botón de enviar. Feedback se abre desde Preferencias, sin botón flotante tapando ofertas, y el vidrio de la isla y la barra inferior vuelve a desenfocar en Safari/iOS.',
    en: 'Every control shows the house focus ring when navigating with the keyboard, and the app adds a skip-to-content link. Notices and states use the system tokens across all four themes, the company metrics chart moves to a single colour, and reviews and applications validate what is missing without disabling the submit button. Feedback now opens from Preferences, with no floating button covering offers, and the island and bottom bar glass blurs again on Safari/iOS.',
    pt: 'Todos os controles mostram o foco da casa ao navegar pelo teclado e o app ganha um link para pular ao conteúdo. Avisos e estados usam os tokens do sistema nos quatro temas, o gráfico de métricas da empresa passa a usar uma só cor e avaliações e candidaturas validam o que falta sem desabilitar o botão de enviar. O feedback agora abre em Preferências, sem botão flutuante cobrindo vagas, e o vidro da ilha e da barra inferior volta a desfocar no Safari/iOS.',
  },
  notes: [
    {
      es: 'Interno: se agregó un `:focus-visible` global con anillo `brand` de 2 px y `scroll-padding-top` para la isla fija; se quitaron los `outline-none` que lo anulaban. Se creó la utilidad `text-danger-onpanel` derivada de tokens para errores sobre paneles azules. Se migraron clases crudas `red/amber/emerald/rose` a `danger`, `wash`, `ink`, `link` y `danger-solid/ondanger`. El gráfico de la empresa usa `brand` con opacidad decreciente. En `Reviews`, `ApplyQuestions` y `MyApplicationsPage` el submit valida al apretar, enfoca el campo faltante y muestra el error en vivo; se corrigió el texto fijo «Borrar» y la franja lateral de respuestas. También se sumaron skip links y blancos táctiles de 40 px en admin y panel, navegación con flechas y foco inicial en los menús de compartir y chips, y `Chart` usa el diccionario y el formato numérico del idioma activo. Feedback salió del botón flotante y vive en Preferencias como diálogo modal con scrim; para Safari se sacó `overflow-hidden` de la capa con blur de la isla, la tabbar limpia el `transform` en reposo, el tinte del vidrio pasa a `::before` para que iOS 18 no lo ignore al combinarlo con `background`, y el velo inferior separa la máscara del `backdrop-glass`.',
      en: 'Internal: a global `:focus-visible` with a 2 px `brand` ring and `scroll-padding-top` for the fixed island was added; `outline-none` classes that cancelled it were removed. The `text-danger-onpanel` utility derived from tokens was created for errors on blue panels. Raw `red/amber/emerald/rose` classes were migrated to `danger`, `wash`, `ink`, `link` and `danger-solid/ondanger`. The company chart uses `brand` at decreasing opacity. In `Reviews`, `ApplyQuestions` and `MyApplicationsPage`, submit validates on press, focuses the missing field and shows a live error; the hardcoded “Borrar” label and the reply side stripe were fixed. Skip links and 40 px touch targets were added to admin and panel, share and chip menus gained arrow-key navigation and initial focus, and `Chart` now uses the dictionary and active-locale number formatting. Feedback moved out of the floating button into Preferences as a modal dialog with scrim; for Safari the island glass no longer sits on an `overflow-hidden` layer, the tabbar clears its `transform` at rest, the glass tint moves to `::before` so iOS 18 does not drop the blur when combined with `background`, and the bottom scrim splits the mask from the `backdrop-glass` child.',
      pt: 'Interno: foi adicionado um `:focus-visible` global com anel `brand` de 2 px e `scroll-padding-top` para a ilha fixa; foram removidos os `outline-none` que o anulavam. Foi criada a utilidade `text-danger-onpanel` derivada de tokens para erros sobre painéis azuis. As classes cruas `red/amber/emerald/rose` foram migradas para `danger`, `wash`, `ink`, `link` e `danger-solid/ondanger`. O gráfico da empresa usa `brand` com opacidade decrescente. Em `Reviews`, `ApplyQuestions` e `MyApplicationsPage`, o envio valida ao pressionar, foca o campo faltante e mostra o erro ao vivo; o texto fixo “Borrar” e a faixa lateral das respostas foram corrigidos. Também foram adicionados skip links e alvos táteis de 40 px em admin e painel, navegação com setas e foco inicial nos menus de compartilhar e chips, e `Chart` usa o dicionário e a formatação numérica do idioma ativo. O feedback saiu do botão flutuante e vive em Preferências como diálogo modal com scrim; para o Safari, o vidro da ilha não fica mais na camada `overflow-hidden`, a tabbar limpa o `transform` em repouso, o tinte do vidro passa para `::before` para o iOS 18 não ignorá-lo junto com `background`, e o véu inferior separa a máscara do filho `backdrop-glass`.',
    },
  ],
  issues: [241],
  where: {
    view: 'all',
    check: {
      es: 'Recorré la pantalla con Tab: cada botón, chip y campo muestra un anillo azul visible. En el primer Tab aparece «Saltar al contenido». Abrí Preferencias para ver «Enviar feedback» (ya no hay botón flotante), probá enviar sin comentario y mirá cómo el foco va al campo. Deslizá el listado para ver el vidrio de la isla y el velo de la barra inferior.',
      en: 'Tab through the screen: every button, chip and field shows a visible blue ring. The first Tab reveals “Skip to content”. Open Preferences to find “Send feedback” (there is no floating button anymore), try sending empty and see focus move to the field. Scroll the list to see the island glass and the bottom bar veil.',
      pt: 'Percorra a tela com Tab: cada botão, chip e campo mostra um anel azul visível. No primeiro Tab aparece “Pular para o conteúdo”. Abra Preferências para ver “Enviar feedback” (não há mais botão flutuante), tente enviar sem comentário e veja o foco ir ao campo. Role a lista para ver o vidro da ilha e o véu da barra inferior.',
    },
  },
}
