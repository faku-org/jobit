import type { ChangelogEntry } from '../changelog.ts'

/** v0.82.0 · Alta de empresa robusta: duplicados, dominio, contraseña, 2FA, borradores */
export const entry: ChangelogEntry = {
  version: '0.82.0',
  audience: 'public',
  date: '2026-12-13',
  title: {
    es: 'El alta de empresa avisa duplicados, pide el dominio verificado y guarda lo escrito',
    en: 'Company sign-up warns about duplicates, requires a verified domain and keeps what you typed',
    pt: 'O cadastro de empresa avisa duplicados, exige domínio verificado e guarda o que você digitou',
  },
  summary: {
    es: 'Al registrar una empresa, el correo y el sitio se chequean en vivo contra los ya registrados; el sitio se acepta sin https:// y la empresa no es pública hasta verificar el dominio por DNS TXT ni publicar ofertas sin el segundo paso. La contraseña muestra su fuerza y rechaza cédulas, fechas y datos de la propia empresa; sin conexión, el envío espera y sale cuando vuelve, y lo escrito sobrevive a una recarga.',
    en: 'When registering a company, the email and website are checked live against existing ones; the website is accepted without https:// and the company is not public until its domain is verified by DNS TXT, nor can it publish offers without two-step verification. The password shows its strength and rejects ID numbers, dates and the company’s own data; offline, submissions wait and go out when connection returns, and typed text survives a reload.',
    pt: 'Ao cadastrar uma empresa, o e-mail e o site são conferidos ao vivo contra os já registrados; o site é aceito sem https:// e a empresa não fica pública até verificar o domínio por DNS TXT, nem publica vagas sem a verificação em duas etapas. A senha mostra sua força e rejeita documentos, datas e dados da própria empresa; sem conexão, o envio espera e sai quando ela volta, e o digitado sobrevive a um recarregamento.',
  },
  notes: [
    {
      es: 'Duplicados: chequeo en vivo (solo sí/no, con límite por cliente) por correo y por dominio pelado —minúsculas, sin esquema, sin www, sin ruta—, y rechazo autoritativo al enviar, con el camino «¿Es tuya? Recuperá el acceso». El mismo chequeo protege al cambiar correo o sitio en Identidad (#186).',
      en: 'Duplicates: live check (yes/no only, rate-limited per client) by email and by bare domain —lowercase, no scheme, no www, no path—, and authoritative rejection on submit, with the “Is it yours? Recover access” path. The same check guards email or website changes in Identity (#186).',
      pt: 'Duplicados: conferência ao vivo (só sim/não, com limite por cliente) por e-mail e domínio puro —minúsculas, sem esquema, sem www, sem caminho—, e rejeição autoritativa ao enviar, com o caminho “É sua? Recupere o acesso”. A mesma conferência protege a troca de e-mail ou site em Identidade (#186).',
    },
    {
      es: 'Visibilidad y dominio: una empresa aprobada con sitio sin verificar por TXT no se lista, no tiene página pública y no publica ofertas; sin segundo paso activo, tampoco. Sin clave de cifrado en el servidor, la cuenta se crea sin publicar y con el aviso en el panel, nunca guardando el secreto sin cifrar (#186).',
      en: 'Visibility and domain: an approved company with an unverified TXT website domain is not listed, has no public page and cannot publish offers; without active two-step verification, neither. Without an encryption key on the server, the account is created unpublished with a notice in the panel, never storing the secret unencrypted (#186).',
      pt: 'Visibilidade e domínio: uma empresa aprovada com site sem verificar por TXT não aparece no diretório, não tem página pública e não publica vagas; sem verificação em duas etapas ativa, também não. Sem chave de criptografia no servidor, a conta é criada sem publicar e com o aviso no painel, nunca guardando o segredo sem criptografar (#186).',
    },
    {
      es: 'Contraseña con medidor accesible (barra y texto) que rechaza cédulas uruguayas, fechas tipo cumpleaños, el nombre de la empresa, la parte local del correo y las más usadas —en el navegador y en el servidor—; sitio sin https:// en alta e Identidad, teléfono nacional separado para leer (móvil 098 232 233) guardando dígitos, borradores que sobreviven a recargar (nunca secretos) y envío que espera sin conexión con clave de idempotencia (#186).',
      en: 'Password with an accessible meter (bar and text) rejecting Uruguayan ID numbers, birthday-like dates, the company name, the email local part and the most used passwords —in the browser and on the server—; website without https:// in sign-up and Identity, national phone grouped for reading (mobile 098 232 233) storing digits, drafts surviving reloads (never secrets) and submissions waiting offline with an idempotency key (#186).',
      pt: 'Senha com medidor acessível (barra e texto) que rejeita documentos uruguaios, datas de aniversário, o nome da empresa, a parte local do e-mail e as mais usadas —no navegador e no servidor—; site sem https:// no cadastro e em Identidade, telefone nacional separado para ler (móvel 098 232 233) guardando dígitos, rascunhos que sobrevivem a recarregar (nunca segredos) e envio que espera sem conexão com chave de idempotência (#186).',
    },
    {
      es: 'Interno: códigos de respaldo descargables (.txt), copiables con confirmación e imprimibles (solo códigos, empresa y fecha); sin migración —la visibilidad es derivada (aprobada + 2FA + dominio verificado) y la idempotencia del alta vive en memoria (#186).',
      en: 'Internal: backup codes downloadable (.txt), copyable with confirmation and printable (codes, company and date only); no migration —visibility is derived (approved + 2FA + verified domain) and sign-up idempotency lives in memory (#186).',
      pt: 'Interno: códigos de reserva baixáveis (.txt), copiáveis com confirmação e imprimíveis (só códigos, empresa e data); sem migração —a visibilidade é derivada (aprovada + 2FA + domínio verificado) e a idempotência do cadastro vive em memória (#186).',
    },
  ],
  issues: [186],
  where: {
    view: 'all',
    check: {
      es: 'En `/empresas/entrar`, crear cuenta: cargar un correo o un sitio ya registrados avisa al escribir y ofrece recuperar el acceso; una contraseña con cédula o fecha se marca débil y el servidor la rechaza; el sitio se acepta como `empresa.com.uy`.',
      en: 'At `/empresas/entrar`, create account: entering an already-registered email or website warns as you type and offers access recovery; a password with an ID or date is marked weak and rejected by the server; the website is accepted as `empresa.com.uy`.',
      pt: 'Em `/empresas/entrar`, criar conta: um e-mail ou site já registrados avisam ao digitar e oferecem recuperar o acesso; uma senha com documento ou data é marcada fraca e rejeitada pelo servidor; o site é aceito como `empresa.com.uy`.',
    },
  },
}
