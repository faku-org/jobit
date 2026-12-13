import type { ChangelogEntry } from '../changelog.ts'

/** v0.71.0 · Panel de administración con cuentas, 2FA e invitaciones */
export const entry: ChangelogEntry = {
  version: '0.71.0',
  audience: 'internal',
  date: '2026-12-12',
  title: {
    es: 'El panel de administración pasa a tener cuentas, con segundo paso e invitaciones',
    en: 'The admin panel now has accounts, with a second step and invitations',
    pt: 'O painel de administração passa a ter contas, com segundo passo e convites',
  },
  summary: {
    es: 'Hasta ahora todo el panel colgaba de una sola clave en el entorno del servidor. Ahora cada admin tiene su usuario, su contraseña y un código de seis dígitos obligatorio, y un admin puede invitar a otro con un enlace de 48 horas y un solo uso. La primera cuenta se reclama con un token que la API deja en el servidor, y quien ya tenía panel sigue entrando por única vez con la clave de siempre (#186).',
    en: 'Until now the whole panel hung off a single password in the server environment. Now every admin has their own username, password and a mandatory six-digit code, and one admin can invite another with a 48-hour, single-use link. The first account is claimed with a token the API leaves on the server, and deployments that already had a panel can still use the old password once to set it up (#186).',
    pt: 'Até agora todo o painel dependia de uma única senha no ambiente do servidor. Agora cada admin tem seu usuário, sua senha e um código de seis dígitos obrigatório, e um admin pode convidar outro com um link de 48 horas e uso único. A primeira conta é reivindicada com um token que a API deixa no servidor, e quem já tinha painel segue podendo usar a senha de sempre, uma única vez, para configurá-lo (#186).',
  },
  notes: [
    {
      es: 'Una pestaña nueva, Admins, lista las cuentas, quién invitó a quién y cuáles están revocadas. Revocar cierra todas las sesiones de esa cuenta; nadie puede revocarse a sí mismo ni dejar el panel sin un admin activo.',
      en: 'A new Admins tab lists the accounts, who invited whom and which are revoked. Revoking closes every session of that account; nobody can revoke themselves or leave the panel without an active admin.',
      pt: 'Uma nova aba, Admins, lista as contas, quem convidou quem e quais estão revogadas. Revogar encerra todas as sessões dessa conta; ninguém pode se revogar nem deixar o painel sem um admin ativo.',
    },
    {
      es: 'Interno: sin JOBIT_SECRET_KEY_FILE el panel no abre (503). Al actualizar, las sesiones abiertas se descartan y ADMIN_PASSWORD_HASH deja de iniciar sesión: la guía de migración está en `deploy/README.md`. No se guarda IP, user agent ni historial de ingresos.',
      en: 'Internal: without JOBIT_SECRET_KEY_FILE the panel does not open (503). On upgrade, open sessions are dropped and ADMIN_PASSWORD_HASH stops signing in: the migration guide is in `deploy/README.md`. No IP, user agent or sign-in history is stored.',
      pt: 'Interno: sem JOBIT_SECRET_KEY_FILE o painel não abre (503). Ao atualizar, as sessões abertas são descartadas e ADMIN_PASSWORD_HASH deixa de iniciar sessão: o guia de migração está em `deploy/README.md`. Não se guarda IP, user agent nem histórico de entradas.',
    },
  ],
  issues: [186],
  where: {
    view: 'all',
    check: {
      es: 'En /admin sin ningún admin aparece "Primera configuración"; con cuentas, el ingreso pide usuario, contraseña y después el código, y la pestaña Admins permite crear una invitación y revocar.',
      en: 'On /admin with no admin it shows "First setup"; with accounts, sign-in asks for username, password and then the code, and the Admins tab lets you create an invitation and revoke.',
      pt: 'Em /admin sem nenhum admin aparece "Primeira configuração"; com contas, a entrada pede usuário, senha e depois o código, e a aba Admins permite criar um convite e revogar.',
    },
  },
}
