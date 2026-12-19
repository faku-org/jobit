import type { ChangelogEntry } from '../changelog.ts'

/** v0.99.0 · Anotaciones de UI: Configuración, enlaces y aura */
export const entry: ChangelogEntry = {
  version: '0.99.0',
  audience: 'public',
  date: '2026-12-19',
  title: {
    es: 'Configuración más clara, redes con sus marcas y onboarding de nuevo a mano',
    en: 'Clearer settings, branded social links and onboarding you can revisit',
    pt: 'Configurações mais claras, redes com suas marcas e onboarding de novo à mão',
  },
  summary: {
    es: 'Configuración separa «Esta app» en su propia categoría y el índice de la izquierda sigue la sección que estás mirando al hacer scroll. Tus redes muestran los iconos reales de cada marca y los sitios propios su favicon; los enlaces a sitios bloqueados no se agregan. El onboarding se puede volver a ver desde Privacidad sin borrar nada, «Pausar y seguir después» del test vuelve a donde estabas y el aura cubre todo el borde en reposo y gira al activarse, también en el teléfono.',
    en: 'Settings moves “This app” into its own category and the left index follows the section you are viewing as you scroll. Your links show each brand’s real icon and own sites their favicon; blocked sites are not added. Onboarding can be replayed from Privacy without erasing anything, pausing the self-test returns where you were, and the aura covers the whole edge at rest and spins when active, including on phones.',
    pt: 'Configurações separa “Este app” em sua própria categoria e o índice da esquerda acompanha a seção que você está vendo ao rolar. Suas redes mostram os ícones reais de cada marca e os sites próprios o favicon; links para sites bloqueados não são adicionados. O onboarding pode ser revisto em Privacidade sem apagar nada, pausar o teste volta para onde você estava e a aura cobre toda a borda em repouso e gira ao ativar, também no celular.',
  },
  notes: [
    {
      es: 'El chip de las ofertas usa un contorno parejo al marcarse como preferido o abierto. Se corrigió el icono del pie de fuentes en Mercado, que se veía gigante.',
      en: 'Offer chips use an even outline when marked as preferred or open. The oversized icon at the bottom of Market was fixed.',
      pt: 'O chip das vagas usa um contorno uniforme ao ser marcado como preferido ou aberto. O ícone do rodapé de fontes no Mercado, que aparecia gigante, foi corrigido.',
    },
    {
      es: 'Interno: la herramienta de anotaciones de desarrollo se rehízo como componentes React editables con tokens, tipografía, sombras e íconos de JobIt, montada solo en desarrollo, manteniendo la key `wefaber:annotate:v1` y el formato de export. Sumó edición de tipo y nota de anotaciones existentes.',
      en: 'Internal: the development annotation tool was rebuilt as editable React components with JobIt tokens, type, shadows and icons, mounted only in development, keeping the `wefaber:annotate:v1` key and export format. It now supports editing the kind and note of existing annotations.',
      pt: 'Interno: a ferramenta de anotações de desenvolvimento foi refeita como componentes React editáveis com tokens, tipografia, sombras e ícones do JobIt, montada só em desenvolvimento, mantendo a chave `wefaber:annotate:v1` e o formato de export. Ganhou edição de tipo e nota de anotações existentes.',
    },
  ],
  issues: [261, 262, 263, 264, 268, 269, 271],
  where: {
    view: 'settings',
    check: {
      es: 'Abrí Configuración: «Esta app» tiene su propio grupo, el índice marca la tarjeta actual al scrollear y Privacidad permite volver a ver el onboarding sin borrar nada. En Tus redes mirá las marcas reales y el favicon de un sitio propio.',
      en: 'Open Settings: “This app” has its own group, the index tracks the current card while scrolling and Privacy lets you replay onboarding without erasing anything. In Your links check the real brand marks and the favicon of an own site.',
      pt: 'Abra Configurações: “Este app” tem seu próprio grupo, o índice acompanha o cartão atual ao rolar e Privacidade permite rever o onboarding sem apagar nada. Em Suas redes veja as marcas reais e o favicon de um site próprio.',
    },
  },
}
