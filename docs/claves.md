# Etapa 3: separar los datos de la clave

**Diseño para aprobar. No hay código todavía.** Sigue a la
[etapa 2 de contenedores](contenedores.md#etapa-2-cerrar-la-salida).

- [Qué cambia](#qué-cambia)
- [El servicio de claves](#el-servicio-de-claves)
- [Qué descifra de a muchos](#qué-descifra-de-a-muchos)
- [Una clave por empresa](#una-clave-por-empresa)
- [Base propia para las postulaciones](#base-propia-para-las-postulaciones)
- [Respaldo, ensayo, cambio y vuelta atrás](#respaldo-ensayo-cambio-y-vuelta-atrás)
- [Qué sigue sin proteger](#qué-sigue-sin-proteger)
- [Para decidir](#para-decidir)

## Qué cambia

Hoy la API tiene la base y la clave: quien toma la API descifra todo de una vez
y sin dejar rastro. Con esta etapa la clave vive en `jobit-claves`, y la API
tiene que pedir **un dato por pedido**, con tope y registro.

Se hace en pasos, cada uno con su PR y su vuelta atrás:

| Paso | Qué hace                                                                    | Toca datos                      |
| ---- | --------------------------------------------------------------------------- | ------------------------------- |
| 3a   | La clave actual pasa a `jobit-claves`. Topes por tipo de dato.              | No: mismo formato, misma clave. |
| 3b   | Claves nuevas, una por empresa. Se vuelve a cifrar todo. Topes por empresa. | Sí.                             |
| 3c   | Las postulaciones pasan a otra base (opcional).                             | Sí.                             |

3a ya consigue lo principal (la clave sale de la API) sin reescribir un solo
dato.

## El servicio de claves

| Tema     | Diseño                                                                                   |
| -------- | ---------------------------------------------------------------------------------------- |
| Usuario  | `jobit-claves`, propio del sistema, con su Podman. No es `jobit`.                        |
| Red      | Ninguna (`Network=none`). Habla por un socket en `/run/jobit-claves/`.                   |
| Clave    | `/var/lib/jobit-claves/`, de ese usuario, modo 400. La API no la monta ni la puede leer. |
| Código   | Un archivo sin dependencias, copiado a `/usr/local/lib/jobit-claves/`, de root.          |
| Pedidos  | `POST /cifrar` y `POST /descifrar`, con tipo, dueño y un dato.                           |
| Registro | Al journal de `jobit-claves`: la API no lo puede leer ni borrar.                         |

El código no sale de `/srv/jobit` a propósito: quien pudiera escribir ahí
reescribiría el servicio para que entregue la clave. Por eso el deploy no lo
actualiza; se actualiza a mano con `cambiar.sh`.

La API usa el servicio cuando está `CLAVES_SOCKET`; sin esa variable (desarrollo,
o sin contenedores) cifra como hoy.

**Las firmas de sesión usan hoy la clave de cifrado.** Los desafíos de 2FA y el
alta de administradores firman o cifran datos de minutos con ella. Pasan
a una clave aparte de la API (`data/sesion.key`): protegen cosas que la API ya
tiene en claro.

### Topes

Se cuentan datos descifrados, por dueño y en total. Valores de arranque, a
ajustar después de contar lo que hay en producción:

| Tipo                          | Por dueño    | En total                    |
| ----------------------------- | ------------ | --------------------------- |
| Postulaciones y mensajes      | 600 por hora | 2000 por hora, 8000 por día |
| Email, 2FA y sync de personas | 60 por hora  | 3000 por hora               |
| 2FA de empresas y admins      | 30 por hora  | 200 por hora                |
| Claves propias de IA          | 200 por hora | 600 por hora                |

En 3a solo valen los topes totales: sin el dato atado a su dueño (3b), la API
podría mentir sobre de quién es.

### Registro

Una línea por cada rechazo, y un resumen por hora con la cantidad por tipo y por
empresa. **Sin ids de personas ni de filas**, para no romper la política de no
guardar datos de uso. El registro sirve para mirar después; avisar en el momento
es un paso aparte.

## Qué descifra de a muchos

| Función                                   | Cuánto pide                            | Con tope                                   |
| ----------------------------------------- | -------------------------------------- | ------------------------------------------ |
| Lista de postulantes de una oferta        | 2 por postulante (respuestas, mensaje) | Error visible: "volvé en unos minutos".    |
| Filtrar esa lista por respuestas          | Igual: hay que abrir todas             | Igual.                                     |
| Descartar a quienes no cumplen requisitos | Igual                                  | No descarta nada a medias.                 |
| Una conversación                          | 1 por mensaje                          | Error visible.                             |
| Descargar mis datos                       | Todo lo de una persona                 | Falla entera; nunca un archivo incompleto. |

La búsqueda, las exportaciones de mercado y métricas, y el panel de
administración **no descifran nada**: no cambian.

Hay que cambiar código antes de poner topes: hoy `listForOffer`, `thread` y la
descarga de datos **omiten en silencio** lo que no se puede descifrar. Con un
tope, eso haría desaparecer postulantes.

No hace falta paginar mientras ninguna oferta pase de unos 300 postulantes.

## Una clave por empresa

`clave de empresa = HKDF(clave maestra, "empresa:<id>")`. Se calcula al usarla:
no hay una tabla de claves que respaldar ni perder. Lo de personas y
administradores usa claves derivadas igual, por tipo.

Cada dato cifrado nuevo empieza con `v2:` y queda **atado** a su tipo y su dueño
(datos autenticados de AES-GCM). Si la API pide descifrarlo diciendo que es de
otro, falla. Eso es lo que hace que el tope por empresa sirva.

Una clave por empresa **no protege más por sí sola**: las claves nunca salen del
servicio. Lo que acota un robo es el tope y el dato atado a su dueño.

| Columna                                                  | Tipo atado              | Dueño                       |
| -------------------------------------------------------- | ----------------------- | --------------------------- |
| `applications.answers` y `.message`                      | `respuestas`, `mensaje` | empresa, más la postulación |
| `application_messages.body`                              | `chat`                  | empresa, más la postulación |
| `users.email_enc` y `.email_pending_enc`                 | `email`                 | persona                     |
| `users.totp_secret_enc`, `admins.totp_secret_enc`        | `totp`                  | persona o administrador     |
| `user_sync.payload_enc`                                  | `sync`                  | persona                     |
| `company_accounts.totp_secret_enc` y `.totp_pending_enc` | `totp`                  | empresa                     |
| `company_ai.byok_text_enc` y `.byok_voice_enc`           | `ia`                    | empresa                     |

Los pares de columnas comparten tipo porque al confirmar, el valor pendiente se
copia tal cual a la definitiva.

**Volver a cifrar** lo hace una herramienta que corre una sola vez, con la API
apagada: descifra con la clave vieja, cifra con la nueva y compara el texto
antes de guardar.

## Base propia para las postulaciones

Pasan `applications`, `application_messages`, `application_notices`,
`offer_questions` y `conversation_reports` a
`data/postulaciones/postulaciones.db`, abierta con `ATTACH` para que las
consultas que cruzan con `offers` y `users` sigan andando.

Lo que se pierde y cómo se repone:

- **Borrado en cascada.** SQLite no tiene claves foráneas entre bases. Borrar una
  persona, una oferta o una empresa tiene que borrar sus postulaciones a mano, y
  la purga diaria además barre las que quedaron sin oferta o sin persona.
- **Atomicidad.** Con WAL, una transacción no es atómica entre dos bases. El
  barrido diario arregla lo que quede a medias.

Lo que se gana es poco: las alertas dejan de ver las postulaciones y se pueden
respaldar y vencer aparte. Contra quien toma la API no suma nada, porque abre las
dos. **Recomendación: dejarlo para después de 3b, o no hacerlo.**

## Respaldo, ensayo, cambio y vuelta atrás

Son datos reales de personas que se postulan. **No hay paso destructivo sin un
respaldo verificado, y ninguno corre sin aprobación explícita.**

1. **Respaldo.** Copia de la base con `VACUUM INTO` y de la clave, en una carpeta
   de root. Verificado: `integrity_check` y **todos** los valores cifrados
   descifran, no una muestra. Otra copia cifrada fuera del servidor.
2. **Ensayo.** En el servidor, sobre una copia y con una clave descartable:
   convierte, compara valor por valor y muestra solo cantidades.
3. **Cambio.** Con la API y las tareas apagadas: convierte otra copia, la
   verifica y recién ahí la pone en su lugar. La anterior queda renombrada.
4. **Vuelta atrás.** Antes de que entre tráfico: se vuelve a poner la base
   anterior. **Después, no**: se perdería lo nuevo, así que la herramienta vuelve
   a cifrar al revés con la clave vieja, que el servicio guarda durante la gracia.
5. **Limpieza, a los 14 días**, con un comando aparte: borra la clave vieja, la
   base anterior y los respaldos que la clave vieja abre. Recién acá deja de
   haber vuelta atrás. También hace falta para no conservar postulaciones que la
   purga ya habría borrado.

El CI ensaya los cinco pasos con datos inventados, y `verificar.sh` suma: la API
no puede leer ninguna clave, `jobit-claves` no tiene red, y el tope corta.

Antes de 3a hay que actualizar [`database.md`](database.md#respaldo): la clave ya
no está al lado de la base.

## Qué sigue sin proteger

- **Quien toma la API ve todo lo que pasa por ella**: cada postulación nueva,
  cada contraseña al entrar, cada código.
- **Puede sacar lo guardado, despacio.** Al ritmo del tope, y por el lector si
  quiere llevarlo afuera. Con 8000 por día, 16000 postulaciones salen en cuatro
  días si nadie mira el registro.
- **Puede borrar y cambiar datos**, o tocar la base para entrar como otra persona
  y leer por el camino normal.
- **Root, el proveedor o una falla del kernel** se llevan la clave.
- **Los respaldos** que junten base y clave valen lo mismo que la base sin
  cifrar.
- Para que tomar el servidor entero no alcance, la clave tiene que estar en
  **otra máquina**. El servicio queda hecho para eso, pero no es esta etapa.

## Para decidir

1. **¿Usuario aparte `jobit-claves`?** Recomendado: si alguien se escapa del
   contenedor de la API queda como `jobit`, que así no lee la clave.
2. **¿3c (base propia)?** Recomendado: no por ahora.
3. **¿Los topes de arranque?** Para ajustarlos hace falta contar en producción
   postulaciones, mensajes, personas y la oferta con más postulantes. Solo
   cantidades, sin leer ningún dato.
4. **¿Aviso cuando se llega al tope?** Recomendado: un paso aparte después de 3a.
