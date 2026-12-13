import type { ChangelogEntry } from '../changelog.ts'

/** v0.44.0 · La ayuda, en tres idiomas */
export const entry: ChangelogEntry = {
  version: '0.44.0',
  audience: 'public',
  date: '2026-12-04',
  title: {
    es: 'La ayuda, en tres idiomas',
    en: 'Help, in three languages',
    pt: 'A ajuda, em três idiomas',
  },
  summary: {
    es: 'La página de ayuda se lee en español, inglés o portugués: qué es JobIt, cómo buscar, los atajos, cada sección y qué se guarda en tu navegador. El «Volver» de las páginas propias también.',
    en: 'The help page reads in Spanish, English or Portuguese: what JobIt is, how to search, the shortcuts, each section and what is kept in your browser. The “Back” of the standalone pages too.',
    pt: 'A página de ajuda se lê em espanhol, inglês ou português: o que é o JobIt, como buscar, os atalhos, cada seção e o que fica guardado no seu navegador. O «Voltar» das páginas próprias também.',
  },
  notes: [
    {
      es: 'Los atajos del buscador se siguen escribiendo en español, porque el prefijo es lo que se tipea; lo que se traduce es su explicación.',
      en: 'Search shortcuts are still typed in Spanish, because the prefix is what you type; what gets translated is its explanation.',
      pt: 'Os atalhos da busca continuam sendo escritos em espanhol, porque o prefixo é o que se digita; o que se traduz é a explicação.',
    },
  ],
  issues: [147],
  where: {
    view: 'help',
    check: {
      es: 'Abrí Ayuda y recorré las cuatro tarjetas; después cambiá el idioma en Preferencias.',
      en: 'Open Help and go through the four cards; then switch the language in Preferences.',
      pt: 'Abra Ajuda e percorra os quatro cartões; depois troque o idioma nas Preferências.',
    },
  },
}
