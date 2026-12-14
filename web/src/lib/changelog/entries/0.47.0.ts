import type { ChangelogEntry } from '../changelog.ts'

/** v0.47.0 · El test de autoconocimiento, en tres idiomas */
export const entry: ChangelogEntry = {
  version: '0.47.0',
  audience: 'public',
  date: '2026-12-04',
  title: {
    es: 'El test de autoconocimiento, en tres idiomas',
    en: 'The self-knowledge test, in three languages',
    pt: 'O teste de autoconhecimento, em três idiomas',
  },
  summary: {
    es: 'El test de las 50 frases, sus cinco rasgos y la lectura de cada uno se leen también en inglés y en portugués, igual que el radar y la imagen que se comparte.',
    en: 'The 50-sentence test, its five traits and the reading of each now read in English and Portuguese too, just like the radar and the image you share.',
    pt: 'O teste das 50 frases, seus cinco traços e a leitura de cada um também se leem em inglês e português, assim como o radar e a imagem que se compartilha.',
  },
  notes: [
    {
      es: 'Los ítems son los mismos en los tres idiomas: cambia la frase, no el orden ni el puntaje. Las traducciones son propias, desde el texto en español.',
      en: 'The items are the same in all three languages: the sentence changes, not the order or the score. The translations are our own, from the Spanish text.',
      pt: 'Os itens são os mesmos nos três idiomas: muda a frase, não a ordem nem a pontuação. As traduções são próprias, a partir do texto em espanhol.',
    },
  ],
  issues: [150],
  where: {
    view: 'test',
    check: {
      es: 'Abrí el test y cambiá de idioma en Preferencias: las frases, los rasgos y el resultado siguen a la interfaz.',
      en: 'Open the test and switch language in Preferences: the sentences, the traits and the result follow the interface.',
      pt: 'Abra o teste e troque de idioma em Preferências: as frases, os traços e o resultado seguem a interface.',
    },
  },
}
