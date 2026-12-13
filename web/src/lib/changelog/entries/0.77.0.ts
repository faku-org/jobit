import type { ChangelogEntry } from '../changelog.ts'

/** v0.77.0 · Logo de JobIt en SVG Tiny PS para BIMI */
export const entry: ChangelogEntry = {
  version: '0.77.0',
  audience: 'public',
  date: '2026-12-13',
  title: {
    es: 'Los correos de JobIt pueden mostrar el logo junto al remitente',
    en: 'JobIt emails can show the logo next to the sender',
    pt: 'Os e-mails do JobIt podem mostrar o logo ao lado do remetente',
  },
  summary: {
    es: 'Los correos de JobIt pueden mostrar el logo junto al remitente en los clientes que lo admiten.',
    en: 'JobIt emails can show the logo next to the sender in clients that support it.',
    pt: 'Os e-mails do JobIt podem mostrar o logo ao lado do remetente nos clientes que o aceitam.',
  },
  notes: [
    {
      es: 'Interno: el logo es un SVG Tiny PS (el perfil que exige BIMI) en `web/public/brand/jobit-bimi.svg`, vectorizado desde el PNG de 3840 px con sus colores muestreados (`#0c47a0` el glifo, `#e3f2fd` el fondo), y se sirve como estático en `https://jobs.wefaber.net/brand/jobit-bimi.svg`. El registro BIMI de DNS apunta ahí; Gmail y Apple Mail piden además un certificado VMC/CMC y el alta en Apple Business Connect, pasos manuales del dueño (#186).',
      en: 'Internal: the logo is an SVG Tiny PS file (the profile BIMI requires) at `web/public/brand/jobit-bimi.svg`, vectorized from the 3840px PNG with its sampled colors (`#0c47a0` the glyph, `#e3f2fd` the background), served as a static file at `https://jobs.wefaber.net/brand/jobit-bimi.svg`. The BIMI DNS record points there; Gmail and Apple Mail also require a VMC/CMC certificate and Apple Business Connect signup, manual owner steps (#186).',
      pt: 'Interno: o logo é um SVG Tiny PS (o perfil que o BIMI exige) em `web/public/brand/jobit-bimi.svg`, vetorizado do PNG de 3840 px com suas cores amostradas (`#0c47a0` o glifo, `#e3f2fd` o fundo), servido como estático em `https://jobs.wefaber.net/brand/jobit-bimi.svg`. O registro BIMI de DNS aponta para lá; Gmail e Apple Mail também pedem um certificado VMC/CMC e o cadastro no Apple Business Connect, passos manuais do dono (#186).',
    },
  ],
  issues: [186],
  where: {
    view: 'all',
    check: {
      es: 'En un cliente de correo que admita BIMI, mirar si el logo de JobIt aparece junto al remitente; si el cliente pide certificado, el logo llega cuando el dueño complete ese paso.',
      en: 'In a mail client that supports BIMI, see whether the JobIt logo appears next to the sender; if the client requires a certificate, the logo arrives once the owner completes that step.',
      pt: 'Num cliente de e-mail que aceite BIMI, ver se o logo do JobIt aparece ao lado do remetente; se o cliente pedir certificado, o logo chega quando o dono completar esse passo.',
    },
  },
}
