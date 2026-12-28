# Preguntas frecuentes

## Uso

**¿Necesito cuenta para buscar trabajo?**
No. Buscar, filtrar, guardar y descartar vive en tu navegador. Se pide cuenta
para postularte dentro de JobIt a una oferta con preguntas, para publicar y para
administrar una empresa.

**¿Dónde queda lo que guardé?**
En este navegador (`localStorage`). Si prendés la sincronización en la pestaña
Cuenta, además viaja cifrado a tu cuenta para tenerlo en otros navegadores.

**¿Qué se guarda de mí en el servidor?**
Si solo buscás, nada que te identifique: lo anónimo que sale del navegador va
sin identificador y con el día y nunca la hora. Si creás una cuenta, te postulás
dentro de JobIt, mandás un feedback o enlazás dispositivos con el QR, se guarda
lo necesario para eso. El detalle está en `/privacidad`.

## Levantar el proyecto

**¿Qué necesito?**
[Bun](https://bun.sh). Nada más.

**¿Cómo arranco todo?**

```bash
bun install
bun run scrape   # o poné un worker/output/jobs.json
bun run dev      # API :3000 y web :5173
```

**¿Cómo entro al panel de admin?**
Hace falta `JOBIT_SECRET_KEY_FILE` (sin ella el panel contesta 503). Con la base
vacía, `/admin` muestra "Primera configuración": pegá el token que la API dejó
en `data/admin-setup.token` (el log dice la ruta), elegí usuario y contraseña y
confirmá el código de tu app de autenticación. En desarrollo agregá
`ADMIN_INSECURE_COOKIES=true`. Los demás admins entran por invitación desde la
pestaña Admins.

**¿Cómo pruebo los correos sin mandarlos?**
Sin proveedor de correo configurado (Cloudflare Email Service o Resend) no se
manda nada. Con el correo apagado, el log lleva el correo completo solo con
`ADMIN_INSECURE_COOKIES=true` (desarrollo), con el enlace adentro; en
cualquier otro caso, una línea sin destinatario ni cuerpo.

**¿Cómo empiezo de cero?**
Borrá `data/jobit.db` (y `-wal`/`-shm`). Se recrea sola.

## Empresas

**¿Por qué el 2FA es obligatorio para empresas?**
Porque publican en nombre de un tercero. Las cuentas de usuario lo tienen
opcional.

**¿Cómo entro, con correo o con usuario?**
Con el correo o con el slug (la parte de la URL de la empresa). Los dos sirven.

**¿Por qué no me deja crear la cuenta?**
Sin `JOBIT_SECRET_KEY` el alta de empresa falla cerrado: el secreto del segundo
paso no tiene dónde guardarse cifrado.

**Cargué mi red social y quedó una URL rara.**
Poné el usuario (`acme`, `@acme`) o el enlace completo; da igual. El sistema lo
normaliza. En LinkedIn, un usuario suelto es la página de empresa; una ruta
(`in/alguien`) se respeta.

**¿Cómo verifico mi sitio?**
Cargá un TXT en tu DNS: nombre `_jobit.<tu-dominio>`, valor el que muestra el
panel. Después tocá "Verificar ahora". Se re-chequea cada 24 h: si borrás el
registro, la verificación se cae.

**El correo de verificación no llega.**
Sin proveedor de correo configurado (Cloudflare Email Service o Resend) no
llega: con el correo apagado, el log lleva el correo completo solo con
`ADMIN_INSECURE_COOKIES=true` (desarrollo); en cualquier otro caso, una
línea sin destinatario ni cuerpo. Con proveedor configurado, revisá el spam
y que el dominio del remitente esté dado de alta en el proveedor
(onboarded en Cloudflare Email Service o verificado en Resend, SPF/DKIM).

**¿Cómo cambio la contraseña de la empresa?**
En Seguridad: contraseña actual, código de la app (2FA) y un código de 6 dígitos
que se manda al primer correo verificado.

**Perdí el teléfono (o el autenticador).**
Entrá con un código de respaldo, o pedí el enlace al correo de recuperación. Con
ese enlace cambiás la contraseña y volvés a activar el segundo paso.

**¿Qué hace un miembro designado?**
Figura como parte de la empresa. No entra al panel ni publica por estar ahí.

## Desarrollo

**¿Dónde va la configuración?**
`api/.env` para la API y `worker/.env` para el scraper (Bun carga el `.env` del
directorio donde corre cada cosa).

**¿Cómo corro los tests?**

```bash
bun run --cwd api test
cd web && bun test
cd worker && bun test
```

**¿Cómo agrego una columna a una tabla?**
Sumala al `CREATE TABLE` y a `migrate()` en `api/src/db.ts`. Ver
[`database.md`](database.md#migraciones).

**¿Dónde está el diseño y la arquitectura?**
En [`../DESIGN.md`](../DESIGN.md) y [`../Architecture.md`](../Architecture.md).
