# Qué hacer ante una brecha de datos

Para seguir solo, de noche y en orden. Hay brecha si alguien pudo ver, copiar,
cambiar o borrar datos personales sin permiso, o si se perdieron. Ante la duda,
hacé los pasos 1 a 3 igual.

> Este repositorio es público. El registro del caso, las plantillas completadas
> y las evidencias **no se suben acá**.

## Los plazos

| Cuándo                       | Qué                                                                                    | De dónde sale          |
| ---------------------------- | -------------------------------------------------------------------------------------- | ---------------------- |
| Primeras 24 horas            | Empezar a minimizar el impacto                                                         | Decreto 64/020, art. 3 |
| Máximo 72 horas              | Avisar a la URCDP, aunque falten datos. Apuntá a 24: es lo que pide su guía para pymes | Decreto 64/020, art. 4 |
| Sin plazo fijo, cuanto antes | Avisar a las personas, si les afecta los derechos de forma significativa               | Decreto 64/020, art. 4 |
| Al resolverla                | Mandar a la URCDP el informe detallado                                                 | Decreto 64/020, art. 4 |

El reloj arranca cuando **te enterás**, no cuando pasó.

## 1. Anotá la hora

Fecha, hora, cómo te enteraste y quién avisó. Seguí anotando cada cosa que hacés
con su hora (plantilla A).

## 2. Guardá la evidencia (5 minutos)

Antes de reiniciar, actualizar o borrar nada. Si están sacando datos en este
momento, hacé primero el paso 3 y volvé. En el servidor, con `sudo -i`:

```bash
D=/root/brecha-$(date +%Y%m%d-%H%M); mkdir -m 700 "$D"
systemctl stop jobit-purge.timer
systemctl --user -M jobit@ stop jobit-purge.timer 2>/dev/null
cp -a /var/log/nginx/jobs.wefaber.net.* "$D"/
journalctl --since '30 days ago' > "$D/journal.txt"
last -F > "$D/accesos.txt"; ss -tupan > "$D/conexiones.txt"; ps auxf > "$D/procesos.txt"
sqlite3 /srv/jobit/data/jobit.db ".backup '$D/jobit.db'"
( cd "$D" && sha256sum -- * ) > "$D.sha256"
```

- La purga se frena para que no borre rastros. Volvé a prenderla al cerrar.
- El registro de nginx rota todos los días, dura dos semanas y guarda la IP
  truncada. El detalle está en Cloudflare (Security, Events): sacá capturas ya,
  porque también vence.
- Esa carpeta tiene datos personales. No la mandes por correo ni chat, y borrala
  cuando el caso esté cerrado.
- Si entraron al servidor, no lo apagues: pedí una copia del disco (snapshot) en
  el panel del hosting.

## 3. Cortá

La API y el MCP corren en contenedores del usuario `jobit`
([contenedores.md](contenedores.md)): un `systemctl stop jobit-api` a secas no
los frena. En la misma consola de root, pegá esto primero:

```bash
apagar()  { systemctl --user -M jobit@ stop "$@"; }
prender() { systemctl --user -M jobit@ start "$@"; }
```

Después de apagar, confirmá que no contesta: `curl -m 5 http://127.0.0.1:3200/ready`
tiene que fallar. Si se volvió atrás a las unidades de systemd, el comando es
`systemctl stop jobit-api jobit-mcp`.

| Qué pasó                            | Qué hacer                                                                                                                                           |
| ----------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| La API muestra datos de más         | `apagar jobit-api`. El sitio queda sin ofertas: es preferible                                                                                       |
| Entraron al servidor                | `apagar jobit-api jobit-mcp; systemctl stop nginx` (nginx baja también los otros sitios de ese servidor) y cambiá las claves SSH desde otra máquina |
| Entraron al panel de administración | Cerrá sesiones (abajo) y cambiá la contraseña y el segundo paso                                                                                     |
| Se filtró una clave o un token      | Revocalo en su proveedor primero, y después cargá el nuevo                                                                                          |
| Entraron a GitHub o a Cloudflare    | Cerrá todas las sesiones de esa cuenta, revocá tokens y revisá qué cambiaron                                                                        |
| La falla fue de un proveedor        | Pedile por escrito qué datos, de cuántas personas y desde cuándo. El plazo de 72 horas es tuyo igual                                                |

Cerrar todas las sesiones de JobIt:

```bash
sqlite3 /srv/jobit/data/jobit.db \
  'DELETE FROM admin_sessions; DELETE FROM user_sessions; DELETE FROM company_sessions;'
```

Claves para rotar si entraron al servidor: `/srv/jobit/data/ingest.token` y las
de `/srv/jobit/api/.env` y `/srv/jobit/worker/.env` (Anthropic, ElevenLabs,
Cloudflare, Resend, Treg, Google Places, Serper), más el runner de GitHub.

**No borres ni cambies `/srv/jobit/data/secret.key`.** Sin esa clave no se puede
leer nada de lo cifrado y todavía no hay un comando para rotarla. Si pudo
filtrarse, contá lo cifrado como expuesto.

## 4. Medí el daño

Qué tablas o archivos, qué datos, de cuántas personas, desde cuándo y si
siguen expuestos. Qué hay y cómo está guardado:

| Dónde         | Datos                                                               | Cómo está                                                                                 |
| ------------- | ------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| Cuentas       | Handle, nombre, email opcional, sesiones (navegador, sistema, país) | Email y segundo paso cifrados; contraseñas con hash                                       |
| Empresas      | Contacto, correos, miembros, ofertas                                | En claro, salvo el segundo paso y sus claves de IA                                        |
| Postulaciones | Respuestas, mensaje y conversación                                  | Cifradas con la clave del servidor                                                        |
| Sync          | Perfil, guardadas, postulaciones                                    | El de cuenta, con la clave del servidor. El de QR, con una clave que el servidor no tiene |
| Servicios     | Textos, ubicación y contacto publicados, reseñas                    | En claro; casi todo es público                                                            |
| Feedback      | Comentario, contacto opcional y captura                             | En claro                                                                                  |

Lo que vive en el navegador de cada persona (CV, notas, test) no está en el
servidor.

## 5. Avisá a la URCDP

1. Entrá al [Sistema de Gestión de la URCDP](https://www.gub.uy/unidad-reguladora-control-datos-personales/sistema-gestion-urcdp)
   con tu usuario gub.uy y completá la comunicación con la plantilla B.
2. Si el sistema no anda: `infourcdp@datospersonales.gub.uy`, o 2901 0065 opción 3
   en horario de oficina. Guardá el comprobante.
3. Lo que no sepas, ponelo como "en investigación". No esperes a tener todo.

Si hubo una intrusión, reportala también al
[CERTuy](https://www.gub.uy/centro-nacional-respuesta-incidentes-seguridad-informatica/comunicacion/publicaciones/reportar-incidente).

## 6. Avisá a las personas

Sí, si pudo quedar expuesto algo que les cause un problema real: contraseñas,
postulaciones, mensajes, emails, contacto. Ante la duda, avisá. Si decidís no
avisar, escribí por qué: la URCDP lo va a pedir.

- **Empresas:** por correo, a su dirección verificada.
- **Personas:** por correo si cargaron un email; el resto, con un aviso visible
  en el sitio. El email es opcional, así que el aviso en el sitio va siempre.
- Usá la plantilla C. No pidas contraseñas ni mandes enlaces para "verificar".

## 7. Cerrá

Arreglá la causa, probá que ya no pasa, volvé a prender los servicios
(`prender jobit-api jobit-mcp; systemctl start nginx`, con las funciones del
paso 3, y la purga donde esté: `systemctl start jobit-purge.timer` o
`prender jobit-purge.timer`) y confirmá
`https://jobs.wefaber.net/ready`. Después mandá a la URCDP el informe final
(plantilla D) y escribí qué cambia para que no se repita.

## Plantillas

### A. Registro del caso

```text
Caso: brecha AAAA-MM-DD
Me enteré: [fecha y hora] por [quién o qué]
Vence el aviso a la URCDP: [esa hora + 72 h]

[hora] [qué vi o qué hice] [resultado]
[hora] ...

Decisión de avisar a las personas: [sí / no, y por qué]
Aviso a la URCDP: [fecha, hora, número de comprobante]
```

### B. Comunicación a la URCDP

Sigue los campos del anexo de su guía de vulneraciones.

```text
A. Quién comunica: [nombre, documento, calidad, dirección, teléfono, correo]
B. Responsable de la base: [los mismos datos; delegado de protección de datos, si hay]
C. Encargado de tratamiento, si intervino: [proveedor y contacto]
D. Base de datos: [nombre, ubicación, número de inscripción, cantidad de
   personas, tipos de datos]
E. Tiempos
   Inicio: [fecha exacta / estimada / no conocida]
   Detección: [fecha, hora y cómo se detectó]
   ¿Se empezó a resolver? [sí / no]   ¿Está resuelta? [sí, fecha / no]
   Si pasaron más de 72 horas: [por qué]
F. Qué pasó: [acceso o difusión no autorizados / modificación / pérdida /
   intrusión, malware o phishing / error humano / publicación sin querer /
   dispositivo perdido o robado / otro]. Descripción: [3 o 4 líneas]
G. Medidas que ya había: [las que apliquen y puedas demostrar]
H. Datos afectados: [básicos / sensibles / especialmente protegidos /
   localización / otros]. Detalle: [cuáles]
I. Personas afectadas: [usuarios, empresas, postulantes]. Cantidad estimada: [n]
J. Posibles consecuencias: [suplantación, phishing, exposición de la búsqueda
   laboral, otras]
K. Medidas tomadas: [qué cortaste, qué claves cambiaste, qué arreglaste]
L. Aviso a las personas: [sí: fecha, cantidad y medio / no: por qué]
```

### C. Aviso a las personas

```text
Asunto: Un problema de seguridad en JobIt que afecta tus datos

Hola:

El [fecha] detectamos que [qué pasó, en una frase]. Afecta [qué datos tuyos].
No afecta [qué quedó afuera, solo si está comprobado].

Qué puede pasar: [consecuencia concreta, sin minimizar].

Qué hicimos: [medidas]. Lo informamos a la Unidad Reguladora y de Control de
Datos Personales.

Qué te conviene hacer: [cambiar la contraseña acá y donde uses la misma /
desconfiar de mensajes que mencionen tu postulación / nada por ahora].

No te vamos a pedir contraseñas ni códigos por este tema. Si tenés dudas,
escribinos a hola@wefaber.net.

[nombre del responsable], JobIt
```

### D. Informe final a la URCDP

```text
1. Resumen y referencia de la comunicación inicial: [número y fecha]
2. Cronología: [desde el inicio hasta el cierre]
3. Causa: [comprobada / probable]
4. Datos y personas afectadas: [cifras finales]
5. Medidas para contener y corregir: [con fechas]
6. Avisos enviados: [a quién, cuándo, por qué medio]
7. Qué cambia para que no se repita: [medida y fecha]
```

## Antes de que pase

- [ ] Usuario gub.uy activo y número de inscripción de las bases a mano.
- [ ] Una copia de este documento y de los contactos fuera del servidor.
- [ ] Respaldo de la base y de `secret.key`
      ([`database.md`](database.md#respaldo)), guardados por separado del
      servidor, con una fecha de borrado definida.
- [ ] Probar una vez los comandos del paso 2 en el servidor real.
- [ ] Un comando para rotar `secret.key` y uno para mandar un aviso a todas las
      cuentas con email. Hoy no existe ninguno de los dos.
