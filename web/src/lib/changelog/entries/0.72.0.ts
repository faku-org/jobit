import type { ChangelogEntry } from '../changelog.ts'

/** v0.72.0 · Correo por Cloudflare (o Resend), sin escribir códigos en el log */
export const entry: ChangelogEntry = {
  version: '0.72.0',
  audience: 'internal',
  date: '2026-12-12',
  title: {
    es: 'El correo puede salir por Cloudflare, y ya no deja códigos en el log',
    en: 'Mail can go out through Cloudflare, and no longer leaves codes in the log',
    pt: 'O e-mail pode sair pelo Cloudflare e não deixa mais códigos no log',
  },
  summary: {
    es: 'El envío de correos de verificación, recuperación y cambio de contraseña suma Cloudflare Email Service como proveedor, con Resend como alternativa: se elige con MAIL_PROVIDER o, sin esa variable, Cloudflare si está configurado y Resend si es el único. Además, con el correo apagado en producción el log ya no escribe el destinatario ni el texto —nada de códigos ni enlaces de un solo uso en el journal—: queda una sola línea con el asunto limpio (#186).',
    en: 'Sending verification, recovery and password-change mail now also supports Cloudflare Email Service, with Resend as an alternative: it is chosen with MAIL_PROVIDER or, without that variable, Cloudflare when configured and Resend when it is the only one. Also, with mail off in production the log no longer writes the recipient or the text —no one-time codes or links in the journal—: one line with a sanitized subject remains (#186).',
    pt: 'O envio de e-mails de verificação, recuperação e troca de senha agora também suporta o Cloudflare Email Service, com o Resend como alternativa: escolhe-se com MAIL_PROVIDER ou, sem essa variável, o Cloudflare quando configurado e o Resend quando é o único. Além disso, com o e-mail desligado em produção o log já não escreve o destinatário nem o texto —nada de códigos ou links de uso único no journal—: fica uma só linha com o assunto limpo (#186).',
  },
  notes: [
    {
      es: 'Interno: el proveedor se elige en `api/src/mail.ts` (`MAIL_PROVIDER=cloudflare|resend`; explícito y sin configurar apaga el correo en vez de caer al otro). El token de Cloudflare puede vivir en `CLOUDFLARE_EMAIL_TOKEN_FILE`, que gana sobre el inline, como el resto de los secretos del repo. La API anuncia al arrancar qué proveedor quedó activo, sin valores (#186).',
      en: 'Internal: the provider is chosen in `api/src/mail.ts` (`MAIL_PROVIDER=cloudflare|resend`; explicit and unconfigured turns mail off instead of falling back). The Cloudflare token can live in `CLOUDFLARE_EMAIL_TOKEN_FILE`, which wins over the inline value, like the repo’s other secrets. The API announces at startup which provider is active, with no values (#186).',
      pt: 'Interno: o provedor é escolhido em `api/src/mail.ts` (`MAIL_PROVIDER=cloudflare|resend`; explícito e não configurado desliga o e-mail em vez de cair para o outro). O token do Cloudflare pode viver em `CLOUDFLARE_EMAIL_TOKEN_FILE`, que vence sobre o valor inline, como os demais segredos do repo. A API anuncia na inicialização qual provedor está ativo, sem valores (#186).',
    },
  ],
  issues: [186],
  where: {
    view: 'all',
    check: {
      es: 'Sin cambios visibles en la pantalla: con el correo apagado, el registro de la API en producción ya no contiene direcciones, códigos ni enlaces; en desarrollo el correo completo sigue saliendo por el log.',
      en: 'No visible screen changes: with mail off, the production API log no longer contains addresses, codes or links; in development the full mail still goes to the log.',
      pt: 'Sem mudanças visíveis na tela: com o e-mail desligado, o log da API em produção já não contém endereços, códigos nem links; em desenvolvimento o e-mail completo continua saindo no log.',
    },
  },
}
