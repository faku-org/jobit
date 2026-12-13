# Fixes 2026-12-13 · v0.80.0

Lote del dueño sobre la experiencia de empresa: alta, panel y navegación. Se
tilda solo lo verificado en el navegador o con tests; el resto queda para su
rama (`fix/header-footer`, `fix/panel-identidad`) o para una issue aparte.

## General

- [ ] Header con acceso a `/publicar` (en fix/header-footer)
- [ ] Footer muerto (en fix/header-footer)
- [ ] Links a producción en local (en fix/header-footer)

## Alta de empresa

- [x] Empresa duplicada por URL o correo: chequeo en vivo (solo sí/no) y rechazo autoritativo al enviar, con «¿Es tuya? Recuperá el acceso»
- [x] Verificación de dominio: TXT en el flujo; sin verificar no hay listado, página pública ni publicación de ofertas
- [x] Teléfono con separación al escribir (móvil UY 3-3-3), guardando dígitos y sin que salte el cursor
- [x] Fuerza de contraseña sin CI ni fechas: medidor accesible y rechazo en cliente y servidor (cédula, fechas, nombre, correo, comunes)
- [x] Alta sin 2FA en el servidor: la cuenta se crea sin publicar, con aviso en el panel y sin guardar secretos en claro
- [x] Guardar al recargar y esperar conexión: borradores por formulario (sin secretos) y envío con reintentos e idempotencia
- [x] Sitio sin `https://`: se acepta `empresa.com.uy` (también `www.`, `http://`, barra final) en alta e Identidad
- [x] Backup codes descargar/copiar/imprimir

## Panel

- [ ] Selector de color propio (en fix/panel-identidad)
- [ ] Color detectado del logo/banner (en fix/panel-identidad)
- [ ] Alto del botón Sin color (en fix/panel-identidad)
- [ ] Destacados como pills (en fix/panel-identidad)
- [ ] Scrollbar del nav de gestión (en fix/panel-identidad)
- [ ] Header del panel de empresas pobre (en fix/header-footer)

## Onboarding

- [ ] Onboarding con decisiones recomendadas, % de perfil y encuestas (pendiente: issue aparte)
