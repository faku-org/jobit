# Fixes 2026-12-08 · v0.57.0

Tilda solo lo verificado.

## Cuenta

- [~] Agregar un correo decía que el servidor no acepta. Causa: producción sin
  `JOBIT_SECRET_KEY_FILE` válido (el correo y el 2FA se apagan a propósito).
  Reproducido en local; falta confirmar en producción tras generar la clave.
- [~] El alta de 2FA daba 503 (se reportó como 530) por la misma causa.
- [~] La sincronización no andaba. Con clave, la API anda; si la clave cambió
  después de guardar, el interruptor quedaba trabado. Corregido
  (`GET /api/me/sync` ya no da 503 por un guardado ilegible) y los envíos que
  fallan se muestran. Falta el error exacto de producción para descartar otra causa.
- [x] Sync en bucle: con la sincronización prendida, cambiar el perfil
      disparaba cientos de `GET /api/me/sync` hasta el 429 (el efecto de bajada
      dependía de `privacy`, que se recalcula con el perfil). Verificado en dos
      instancias del navegador integrado: un cambio es un solo envío y el otro
      navegador recibe el dato.
- [x] Lista de dispositivos conectados: navegador por defecto, nombre a mano,
      orden por último uso, inicio, nombre, navegador y país.
- [x] Cerrar la sesión de un dispositivo o de todos los demás.
- [ ] Ordenar por ciudad: el edge solo informa el país; no se agrega ciudad.
- [x] Confirmación del correo con un código de seis cifras.
- [x] Instalar como app web (Safari → Agregar a inicio): ya salió en v0.51.0
      (manifest, íconos, meta de Apple y guía en Ayuda).

## Pendiente de producción

- [ ] Generar `/srv/jobit/data/secret.key`, reiniciar `jobit-api` y probar correo,
      2FA y sync en jobs.wefaber.net.
- [ ] `RESEND_API_KEY` y `MAIL_FROM` en `/srv/jobit/api/.env`: sin ellos no llega
      ningún código y la API contesta 503 al guardar un correo.
