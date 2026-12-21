import type { ChangelogEntry } from '../changelog.ts'

/** El test de autoconocimiento se hace por secciones y se elige cuáles */
export const entry: ChangelogEntry = {
  version: '0.91.0',
  date: '2026-12-21',
  audience: 'public',
  title: {
    es: 'Test de autoconocimiento por secciones: elegí cuáles hacer',
    en: 'Self-assessment test in sections: choose which ones to take',
    pt: 'Teste de autoconhecimento por seções: escolha quais fazer',
  },
  summary: {
    es: 'El test ahora son cinco secciones cortas (con la gente, en equipo, orden y constancia, bajo presión, ideas y aprendizaje). Hacés las que quieras y en el orden que quieras, y el resultado muestra los rasgos de las que completaste. Cuantas más hagas, más completo es tu perfil.',
    en: 'The test is now five short sections (around people, in a team, order and follow-through, under pressure, ideas and learning). Take the ones you want, in any order, and the result shows the traits of the sections you completed. The more you do, the fuller your profile.',
    pt: 'O teste agora são cinco seções curtas (com as pessoas, em equipe, ordem e constância, sob pressão, ideias e aprendizado). Faça as que quiser, na ordem que quiser, e o resultado mostra os traços das seções completas. Quanto mais fizer, mais completo é o perfil.',
  },
  notes: [
    {
      es: 'Cada sección es un rasgo entero del IPIP-50 (diez frases, dos pantallas de cinco): un rasgo solo se puntúa con sus diez respuestas, así que lo parcial nunca inventa un número. `scoreSections` devuelve solo los rasgos completos; `scoreTest` sigue exigiendo las cinco secciones. El radar dibuja los cinco ejes y deja sin punto (y sin polígono) los que faltan. `suggestRubros` solo usa los rasgos medidos y exige que cubran al menos el 60 % del peso del rubro. El formato guardado (`jobit.selftest.v1`) no cambia: lo que se respondió con el test anterior se reparte solo por sección. Cada respuesta se guarda sola y la pantalla muestra el estado (guardado o error del navegador). Rehacer una sección y empezar de cero piden confirmación.',
      en: 'Each section is one whole IPIP-50 trait (ten statements, two screens of five): a trait is only scored with all ten answers, so a partial result never makes up a number. `scoreSections` returns only complete traits; `scoreTest` still requires all five sections. The radar draws the five axes and leaves missing ones without a dot (and without a polygon). `suggestRubros` only uses measured traits and requires them to cover at least 60% of the category weight. The stored format (`jobit.selftest.v1`) does not change: answers from the previous test split into sections on their own. Every answer saves itself and the screen shows the state (saved or browser error). Redoing a section and starting over ask for confirmation.',
      pt: 'Cada seção é um traço inteiro do IPIP-50 (dez frases, duas telas de cinco): um traço só é pontuado com as dez respostas, então o parcial nunca inventa um número. `scoreSections` devolve só os traços completos; `scoreTest` continua exigindo as cinco seções. O radar desenha os cinco eixos e deixa sem ponto (e sem polígono) os que faltam. `suggestRubros` só usa os traços medidos e exige que cubram ao menos 60 % do peso da área. O formato guardado (`jobit.selftest.v1`) não muda: o que foi respondido no teste anterior se distribui sozinho por seção. Cada resposta é salva sozinha e a tela mostra o estado (salvo ou erro do navegador). Refazer uma seção e começar do zero pedem confirmação.',
    },
  ],
  issues: [267],
  where: {
    view: 'test',
    check: {
      es: 'Abrí el test: elegí una sección, contestala, volvé al inicio y mirá cómo se marca completa. Tocá «Ver mi resultado parcial» y fijate que solo salen los rasgos de las secciones hechas.',
      en: 'Open the test: pick a section, answer it, go back to the start and see it marked complete. Tap “See my partial result” and check that only the traits of the finished sections show.',
      pt: 'Abra o teste: escolha uma seção, responda, volte ao início e veja-a marcada como completa. Toque em «Ver meu resultado parcial» e confira que só saem os traços das seções feitas.',
    },
  },
}
