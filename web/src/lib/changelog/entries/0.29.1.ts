import type { ChangelogEntry } from '../changelog.ts'

/** v0.29.1 · La pestaña dice JobIt */
export const entry: ChangelogEntry = {
  version: '0.29.1',
  audience: 'public',
  date: '2026-12-04',
  title: {
    es: 'La pestaña dice JobIt',
    en: 'The tab says JobIt',
    pt: 'A aba diz JobIt',
  },
  summary: {
    es: 'Con la app abierta, la pestaña del navegador ya no arrastra el título largo: dice JobIt. Las páginas que se comparten y se indexan siguen con el título descriptivo.',
    en: 'With the app open, the browser tab no longer carries the long title: it says JobIt. The pages people share and search engines index keep the descriptive title.',
    pt: 'Com o app aberto, a aba do navegador não carrega mais o título longo: diz JobIt. As páginas que se compartilham e se indexam seguem com o título descritivo.',
  },
  notes: [
    {
      es: 'El título largo se queda en las páginas que sirve la API, que son las que lee un buscador; el armazón de la app es solo para quien ya está adentro.',
      en: 'The long title stays on the pages the API serves, which are the ones a crawler reads; the app shell is only for whoever is already inside.',
      pt: 'O título longo fica nas páginas que serve a API, que são as que lê um buscador; o casco do app é só para quem já está dentro.',
    },
  ],
  issues: [136],
  where: {
    view: 'all',
    check: {
      es: 'Mirá la pestaña del navegador: dice JobIt y entra entera.',
      en: 'Look at the browser tab: it says JobIt and fits whole.',
      pt: 'Olhe a aba do navegador: diz JobIt e cabe inteira.',
    },
  },
}
