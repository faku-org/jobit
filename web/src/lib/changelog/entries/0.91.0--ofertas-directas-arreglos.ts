import type { ChangelogEntry } from '../changelog.ts'

export const entry: ChangelogEntry = {
  version: '0.91.0',
  date: '2026-12-21',
  audience: 'public',
  title: {
    es: 'Ofertas directas más prolijas',
    en: 'Cleaner direct job pages',
    pt: 'Páginas diretas de vagas mais cuidadas',
  },
  summary: {
    es: 'Arreglamos la ficha pública de cada oferta: íconos alineados, aura completa, descripciones y empresas legibles, botones alineados y flechas como íconos.',
    en: 'We fixed the public page for each offer: aligned icons, the full aura, readable descriptions and company names, aligned buttons and proper arrow icons.',
    pt: 'Corrigimos a página pública de cada vaga: ícones alinhados, aura completa, descrições e empresas legíveis, botões alinhados e setas como ícones.',
  },
  notes: [
    {
      es: 'La isla «En qué encajás» ya no hereda la clase `.grid` de las páginas de marca y sus utilidades ganan a las reglas de elemento de la ficha; el aura vuelve a mostrar halo y vidrio porque el menú móvil oculto ya no cuenta como diálogo abierto.',
      en: 'The "how you fit" island no longer inherits the brand pages\' `.grid` class and its utilities win over the page\'s element rules; the aura shows its halo and glass again because the hidden mobile menu no longer counts as an open dialog.',
      pt: 'A ilha "como você se encaixa" não herda mais a classe `.grid` das páginas de marca e suas utilidades vencem as regras de elemento da página; a aura volta a mostrar halo e vidro porque o menu móvel oculto não conta mais como diálogo aberto.',
    },
    {
      es: 'Las descripciones pierden las corridas de `?` que dejaron los emojis perdidos de las fuentes, también en los metadatos; los nombres de empresa todo en minúscula se muestran capitalizados («Crapsa Uruguay») y los chips de seguir buscando usan un chevron de ícono.',
      en: 'Descriptions drop the runs of `?` left by lost source emojis, including in metadata; all-lowercase company names are shown capitalized ("Crapsa Uruguay") and the keep-searching chips use a chevron icon.',
      pt: 'As descrições removem as sequências de `?` deixadas pelos emojis perdidos das fontes, inclusive nos metadados; nomes de empresa em minúsculas aparecem capitalizados ("Crapsa Uruguay") e os chips de continuar buscando usam um ícone de chevron.',
    },
    {
      es: 'Interno: en desarrollo la ficha `/empleo/:id` carga la isla desde Vite y un panel flotante «Páginas» lista los links directos para abrirlos y verificarlos; suman tests de regresión para isla, aura, botones, textos y empresa.',
      en: 'Internal: in development the `/empleo/:id` page loads the island from Vite and a floating "Páginas" panel lists the direct links to open and verify them; regression tests cover the island, aura, buttons, texts and company names.',
      pt: 'Interno: em desenvolvimento a página `/empleo/:id` carrega a ilha pelo Vite e um painel flutuante "Páginas" lista os links diretos para abri-los e verificá-los; testes de regressão cobrem ilha, aura, botões, textos e empresa.',
    },
  ],
  issues: [280, 281],
  where: {
    view: 'all',
    check: {
      es: 'Abrí una oferta directa `/empleo/:id` y mirá la isla, la descripción, la empresa y los botones.',
      en: 'Open a direct offer `/empleo/:id` and check the island, description, company name and buttons.',
      pt: 'Abra uma vaga direta `/empleo/:id` e veja a ilha, a descrição, a empresa e os botões.',
    },
  },
}
