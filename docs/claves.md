# Etapa 3: separar los datos de la clave

**Diseño aprobado. El paso 3a está programado; falta aplicarlo en el servidor.**
3b, 3c y 3d no tienen código. Sigue a la
[etapa 2 de contenedores](contenedores.md#etapa-2-cerrar-la-salida).

- [Qué cambia](#qué-cambia)
- [Los frenos](#los-frenos)
- [El servicio de claves](#el-servicio-de-claves)
- [El pase](#el-pase)
- [Topes, traba y aviso](#topes-traba-y-aviso)
- [Qué descifra de a muchos](#qué-descifra-de-a-muchos)
- [El cifrado nuevo](#el-cifrado-nuevo)
- [Respaldo, ensayo, cambio y vuelta atrás](#respaldo-ensayo-cambio-y-vuelta-atrás)
- [Qué sigue sin proteger](#qué-sigue-sin-proteger)
- [Pendiente](#pendiente)

## Qué cambia

Hoy la API tiene la base y la clave: quien toma la API descifra todo de una vez
y sin dejar rastro. El objetivo es que **tomar la API no alcance para leer lo
guardado**.

La clave pasa a `jobit-claves`, un servicio aparte. La API le pide un dato por
pedido y, para lo que escribió una persona que se postula, tiene que mostrar un
**pase** que solo se consigue con el segundo paso o la contraseña del dueño.

Se hace en pasos, cada uno con su PR y su vuelta atrás:

| Paso | Qué hace                                                     | Toca datos                      |
| ---- | ------------------------------------------------------------ | ------------------------------- |
| 3a   | La clave actual pasa a `jobit-claves`. Topes y registro.     | No.                             |
| 3b   | Claves nuevas. Cada dato queda atado a sus dueños.           | Sí: se vuelve a cifrar.         |
| 3c   | El pase. `jobit-claves` verifica segundo paso y contraseñas. | Sí: se mudan los verificadores. |
| 3d   | Trampas, traba y aviso.                                      | No.                             |

**Hasta que salga 3c, el único freno a quien tome la API es el tope.** 3a y 3b
preparan el terreno: no dan la etapa por hecha.

## Los frenos

| Freno            | Qué evita                                                    |
| ---------------- | ------------------------------------------------------------ |
| Clave afuera     | Llevarse la clave y descifrar en otro lado.                  |
| Dato atado       | Pedir un dato haciéndolo pasar por de otro dueño.            |
| Pase             | Leer lo de quien no usa el sitio mientras dura la intrusión. |
| Secretos adentro | Robar los secretos de 2FA y los hashes de contraseñas.       |
| Tope             | Sacar rápido lo que el pase sí deja abrir.                   |
| Traba y aviso    | Seguir intentando sin que nadie se entere.                   |

Además ya están, y se mantienen: la API no tiene internet propio, corre con el
disco de solo lectura y sin permisos extra, y las postulaciones se borran 30 días
después de cerrar la oferta (salvo las que ambas partes deciden conservar).

Qué protege cada dato:

| Dato                        | Pase                          | Tope | Traba |
| --------------------------- | ----------------------------- | ---- | ----- |
| Postulaciones y mensajes    | La empresa o quien se postuló | Sí   | Sí    |
| Sincronización de la cuenta | La persona                    | Sí   | Sí    |
| Secretos de 2FA             | No salen del servicio         |      |       |
| Email de personas           | **No**                        | Sí   | Sí    |
| Claves propias de IA        | **No**                        | Sí   | Sí    |

El email se usa sin la persona presente (recuperar la cuenta) y las claves de IA
sin la empresa presente (preguntas sobre una oferta, entrevistas). Ahí no hay
pase posible.

## El servicio de claves

| Tema     | Diseño                                                                                   |
| -------- | ---------------------------------------------------------------------------------------- |
| Usuario  | `jobit-claves`, propio del sistema. No es `jobit`.                                       |
| Cómo     | Una unidad de systemd encerrada, sin Podman: un proceso de un solo archivo.              |
| Red      | Ninguna (`PrivateNetwork=yes`). Habla por un socket en `/run/jobit-claves/`.             |
| Clave    | `/var/lib/jobit-claves/`, de ese usuario, modo 400. La API no la monta ni la puede leer. |
| Estado   | En la misma carpeta: verificadores de contraseña, secretos de 2FA y códigos de respaldo. |
| Código   | Sin dependencias, copiado a `/usr/local/lib/jobit-claves/`, de root.                     |
| Pedidos  | Cifrar, descifrar, verificar un ingreso y dar el pase.                                   |
| Registro | Al journal de `jobit-claves`: la API no lo puede leer ni borrar.                         |

El código no sale de `/srv/jobit` a propósito: quien pudiera escribir ahí
reescribiría el servicio para que entregue la clave. Por eso el deploy no lo
actualiza; se actualiza a mano con `cambiar.sh`.

La API usa el servicio cuando está `CLAVES_SOCKET`; sin esa variable (desarrollo,
o sin contenedores) funciona como hoy.

**Las firmas de sesión usan hoy la clave de cifrado.** Los desafíos de 2FA y el
alta de administradores firman o cifran datos de minutos con ella. Con el
servicio, las firmas usan una clave que la API inventa al arrancar y no escribe
en ningún lado: un paso de 2FA a medias se empieza de nuevo después de un
reinicio. El secreto de un administrador a medio dar de alta se cifra en el
servicio, como el resto.

## El pase

Cuando una empresa pone su código de 2FA (o un código de respaldo), o una persona
su contraseña, la API se lo manda a `jobit-claves`. Si es correcto, el servicio
devuelve un pase firmado con su clave. La API lo guarda en una cookie del
navegador y lo adjunta al pedir un dato.

- La API **no puede fabricar** un pase.
- El pase no se guarda en el servidor: quien se lleve la base no se lleva ninguno.
- Dura lo mismo que la sesión (30 días), así que **quien usa el sitio no nota
  nada**. Cambiar la contraseña o cerrar todas las sesiones lo anula.
- Sin pase, el panel pide entrar de nuevo. Los filtros y el descarte en bloque
  funcionan igual que hoy, porque van con el pase de la empresa.

Para que no se pueda saltear:

- La API **no puede reemplazar** un 2FA o una contraseña que el servicio ya
  conoce sin mostrar el anterior.
- **Recuperar por correo** pasa por la API, así que devuelve la cuenta pero no
  lo viejo. Es automático, sin ningún comando en el servidor:
  - Persona: pone contraseña nueva y deja de ver en línea sus postulaciones y
    mensajes anteriores; la empresa los sigue viendo. La copia sincronizada se
    vuelve a subir desde sus dispositivos. La descarga de la cuenta lo dice.
  - Empresa: pone contraseña y 2FA nuevos, y las postulaciones que llegaron
    antes quedan cerradas para ella. El panel las muestra como cerradas, no
    las esconde. Quien se postuló las sigue viendo.

**El riesgo se avisa antes.** Al activar el 2FA, la empresa ve que si pierde el
teléfono y los códigos de respaldo pierde las postulaciones ya recibidas. La
pantalla de recuperar lo repite antes de confirmar, para empresas y personas.

El único caso manual: un pedido formal de datos (Ley 18.331) de alguien que
recuperó la cuenta.

## Topes, traba y aviso

**En 3a** hay un tope total por tipo, por hora y por día, y un resumen por hora
en el journal. No hay tope por dueño, traba ni aviso:

| Tipo          | Por hora | Por día |
| ------------- | -------- | ------- |
| `postulacion` | 2000     | 8000    |
| `sync`        | 1000     | 5000    |
| `email`       | 100      | 500     |
| `totp`        | 200      | 1000    |
| `ia`          | 600      | 2000    |

El tipo lo declara la API, así que en 3a el techo real para quien la tome es la
suma: cerca de 16500 datos por día. Con 3b el tipo y el dueño van dentro del dato
y ya no se pueden declarar mal.

Topes del diseño completo, a ajustar después de contar lo que hay en producción:

| Tipo                     | Por dueño    | En total                    |
| ------------------------ | ------------ | --------------------------- |
| Postulaciones y mensajes | 600 por hora | 2000 por hora, 8000 por día |
| Sincronización           | 60 por hora  | 3000 por hora               |
| Email de personas        | 10 por hora  | 100 por hora                |
| Claves propias de IA     | 200 por hora | 600 por hora                |

**Traba.** El servicio deja de descifrar todo, hasta que alguien lo destrabe en
el servidor, ante algo que el código normal no puede producir:

- un pase con firma falsa;
- un dato pedido a nombre de un dueño que no es el suyo;
- un pedido sobre una cuenta trampa (cuentas inventadas que nadie usa).

Destrabar después de una intrusión también anula todos los pases.

**Aviso.** Un timer de root lee el journal del servicio y manda un correo ante una
traba, un tope alcanzado o una ráfaga de contraseñas o códigos errados. Las
ráfagas avisan pero no traban, para que nadie pueda apagar el sitio probando
contraseñas.

**Registro.** Una línea por rechazo y un resumen por hora con la cantidad por tipo
y por empresa. Sin ids de personas ni de filas.

## Qué descifra de a muchos

| Función                                   | Cuánto pide                            | Si se rechaza                              |
| ----------------------------------------- | -------------------------------------- | ------------------------------------------ |
| Lista de postulantes de una oferta        | 2 por postulante (respuestas, mensaje) | Error visible.                             |
| Filtrar esa lista por respuestas          | Igual: hay que abrir todas             | Igual.                                     |
| Descartar a quienes no cumplen requisitos | Igual                                  | No descarta nada a medias.                 |
| Una conversación                          | 1 por mensaje                          | Error visible.                             |
| Descargar mis datos                       | Todo lo de una persona                 | Falla entera; nunca un archivo incompleto. |

La búsqueda, las exportaciones de mercado y métricas, y el panel de
administración no descifran nada.

Desde 3a, `listForOffer`, `thread` y la descarga de datos **dan error** si algo
no se puede descifrar. Antes lo omitían sin avisar.

No hace falta paginar mientras ninguna oferta pase de unos 300 postulantes.

## El cifrado nuevo

Las claves salen de la maestra con HKDF, una por tipo y dueño: no hay una tabla
de claves que respaldar. Cada dato nuevo empieza con `v2:` y lleva sus dueños en
los datos autenticados de AES-GCM. Si la API miente sobre ellos, falla.

| Columna                             | Queda atado a                              |
| ----------------------------------- | ------------------------------------------ |
| `applications.answers` y `.message` | empresa, persona y postulación             |
| `application_messages.body`         | empresa, persona y postulación             |
| `user_sync.payload_enc`             | persona                                    |
| `users.email_enc` y pendiente       | persona                                    |
| `company_ai.byok_*_enc`             | empresa                                    |
| Secretos de 2FA                     | Salen de la base y pasan al servicio (3c). |

Cada dueño lleva además cuántas veces recuperó la cuenta: así, una
contraseña o un 2FA puestos por correo no abren lo anterior.

**Volver a cifrar** y **mudar los verificadores** se hace una sola vez, con la API
apagada: nadie tiene que cambiar su contraseña ni su 2FA. Se vuelve a entrar una
vez, para recibir el pase.

## Respaldo, ensayo, cambio y vuelta atrás

Son datos reales de personas que se postulan. **No hay paso destructivo sin un
respaldo verificado, y ninguno corre sin aprobación explícita.** Vale para 3b y
3c.

1. **Respaldo.** Copia de la base con `VACUUM INTO`, de la clave y del estado del
   servicio, en una carpeta de root. Verificado: `integrity_check` y **todos** los
   valores cifrados descifran, no una muestra. Otra copia cifrada fuera del
   servidor.
2. **Ensayo.** En el servidor, sobre una copia y con una clave descartable:
   convierte, compara valor por valor y muestra solo cantidades.
3. **Cambio.** Con la API y las tareas apagadas: convierte otra copia, la
   verifica y recién ahí la pone en su lugar. La anterior queda renombrada.
4. **Vuelta atrás.** Antes de que entre tráfico: se vuelve a poner la base
   anterior. **Después, no**: se perdería lo nuevo, así que la herramienta vuelve
   a convertir al revés, con la clave vieja que el servicio guarda durante la
   gracia.
5. **Limpieza, a los 14 días**, con un comando aparte: borra la clave vieja, la
   base anterior y los respaldos que la clave vieja abre. Recién acá deja de
   haber vuelta atrás. También hace falta para no conservar postulaciones que la
   purga ya habría borrado.

El CI ensaya los cinco pasos con datos inventados, y `verificar.sh` suma: la API
no puede leer ninguna clave ni el estado, `jobit-claves` no tiene red, sin pase
no se abre nada, el tope corta y la traba traba.

Con 3a la clave ya no está al lado de la base (ver
[`database.md`](database.md#respaldo)). Desde 3c hay que respaldar también el
estado del servicio: sin él nadie puede entrar.

## Qué sigue sin proteger

- **Lo de quien usa el sitio durante la intrusión.** La API ve pasar contraseñas,
  códigos, pases y datos. Puede abrir lo de esas empresas y personas, al ritmo del
  tope, y guardar un pase hasta que venza o se anule.
- **Todo lo nuevo**: cada postulación y mensaje pasa en claro por la API.
- **Lo que no está cifrado**: nombres, usuarios y quién se postuló a qué.
- **Los emails**, despacio: solo tienen tope y trampa.
- **Borrar y cambiar datos**, incluso escribir mensajes falsos.
- **Root, el proveedor o una falla del kernel** se llevan la clave.
- **Los respaldos** que junten base y clave valen lo mismo que la base sin
  cifrar.

Para que el servidor tampoco pueda leer lo guardado, la empresa tendría que
guardar su propia clave en el navegador (cifrado de punta a punta). Protege
también contra root, pero quien pierde su clave pierde sus postulaciones para
siempre, y obliga a rehacer el panel, los filtros y las conversaciones. No es
parte de esta etapa.

**Base propia para las postulaciones: no se hace.** Contra quien toma la API no
suma nada, y se perderían el borrado en cascada y las transacciones.

## Pendiente

Decidido: el pase, con su costo. Recuperar por correo es automático, con aviso,
todos vuelven a iniciar sesión una vez y el servicio usa su propio usuario.

1. **¿Los topes de arranque?** Para ajustarlos hace falta contar en producción
   postulaciones, mensajes, personas y la oferta con más postulantes. Solo
   cantidades, sin leer ningún dato.
