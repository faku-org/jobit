# Ether: asistente de JobIt para cuentas premium

Ether es el asistente de JobIt para personas con cuenta y **plan premium**
vigente (`user_plans`, ver [`api.md`](api.md)). Ayuda a usar JobIt (filtros del
tablero, búsqueda semántica, guardar y descartar ofertas, perfil y test de
autoconocimiento), a armar o mejorar el CV, a preparar entrevistas y a encarar
la búsqueda laboral. Responde en el idioma de la persona (español rioplatense,
inglés o portugués).

El servidor vive en `api/src/ether.ts` (se registra en `api/src/index.ts`) y la
interfaz en la paleta Ctrl+K (`web/src/components/command/`), ambos de #270.

## Rutas

| Ruta                    | Qué hace                                                                                                                                                                                |
| ----------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `GET /api/ether/status` | Estado para la sesión actual (o anónimo): `{ signedIn, premium, available, dailyLimit, used, remaining }`. `no-store`, sin datos de nadie más.                                          |
| `POST /api/ether/ask`   | Body `{ message }` (1 a 1000 letras después de recortar). Responde `{ answer, remaining }`. Errores: `503`, `401`, `403 sin_plan_premium`, `422`, `429` con `Retry-After`, `502`/`504`. |

Puerta de `POST /api/ether/ask`, en este orden:

1. **503** si no hay proveedor de texto configurado (`ANTHROPIC_API_KEY`).
2. **401** si no hay sesión de usuario (`jobit_session`).
3. **403 `{ error: "sin_plan_premium" }`** si `userPlanActive(user.id)` es falso.
4. **422** si el mensaje está vacío o pasa de 1000 letras (no gasta cupo).
5. **429** si la cuenta agotó el tope diario `AI_DAILY_ETHER` (default 20), con
   `Retry-After`. La ventana es de 24 h desde el primer pedido, en memoria
   (`limit.ts`, clave `ai:ether:<user_id>`); reiniciar la API la vuelve a cero.
   Un pedido rechazado no llama al proveedor.
6. **Proveedor**: `Anthropic` con la clave de plataforma y `AI_MODEL`. Los
   fallos se traducen con `describeFailure` (`ai/service.ts`) y nunca salen la
   clave ni la respuesta cruda del proveedor.

## Interfaz web: paleta Ctrl+K

La paleta vive en `web/src/components/command/`:

- `CommandPalette.tsx`: diálogo modal (`role="dialog"`, `aria-modal`, foco
  atrapado, Esc y clic en el velo cierran, el scroll del body se bloquea y al
  cerrar el foco vuelve al botón de la isla o a lo que estaba enfocado). Se
  abre con Ctrl+K / Cmd+K (`App.tsx`, `isPaletteShortcut`) o con el botón
  Buscar de la isla (`DynamicIsland.tsx`); el atajo no interfiere con la
  herramienta de anotación de desarrollo cuando está capturando. Reutiliza el
  velo y el panel de `SearchField` (`z-70`, `--scrim`, `bg-surface`,
  `--shadow-panel`), con 180 ms (`paletteTransition`) y sin movimiento con
  "Reducir movimiento".
- `commands.ts`: comandos de navegación agrupados (vistas de `url.ts`,
  acciones como repetir el onboarding y las tarjetas de Configuración por su
  ancla `#id`) que se filtran sin distinguir mayúsculas ni acentos con `fold`.
  Arriba/Abajo recorren comandos y ofertas con `moveSelection`; Enter ejecuta
  la fila activa.
- `paletteSearch.ts`: búsqueda semántica con `GET /api/search?q=…&limit=5`,
  debounce de 300 ms, mínimo 2 letras y `AbortController` que cancela el pedido
  anterior. Una respuesta 503 deja los comandos funcionando y muestra que la
  búsqueda por significado no está disponible; "Ver todos los resultados"
  lleva al tablero con `?q=`.
- `EtherChat.tsx`: al abrir la paleta se consulta `GET /api/ether/status` (y se
  repite después de cada pregunta). `etherGate` (`web/src/lib/ether.ts`)
  decide entre cargando, error, anónimo, sin plan premium, sin proveedor, tope
  diario agotado o chat listo. `POST /api/ether/ask` recibe el mensaje
  recortado (1 a 1000 letras, contador visible); Enter envía y Shift+Enter
  hace una línea nueva; los errores 401/403/422/429/502/503/504 se traducen a
  mensajes propios. La conversación es efímera en memoria: al cerrar la paleta
  el componente se desmonta y no queda nada en el navegador (ni
  `localStorage` ni `sessionStorage`). Lo único local es el booleano
  `jobit.ether.consent.v1` que recuerda la aceptación del aviso de Anthropic;
  no se guarda la búsqueda de la paleta ni el texto de la conversación.

## Proveedor y configuración

Usa el proveedor de texto de plataforma (`platformTextProvider()` en
`ai/providers.ts`), el mismo cliente `AnthropicText` que las herramientas de
empresa: no hay BYOK de usuario ni claves propias en la cuenta. Variables:

| Variable             | Por defecto                 | Qué hace                                          |
| -------------------- | --------------------------- | ------------------------------------------------- |
| `ANTHROPIC_API_KEY`  | —                           | Clave de plataforma para el texto. Sin ella, 503. |
| `AI_MODEL`           | `claude-haiku-5-5`          | Modelo de texto.                                  |
| `ANTHROPIC_BASE_URL` | `https://api.anthropic.com` | Base del proveedor (tests/proxies).               |
| `AI_TIMEOUT_MS`      | `45000` (máx. `120000`)     | Espera máxima al proveedor.                       |
| `AI_DAILY_ETHER`     | `20`                        | Tope diario por cuenta de usuario para Ether.     |

El plan premium se otorga hoy a mano desde el admin (`/api/admin/users/:id/plan`)
y es el mismo que habilita el cupo premium de Treg (#265). Cuando exista cobro,
un pago confirmado llamará a `grantUserPlan` y nada de lo de acá cambia.

## Privacidad: efímero

- El mensaje y la respuesta **no se guardan**: no hay tabla, historial,
  caché ni evento. Cada pedido es una llamada suelta y el servidor no recuerda
  el anterior. No se registra IP, user agent ni hora; la sesión y su
  renovación ya son las del resto de las rutas de cuenta.
- Hacia el proveedor viajan solo el mensaje de ese pedido y el prompt de
  sistema fijo (`ETHER_SYSTEM`). El prompt de sistema pide no pedir ni repetir
  datos sensibles y aclarar cuando no se sabe.
- El cupo diario es un contador en memoria por id de cuenta; reiniciar la API
  lo borra. No se persiste cuántas veces se usó.
- **Aviso en la interfaz**: antes de enviar, `EtherChat` muestra que un
  proveedor externo (Anthropic) procesa el texto y exige marcar el checkbox de
  aceptación; la aceptación se recuerda solo como booleano local
  (`jobit.ether.consent.v1`) y se borra con "Borrar todos mis datos".
  `web/privacidad.html` y `docs/legal.md` describen al proveedor externo. El
  servidor no exige un campo `accepted`: la ruta recibe solo `message`.
- Sin contenido de conversación en logs ni en errores: los fallos del
  proveedor se traducen a mensajes propios.

## Expansión futura

El plan premium apunta a más que quien busca trabajo: empleadores, empresas,
servicios y emprendedores también tendrán a Ether como asistente. El
proveedor, el tope por cuenta y el patrón de puerta (`platformTextProvider`,
`take`, `describeFailure`) quedan listos para sumar herramientas por cuenta
sin inventar un cliente de proveedor nuevo. Cualquier herramienta nueva que
lea datos de una empresa debe seguir su propio plan y sus reglas de identidad
(`jobit_company`), sin cruzar las tres identidades.
