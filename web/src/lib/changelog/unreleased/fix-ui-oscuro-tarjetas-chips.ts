import type { ChangelogFragment } from '../changelog.ts'

export const entry: ChangelogFragment = {
  audience: 'public',
  title: {
    es: 'Botones que se ven en modo oscuro',
    en: 'Buttons you can see in dark mode',
    pt: 'Botões visíveis no modo escuro',
  },
  summary: {
    es: '«Postularme» y el resto de los botones principales ahora resaltan en oscuro. Las etiquetas de una oferta quedan parejas en el celular y las descargas de Prensa y Diseño ya no se cortan. En Prensa, las vistas previas llenan su recuadro.',
    en: '“Apply” and the other main buttons now stand out in dark mode. Offer tags line up on phones, and the Press and Design downloads are no longer cut off. Press previews now fill their frame.',
    pt: '«Candidatar-me» e os outros botões principais agora se destacam no escuro. As etiquetas de uma vaga ficam alinhadas no celular e os downloads de Imprensa e Design não são mais cortados. As prévias de Imprensa preenchem o quadro.',
  },
  notes: [
    {
      es: 'En oscuro el relleno de botones y pestañas elegidas pasa de panel (1,1:1) a brand con letra mist.',
      en: 'In dark mode filled buttons and selected tabs go from panel (1.1:1) to brand with mist text.',
      pt: 'No escuro, botões e abas selecionadas passam de panel (1,1:1) para brand com texto mist.',
    },
    {
      es: 'Contraste corregido en la muestra de brand y en el botón destructivo de /design. bun run check ahora corre slop.',
      en: 'Contrast fixed in the brand sample and the destructive button on /design. bun run check now runs slop.',
      pt: 'Contraste corrigido na amostra de brand e no botão destrutivo de /design. bun run check agora roda slop.',
    },
  ],
  issues: [362, 454],
  where: {
    view: 'all',
    check: {
      es: 'En modo oscuro, el botón «Postularme» de una oferta.',
      en: 'In dark mode, the “Apply” button on an offer.',
      pt: 'No modo escuro, o botão de candidatura de uma vaga.',
    },
  },
}
