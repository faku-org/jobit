import type { ChangelogEntry } from '../changelog.ts'

/** v0.89.0 · Íconos nuevos, letra con escala y controles más fáciles de tocar */
export const entry: ChangelogEntry = {
  version: '0.89.0',
  audience: 'public',
  date: '2026-12-16',
  title: {
    es: 'Íconos nuevos y una app más cómoda con el dedo',
    en: 'New icons and an app that is easier to use by touch',
    pt: 'Ícones novos e um app mais confortável no toque',
  },
  summary: {
    es: 'JobIt estrena los íconos de la casa. En el teléfono cada botón mide al menos 44 px, así no se erra el toque. Cuando una lista o el mercado no cargan, el aviso trae un botón para reintentar. Las listas largas suman un botón para volver arriba, cambiar de sección es un fundido corto y el brillo de los bordes queda quieto hasta que algo trabaja o pasás por encima.',
    en: 'JobIt now uses the house icons. On phones every button is at least 44 px, so taps land where you mean them. When a list or the market fails to load, the notice comes with a button to retry. Long lists gain a back-to-top button, switching sections is a short fade, and the glowing edges stay still until something is working or you hover them.',
    pt: 'O JobIt estreia os ícones da casa. No celular cada botão mede pelo menos 44 px, para o toque não errar. Quando uma lista ou o mercado não carregam, o aviso traz um botão para tentar de novo. As listas longas ganham um botão para voltar ao topo, trocar de seção é um esmaecimento curto e o brilho das bordas fica parado até algo estar trabalhando ou você passar por cima.',
  },
  notes: [
    {
      es: 'Interno: `lucide-react` sale y entra `runeicons-react`; los componentes importan de `web/src/lib/icons.tsx`, que envuelve cada ícono en un `<span aria-hidden>` con `className` y anota el dibujo más cercano cuando Rune no tiene el buscado. Los tamaños de texto sueltos pasan a la escala `text-caption` (11 px) … `text-display` (28 px) en `@theme`, con un test que prohíbe `text-[Npx]`. `pointer-coarse:` lleva los controles a 44 px. `ErrorState` suma `role="alert"` y Reintentar (`useJobs().retry`, `useMarket().retry`). `whileTap={press}` y `sectionTransition` en `lib/motion.ts`. `rounded-md` pasa a `rounded-lg`. Las etiquetas de lector de Configuración, Entrevistas y Mercado salen del diccionario. CI corre el slop check con tope 86.',
      en: 'Internal: `lucide-react` is replaced by `runeicons-react`; components import from `web/src/lib/icons.tsx`, which wraps each icon in an `<span aria-hidden>` that takes `className` and notes the closest drawing when Rune lacks the one wanted. Loose text sizes move to the `text-caption` (11 px) … `text-display` (28 px) scale in `@theme`, with a test that forbids `text-[Npx]`. `pointer-coarse:` brings controls to 44 px. `ErrorState` adds `role="alert"` and Try again (`useJobs().retry`, `useMarket().retry`). `whileTap={press}` and `sectionTransition` live in `lib/motion.ts`. `rounded-md` becomes `rounded-lg`. Screen-reader labels in Settings, Interviews and Market come from the dictionary. CI runs the slop check with a cap of 86.',
      pt: 'Interno: sai `lucide-react` e entra `runeicons-react`; os componentes importam de `web/src/lib/icons.tsx`, que envolve cada ícone em um `<span aria-hidden>` com `className` e anota o desenho mais próximo quando o Rune não tem o procurado. Os tamanhos de texto soltos passam para a escala `text-caption` (11 px) … `text-display` (28 px) no `@theme`, com um teste que proíbe `text-[Npx]`. `pointer-coarse:` leva os controles a 44 px. `ErrorState` ganha `role="alert"` e Tentar de novo (`useJobs().retry`, `useMarket().retry`). `whileTap={press}` e `sectionTransition` ficam em `lib/motion.ts`. `rounded-md` vira `rounded-lg`. Os rótulos de leitor de tela de Configurações, Entrevistas e Mercado saem do dicionário. O CI roda o slop check com teto 86.',
    },
  ],
  issues: [243],
  where: {
    view: 'all',
    check: {
      es: 'Desde el teléfono, tocá los botones de la isla y de los filtros: todos responden al primer toque. Bajá por las ofertas hasta que aparezca el botón para volver arriba. Cambiá entre Ofertas, Guardadas y Mercado para ver el fundido, y sin conexión abrí Mercado para ver el aviso con Reintentar.',
      en: 'On a phone, tap the island and filter buttons: each one responds to the first tap. Scroll down the offers until the back-to-top button appears. Switch between Offers, Saved and Market to see the fade, and open Market offline to see the notice with Try again.',
      pt: 'No celular, toque nos botões da ilha e dos filtros: todos respondem ao primeiro toque. Desça pelas vagas até aparecer o botão de voltar ao topo. Troque entre Vagas, Salvas e Mercado para ver o esmaecimento e, sem conexão, abra Mercado para ver o aviso com Tentar de novo.',
    },
  },
}
