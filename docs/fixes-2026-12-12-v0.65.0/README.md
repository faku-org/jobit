# Fixes 2026-12-12 · v0.65.0

Revisión hecha sobre producción (v0.53). En `develop` se confirmó que siguen
igual la bienvenida, los llamados sin abrir, los enlaces a empresas, el botón
Entrar y el blur; lo demás puede haber cambiado. Tilda solo lo verificado.
Seguimiento: #186. Verificado con `bun run check` y capturas de Playwright
(1440 y 390 px) sobre cada rama. Mergeado en `develop` el 2026-12-12 (PRs
#187–#199 excepto #195 mismo y #185).

## UI/UX

### General

- [x] Sacar el vidrio esmerilado: barra inferior del celular, barra de postular,
      isla y fondo de los modales usan blur con fondo translúcido. Pasar a
      fondos sólidos. #188 Revertido en v0.79.0: no lo pidió Faku; el vidrio
      vuelve con la receta de la casa (fallback sólido).
- [x] La app no enlaza a `/publicar` ni a `/empresas`. Sumar "¿Contratás?
      Publicá gratis" en el encabezado y en el pie. #192

### Bienvenida

- [x] El interruptor "Modo ZDR" no se ve: texto blanco sobre celeste, usa el
      Switch del panel azul (`Onboarding.tsx`). Usar la variante clara y
      renombrarlo sin jerga ("Modo privado total"). #187
- [x] El texto dice que la cuenta sirve para publicar un servicio, pero la
      pestaña Servicios está apagada. #187

### Ofertas

- [x] Sin perfil, la lista arranca con más de 15 llamados de Udelar y ASSE
      (traumatólogo, profesor adjunto). Subir lo que no pide experiencia y lo
      junior. #191
- [x] En escritorio los filtros ocupan media pantalla (7 desplegables y 2
      botones) y la primera oferta arranca a ~490 px. Dejar Rubro,
      Departamento y Sin experiencia; el resto en "Más filtros". #191 (ahora
      arranca a ~346 px)
- [x] En celular, Compartir, Guardar y Ocultar quedan entre el título y la
      empresa, y entran 2 ofertas por pantalla. Pasarlos a la fila de acciones
      de abajo. #191
- [x] Al llegar al final, las ofertas se cargan solas. #191

### Ficha de oferta

- [x] Llamados del Estado que todavía no abrieron: dice "Se publicó recién,
      postulate hoy" y Postularme está activo, con inscripciones desde el
      26/01/2027. Leer la fecha de apertura y mostrar "Abre el 26 de enero" en
      lugar del botón. #193 (verificado con un `jobs.json` de prueba; los datos
      reales lo traen en el próximo scrape)
- [x] Quitar la scrollbar de los modales de trabajo. #188
- [x] La barra de postular tapa el texto que queda debajo. #188

### Configuración

- [x] Rediseño de la sección. #190
- [x] 13 pestañas en dos filas, "Perfil" dentro de "Perfil" y el panel azul
      vacío en dos tercios. Agrupar en 4 (Sobre vos, Qué buscás,
      Autoconocimiento, Cuenta y privacidad) con fondo claro y tarjetas. #190

### Mercado

- [x] 17 rubros en 4 renglones antes de cualquier dato. Pasarlos a un
      desplegable. #189
- [x] El "$ 40.000" al lado del conteo no dice qué es. Rotularlo como sueldo
      mediano. #189
- [~] Mientras carga muestra esqueletos de tarjetas de oferta, no de gráficos.
  #189 cambia el fallback a `MarketSkeleton`; la carga local fue demasiado
  rápida para capturarlo.
- [x] El pie dice "p. m.." con doble punto. #189

### Panel de empresa

- [x] `/empresas` es un login pelado: decir qué es y enlazar `/publicar`. #192
- [x] El botón Entrar está deshabilitado hasta completar los campos
      (`Login.tsx`), contra `DESIGN.md`. Dejarlo activo y, al tocarlo, resumir
      lo que falta. #192
- [x] Las secciones de recuperar contraseña se ven como un link suelto. #192
- [x] Al crear la empresa, el logo se extrae solo de la URL. #204: en el alta
      y al cargar el sitio por primera vez, con el lector seguro de enlaces;
      solo PNG, JPG, WEBP o GIF de 48 px o más, y uno subido a mano gana
      (verificado con tests de API; falta mirarlo en el navegador).

### Panel de admin

- [x] Primera configuración del panel de admin y acceso de varios admins: la
      primera vez se crea el primer admin (hoy hay una sola clave en el
      entorno) y desde el panel se invita a otros, cada uno con su usuario,
      contraseña y 2FA. #196: API revisada y probada de punta a punta, UI
      verificada con Playwright (setup, QR, login, Admins, invitación).
      Necesita `JOBIT_SECRET_KEY_FILE` en producción: confirmada el 12/12.

### General (después de la revisión)

- [x] El logo de la isla quedaba redondo cuando se aplica el squircle en el
      teléfono. #197

## API

- [~] Los errores no son claros ni se destacan (todo daba "sesión vencida").
  #185 (v0.64.1) muestra el error real con tests en
  `web/src/empresas/api.test.ts`; #192 marca los campos con borde rojo y
  resume lo que falta en el login. Falta destacar los errores de la API en
  el resto del panel.
- [x] Rate limit de cambios. #204: 60 cambios cada 10 minutos y 10 correos por
      hora, por empresa, con `retry-after` (verificado con tests de API; falta
      mirarlo en el navegador).
- [x] Caching. #204: ETag y 304 en las lecturas públicas; el panel queda afuera
      (verificado con tests de API; falta mirarlo en el navegador).
- [x] Alta de empresa en producción: depende de `secret.key` para el 2FA y nadie
      confirmó que esté en el servidor. Confirmado en el VPS el 12/12:
      `/srv/jobit/data/secret.key` existe desde el 8/12 (`jobit:jobit`, 600,
      decodifica a 32 bytes), la unidad `jobit-api` tiene
      `JOBIT_SECRET_KEY_FILE` y el servicio arrancó después (11/12). Ya hay
      una cuenta de usuario y una de empresa con el 2FA cifrado y prendido.
- [x] El deploy borraba `/srv/jobit/api/.env` en cada `rsync --delete` (por eso
      no había correo en producción). #199 lo excluye; probado con un dry-run
      en la VPS.
- [x] Proveedor de correo: Cloudflare Email Service o Resend (#198); con el
      correo apagado el log ya no lleva destinatario ni códigos. Se usa Resend.
- [x] Correo en producción (pendiente que viene del lote del 8/12): crear la
      cuenta de Resend y el dominio `jobs.wefaber.net`, y crear
      `/srv/jobit/api/.env` con `RESEND_API_KEY` y
      `MAIL_FROM=JobIt <no-reply@jobs.wefaber.net>` después de que #199 llegue
      a `main`. Hecho el 12/12: dominio verificado en Resend, `.env` con
      `RESEND_API_KEY` y `MAIL_FROM` en la VPS, log
      `correo: habilitado (resend)` y un correo de prueba con la plantilla
      nueva aceptado en v0.76.0.
- [ ] Panel de admin en producción: `/srv/jobit/data/admin.hash` no existe, así
      que hoy `/api/admin` da 404. Con #196 se reclama con
      `admin-setup.token`.

## Side notes

- [~] `bun dev` no se cierra con Ctrl+C. #194: probado matando el árbol en
  Windows y con SIGINT en Linux; falta un Ctrl+C de teclado en una
  terminal real de Windows.
- [x] `bun dev` imprime mucha basura en la terminal. #194 (de 23 líneas a 4)
- [x] Revisar SEO con [openaeo](https://github.com/wespreadjam/openaeo),
      [marketingskills](https://github.com/coreyhaines31/marketingskills) y
      [open-seo](https://github.com/every-app/open-seo). #204: auditoría que
      recorre el sitemap (`api/src/seo-audit.test.ts`): 200 sin JavaScript,
      indexable, título, descripción, canonical propio, un h1 y JSON-LD válido,
      y robots abierto a los rastreadores de IA. Acortó 16 títulos largos
      (verificado con tests de API; falta mirarlo en el navegador). Las
      partes de esas guías que miden menciones en respuestas de IA o rankings
      necesitan sus propias cuentas y quedan para hacerlas a mano.
- [~] Probar E2E. #204: el recorrido entero de una empresa por la API, del
  alta con 2FA a la oferta archivada (`api/src/empresas-flow.test.ts`).
  Falta la parte en navegador: en este entorno no se pudo instalar uno.
