import type { ChangelogEntry } from '../changelog.ts'

/** v0.39.0 · Vinculá tu celular con un QR */
export const entry: ChangelogEntry = {
  version: '0.39.0',
  audience: 'public',
  date: '2026-12-05',
  title: {
    es: 'Vinculá tu celular con un QR',
    en: 'Link your phone with a QR code',
    pt: 'Vincule seu celular com um QR',
  },
  summary: {
    es: 'En Configuración → Dispositivos la PC muestra un QR y un código; el celular lo escanea o lo tipea y los dos comparten lo guardado, las postulaciones y el perfil. Sin cuenta y sin correo, y también como paso opcional al arrancar.',
    en: 'In Settings → Devices your computer shows a QR code and a short code; your phone scans or types it and both share what you saved, your applications and your profile. No account, no email, and also an optional step at the start.',
    pt: 'Em Configurações → Dispositivos o computador mostra um QR e um código; o celular escaneia ou digita e os dois compartilham o que você salvou, suas candidaturas e seu perfil. Sem conta e sem e-mail, e também como passo opcional no começo.',
  },
  notes: [
    {
      es: 'El navegador deriva la clave del código y cifra todo antes de enviar: el servidor guarda un bloque que no puede leer, el código sirve una sola vez y vence en 5 minutos. Cuenta como sincronización en Privacidad: con ZDR queda apagada y bloqueada.',
      en: 'The browser derives the key from the code and encrypts everything before sending: the server stores a blob it cannot read, the code works once and expires in 5 minutes. It counts as sync in Privacy: with ZDR it stays off and locked.',
      pt: 'O navegador deriva a chave do código e criptografa tudo antes de enviar: o servidor guarda um bloco que não consegue ler, o código vale uma vez e expira em 5 minutos. Conta como sincronização em Privacidade: com ZDR fica desligada e bloqueada.',
    },
  ],
  issues: [129],
  where: {
    view: 'settings',
    section: 'dispositivos',
    check: {
      es: 'Abrí Dispositivos, mostrá el código y mirá que el QR y el vencimiento aparezcan; con ZDR prendido, que quede bloqueado.',
      en: 'Open Devices, show the code and check that the QR and the countdown appear; with ZDR on, that it is locked.',
      pt: 'Abra Dispositivos, mostre o código e veja o QR e a contagem regressiva; com ZDR ligado, que fique bloqueado.',
    },
  },
}
