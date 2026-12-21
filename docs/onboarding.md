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

## Pantallas

| Fase      | Qué es                                                                                                                       |
| --------- | ---------------------------------------------------------------------------------------------------------------------------- |
| `welcome` | Qué es JobIt y adónde va lo que cargás (una sola vez por navegador, o al rever el recorrido).                                |
| `setup`   | Cómo arrancar: completar con el CV o contestar a mano. Siempre que se rehace la configuración.                               |
| `steps`   | Una pregunta por pantalla (estudios, habilidades, perfil, rubros, orden, zona, sueldo, forma, test, dispositivos y resumen). |
| `done`    | El cierre de un segundo que entrega la pantalla a la app.                                                                    |

- **Una pregunta por pantalla.** El cuerpo del paso scrollea dentro de la
  tarjeta (`StepBody`) y avisa si hay más abajo con un velo de desenfoque que
  se desvanece (`.scroll-more` en `index.css`: `backdrop-filter` + `mask-image`,
  sin píldora sólida; sin transparencia reducida el tinte queda sólido y con
  colores forzados la leyenda va sobre `Canvas`). No captura eventos.
- **Alto responsive y animado.** El cuerpo del paso no tiene alto fijo: pide el
  de su contenido (medido con `ResizeObserver`), con tope `48svh` (`58svh` en
  `xl`), y al cambiar de paso o al contestar pasa de un alto al otro con
  `stepHeightTransition` (`lib/motion.ts`), nunca de golpe. Con «Reducir
  movimiento» cambia sin transición (`useQuietMotion`).
- **Mapa y avance.** En cada tarjeta, el contador «Paso N de M» y una barra de
  segmentos. En escritorio ancho (`xl`, 80 rem) el mapa (`onboarding/StepMap.tsx`)
  ocupa la columna izquierda: no lista todo, muestra el paso anterior (con su
  tilde), el actual marcado (`aria-current="step"`) y los tres que siguen
  (`MAP_AHEAD`, `mapWindow`), y debajo cuenta cuántos faltan: «Faltan 4 y estás
  listo.» (`onboarding.map.left.*`, `onboarding.map.last` en el último). Así
  la columna nunca pasa de unos 270 px y queda por debajo de la tarjeta. Son
  botones: se salta a cualquiera de los que se ven con mouse o teclado y lo
  contestado no se toca.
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

| Pieza                                                     | Qué hace                                                                                                                                               |
| --------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `web/src/lib/etherOnboarding.ts`                          | `etherContext` arma lo que Ether necesita saber (cantidades y banderas, no datos); `etherCue` elige la frase. Con tests en `etherOnboarding.test.ts`.  |
| `web/src/components/ether/EtherCompanion.tsx`             | El orbe de la casa (`@wefaber/orb`, `EtherStage` variante `mesh`, paleta `ether`): traduce los cinco ánimos a estado, expresión y gesto. Reutilizable. |
| `web/src/components/profile/onboarding/EtherGuide.tsx`    | El orbe con la burbuja y la región de lectores de pantalla; su posición.                                                                               |
| `web/src/components/profile/onboarding/StepMap.tsx`       | El mapa de pasos.                                                                                                                                      |
| `web/src/hooks/useEtherCue.ts`                            | Entrega el mensaje: enseguida al cambiar de pantalla o paso, con espera (`SETTLE_MS`, 0,7 s) al contestar.                                             |
| `web/src/hooks/useAboveXl.ts`                             | Si hay columna propia para Ether.                                                                                                                      |
| `onboarding.ether.*`, `onboarding.map.*` (`locales/*.ts`) | Las frases, junto al resto de `onboarding.*`.                                                                                                          |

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
  de la tarjeta se pasa como mirada (`lookAt`). El canvas tiene margen para el
  glow, el encendido y los satélites (`STAGE_FACTOR` = 2 veces el cuerpo; con
  1,5 el encendido se recortaba en el borde), pero el layout conserva el
  cuadrado de 72 px (`xl`) o 44 px para no mover la burbuja.
- **Sigue al mouse y reacciona** (`interactive` en `EtherCompanion`, que
  `EtherGuide` activa). Escucha a nivel de documento, sin foco, sin
  `preventDefault` y sin tomar eventos:
  - _Mouse_: mira hacia el cursor (`lookAt`) y se inclina hacia él hasta el
    10 % del canvas (`moveTo`). La inclinación persigue al cursor con un
    suavizado por cuadro y el resorte del rig la lleva detrás: una curva, no una
    traslación. Sin mover el mouse 3,2 s, o al salir de la ventana, vuelve a
    mirar la tarjeta. El toque en pantallas táctiles no sigue.
  - _Clics_: sobre el orbe encadena `hop`, `wink`, `laugh`, `surprise`,
    `excited`; sobre un control (botón, enlace, chip, interruptor) hace un
    `nod` suave. 700 ms entre gestos.
  - _Palabras_ (`lib/etherWords.ts`, es/en/pt): 450 ms después de la última
    tecla se lee el campo de texto (no claves, correos ni teléfonos) y, si
    aparece una palabra nueva, hace un gesto: saludos → `nod`, gracias →
    `shy`, risa (`jaja`, `kkk`, `rsrs`) → `laugh`, «primer empleo» →
    `excited`, sueldo/Ether → `surprise`, «no sé» → `think`, nervios/miedo →
    `sigh`, «listo/vamos» → `hop`. Lo leído no se guarda ni se manda.
- **Movimiento**: lo anima `@wefaber/orb` (respira, piensa, mira, reacciona);
  los cambios de interfaz usan las duraciones de `lib/motion.ts`. La
  introducción del orbe corre una vez al montar el recorrido.
- **Reducir movimiento** (sistema o Preferencias): el orbe queda quieto
  (`paused`, sin ambiente ni intro, `data-still="true"`), no sigue el mouse ni
  reacciona a clics o palabras (`data-interactive="false"`) y no viaja de una
  columna a la otra; el estado, la
  expresión y el gesto de cada ánimo siguen cambiando la pose, así el
  significado no depende de la animación.
- **Lugar**: no tapa nada ni mueve la tarjeta.
  - `xl` y más: su propia columna de 16 rem. Izquierda en bienvenida, alta y
    cierre; derecha en las preguntas (la izquierda es del mapa). Pasa de una
    a otra por un arco (`arcOffset` y `orbPathTransition` de `lib/motion.ts`,
    solo `transform`): se mide de dónde venía y se lo trae abombándose hacia
    arriba, no en línea recta. Mira hacia la tarjeta.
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
