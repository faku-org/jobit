import type { ChangelogEntry } from '../changelog.ts'

/** Herramienta dev de anotaciones disponible en todas las páginas (#294). */
export const entry: ChangelogEntry = {
  version: '0.91.0',
  date: '2026-12-21',
  audience: 'internal',
  title: {
    es: 'Anotaciones disponibles en todas las páginas',
    en: 'Annotations available on every page',
    pt: 'Anotações disponíveis em todas as páginas',
  },
  summary: {
    es: 'En desarrollo, la herramienta de anotaciones se monta también en las páginas del servidor (ficha, listados, empresas, mercado, páginas de marca) y en las demás entradas (panel, empresas, legales), con la misma key `wefaber:annotate:v1`. En producción no se sirve ni el script ni el estilo.',
    en: 'In development, the annotation tool now mounts on server pages too (job page, listings, companies, market, brand pages) and on the other entries (admin, companies, legal), with the same `wefaber:annotate:v1` key. Production serves neither the script nor the styles.',
    pt: 'Em desenvolvimento, a ferramenta de anotações também é montada nas páginas do servidor (vaga, listagens, empresas, mercado, páginas de marca) e nas demais entradas (painel, empresas, legais), com a mesma chave `wefaber:annotate:v1`. Em produção não são servidos nem o script nem o estilo.',
  },
  notes: [
    {
      es: 'Interno: entrada dev-only de Vite con su propia hoja Tailwind acotada y reset mínimo para el overlay; la API inyecta preámbulo de React Refresh y script en el layout común cuando la entrada de la isla es de desarrollo; Vite suma la entrada a las demás HTML solo en `serve`.',
      en: 'Internal: dev-only Vite entry with its own scoped Tailwind sheet and minimal reset for the overlay; the API injects the React Refresh preamble and script into the shared layout when the island entry is a dev one; Vite adds the entry to the other HTML files only in `serve`.',
      pt: 'Interno: entrada dev-only do Vite com folha Tailwind delimitada própria e reset mínimo para o overlay; a API injeta o preâmbulo do React Refresh e o script no layout comum quando a entrada da isla é de desenvolvimento; o Vite inclui a entrada nas demais HTML apenas em `serve`.',
    },
  ],
  issues: [294],
  where: {
    view: 'all',
    check: {
      es: 'En desarrollo abrí `/empleo/<id>` y `/rubro/ventas`: abajo a la derecha aparecen “Anotar” y “Anotaciones”; marcá un elemento, guardá una nota y abrí el panel.',
      en: 'In development open `/empleo/<id>` and `/rubro/ventas`: “Anotar” and “Anotaciones” appear at the bottom right; pick an element, save a note and open the panel.',
      pt: 'Em desenvolvimento abra `/empleo/<id>` e `/rubro/ventas`: “Anotar” e “Anotações” aparecem no canto inferior direito; marque um elemento, salve uma nota e abra o painel.',
    },
  },
}
