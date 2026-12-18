import type { ChangelogEntry } from '../changelog.ts'

/** v0.91.0 · Auditoría UI: autoguardado visible, formularios accesibles y menús con teclado */
export const entry: ChangelogEntry = {
  version: '0.90.3',
  audience: 'public',
  date: '2026-12-18',
  title: {
    es: 'El panel guarda solo y los formularios dicen qué falta',
    en: 'The panel saves as you go and forms tell you what is missing',
    pt: 'O painel salva sozinho e os formulários dizem o que falta',
  },
  summary: {
    es: 'Privacidad, Redes, Correos, Identidad y las notas de empresas del admin guardan solos, con estado visible (Guardando…, Guardado, sin conexión o error con Reintentar) y sin botón Guardar. Los formularios de empresa y oferta del admin y de la empresa ahora tienen etiquetas visibles, validan al intentar enviar con foco en el primer campo pendiente y ya no se deshabilitan por estar vacíos. Los menús de denuncia se recorren con flechas y Escape, y las listas de ofertas del panel muestran los nombres correctos de jornada, nivel y modalidad.',
    en: 'Privacy, Socials, Email, Identity and the company notes in admin now save as you go, with a visible state (Saving…, Saved, offline or error with Retry) and no Save button. Company and offer forms in admin and the company panel now have visible labels, validate on submit with focus on the first pending field and are no longer disabled when empty. Report menus support arrow keys and Escape, and the panel offer form shows the right names for work type, level and mode.',
    pt: 'Privacidade, Redes, E-mails, Identidade e as notas de empresas do admin agora salvam sozinhos, com estado visível (Salvando…, Salvo, sem conexão ou erro com Tentar de novo) e sem botão Salvar. Os formulários de empresa e vaga do admin e da empresa agora têm rótulos visíveis, validam ao tentar enviar com foco no primeiro campo pendente e não ficam desabilitados por estarem vazios. Os menus de denúncia se percorrem com setas e Escape, e a lista de vagas do painel mostra os nomes certos de jornada, nível e modalidade.',
  },
  notes: [
    {
      es: 'Interno: `useAutosave` + `SaveStatus` con debounce, cola en serie, `submitWithRetry` sin conexión, reintento y envío al desmontar; migrados `AreaPrivacy`, `AreaSocials`, `CompanyEmails`, `AreaIdentity` y `CompanyRow` (nota). `useFormCheck` en `admin/CompanyForm` y `admin/OfferForm`; etiquetas y validación en `empresas/OfferForm`; `t()` en los selects de jornada, nivel y modalidad. `ReportMenu` de `ServiceModal` y `Reviews` con foco inicial, flechas, Home/End, Escape y `useDismissable`. Se validan al enviar `MailReplyArea` y `DeviceSyncSection` (sin botón deshabilitado). Enlaces externos con `rel="noopener noreferrer"` completo. Claves nuevas en `panel.save.*`, `panel.verifyDomain.copy`, `admin.company.websiteLabel`, `panel.form.titleMissing`, `deviceSync.enter.missing` y `followup.mail.summaryMissing`, en los tres idiomas. Scanner `audit-ui` y `wefaber-slop`: ver `docs/auditoria-ui-2026-12-18.md`.',
      en: 'Internal: `useAutosave` + `SaveStatus` with debounce, serial queue, offline `submitWithRetry`, retry and flush on unmount; migrated `AreaPrivacy`, `AreaSocials`, `CompanyEmails`, `AreaIdentity` and `CompanyRow` (note). `useFormCheck` in `admin/CompanyForm` and `admin/OfferForm`; labels and validation in `empresas/OfferForm`; `t()` in work type, level and mode selects. `ReportMenu` in `ServiceModal` and `Reviews` with initial focus, arrows, Home/End, Escape and `useDismissable`. Validate on submit in `MailReplyArea` and `DeviceSyncSection` (no disabled button). External links carry the full `rel="noopener noreferrer"`. New keys in `panel.save.*`, `panel.verifyDomain.copy`, `admin.company.websiteLabel`, `panel.form.titleMissing`, `deviceSync.enter.missing` and `followup.mail.summaryMissing`, in all three languages. `audit-ui` and `wefaber-slop` scanners: see `docs/auditoria-ui-2026-12-18.md`.',
      pt: 'Interno: `useAutosave` + `SaveStatus` com debounce, fila em série, `submitWithRetry` sem conexão, retentativa e envio ao desmontar; migrados `AreaPrivacy`, `AreaSocials`, `CompanyEmails`, `AreaIdentity` e `CompanyRow` (nota). `useFormCheck` em `admin/CompanyForm` e `admin/OfferForm`; rótulos e validação em `empresas/OfferForm`; `t()` nos selects de jornada, nível e modalidade. `ReportMenu` de `ServiceModal` e `Reviews` com foco inicial, setas, Home/End, Escape e `useDismissable`. Validam ao enviar `MailReplyArea` e `DeviceSyncSection` (sem botão desabilitado). Links externos com `rel="noopener noreferrer"` completo. Chaves novas em `panel.save.*`, `panel.verifyDomain.copy`, `admin.company.websiteLabel`, `panel.form.titleMissing`, `deviceSync.enter.missing` e `followup.mail.summaryMissing`, nos três idiomas. Scanners `audit-ui` e `wefaber-slop`: ver `docs/auditoria-ui-2026-12-18.md`.',
    },
  ],
  issues: [241],
  where: {
    view: 'all',
    check: {
      es: 'En el panel de empresa cambiá una casilla de Privacidad o un campo de Identidad y mirá el estado Guardando… / Guardado sin apretar ningún guardar; en /admin probá crear una empresa vacía y mirá cómo enfoca Nombre con el aviso; en una ficha de servicio abrí «Denunciar» y recorré las opciones con las flechas.',
      en: 'In the company panel toggle a Privacy box or edit an Identity field and watch the Saving… / Saved state without pressing any save button; in /admin try creating an empty company and see how it focuses Name with the message; in a service card open "Report" and move through the options with the arrow keys.',
      pt: 'No painel da empresa alterne uma caixa de Privacidade ou edite um campo de Identidade e veja o estado Salvando… / Salvo sem apertar nenhum salvar; em /admin tente criar uma empresa vazia e veja como foca Nome com o aviso; em um cartão de serviço abra "Denunciar" e percorra as opções com as setas.',
    },
  },
}
