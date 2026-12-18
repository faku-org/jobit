# Auditoría UI — 2026-12-18

Revisión de la app pública (`web/`), el panel de empresa (`empresas.html`) y
`/admin` contra `DESIGN.md`, la casa (`~/.claude/standards/DESIGN.md`), la skill
`audit-ui`, `audit-slop` y los checklists de `DESIGN.md`. `ui-ux-pro-max` no
estaba disponible en este entorno; se siguieron los checklists del design system.
Se tomó como insumo `docs/auditoria-secciones.md` (rama `docs/auditoria-secciones`)
para lo que sigue pendiente.

Método: escaneo `ui_grep.py` (185 hits iniciales, la mayoría falsos positivos en
`locales/`, changelog y tests), `slop_grep.py` y el checker oficial
`wefaber-slop web/src --max-slop 86` (86/100, en el tope documentado de
`DESIGN.md`), búsquedas dirigidas de accesibilidad/tokens/teclado en `web/src`,
`bun run check` y `bun run --cwd web build`. Sin pasada visual en navegador: no
se levantó servidor con datos; los puntos de tema oscuro y alturas quedan para la
próxima ronda.

## Resuelto en este lote

### Guardado automático en el panel y el admin

- Nuevo `web/src/lib/useAutosave.ts` (debounce, guardados en serie, cola sin
  conexión con `submitWithRetry`, reintento y envío al desmontar) y
  `web/src/components/ui/SaveStatus.tsx` (Guardando… / Guardado / sin conexión /
  error con Reintentar), con estados accesibles (`role="status"`,
  `aria-live="polite"`).
- `web/src/empresas/settings/Privacy.tsx`: las casillas guardan al tocar; se fue
  el botón Guardar.
- `web/src/empresas/settings/Socials.tsx`: los enlaces guardan tras la espera;
  se fue el botón Guardar.
- `web/src/empresas/CompanyEmails.tsx`: cada bandeja guarda sola, sin remontar
  la fila al guardar; se fue el Guardar por fila. El campo toma su nombre del
  rótulo visible (`aria-labelledby`).
- `web/src/empresas/settings/Identity.tsx`: Datos, Marca y Destacados guardan
  solos cuando el formulario es válido; se fue el botón Guardar. El botón de
  copiar el registro TXT del dominio ahora tiene `aria-label`.
- `web/src/admin/CompanyRow.tsx` y `Companies.tsx`: la nota interna del admin
  guarda sola al escribir, sin “Guardar nota”; el textarea tiene nombre
  accesible y el error se reintenta desde el estado.

### Formularios: etiquetas y validación

- `web/src/admin/CompanyForm.tsx` y `web/src/admin/OfferForm.tsx`: todos los
  campos tienen `<label>` asociado por `htmlFor`/`id`; usan `useFormCheck`
  (`FormSummary` en vivo, `FieldError`, foco en el primer pendiente) y ya no
  deshabilitan “Crear” por campos vacíos. El alta de oferta de admin muestra
  el botón aunque no haya empresas aprobadas y explica qué falta en el select.
  Errores del servidor con `role="alert"`.
- `web/src/admin/Companies.tsx`: el buscador tiene `aria-label` y `type="search"`;
  los filtros de estado llevan `aria-pressed`.
- `web/src/empresas/OfferForm.tsx`: etiquetas visibles en todos los campos,
  validación del puesto al enviar con foco, `aria-invalid`, `aria-describedby`
  y aviso en `text-danger`; el botón ya no se deshabilita por estar vacío.
  Se corrigió además un bug visible: los selects de jornada, nivel y modalidad
  imprimían las claves crudas (`panel.jobType.fullTime`, `panel.level.*`,
  `panel.remote.*`); ahora pasan por `t()`.
- `web/src/empresas/OfferQuestions.tsx`: los campos de pregunta y de opción
  tienen nombre accesible desde el diccionario.
- `web/src/empresas/Members.tsx`: el campo de handle tiene `aria-label`.

### Envío que no se deshabilita

- `web/src/components/followup/MailReplyArea.tsx`: “Guardar respuesta” valida
  el resumen al apretar, enfoca el textarea y muestra el error en el campo
  (`followup.mail.summaryMissing`); el botón no se deshabilita por vacío.
- `web/src/components/account/DeviceSyncSection.tsx`: “Vincular” valida el
  código al enviar, enfoca el campo y muestra el aviso
  (`deviceSync.enter.missing`), sin `disabled` por vacío. Prueba actualizada.

### Teclado y accesibilidad

- `ReportMenu` en `web/src/components/service/ServiceModal.tsx` y
  `web/src/components/service/Reviews.tsx`: foco inicial en el primer ítem,
  flechas, Home/End, Escape devuelve el foco al botón, cierre al tocar afuera
  (`useDismissable`), `role="menu"`/`menuitem` y `aria-haspopup="menu"`, igual
  que `ShareMenu` y los chips.
- Enlaces externos con `rel="noopener noreferrer"` completo en
  `web/src/admin/Usage.tsx`, `web/src/components/changelog/ChangelogPage.tsx`
  (2), `web/src/components/account/AccountSection.tsx` y
  `web/src/components/profile/ProfileBlocks.tsx` (2).

### Diccionario

Claves nuevas en los tres idiomas, junto a su grupo: `panel.saved`/`panel.save.*`
(`panel.save.saving`, `panel.save.pending`, `panel.save.error`,
`panel.save.retry`), `panel.verifyDomain.copy`, `admin.company.websiteLabel`,
`panel.form.titleMissing`, `deviceSync.enter.missing` y
`followup.mail.summaryMissing`. Prueba nueva de `SaveStatus`
(`web/src/components/ui/SaveStatus.test.tsx`).

## Escaneo y comprobaciones

- `ui_grep.py`: 185 hits antes y después; los vivos de componentes quedan
  acotados a placeholders de perfiles aún sin migrar, QR y excepciones
  documentadas. El resto son falsos positivos (comentarios, tests, strings de
  diccionario/changelog) o excepciones documentadas (QR con negro/blanco para
  contraste de escaneo, gradientes del selector de color, máscara del pie,
  `text-brand` en íconos).
- `slop_grep.py`: 54/100 orientativo, 23 hits, 6 familias; todos ya justificados
  en la sección “Slop check” de `DESIGN.md` o falsos positivos.
- Checker oficial `wefaber-slop web/src --max-slop 86`: **86/100 (gate 86:
  PASS)**, 9 señales, sin señales nuevas; se mantiene el tope documentado.
- `bun run check` y `bun run --cwd web build`: ver salida en el reporte del PR.

## Pendiente (para próximas rondas)

Estructural (ver plan detallado en `docs/auditoria-secciones.md`):

- [ ] Panel de empresa con menú fijo a la izquierda para las 8 áreas
      (hoy fila de pastillas con scroll) y Seguridad partida en sus 4 temas;
      Identidad partida en Datos / Marca / Dominio; en `Settings.tsx` las áreas
      todavía se remontan al cambiar (`key={area}`), por eso la cola de
      autosave depende del envío al desmontar.
- [ ] `/admin` con navegación agrupada y sin fila de 9 pestañas con scroll;
      Empresas en lista + ficha (la nota hoy autoguarda dentro de la tarjeta) y
      Métricas/Changelog por secciones.
- [ ] Configuración: una sección por vez en los grupos (hoy apila las tarjetas
      del grupo abierto), Ayuda y Novedades de la app por índice/secciones.
- [ ] Pie compacto en panel y admin (hoy el pie completo cierra cada pantalla
      del panel).

Formularios y guardado:

- [ ] Editar una oferta del panel (`web/src/empresas/OfferForm.tsx`) sigue con
      “Guardar cambios” manual; Preguntas (`OfferQuestions.tsx`) guarda todo
      junto; guion de video (`VideoPanel.tsx`) también. Convertir a autosave y
      quitar `panel.form.save` / `panel.q.save` cuando corresponda.
- [ ] Resto del inventario de guardados manuales: borrador de servicio y
      edición de reseña (`ServiceForm.tsx`, `Reviews.tsx`), nota de empresa
      (ya autoguarda en el admin), respuesta de correo (`MailReplyArea`
      guarda al pulsar; decidir si va autosave), `ComposeForm` (“Guardar como
      mi versión”), `DevicesSection` (renombrar), `CvImport`/`ProfileBlocks`
      con submits deshabilitados por `found === 0`/`frozen`, y `OfferFaq`
      (`!accepted`) a revisar con el dueño.
- [ ] Probar en navegador los cuatro estados de `SaveStatus` con y sin red, en
      claro y oscuro, y el envío al cambiar de sección dentro de la cola.

I18n y tokens:

- [ ] `DisabilityField`, `ProfileBlocks`, `ReferencesField`, `ResumeSections`
      todavía tienen placeholders y textos en español fuera del diccionario
      (sus campos son solo placeholder en algunos casos); migrarlos como se
      hizo con foto, fuentes propias, notas y entrevistas.
- [ ] Excepciones de color crudo a documentar o pasar a tokens si se puede:
      QR de `TotpQr.tsx`/`DeviceSyncSection.tsx` (`#0d47a1` y `#ffffff`, por
      contraste de escaneo), `BrandColorPicker.tsx` (gradientes que son el
      valor), `badge.ts` (colores del SVG del badge descargable) y `photo.ts`
      (fondo blanco al exportar foto).
- [ ] Revisar el detalle de `DESIGN.md` sobre `text-sky` en íconos
      (`Confirm.tsx`) y kickers con tracking en el campo de código de
      `DeviceSyncSection.tsx` (es un código de vinculación; confirmar si se
      mantiene como excepción).
