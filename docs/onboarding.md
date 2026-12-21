# Onboarding y Ether

El recorrido de bienvenida de JobIt (`web/src/components/profile/Onboarding.tsx`)
y Ether, la guía que lo acompaña. Corre en el navegador, sin cuenta: lo que se
contesta se aplica al terminar y nada se manda a ningún servidor (ver
[`privacidad.md`](privacidad.md) y [`perfil.md`](perfil.md#onboarding) para los
datos que carga).

## Volver a verlo

Configuración → Privacidad → «Volver a ver el onboarding» (`settings.replay.*`,
`onReplayOnboarding` en `ProfileBlocks.tsx`) abre el recorrido de nuevo **sin
borrar nada**: arranca otra vez desde la bienvenida con lo ya guardado como
punto de partida. Saltear no cambia lo guardado.

## Cuándo aparece

No se abre en la primera visita: primero se ve el tablero. La decisión vive en
`web/src/lib/onboardingGate.ts` y se apoya en `onboardingVisits` (una visita
por sesión de navegador) y `onboardingSnoozedUntil`, los dos en `Stored`
(`useJobPrefs.ts`), así que no salen del navegador.

- **1ª visita:** solo el tablero. Si guarda una oferta o marca una postulación
  aparece el recordatorio de Ether (`OnboardingReminder.tsx`).
- **2ª visita:** recordatorio de Ether en el tablero, con «Armar mi perfil» y
  «Ahora no». «Ahora no» pospone todo siete días y reinicia el conteo.
- **3ª visita:** el onboarding se abre solo, salvo que esté pospuesto o hecho.
- **«Solo similares»** sin preferencias abre el onboarding.
- `?dev=onboarding` y «Volver a ver el onboarding» siguen reproduciéndolo.
- Al terminar o saltear, `onboardedAt` queda marcado y el conteo vuelve a cero.

## Cuándo aparece

El onboarding no se abre en la primera visita: quien entra ve el tablero y
puede mirar ofertas, buscar y filtrar sin llenar nada. Los umbrales viven en
`web/src/lib/onboardingGate.ts` (con tests en `onboardingGate.test.ts`):

- **Visitas:** se cuenta una por sesión del navegador (`sessionStorage`,
  `SESSION_VISIT_KEY`) en `Stored.onboardingVisits`, solo mientras
  `profile.onboardedAt` está vacío y no se llegó por QR de vinculación
  (`arrivedByLink`). En la **segunda visita** aparece el recordatorio de Ether
  en el tablero; en la **tercera** el recorrido se abre solo.
- **Recordatorio de Ether** (`components/profile/OnboardingReminder.tsx`,
  carga perezosa): una tarjeta con el orbe, los beneficios (orden por perfil,
  «Solo similares», test) y los botones «Armar mi perfil» y «Ahora no».
  «Ahora no» llama a `snoozeOnboarding()`: guarda `onboardingSnoozedUntil` siete
  días y reinicia las visitas, así no vuelve a insistir hasta que venza.
- **Funciones concretas:** guardar una oferta (`toggleSaved`) o marcar una
  postulación (`handleApplied`) muestran el recordatorio aunque sea la primera
  visita. «Solo similares» queda visible para quien no hizo el onboarding y,
  sin preferencias, abre el recorrido directo (`onToggleSimilar`).
- **Forzarlo:** `?dev=onboarding` (`replayingIntro`) y «Volver a ver el
  onboarding» siguen abriéndolo siempre, tenga la visita que tenga.
  `showIntro = (introOpen || replayingIntro) && !arrivedByLink` en `App.tsx`;
  al terminar o saltear (`onFinish`) se cierran las dos banderas y
  `completeOnboarding` marca `onboardedAt` y limpia visitas y posposición.
- **Borrar todo** (`eraseEverything`) también borra la marca de visita de la
  sesión (`clearSessionVisit`).

## Pantallas

| Fase      | Qué es                                                                                                                       |
| --------- | ---------------------------------------------------------------------------------------------------------------------------- |
| `welcome` | Qué es JobIt y adónde va lo que cargás (una sola vez por navegador, o al rever el recorrido).                                |
| `setup`   | Cómo arrancar: completar con el CV o contestar a mano. Siempre que se rehace la configuración.                               |
| `steps`   | Una pregunta por pantalla (estudios, habilidades, perfil, rubros, orden, zona, sueldo, forma, test, dispositivos y resumen). |
| `done`    | El cierre de un segundo que entrega la pantalla a la app.                                                                    |

- **Una pregunta por pantalla.** El cuerpo del paso scrollea dentro de la
  tarjeta (`StepBody`), mide su contenido y se limita al alto del viewport
  (`48svh` en teléfono, `58svh` en escritorio): no hay alturas fijas. Al cambiar
  de paso o al aparecer una respuesta el alto nuevo se anima con
  `heightTransition` (motion, 240 ms; con «Reducir movimiento», directo). Si
  hay más abajo, avisa con un velo desenfocado y una máscara que se desvanece
  (`scroll-hint` + `backdrop-glass`, con respaldo opaco sin transparencia).
- **Mapa y avance.** En cada tarjeta, el contador «Paso N de M» y una barra de
  segmentos. En escritorio ancho (`xl`, 80 rem) el mapa (`onboarding/StepMap.tsx`)
  ocupa la columna izquierda: muestra los próximos tres pasos desde el actual
  (el actual marcado con `aria-current="step"`), los ya vistos como botones
  compactos con tilde y un contador «Faltan N y estás listo» (singular «Falta
  1…»). Son botones: se salta a cualquiera con mouse o teclado y lo contestado
  no se toca. La columna se limita a `min(32rem, 100svh - 8rem)` y queda por
  debajo del alto de la tarjeta, sin estirarla.
- **Dispositivos.** El QR del paso de vincular dispositivo va centrado
  (`DeviceSyncSection` con `centerQr`), con su marco blanco y padding; en
  Configuración queda alineado como antes.
- **Foco.** Al cambiar de fase o de paso el foco va al título (`tabIndex=-1`),
  no al abrir la primera vez.
- **El test** (paso opcional): ofrece hacerlo ahora (guarda lo contestado y abre
  `?view=test`, con las secciones de #267) o más tarde. Si ya hay secciones
  hechas lo dice y ofrece seguir.
- **Pasos salteados por el CV** (`ANSWERED_BY_CV`): lo que el CV ya contestó no
  se vuelve a preguntar.

## Ether

Ether es la presencia que acompaña el recorrido y lo comenta. **Es un guion**:
cada frase está escrita de antemano en el diccionario (es, en, pt) y una
función pura la elige; no hay llamada de red, ni modelo, ni se guarda nada
nuevo. Cuando exista el asistente real, la costura es `etherCue()`.

### Dónde vive

| Pieza                                                     | Qué hace                                                                                                                                                                                                                                             |
| --------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `web/src/lib/etherOnboarding.ts`                          | `etherContext` arma lo que Ether necesita saber (cantidades y banderas, no datos); `etherCue` elige la frase. Con tests en `etherOnboarding.test.ts`.                                                                                                |
| `web/src/components/ether/EtherCompanion.tsx`             | El orbe de la casa (`@wefaber/orb`, `EtherStage` variante `mesh`, paleta `ether`): traduce los cinco ánimos a estado, expresión y gesto; con `interactive` sigue el puntero, reacciona a clics y palabras y mueve el cuerpo por arcos. Reutilizable. |
| `web/src/components/profile/onboarding/EtherGuide.tsx`    | El orbe con la burbuja y la región de lectores de pantalla; su posición y el viaje curvo entre columnas.                                                                                                                                             |
| `web/src/components/profile/onboarding/StepMap.tsx`       | El mapa de pasos.                                                                                                                                                                                                                                    |
| `web/src/hooks/useEtherCue.ts`                            | Entrega el mensaje: enseguida al cambiar de pantalla o paso, con espera (`SETTLE_MS`, 0,7 s) al contestar.                                                                                                                                           |
| `web/src/hooks/useAboveXl.ts`                             | Si hay columna propia para Ether.                                                                                                                                                                                                                    |
| `onboarding.ether.*`, `onboarding.map.*` (`locales/*.ts`) | Las frases, junto al resto de `onboarding.*`.                                                                                                                                                                                                        |

### Qué dice

`etherCue(context, t)` devuelve `{ id, mood, key, lead?, text }`:

- **Por pantalla y paso**: saluda en la bienvenida (acompaña si el modo privado
  total está prendido), señala la tarjeta en el alta y explica **para qué sirve**
  cada pregunta antes de que se conteste.
- **Reacciona a lo contestado**: nivel de estudios, cursos y experiencia (sin
  experiencia acompaña), cantidad de rubros (festeja con varios y avisa del
  orden), zonas, sueldo, forma de trabajo, secciones del test hechas (festeja el
  test completo) y un resumen que dice cuántos ajustes quedaron o que está bien
  no haber cargado nada y cómo volver a verlo.
- **Lo que hizo el CV** se comenta en la primera pregunta; si no salió nada,
  también.
- **Ánimo al saltear**: si «Siguiente» deja la pregunta sin contestar
  (`isStepAnswered`), el mensaje del paso siguiente empieza con
  `onboarding.ether.lead.skipped`. Solo cuenta «Siguiente»; «Atrás» y el mapa no.
- Los estados (`mood`): `greet`, `think`, `point`, `celebrate`, `support`.
- **Palabras escritas**: `etherWordReaction` (misma función pura, con tests)
  mira el texto de cualquier campo del recorrido y, con una lista corta de
  disparadores en es/en/pt, devuelve una reacción del orbe una sola vez mientras
  la palabra siga escrita: saludo («hola», «hello», «oi») → `hop`; agradecer
  («gracias», «thanks», «obrigado») → `wink`; duda («no sé», «ni idea», «no
  tengo», «dunno») → `ground`; entusiasmo («genial», «buenísimo», «me encanta»,
  «great», «ótimo») → `excited`. `Onboarding` la escucha con `onInput` y se la
  pasa a `EtherGuide` como `signal`.

Reglas de las frases: cortas (hasta 112 caracteres el cuerpo y 40 la línea de
ánimo, para que entren en tres renglones de teléfono; las prueba
`etherOnboarding.test.ts`), rioplatense en es, sin signos de admiración, y los
mismos huecos `{…}` en las tres lenguas. Nunca finge ser un servicio: dice que
habla de memoria.

### Cómo se ve

- **Orbe**: el de Ether de `@wefaber/orb/rig` (`EtherStage` con
  `variant="mesh"` y `meshPalette="ether"`), el mismo que usa Ether Care, no un
  SVG propio. `ETHER_ORB` (`EtherCompanion.tsx`) traduce cada ánimo del guion a
  un estado del orbe (`idle`, `thinking`, `attention`, `resting`), una expresión
  (`happy`, `curious`, `neutral`) y un gesto puntual (`nod`, `excited`); el lado
  de la tarjeta se pasa como mirada (`lookAt`). El canvas mide 2,3× el cuadrado
  del layout para que el anillo, el glow, los satélites y la onda de `ignition`
  no se recorten al arrancar; el layout conserva el cuadrado de 72 px (`xl`) o
  44 px para no mover la burbuja.
- **Movimiento**: lo anima `@wefaber/orb` (respira, piensa, mira, reacciona);
  los cambios de interfaz usan las duraciones de `lib/motion.ts`. La
  introducción del orbe corre una vez al montar el recorrido.
  - **Seguimiento del mouse**: con `interactive`, `EtherCompanion` escucha
    `pointermove`, `pointerdown` y `pointerout` en `window` con listeners
    pasivos (no frena clics, teclado ni touch; ignora `pointerType === 'touch'`
    y se apaga con «Reducir movimiento»). La mirada apunta al puntero con los
    resortes del rig y vuelve al lado de la tarjeta al salir. Un clic cerca del
    orbe alterna `hop`, `wink`, `laugh` y `spin`; un clic en cualquier otro
    lado asiente (`nod`) y lo ladea hacia ese punto.
  - **Caminos curvos**: el cuerpo del orbe se mueve con `moveTo` siguiendo una
    curva de Bézier quadratica (`followArc`, arco perpendicular al tramo) y
    vuelve al centro por otra curva; nunca hay traslaciones en seco. `EtherGuide`
    tampoco usa `layout`: al cambiar de columna en `xl` anima el `transform` por
    una curva con `travelTransition` (450 ms, curva de entrada), y con «Reducir
    movimiento» cambia de lugar sin animación.
- **Reducir movimiento** (sistema o Preferencias): el orbe queda quieto
  (`paused`, sin ambiente ni intro, `data-still="true"`), sin seguimiento,
  clics ni gestos; el estado, la expresión y el gesto de cada ánimo siguen
  cambiando la pose, así el significado no depende de la animación.
- **Lugar**: no tapa nada ni mueve la tarjeta.
  - `xl` y más: su propia columna de 16 rem. Izquierda en bienvenida, alta y
    cierre; derecha en las preguntas (la izquierda es del mapa). Pasa de una
    a otra viajando por un arco (`EtherGuide`, Web Animations API). Mira hacia
    la tarjeta. Es `pointer-events-none`: el aside no roba clics.
  - Debajo de `xl`: una fila sobre la tarjeta (orbe de 44 px y burbuja) con
    `min-h-[5.5rem]` reservado, que es lo que ocupan cuatro renglones de
    teléfono, así que cambiar de frase no mueve la tarjeta. El cuerpo del
    paso baja a `48svh` para que entre todo en 390×844.

### Accesibilidad

- La burbuja es `aria-hidden`; el mensaje va aparte en un `role="status"`
  (`aria-live="polite"`, `aria-atomic`, `sr-only`) dentro del `<aside>` con
  nombre. Se lee una vez por cambio de `id`, nunca se mueve el foco.
- Contestar varios chips seguidos no genera varios avisos: el comentario nuevo
  espera a que pasen 0,7 s sin cambios (`useEtherCue`); el cambio de paso entra
  de inmediato.
- Todo el recorrido se usa con el teclado: el mapa y los botones son controles
  nativos, el orbe no recibe foco.

## Para tocar

- Una frase nueva: clave `onboarding.ether.*` en `es.ts`, `en.ts` y `pt.ts`,
  al lado de las demás (nunca al final), y un caso en `pickStep`/`pickCue`.
  `bun run check` falla si falta una lengua, un hueco o se pasa del largo.
- Un paso nuevo: sumarlo a `allSteps` en `Onboarding.tsx`, su frase de
  explicación en `pickStep` y, si es una pregunta, su regla en
  `ANSWERED_BY_STEP` (`etherOnboarding.ts`).
- Cambiar a un asistente real: reemplazar el cuerpo de `etherCue` por la
  llamada y conservar la forma `{ id, mood, text }`. El consentimiento y el modo
  privado total (`privacy.zdr`) mandan: con ZDR no se sale del navegador.
