import type { ChangelogEntry } from '../changelog.ts'

/** v0.64.2 · Bienvenida legible y modo privado total con nombre claro */
export const entry: ChangelogEntry = {
  version: '0.64.2',
  audience: 'public',
  date: '2026-12-12',
  title: {
    es: 'Bienvenida legible y modo privado total, con su nombre claro',
    en: 'Readable welcome and full private mode, under its plain name',
    pt: 'Boas-vindas legível e modo privado total, com seu nome claro',
  },
  summary: {
    es: 'El interruptor de la bienvenida ahora se lee bien sobre su tarjeta clara. El modo que apaga y bloquea todo lo opcional se llama modo privado total en toda la app, en lenguaje claro. Y el texto de bienvenida solo menciona publicar un servicio cuando la sección Servicios está encendida.',
    en: 'The welcome switch is now readable on its light card. The mode that turns off and locks everything optional is called full private mode throughout the app, in plain language. And the welcome text only mentions publishing a service when the Services section is on.',
    pt: 'O interruptor das boas-vindas agora se lê bem no seu cartão claro. O modo que desliga e bloqueia tudo o que é opcional se chama modo privado total em todo o aplicativo, em linguagem clara. E o texto de boas-vindas só menciona publicar um serviço quando a seção Serviços está ativada.',
  },
  notes: [
    {
      es: 'El nombre interno no cambió: solo se renombró lo que se lee en pantalla, así nada de lo guardado se mueve.',
      en: 'The internal name did not change: only what is read on screen was renamed, so nothing already saved moves.',
      pt: 'O nome interno não mudou: só o que se lê na tela foi renomeado, então nada do que já está salvo se move.',
    },
  ],
  issues: [131, 186],
  where: {
    view: 'all',
    check: {
      es: 'En la primera visita, la bienvenida muestra el interruptor de modo privado total legible sobre su tarjeta clara. En Configuración → Privacidad, el modo lleva el mismo nombre claro.',
      en: 'On a first visit, the welcome shows the full private mode switch readable on its light card. In Settings → Privacy, the mode carries the same plain name.',
      pt: 'Na primeira visita, as boas-vindas mostram o interruptor do modo privado total legível no seu cartão claro. Em Configurações → Privacidade, o modo tem o mesmo nome claro.',
    },
  },
}
