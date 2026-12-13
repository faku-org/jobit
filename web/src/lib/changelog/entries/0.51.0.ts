import type { ChangelogEntry } from '../changelog.ts'

/** v0.51.0 · Los idiomas del onboarding llegan a tu perfil, y JobIt se instala */
export const entry: ChangelogEntry = {
  version: '0.51.0',
  audience: 'public',
  date: '2026-12-05',
  title: {
    es: 'Tus idiomas llegan al perfil, y JobIt se instala como app',
    en: 'Your languages reach your profile, and JobIt installs as an app',
    pt: 'Seus idiomas chegam ao perfil, e o JobIt se instala como app',
  },
  summary: {
    es: 'El idioma que elegís entre los cursos ya aparece en "Tu perfil", el inglés y el portugués salen de "pronto" para entrar en beta, y la ayuda explica cómo dejar JobIt instalado en el teléfono o en la computadora.',
    en: 'The language you pick among your courses now shows up in your profile, English and Portuguese leave "soon" behind and enter beta, and the help page explains how to keep JobIt installed on your phone or computer.',
    pt: 'O idioma que você escolhe entre os cursos já aparece no seu perfil, o inglês e o português saem do "em breve" e entram em beta, e a ajuda explica como deixar o JobIt instalado no celular ou no computador.',
  },
  notes: [
    {
      es: 'Elegir "Inglés avanzado" en el paso de cursos suma el idioma a "Tu perfil" en el momento, no recién al terminar el alta; lo que trae un CV también. En Configuración, "CV: tus datos" se partió en Datos y Redes porque juntos no entraban en 1366×768 y las columnas se salían del panel al marcar un chip.',
      en: 'Picking "Advanced English" among the courses adds the language to your profile right away, not only when the setup ends; whatever a CV brings arrives the same way. In Settings, "CV: your details" split into Details and Links because together they did not fit at 1366×768 and the columns spilled out of the panel when a chip was picked.',
      pt: 'Escolher "Inglês avançado" entre os cursos soma o idioma ao seu perfil na hora, não só ao terminar o cadastro; o que um CV traz chega da mesma forma. Nas Configurações, "CV: seus dados" se separou em Dados e Redes porque juntos não cabiam em 1366×768 e as colunas saíam do painel ao marcar um chip.',
    },
    {
      es: 'La app trae su manifiesto: en Android y en la computadora el navegador ofrece instalarla, y en iPhone o iPad el camino es Compartir → "Agregar a pantalla de inicio". El botón aparece en el menú de Preferencias cuando el navegador lo ofrece, y la ayuda tiene los pasos para el resto.',
      en: 'The app ships its manifest: on Android and on a computer the browser offers to install it, and on iPhone or iPad the way is Share → "Add to Home Screen". The button appears in the Preferences menu when the browser offers it, and the help page has the steps for the rest.',
      pt: 'O app traz seu manifesto: no Android e no computador o navegador oferece instalá-lo, e no iPhone ou iPad o caminho é Compartilhar → "Adicionar à Tela de Início". O botão aparece no menu de Preferências quando o navegador oferece, e a ajuda tem os passos para o resto.',
    },
  ],
  issues: [12],
  where: {
    view: 'settings',
    section: 'cv-redes',
    check: {
      es: 'Sumá un curso de inglés en el alta y mirá el paso "Tu perfil": el idioma ya está cargado. Acá, en Redes, marcá un chip: las columnas ya no salen del panel.',
      en: 'Add an English course in the setup and look at the profile step: the language is already there. Here, in Links, pick a chip: the columns no longer spill out of the panel.',
      pt: 'Adicione um curso de inglês no cadastro e olhe o passo do perfil: o idioma já está lá. Aqui, em Redes, marque um chip: as colunas não saem mais do painel.',
    },
  },
}
