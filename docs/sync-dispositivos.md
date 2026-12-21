# Sincronizar dispositivos con QR o código

Llevar lo guardado de la PC al celular (y de vuelta) **sin cuenta y sin correo**.
La persona abre la sincronización en la PC, escanea un QR con el celular (o
tipea un código de 8 caracteres) y los dos quedan enlazados. El servidor
guarda un blob cifrado que no puede leer; la clave nunca sale de los
navegadores.

Este documento se escribió **antes** que el código: es el protocolo, y lo que no
esté acá no se implementa.

- [Qué resuelve y qué no](#qué-resuelve-y-qué-no)
- [Decisiones y por qué](#decisiones-y-por-qué)
- [Las piezas](#las-piezas)
- [El protocolo](#el-protocolo)
- [Qué ve el servidor](#qué-ve-el-servidor)
- [Cómo vence el código](#cómo-vence-el-código)
- [Qué pasa si alguien mira el QR](#qué-pasa-si-alguien-mira-el-qr)
- [Límites de la API](#límites-de-la-api)
- [Privacidad](#privacidad)
- [Desenlazar](#desenlazar)
- [Lo que no hace](#lo-que-no-hace)
- [Cómo se prueba](#cómo-se-prueba)

## Qué resuelve y qué no

|                                                  | Sync de cuenta (`/api/me/sync`) | Sync de dispositivos (`/api/link/*`) |
| ------------------------------------------------ | ------------------------------- | ------------------------------------ |
| Identidad                                        | Sí: handle y sesión             | **No**: nadie se identifica          |
| Quién cifra                                      | El servidor, en reposo          | **El navegador**, antes de enviar    |
| Si se filtra la base                             | Hace falta además la clave      | El blob es ruido sin la clave local  |
| Recupera los datos si se pierden los dos equipos | Sí                              | **No**: la clave solo vive en ellos  |

Son dos mecanismos distintos que **no se cruzan**: tablas distintas
(`user_sync` y `device_sync`), rutas distintas, sin ninguna columna que una un
enlace con una cuenta. Pueden estar los dos prendidos: los dos mezclan con la
misma función (`mergeSynced`), así que el orden no importa.

## Decisiones y por qué

Donde había dos caminos se eligió el más simple y se anotó el costo.

1. **Se reutiliza la categoría `sync` de privacidad; no hay una quinta.** Es el
   mismo tipo de envío (el estado de la persona, entre navegadores) y apagar
   "sync" tiene que apagar los dos. Con ZDR prendido, `allows(privacy, 'sync')`
   es `false` y no sale ningún pedido de este módulo.
2. **Un solo secreto de 8 caracteres, no un QR fuerte más un código débil.** El
   QR lleva exactamente el mismo código que se tipea, en el fragmento de la URL.
   Evita dos caminos de derivación y dos filas por enlace. El costo: el QR no
   agrega entropía, solo ahorra tipear.
3. **El código no es un PAKE.** WebCrypto no trae SPAKE2/OPAQUE y escribir uno a
   mano es justo lo que no hay que hacer. En su lugar, el código se estira con
   PBKDF2 (600 000 vueltas, SHA-256) y vive minutos (ver
   [Qué ve el servidor](#qué-ve-el-servidor) para la cuenta honesta).
4. **La PC siempre genera la clave.** El celular solo la recibe. Un único
   sentido simplifica el protocolo y calza con "QR en la PC, código en el
   celular".
5. **El servidor guarda `sha256(token)`, no el token.** Igual que las sesiones:
   una copia de la base no alcanza para escribir ni leer un enlace.
6. **Se combina por unión (`mergeSynced`), sin versiones por campo.** Es lo que
   ya hace el sync de cuenta y está probado. Costo: quitar algo en un equipo no
   lo quita en el otro (igual que hoy).
7. **La clave se guarda en `localStorage`** (`jobit.link.v1`), no en una
   `CryptoKey` no extraíble de IndexedDB. Quien lee `localStorage` ya lee los
   mismos datos en claro (`jobit.prefs.v1`), así que no se gana nada real
   contra ese atacante y se paga con una API asíncrona más.

## Las piezas

Todo vive en el navegador salvo el blob y la fila efímera del emparejamiento.

| Pieza                    | Qué es                                                                 | Dónde vive                    |
| ------------------------ | ---------------------------------------------------------------------- | ----------------------------- |
| **Código**               | 8 caracteres de un alfabeto de 32 (`ABCDEFGHJKLMNPQRSTUVWXYZ23456789`) | Pantalla de la PC, un rato    |
| **Clave de enlace** `R`  | 32 bytes al azar (`crypto.getRandomValues`). Es "la clave local"       | `localStorage` de cada equipo |
| **Clave de cifrado** `E` | `HKDF(R, info="jobit-sync/enc")` → AES-256-GCM, no extraíble           | Derivada en cada uso          |
| **Token** `T`            | `HKDF(R, info="jobit-sync/token")` → 32 bytes, en base64url (43 chars) | Derivado en cada uso          |
| **Blob**                 | El estado (`SyncedState`) en JSON, cifrado con `E`                     | Servidor (`device_sync`)      |
| **Semilla** `S`          | `PBKDF2(código, salt="jobit-sync/pairing/v1", 600000, SHA-256)`        | Derivada en cada uso          |
| **`lookup` y `W`**       | `HKDF(S, "lookup")` (32 bytes) y `HKDF(S, "wrap")` (AES-256-GCM)       | Derivados en cada uso         |
| **Emparejamiento**       | `R` cifrada con `W`, indexada por `sha256(lookup)`                     | Servidor (`device_pairings`)  |

`R` son 256 bits de entropía real: el código de 8 caracteres (40 bits) es
**solo el transporte** de `R` de un equipo a otro, nunca la clave del blob.

## El protocolo

Dos fases: emparejar (una vez) y sincronizar (siempre, mientras haya enlace).

### 1. Emparejar

```
PC                                       Servidor                     Celular
|  R = random(32)                          |                             |
|  código = random(8 de 32)                |                             |
|  S = PBKDF2(código); lookup, W = HKDF(S) |                             |
|  wrapped = AES-GCM(W, R)                 |                             |
|  PUT blob cifrado con E(R)  -----------> | guarda sha256(T) → blob     |
|  POST /api/link/pair {lookup, wrapped} > | guarda sha256(lookup),      |
|                                          | wrapped, vence en 5 min     |
|  muestra QR + código

|                                          |         escanea / tipea     |
|                                          |         S → lookup, W       |
|                                          | <-- POST /api/link/claim {lookup}
|                                          | borra la fila y devuelve    |
|                                          | wrapped (un solo uso) ----> |
|                                          |         R = unwrap(W, wrapped)
|                                          |         guarda R en localStorage
```

1. La PC genera `R` (si ya estaba enlazada reutiliza la suya: un tercer equipo
   se suma al mismo enlace) y un código nuevo.
2. Sube el estado actual cifrado (fase 2) para que el celular tenga algo que
   bajar.
3. Deriva `lookup` y `W` del código, cifra `R` con `W` (AES-GCM, IV de 12 bytes
   al azar, AAD `jobit-sync/pairing/v1`) y manda `{lookup, wrapped}`.
4. Muestra el código como `ABCD-EFGH` y un QR con
   `https://<sitio>/?view=settings#vincular=ABCDEFGH`. **Va en el fragmento**:
   el navegador nunca lo manda al servidor ni a los logs de nginx.
5. El celular lo abre (o tipea el código; los guiones, espacios y minúsculas se
   normalizan; `0/O` y `1/I` no existen en el alfabeto), deriva `lookup` y `W`,
   y pide `/claim`.
6. El servidor busca `sha256(lookup)` con `expires_at > ahora`, **borra la fila
   en el mismo statement** (`DELETE … RETURNING`) y devuelve `wrapped`. Un código
   inexistente, vencido o ya usado contesta lo mismo (`404`).
7. El celular descifra `wrapped` con `W`. Si la etiqueta GCM no valida, falla
   cerrado ("el código no era válido"), sin guardar nada.
8. Con `R` el celular entra en la fase 2: baja, mezcla y sube.

La PC se entera de que el enlace se usó porque el blob **cambió de versión**
(el celular sube lo mezclado). No hay un endpoint de "estado del código": un
oráculo de existencia sería otra superficie para adivinar.

### 2. Sincronizar

- `GET /api/link/blob` (cabecera `x-link-token: T`) → `{ version, blob }` o
  `{ version: 0, blob: null }`.
- `PUT /api/link/blob` (misma cabecera, cuerpo `{ blob }`) → `{ version }`.
  Pisa el anterior y suma 1 a la versión.
- El `blob` es `1.<iv>.<ciphertext>` en base64url: versión del formato, IV de 12
  bytes al azar **distinto por cada envío**, y AES-256-GCM con AAD
  `jobit-sync/blob/v1`. Cada envío es el estado entero, como el sync de cuenta.
- Al abrir la app y al volver a la pestaña: baja, descifra, mezcla con
  `mergeSynced` y sube lo mezclado. Después, cada cambio local se manda con la
  misma pausa de 1,5 s que el sync de cuenta.
- Si el blob no descifra (clave que no corresponde, dato corrupto) se ignora y se
  avisa; **nunca** se pisa lo local con algo que no validó.

## Qué ve el servidor

**Guarda** (en dos tablas, ninguna con IP, user agent ni cuenta):

| Tabla             | Columnas                                                                  |
| ----------------- | ------------------------------------------------------------------------- |
| `device_pairings` | `lookup_hash` (sha256 de `lookup`), `wrapped` (`R` cifrada), `expires_at` |
| `device_sync`     | `token_hash` (sha256 de `T`), `blob` (cifrado), `version`, `day`          |

**Nunca ve** el código, `R`, `E`, `W`, `S` ni el estado en claro. Lo que sí ve en
cada pedido es `T` (para autorizar) y `lookup`; las dos son salidas de HKDF y no
permiten volver a `R`.

- `day` es `AAAA-MM-DD`, nunca la hora (regla de la casa). Sirve solo para
  limpiar enlaces que nadie usa hace **90 días**.
- `expires_at` sí es un instante, porque el código vive 5 minutos. La fila se
  borra al usarse y al vencer: **no queda ningún historial de códigos** ni
  rastro de cuáles se usaron.
- Los pedidos fallidos no se cuentan ni se registran en la base: el límite por
  dirección vive en memoria (`limit.ts`), como el de login.

### La cuenta honesta de la fuerza del código

Si alguien con acceso al servidor **durante los 5 minutos** guardara la fila,
podría probar códigos offline: 2⁴⁰ combinaciones × 600 000 vueltas de PBKDF2.
Es caro (del orden de meses de una granja de GPU por cada código), pero no es
imposible para un atacante dedicado que además traicione la política de datos.
Es el costo de aceptar un código tipeable sin un PAKE. Lo que sí garantiza el
diseño:

- Una **fuga de la base después** del vencimiento no contiene ninguna fila de
  emparejamiento (se borran), así que no hay nada que adivinar.
- Un servidor que **cambie** el `wrapped` por otro no puede hacerlo pasar: no
  tiene `W`, y la etiqueta GCM falla en el celular.
- Un servidor que solo **lee** el blob de `device_sync` ve ruido de 256 bits.

## Cómo vence el código

- **Cinco minutos** desde `POST /api/link/pair` (`PAIRING_TTL_MS`, en el
  servidor, que es quien lo hace cumplir; el cliente solo muestra la cuenta
  regresiva).
- **Un solo uso**: `claim` borra la fila al devolverla. El segundo intento
  recibe `404`.
- Cada `pair` y cada `claim` barren las filas vencidas, así que una fila vencida
  no sobrevive más que hasta el siguiente pedido de cualquiera.
- Tope de **1 000 códigos pendientes** a la vez en todo el servidor; el
  siguiente recibe `429`.
- **Cancelar** en la PC manda `POST /api/link/cancel {lookup}` y el servidor borra
  la fila; sin permiso de privacidad no se manda y el código vence solo.
- Si el código vence sin usarse, la PC ofrece "Generar otro". Cada código nuevo
  reutiliza la misma `R`.

## Qué pasa si alguien mira el QR

El QR y el código son lo mismo: quien los vea (hombro, captura, foto) puede
reclamar el enlace **mientras dure y si llega primero**.

- **Ventana corta**: 5 minutos, y la PC deja de mostrarlo al vencer, al
  cancelar o cuando el blob cambia de versión (alguien reclamó).
- **Un solo uso**: el segundo en reclamar pierde. Si el intruso llega primero, el
  celular legítimo ve "el código venció o ya se usó", que es la señal para
  actuar.
- **Cómo se corta**: Desenlazar en la PC borra el blob y la clave. Volver a
  vincular genera una `R` nueva sin relación con la anterior; quien tenía la
  vieja queda con una clave que ya no abre nada.
- **Lo que no hay**: un paso de confirmación en la PC ("¿Fuiste vos?"). Se
  descartó por simple: el aviso es que el celular propio falle, y la PC lo
  advierte porque la versión del blob cambia.

La recomendación está en la pantalla: abrir el QR cuando el celular está en la
mano, y no dejarlo a la vista.

## Límites de la API

Por dirección, en memoria, con el mismo `limit.ts` que los demás baldes de
`api/src/index.ts`. Cada ruta tiene su balde, así la PC y el celular en el mismo
wifi (misma dirección) no se pisan.

| Ruta                   | Balde | Ventana | Máximo |
| ---------------------- | ----- | ------- | ------ |
| `POST /api/link/pair`  | `lp`  | 1 hora  | 10     |
| `POST /api/link/claim` | `lc`  | 15 min  | 10     |
| `PUT`/`DELETE …/blob`  | `lw`  | 1 hora  | 120    |
| `GET /api/link/blob`   | `r`   | 1 min   | 120    |

Además: el blob pesa como mucho 768 KB (el estado de la cuenta admite 512 KB y
el cifrado más el base64 lo agrandan), hay un tope de 20 000 enlaces vivos en el
servidor y todas las respuestas llevan `cache-control: no-store`.

Con 10 intentos cada 15 minutos por dirección, adivinar 2⁴⁰ códigos en la
ventana de 5 minutos es inviable aunque se repartan en miles de direcciones.

## Privacidad

- La sincronización de dispositivos es la categoría **`sync`**. Antes de cualquier
  pedido (`createPairing`, `claimPairing`, `pullLinked`, `pushLinked`,
  `unlinkRemote`) se consulta `allows(privacy, 'sync')`. Sin permiso, la función
  devuelve sin llamar a `fetch`.
- Con ZDR prendido el interruptor se ve apagado y bloqueado (`locked()`), el
  panel de Dispositivos se muestra sin acciones de red y el enlace queda
  **dormido**: la clave local sigue ahí, no sale nada. Al apagar ZDR vuelve a
  funcionar tal cual estaba.
- **Desenlazar** siempre borra la clave local, aun con la categoría apagada. El
  pedido que borra el blob del servidor es un pedido más: con la categoría
  apagada **no se manda**. Ese blob queda como ruido sin clave y el servidor lo
  limpia a los 90 días sin uso; para borrarlo ya, se prende `sync`, se desenlaza
  y se vuelve a apagar.
- El código en la URL del QR (`#vincular=…`) se quita de la barra con
  `history.replaceState` apenas se lee.

## En la interfaz

- **Configuración → Dispositivos** (`?view=settings#dispositivos`): mostrar el
  código y el QR, tipear un código, ver si el navegador está vinculado y
  desenlazar. Es `DeviceSyncSection`, con el estado de `useDeviceSync`. En el onboarding se usa con `centered`: el QR, el código y lo que lo acompaña van centrados; en Configuración quedan a la izquierda.
- **Onboarding**: un paso opcional ("Traé tus datos de otro dispositivo") antes
  del resumen, con los mismos controles. Se saltea con Siguiente o con Saltear
  sin consecuencias: no cambia nada hasta que alguien vincula.
- **Entrar con el QR**: el celular abre `?view=settings#vincular=<código>`; la
  app lee el código, lo saca de la barra, abre Dispositivos con el campo ya
  lleno (hay que tocar Vincular) y **no muestra el recorrido de bienvenida**: si
  el otro dispositivo ya lo hizo, el perfil que llega lo trae hecho.
- La PC revisa cada 4 segundos si el celular ya subió algo (versión del blob
  nueva) mientras el código está a la vista.

## Desenlazar

Configuración → Dispositivos (`?view=settings#dispositivos`).

1. Borra la clave local (`jobit.link.v1`) **siempre**.
2. Si `sync` está permitido, `DELETE /api/link/blob` borra el blob del servidor.
3. Los datos de este navegador no se tocan: quedan como estaban, y los otros
   equipos siguen enlazados entre sí hasta que cada uno se desenlace. Desenlazar
   desde un equipo **no** desenlaza al resto (no hay lista de dispositivos: no hay
   identidad que listar).

"Borrar todos mis datos" también desenlaza.

## Lo que no hace

- No resuelve conflictos por campo: une (ver decisión 6).
- No avisa a los otros equipos que uno se desenlazó. Si se borra el blob, los
  demás reciben `{ version: 0 }` y dejan de recibir cambios; su propia clave
  sigue siendo válida para volver a empezar con otro enlace.
- No recupera nada si se pierden todos los equipos enlazados.
- No cifra metadatos: el servidor sabe que **existe** un enlace, el día de su
  último uso, cuánto pesa el blob y desde qué dirección llegó cada pedido (solo
  en memoria, para el límite).

## Cómo se prueba

- `web/src/lib/deviceSync.test.ts`: la derivación (determinista para el mismo
  código, distinta para otro; `lookup` ≠ `W`; un `wrapped` ajeno no abre), el
  alfabeto y la normalización del código, el cifrado de ida y vuelta, que un IV
  nunca se repite y que un blob alterado no descifra. Con `fetch` mockeado:
  **con `sync` apagado o con ZDR no se llama a `fetch`**.
- `api/src/device-sync.test.ts`: un solo uso, vencimiento (con reloj
  inyectado), el tope de pendientes, el límite por dirección (`429`), que la
  base no contiene el código, ni el token, ni el estado en claro, y que
  desenlazar borra todo.
- `bun run check` cubre el resto.
