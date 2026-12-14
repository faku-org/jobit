import type { ChangelogEntry } from '../changelog.ts'

/** v0.30.0 · Tus datos, interruptor por interruptor */
export const entry: ChangelogEntry = {
  version: '0.30.0',
  audience: 'public',
  date: '2026-12-04',
  title: {
    es: 'Tus datos, interruptor por interruptor',
    en: 'Your data, switch by switch',
    pt: 'Seus dados, interruptor por interruptor',
  },
  summary: {
    es: 'Configuración → Privacidad muestra todo lo opcional que sale de tu navegador, con un interruptor por categoría y lo que perdés al apagarlo. Y un modo ZDR que lo apaga y lo bloquea todo, que también se ofrece al arrancar.',
    en: 'Settings → Privacy now shows everything optional that leaves your browser, with one switch per category and what you lose by turning it off. Plus a ZDR mode that turns it all off and locks it, also offered on the way in.',
    pt: 'Configurações → Privacidade mostra tudo o que é opcional e sai do seu navegador, com um interruptor por categoria e o que você perde ao desligar. E um modo ZDR que desliga e bloqueia tudo, oferecido também na chegada.',
  },
  notes: [
    {
      es: 'La decisión vive en un solo módulo y la consultan todos los envíos: estadísticas, sincronización, fuentes propias y el perfil en la consulta. Un envío apagado no llega a hacer el pedido.',
      en: 'The decision lives in a single module and every send asks it first: statistics, sync, your own feeds and the profile in the query. A switched-off send never makes the request.',
      pt: 'A decisão vive em um único módulo e todos os envios consultam antes: estatísticas, sincronização, fontes próprias e o perfil na consulta. Um envio desligado não chega a fazer o pedido.',
    },
  ],
  issues: [131],
  where: {
    view: 'settings',
    section: 'privacidad',
    check: {
      es: 'Abrí Privacidad, prendé el modo ZDR y mirá cómo quedan los interruptores.',
      en: 'Open Privacy, turn on ZDR mode and see what happens to the switches.',
      pt: 'Abra Privacidade, ative o modo ZDR e veja como ficam os interruptores.',
    },
  },
}
