# Correcciones y mejoras · 2026-12-15 · v0.88.1

Feedback del panel de administración (PR #239, issue #240). Se tilda solo lo
verificado en navegador o tests.

## Perfil y actividad del usuario registrado

- [x] Un reporte enviado con sesión de usuario queda asociado a su cuenta
      (`feedback.user_id`) sin confiar en datos del cuerpo.
- [x] La deduplicación de reportes abiertos separa por usuario: el mismo
      mensaje y página de dos personas distintas no se pisa.
- [x] En el detalle del reporte se ve el perfil (`@handle`, nombre, estado,
      antigüedad, correo verificado, 2FA) sin exponer el correo ni el blob de
      sincronización.
- [x] Se ve la actividad de la cuenta: última actividad, dispositivos,
      servicios, reseñas, postulaciones, reportes enviados y última
      sincronización.
- [x] El widget avisa cuando el reporte se enviará como el usuario logueado.

## Contexto y captura de pantalla

- [x] El widget registra las últimas acciones (clics, cambios de campo sin su
      valor y navegación) y las manda como contexto.
- [x] El reporte incluye título de página, viewport y scroll.
- [x] Se adjunta una captura de pantalla de la página sin el panel de
      feedback; si falla, el reporte se envía igual.
- [x] La API recodifica la captura a WebP y la sirve solo en admin.

## Abrir, comentar y enlace

- [x] Un reporte se puede abrir en un detalle con todo su contexto, captura,
      perfil/actividad y comentarios.
- [x] Se pueden agregar comentarios internos al reporte y quedan guardados.
- [x] El contacto se puede abrir como `mailto:` cuando es un correo y la
      página como enlace.
- [x] El detalle muestra los campos del elemento marcado que ya se guardaban
      (texto, rol, etiqueta, rectángulo).

## Diseño

- [x] «Ver N reportes» usa el patrón de disclosure de la casa (botón con
      `aria-expanded`, chevron que rota y animación corta), no `<details>`.
- [x] El badge de tipo baja de peso y usa tokens (`danger`, `wash`, `link`)
      en vez de rojos ad hoc o `text-brand`.
- [x] El header de `/admin` sigue el design system: isla sticky con
      `BrandLockup`, salir como botón redondo y pestañas en pastillas debajo.

## Segunda revisión del panel (2026-12-15)

- [x] El detalle separa el contenido en secciones (Reporte, Contexto, Persona,
      Comentarios) con pestañas de la casa, sin scroll único con todo mezclado.
- [x] El estado de la cuenta se muestra localizado («Cuenta activa» /
      «Cuenta suspendida») y señalizado con pastilla y punto, nunca `active` crudo.
- [x] La captura se amplía en un lightbox dentro del panel; no abre una pestaña
      nueva.
- [x] Las capturas nuevas son de la ventana visible en formato escritorio
      (viewport recortado), no la página entera escalada.
- [x] Hacer clic en el mensaje de la tarjeta abre el detalle del reporte.
- [x] El tablero de feedback es un kanban por estado (Abierto, En curso,
      Resuelto, Descartado) y se puede mover cada grupo o reporte de estado.

## Revisión con design system y skills (2026-12-15)

Revisado contra `C:\Users\Father\Pictures\DesignSystems\JobIt`, `audit-ui`
(scanner `ui_grep.py`: 0 hits en `web/src/admin`), `audit-slop` (fallback
`slop_grep.py`: 0 hits en Feedback) y `ui-ux-pro-max` (búsquedas de UX sobre
kanban/estado, foco y densidad).

- [x] Sin caja dentro de caja: las columnas del kanban y las secciones del
      detalle van planas sobre `surface`, separadas por espacio; se quitaron
      las tarjetas internas del modal.
- [x] Fichas, chips y selects con `whitespace-nowrap`; los textos largos se
      cortan o hacen wrap sin partir la ficha.
- [x] Controles nuevos con foco visible (`focus-visible` con anillo `brand`),
      botones táctiles de 40 px en acciones principales y modal `rounded-3xl`
      con scrim de tokens (`bg-panel/85`, no negro/white ad hoc).
- [x] El submit de comentarios no se deshabilita: valida al apretar y muestra
      el error; solo evita doble envío mientras está en curso.
- [x] Tamaños en rem y cuerpo en `leading-5` (14/20) según los estilos del
      sistema; sin kickers uppercase en el detalle.
