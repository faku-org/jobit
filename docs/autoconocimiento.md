# Test de autoconocimiento laboral

Un cuestionario de 50 frases (IPIP-50 de Goldberg, Big Five) que devuelve cinco
rasgos, una lectura en lenguaje simple y los rubros del tablero que suelen
encajar. Es una guía para pensar qué trabajo queda cómodo, no una evaluación.

- **No es un psicotécnico ni un diagnóstico.** El aviso sale antes de empezar y
  otra vez en el resultado. Ninguna empresa lo ve ni lo pide.
- Se hace **por secciones**: cinco partes cortas que se eligen y se hacen en
  cualquier orden. Cuantas más se completen, más completo es el resultado (ver
  [Secciones](#secciones)).
- Código: `web/src/lib/selfTest.ts` (lógica sin React, con tests en
  `selfTest.test.ts`) y `web/src/components/test/` (la pantalla: `SelfTest.tsx`
  orquesta; `SectionHub`, `SectionNav`, `SectionQuestions` y `TestResult` son
  sus partes).

## Dónde vive

Es una vista propia del tablero (`view: 'test'`, enlazable con `?view=test`), no
una pestaña más. Se entra desde **Configuración → Perfil → Autoconocimiento**
(`?view=settings#autoconocimiento`).

Por qué no es una pestaña: con una octava, la barra de pestañas mide cerca de
740 px y en tablet el tablero tiene 728 px. Además "una cosa por pantalla"
(`DESIGN.md`): un cuestionario largo con su propio avance no comparte pantalla
con un listado de ofertas. Mientras se hace no hay pestañas; salir o el botón
Atrás del navegador vuelve al listado. El perfil es el lugar donde
la persona ya mira "qué sé de mí y qué guarda JobIt".

## Secciones

El pedido (#267) fue partir el test en secciones y poder elegir cuál hacer. El
IPIP-50 no se puede partir por tema: cada rasgo se mide con sus diez frases, y
las directas y las invertidas se compensan entre sí. Una sección con la mitad de
las frases de un rasgo da un número que no significa nada. Por eso **una sección
es un rasgo entero** (sus diez frases) con un nombre que habla de dónde se nota
en un trabajo, no de la psicología:

| Sección             | Rasgo (`TraitKey`) | Qué recorre                                      |
| ------------------- | ------------------ | ------------------------------------------------ |
| Con la gente        | `extroversion`     | hablar, atender, hacerse notar                   |
| En equipo           | `amabilidad`       | cooperar, escuchar, ponerse en el lugar del otro |
| Orden y constancia  | `responsabilidad`  | cumplir, cuidar detalles, mantener el orden      |
| Bajo presión        | `estabilidad`      | estrés, apuro, cambios de humor                  |
| Ideas y aprendizaje | `apertura`         | curiosidad, imaginación, probar cosas nuevas     |

No hay "Personal" y "Trabajo" como secciones: las 50 frases son del IPIP y no
distinguen contexto, así que repartirlas en esos dos baldes sería arbitrario y
rompería los rasgos. El contexto de trabajo vive en los nombres y en la lectura
del resultado.

- **Una sección = 10 frases = dos pantallas de cinco** (`SECTION_PAGE_SIZE`),
  unos 2 minutos (`estimatedMinutes`). Cada frase pertenece a una sola sección
  (un test verifica que las 50 queden cubiertas exactamente una vez).
- **Elegir y volver.** El inicio (`SectionHub`) lista las cinco secciones con su
  estado (sin empezar, "N de 10 respondidas", completa) y el avance total. En
  escritorio hay además un índice fijo a la izquierda (`SectionNav`, como el de
  Configuración): Inicio, las cinco secciones y Tu resultado. En el teléfono la
  lista del inicio hace de menú. "Seguir donde dejé" lleva a la sección que
  quedó a medias (`resumeSection`) y si no a la primera sin empezar.
- **Al terminar una sección** hay una pantalla de cierre con lo que sigue
  (`nextSection`: la próxima incompleta, dando la vuelta) y el texto explícito:
  cuantas más secciones se hagan, más completo es el resultado.
- **Rehacer** una sección borra solo sus diez respuestas, con confirmación
  (`clearSection`); su rasgo desaparece del resultado hasta completarla de nuevo.
  "Empezar de cero" y "Borrar mis respuestas" también piden confirmación.
- **Lo guardado no cambia de formato** (`jobit.selftest.v1`, `answers` por id de
  frase): quien dejó el test a medias antes de las secciones lo retoma, y sus
  respuestas se reparten solas por sección.

### Resultado parcial

- `scoreSection` puntúa un rasgo solo con sus diez respuestas (si falta una,
  `null`). `scoreSections` devuelve los rasgos de las secciones completas, en el
  orden de `TRAITS`. `scoreTest` sigue devolviendo `null` sin las cinco.
- **Nunca se inventa un número.** Lo que falta no se muestra ni como 0 ni como
  50: el resultado parcial (`TestResult`) dice "Tu resultado parcial", muestra
  solo los rasgos medidos, lista las secciones que faltan con un botón para
  hacerlas y bloquea el badge hasta tener las cinco.
- **Radar parcial.** Los cinco ejes se dibujan siempre; los rasgos sin medir
  quedan sin punto y con el rótulo apagado, y mientras falte alguno no hay
  polígono (solo un radio por rasgo medido): unir tres puntos sueltos dibujaría
  una forma que nadie midió. La tabla para lectores de pantalla marca "Sin
  completar".
- **Rubros.** `suggestRubros` solo usa rasgos medidos y exige que cubran al menos
  `MIN_RUBRO_COVERAGE` (60 %) del peso del rubro; con los cinco rasgos da lo
  mismo que antes. Con pocos datos puede no sugerir nada, y la pantalla lo dice.
- **Un resultado importado** de otro test sigue siendo completo (los cinco
  rasgos) y reemplaza al propio hasta que se contesta una frase a mano.

## Puntaje

- 10 ítems por rasgo, escala de 1 (Nada) a 5 (Del todo).
- Los ítems invertidos puntúan `6 - respuesta`. Son 24 de 50: extroversión 5,
  amabilidad 4, responsabilidad 4, apertura 3 y estabilidad 8.
- La estabilidad emocional es el inverso del neuroticismo del IPIP-50: las
  frases son las de Goldberg y lo que cambia es el signo, así los cinco rasgos
  se leen igual (más puntos, más de lo que dice el nombre).
- `percent = (suma - 10) / 40 * 100`. Niveles: menos de 40 bajo, de 40 a 60
  medio, más de 60 alto. No hay baremo poblacional: los cortes son de la escala
  y la pantalla lo dice ("sobre la escala del propio test").
- Sin las 50 respuestas no hay resultado _completo_ (`scoreTest` devuelve
  `null`); los rasgos de las secciones terminadas sí se puntúan por separado
  (ver [Secciones](#secciones)).

## Rubros sugeridos

`RUBRO_WEIGHTS` da el peso de cada rasgo en cada rubro, con los slugs del
tablero (`@jobit/worker/categories`; un test verifica que existan). La afinidad
es la media ponderada del porcentaje de los rasgos del rubro; se sugiere lo que
supera 50, con un máximo de cuatro. Cada rubro es un botón que lleva al tablero
con ese rubro elegido. Son orientaciones de sentido común, y el texto lo dice.

## Radar de los cinco rasgos

"Tu perfil de un vistazo" muestra los cinco puntajes como un polígono. Es SVG
propio, sin librerías (`components/test/Radar.tsx`); la geometría (ejes, anillos
al 25/50/75/100, puntas, anclas de rótulo) está en `lib/radar.ts`, sin React ni
DOM, con tests en `radar.test.ts`. La usa también el badge, así los dos dibujan
lo mismo.

- Colores con los tokens del tema (`sky` para la grilla, `brand` para el
  polígono, `ink` para los rótulos): se ve igual de bien en claro y en oscuro.
- Los rótulos son cortos ("Estabilidad", no "Estabilidad emocional") para que
  entren a 390 px.
- Alternativa accesible: el SVG va `aria-hidden` y al lado hay una tabla solo
  para lectores de pantalla (rasgo, puntaje, lectura). La lista de barras de
  abajo sigue siendo la lectura completa.
- Entrada con resorte (`useSpring`) que lleva el polígono de 0 al puntaje. Con
  "reducir movimiento" el polígono sale completo en el primer cuadro.

## Badge para compartir

"Tu badge" arma una imagen vertical de 1080 × 1350 con el rasgo que más se nota,
un radar chico, la marca JobIt y el aviso "No es un psicotécnico ni un
diagnóstico" (va en la imagen, no solo en la pantalla). Código en
`lib/badge.ts` y `components/test/Badge.tsx`.

- Se dibuja en un `canvas` del navegador y se convierte en PNG en memoria. La
  paleta es siempre la azul de la marca, no la del tema: la imagen se ve en
  fondos ajenos.
- **Descargar PNG** baja `jobit-mi-perfil-laboral.png`.
- **Compartir** usa la Web Share API con el archivo si
  `navigator.canShare({ files })` lo permite. Si no, copia la imagen al
  portapapeles, y si tampoco se puede, la descarga. Cerrar el menú del sistema
  sin elegir no cae a otra opción. El entorno (`ShareEnv`) se inyecta, por eso
  la cadena de alternativas tiene tests.
- El rasgo destacado es el de mayor porcentaje; si empatan, el primero según el
  orden del test. Si ese rasgo está en el medio, la imagen dice "En el medio" y
  no lo vende como un extremo.

## Privacidad (Zero Data Policy)

- Las respuestas viven en `localStorage` (`jobit.selftest.v1`) y no tienen
  ningún camino hacia la API. Se usan para pausar y seguir otro día.
- **Guardado automático.** Cada respuesta se guarda sola; la pantalla muestra el
  estado ("Se guarda solo", "Guardado en este dispositivo") y, si el navegador
  no deja escribir (`writeTest` devuelve `false`), un aviso de error. No hay
  botón "Guardar" ni cola sin conexión: no hay servidor al que enviar.
- El badge no sube nada: se arma y se guarda o comparte en el dispositivo, sin
  llamadas a la API ni eventos con el resultado. Lo que muestra solo sale si la
  persona lo manda; la pantalla se lo dice.
- "Borrar todos mis datos" del perfil también borra el test; el resultado tiene
  además "Repetir el test" y "Borrar mis respuestas".
- "Borrar mis respuestas" es un botón destructivo secundario (fondo y borde en
  tono de peligro) que abre un diálogo centrado (`components/ui/ConfirmDialog.tsx`,
  `role="alertdialog"`): el foco queda atrapado adentro y arranca en "Cancelar",
  Esc o clic afuera cancelan, y el foco vuelve al botón. Se borran las 50
  respuestas y el resultado, sin copia.
- Un storage ilegible o editado a mano no rompe nada: `parseStored` solo acepta
  ítems que existen y valores del 1 al 5.

## Contador "test completado por día" y tiempo

Hecho, sobre el canal anónimo que ya existía (`/api/events`, ver
`docs/api.md`): el evento `test_done` no lleva respuestas ni puntajes. El
servidor guarda `{ day, kind: 'test_done' }` y, si el cliente pudo medirlo,
`minutes`. No hay hora ni identificador, y no escribe nada más aunque el cuerpo
traiga respuestas o puntajes (hay un test que lo comprueba). Solo se manda si la
persona tiene prendida la casilla de estadísticas anónimas, una vez por tanda de
respuestas, y aparece en "Ver exactamente qué se envía" del perfil.

### Cuánto tarda

- **Medición.** `web/src/lib/selfTestTime.ts` (`startPace`, `tickPace`,
  `paceMinutes`): suma el tiempo entre respuestas consecutivas, desde la primera
  hasta la última. Una pausa de más de 5 minutos no cuenta. Si el test tenía
  respuestas guardadas de otra sesión, el tramo medido no es completo y no se
  informa `minutes`. La medición vive en memoria: no se guarda en el navegador.
- **Vocabulario.** Minutos enteros, recortados a 1..60 en el servidor
  (`testMinutesOf` en `api/src/events.ts`). Un valor que no es número se descarta.
- **Promedio.** `GET /api/selftest/duration` (`api/src/selftest.ts`) toma las
  filas con minutos de los últimos 90 días y devuelve la mediana redondeada.
  Con menos de **20** filas devuelve `medianMinutes: null`. Cacheado una hora.
- **Lo que se muestra.** Con promedio: "Unos 12 min (promedio de 41 personas)".
  Sin promedio: "Unos 10 min, aproximado". La estimación sale de
  `ITEM_COUNT × ESTIMATE_SECONDS_PER_ITEM` (50 frases × 12 s = 10 min); el 12 es
  una suposición de sentido común, no una medición, y el texto lo dice. El hook
  `useTestDuration` consulta una vez por sesión y muestra la estimación hasta
  que llega un dato real.
- Se usa en el paso "Test de autoconocimiento" del onboarding, en la entrada del
  perfil y en la introducción del test. Es el tiempo del test entero; cada
  sección dice su propia estimación (10 frases × 12 s ≈ 2 min).
- `test_done` se manda una vez, cuando se cierra la quinta sección. El tiempo
  solo se informa si todo el test se hizo en una sola sesión.

## Pendiente

- Compartir el resultado como enlace o PDF (hoy solo sale como imagen que la
  persona manda a mano; un enlace obligaría a guardar el resultado afuera).
- Sugerir puestos concretos, no solo rubros.
- Mostrar `test_done` en el panel de administración, si hace falta mirarlo.
