# IA para empresas

Las herramientas de IA del panel de empresa: redactar la descripción y sugerir
requisitos de un aviso, responder preguntas sobre una oferta y generar un video
de presentación con voz. Todo pasa por una sola puerta (`api/src/ai/service.ts`):
ninguna ruta habla con el proveedor directo.

## Proveedores

| Herramienta    | Proveedor por defecto             | Modelo por defecto                            |
| -------------- | --------------------------------- | --------------------------------------------- |
| Texto (`text`) | Anthropic (`ANTHROPIC_API_KEY`)   | `claude-haiku-5-5` (`AI_MODEL`)               |
| Voz (`voice`)  | ElevenLabs (`ELEVENLABS_API_KEY`) | `eleven_multilingual_v2` (`ELEVENLABS_MODEL`) |

Cada proveedor está activo solo si su clave está. Sin clave, las rutas de IA
contestan `503` y la web no muestra las herramientas. Los clientes reales están
en `anthropic.ts` y `elevenlabs.ts`; `providers.ts` resuelve qué clave usa cada
empresa (ver BYOK) y los tests inyectan falsos con `useProviders()`.

## La puerta: orden de chequeos

Todo pedido a un proveedor pasa, en este orden, por `service.ts`:

1. **503** si no hay proveedor configurado (ni clave de JobIt ni clave propia).
2. **403** si la empresa no tiene un plan de IA vigente (`plan.ts`). Esto vale
   igual con clave propia: BYOK reemplaza la clave, no el plan.
3. **La caché**: lo que ya se respondió no gasta ni cuenta contra el tope.
4. **429** si la empresa llegó al tope diario de esa herramienta.
5. **El proveedor.** Sus fallos se traducen a un código propio (502/504/422);
   ni la clave ni la respuesta cruda del proveedor salen hacia afuera.

## Topes diarios

Por empresa y por herramienta, contando solo los pedidos que llegan al
proveedor (lo que sale de la caché no gasta). La ventana es de 24 horas desde
el primer pedido y vive en memoria: reiniciar la API la vuelve a cero.

| Herramienta          | Tipo    | Por defecto | Variable          |
| -------------------- | ------- | ----------- | ----------------- |
| Borradores de texto  | `draft` | 40          | `AI_DAILY_DRAFTS` |
| Preguntas frecuentes | `faq`   | 300         | `AI_DAILY_FAQ`    |
| Voz (video)          | `voice` | 6           | `AI_DAILY_VOICE`  |

## Caché y reuso

En memoria (`cache.ts`), con vencimiento por tiempo (`AI_CACHE_TTL_MS`, 1 hora
por defecto, máximo 24 h) y tope de entradas. La clave es un hash de las partes
del pedido: la pregunta de quien consulta ni el texto de la empresa quedan
guardados como clave. Se pierde al reiniciar. El guion del video no se cachea:
volver a pedirlo es pedir otra versión.

- **Pedidos idénticos en vuelo** (`service.ts`): si dos pedidos con la misma
  clave de caché llegan a la vez, comparten una sola llamada al proveedor; el
  segundo lee el resultado del primero.
- **Preguntas frecuentes** (`faq.ts`): la misma pregunta normalizada sobre la
  misma oferta y las mismas fuentes reutiliza la respuesta cacheada (también
  entre personas distintas). La clave es un hash de la pregunta y de las
  fuentes; la pregunta no se guarda. Si la pregunta parece traer datos
  personales (correo, enlace, teléfono o frases como «mi nombre»), no se
  cachea y se llama al proveedor siempre. En el navegador no se guarda nada
  del asistente: los datos públicos de la oferta (`GET .../faq`) sí se
  agrupan y cachean por oferta en `web/src/lib/aiTasks.ts` para no repetir la
  request al abrir la misma ficha.

## BYOK: la clave propia de la empresa

La empresa puede cargar su propia clave de Anthropic (`text`) y/o de
ElevenLabs (`voice`) desde **Configuración › IA** del panel. Con clave propia
cargada, los pedidos de esa empresa usan esa clave y no la de JobIt; si no se
puede descifrar, no hay proveedor (no se cae a la clave de JobIt en silencio,
porque el costo lo pagaría quien no lo pidió).

- Se guarda **cifrada** con AES-256-GCM (`crypto.ts`, la misma
  `JOBIT_SECRET_KEY`/`JOBIT_SECRET_KEY_FILE` del resto del sistema) en
  `company_ai.byok_text_enc` / `byok_voice_enc`. Sin clave de cifrado no se
  guarda nada: falla cerrado y la API contesta 422.
- Ninguna respuesta devuelve una clave, ni siquiera la propia: `GET
/api/empresas/ai/status` solo dice si hay una cargada (`keys.text`,
  `keys.voice`) y si está en uso (`text.byok`, `voice.byok`).
- Alta y baja: `PUT /api/empresas/ai/key/:kind` y `DELETE
/api/empresas/ai/key/:kind`, con `:kind` en `text` o `voice`.
- **El plan se sigue exigiendo con clave propia** (paso 2 de la puerta). Es la
  semántica actual; cambiarla es una decisión de producto pendiente.

## BYOK de quien busca trabajo (navegador)

Quien busca trabajo también puede traer su propia clave, sin cuenta y sin que
el servidor la guarde (Zero Data Policy):

- Se carga en **Configuración › Claves de IA** (`?view=settings#ia`), una por
  proveedor: Anthropic para texto (la usa el asistente de preguntas de la
  oferta) y ElevenLabs para voz. Vive solo en `localStorage` del navegador
  (`jobit.byok.v1`); no se sincroniza con la cuenta, no entra al sync ni a
  los eventos, y cada campo guarda solo (autosave con estado Guardando… /
  Guardado / error, sin botón «Guardar»; quitar la clave sí es explícito).
- En cada pedido viaja en el header **`x-ai-key`** (solo en el POST de la FAQ)
  y se usa para esa llamada. La API no la guarda, no la loguea, no la devuelve
  en errores y no la escribe en la base: si el proveedor la rechaza, el 502
  no la repite.
- Con clave propia, la FAQ usa esa clave en vez de la de JobIt o la de la
  empresa: **no exige plan de la empresa ni gasta su tope diario**, y se
  muestra aunque la empresa no tenga el asistente activo (sigue siendo una
  oferta pública de una empresa aprobada). El tope por IP contra abuso se
  mantiene. Formato inválido: `422` sin llamar al proveedor.
- `GET /api/ai/offers/:id/faq` devuelve además `own: { provider, model }` para
  que la web sepa qué proveedor mostrar a quien trae su clave.

## Qué funciones hay

- **Borradores** (`drafts.ts`): redacta la descripción desde los datos del
  formulario y sugiere requisitos desde avisos publicados parecidos. La empresa
  acepta o descarta; nada se escribe solo.
- **Preguntas frecuentes** (`faq.ts`): un asistente en la página pública de la
  oferta que responde solo con lo publicado por esa empresa y cita la fuente.
  La pregunta no se guarda.
- **Ether, asistente de cuentas premium** (`../ether.ts`, [`ether.md`](ether.md)):
  no es una herramienta de empresa; usa el proveedor de texto de plataforma sin
  BYOK y responde preguntas generales de búsqueda laboral. Tope diario por
  cuenta con `AI_DAILY_ETHER`.
- **Video del puesto** (`video.ts`): no es un archivo de video, es un guion de
  escenas (tarjetas que arma el navegador) más un audio con la voz. El flujo
  es guion (IA) → la empresa lo lee y edita → audio (IA) → escucha → publica.
  Cualquier edición posterior del guion borra el audio y despublica. Lo público
  se sirve en `GET /api/ai/offers/:id/video` y su audio; el audio de un
  borrador nunca sale por ahí.

## Variables de entorno

| Variable              | Por defecto                 | Qué hace                                                                   |
| --------------------- | --------------------------- | -------------------------------------------------------------------------- |
| `ANTHROPIC_API_KEY`   | —                           | Clave de plataforma para el texto. Sin ella (y sin BYOK) no hay texto.     |
| `ELEVENLABS_API_KEY`  | —                           | Clave de plataforma para la voz. Sin ella (y sin BYOK) no hay voz.         |
| `AI_MODEL`            | `claude-haiku-5-5`          | Modelo de texto.                                                           |
| `ANTHROPIC_BASE_URL`  | `https://api.anthropic.com` | Base del proveedor de texto (solo para tests/proxies).                     |
| `ELEVENLABS_BASE_URL` | `https://api.elevenlabs.io` | Base del proveedor de voz (solo para tests/proxies).                       |
| `ELEVENLABS_MODEL`    | `eleven_multilingual_v2`    | Modelo de voz.                                                             |
| `ELEVENLABS_VOICE_ID` | `JBFqnCBsd6RMkjVDRZzb`      | Voz de la biblioteca de ElevenLabs.                                        |
| `AI_TIMEOUT_MS`       | `45000` (máx. `120000`)     | Espera máxima al proveedor.                                                |
| `AI_DAILY_DRAFTS`     | `40`                        | Tope diario de borradores por empresa.                                     |
| `AI_DAILY_FAQ`        | `300`                       | Tope diario de preguntas por empresa.                                      |
| `AI_DAILY_VOICE`      | `6`                         | Tope diario de audios por empresa.                                         |
| `AI_DAILY_ETHER`      | `20`                        | Tope diario por cuenta de usuario para Ether (ver [`ether.md`](ether.md)). |
| `AI_CACHE_TTL_MS`     | `3600000` (máx. `86400000`) | Vida de la caché en memoria.                                               |

Las claves de plataforma van en `api/.env` (nunca en el repo); ver
[`../api/.env.example`](../api/.env.example).

## Zero Data

Buscar trabajo no pide cuenta ni deja nada en el servidor, y la IA no cambia
eso:

- Quien mira una oferta no queda registrado por usar el asistente ni por ver
  el video: la pregunta viaja y no se guarda, y el audio se sirve sin
  identificar a quien lo escucha.
- Lo que sale hacia el proveedor es el contenido del aviso (ya público) o, en
  la FAQ, la pregunta que la persona escribió aceptando el aviso de
  procesamiento por un tercero.
- Las claves BYOK de empresa quedan cifradas en la base y nunca salen por la
  API.
- La clave BYOK de quien busca vive solo en el navegador: viaja en el header
  de cada pedido que la usa y el servidor no la guarda ni la registra. Las
  preguntas con datos personales no se cachean; las respuestas reutilizadas
  son las publicadas por la empresa y la pregunta se guarda solo como hash.
