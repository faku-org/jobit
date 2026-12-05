# Roadmap

Lo que está pensado y todavía no construido, en el orden en que tiene sentido
hacerlo. Nada de esto está implementado: es la lista para que no se pierda y
para que lo que se sume después no contradiga lo que ya hay.

## Modelo de ingresos

Quien busca trabajo usa todo gratis y sin cuenta. Los ingresos vienen de quien
publica: **empresas, emprendedores y oficios** que pagan por las funciones
avanzadas con IA (secciones 4 a 7). El tablero, la búsqueda, el perfil básico y
publicar una oferta o un servicio siguen siendo gratis. El modelo completo, con
los planes y lo que falta decidir, está en [`pricing.md`](pricing.md).

## 1. Algoritmo de recomendación personalizado

Hoy las preferencias de quien busca (modalidad, nivel, jornada, rubros) marcan
las ofertas que coinciden, en el navegador. Lo que falta:

- **Señales del perfil**: títulos, cursos, años de experiencia y habilidades ya
  cargadas en el perfil.
- **Señales de la oferta**: las mismas habilidades extraídas del título, la
  descripción y los requisitos (el catálogo de `worker/src/skills.ts`, el mismo
  que alimenta las palabras clave del panel de empresa).
- **Un puntaje explicable**: por qué se recomienda cada oferta, en las palabras
  de quien la mira, no una caja negra.
- **Sin cuenta obligatoria**: como el resto del tablero, tiene que funcionar
  con lo que ya está en el navegador; el sync lo puede llevar entre equipos.

El recomendador es lo que le da sentido a las palabras clave del panel: para
que una empresa sepa con qué la va a encontrar quien busca.

## 2. Métricas de empresa y engagement

El Resumen ya muestra vistas, postulaciones, palabras clave, los puestos más
buscados y una gráfica por día. Lo que sigue:

- **Ventanas comparables**: poder mirar la misma serie contra el período
  anterior, no solo el número suelto.
- **Embudo por oferta**: vistas → clics al aviso → postulaciones, por
  publicación y por rubro.
- **Alertas**: un pico de vistas sin postulaciones, o una oferta que se queda
  sin visitas, avisados sin que haya que entrar a mirar.
- **Reportes exportables**: el mismo corte que ve el panel, para bajar y
  compartir con quien decide.

Todo sigue sobre contadores agregados (`offer_daily`, los eventos anónimos) y
las palabras clave que se extraen de las propias ofertas. Nada de esto agrega
una fila por persona.

## 3. Postulaciones con preguntas y requerimientos

Hoy el botón de postular sale al aviso original. Lo que se quiere:

- Que la empresa pueda **agregar preguntas** (sí/no, opción, texto corto) y
  **requisitos descartables** a una publicación.
- Que quien se postula **vea las preguntas antes** y pueda decidir si le
  cierran, en vez de enterarse sobre la marcha.
- Que la empresa pueda **filtrar rápido** por las respuestas: descartar en
  bloque, no revisar de a una.
- Los dos lados tienen que salir ganando: el que se postula ahorra tiempo en
  postulaciones que no encajan; la empresa ve solo lo que encaja.

Las respuestas son **datos personales**, de los dos lados. Eso fija el modelo:

- **Retención mínima** en el servidor, y la conversación sigue solo si las dos
  partes aceptan mantenerla.
- Cada parte guarda **una copia en su navegador, cifrada con la contraseña de
  su cuenta**, que el servidor no ve.
- La copia se puede **exportar a Markdown y a PDF** para imprimir.

El diseño completo está en la fase 8 de
[`plan-implementacion.md`](plan-implementacion.md).

## 4. Herramientas de IA para empresas, emprendedores y oficios (plan de pago)

Tienen costo de uso por token o por minuto de voz, así que van detrás de un
plan de pago y no en el panel gratuito.

- **Learning paths de evaluación** (sección 5).
- **Análisis automático de postulaciones**, incluido el learning path (sección 6).
- **Perfil mejorado** con feed (sección 7).
- **Video de presentación por puesto**: generado en automático desde el título,
  la descripción y los requisitos, con voz sintetizada (ElevenLabs, XAI Voice
  Agent, o el proveedor que gane en costo y calidad). La empresa lo revisa y lo
  publica, no sale solo.
- **FAQ con respuestas en el momento**: un asistente entrenado con las
  publicaciones de la empresa que contesta las preguntas de siempre (turnos,
  zona, experiencia) sin que nadie esté del otro lado.
- **Más adelante**: borradores de descripciones, sugerencia de requisitos a
  partir de ofertas parecidas, y resumen de lo que preguntan las personas.

Cada herramienta de estas tiene que decir de dónde saca lo que dice, y ninguna
puede mandar datos de quien busca a un tercero sin que la persona lo sepa.

## 5. Learning paths de empresa

Una empresa arma su propia ruta de evaluación para un puesto (temas, ejercicios
y un examen) y se la asigna a candidatos o a empleados. La ruta corre sobre
LearnIt; JobIt la muestra en la publicación y en el panel.

- **Qué ve quien evalúa**: no solo el puntaje, sino **cómo razonó** la persona
  (los pasos de cada respuesta) y qué sabe de cada tema de la ruta.
- **Para candidatos**: la ruta se ofrece al postular. Hacerla es opcional y la
  persona ve antes qué se le va a mostrar a la empresa.
- **Para empleados**: la misma herramienta sirve para formación interna y para
  medir avances.
- **Consentimiento**: el resultado se comparte con la empresa solo cuando la
  persona lo decide, por ruta. Sin eso, queda en su cuenta de LearnIt.

Depende de la integración con LearnIt (cuentas, rutas y exámenes) y de que
WeGraph cruce las habilidades del puesto con las de la persona.

## 6. Análisis automático de postulaciones

Un primer filtro con IA sobre las postulaciones de una oferta: compara cada una
con los requisitos, las respuestas a las preguntas (sección 3) y el resultado
del learning path (sección 5), si la persona lo compartió.

- **Explicable**: cada sugerencia dice qué requisito cumple o no y de dónde lo
  sacó. Nada de un número sin motivo.
- **Decide una persona**: el análisis ordena y resume, no descarta solo.
- **Sin entrenar con datos de quien se postula** ni mandarlos a un tercero sin
  que lo sepa (ver "Proveedores de IA").

## 7. Perfil mejorado y feed

Para empresas, emprendedores y oficios: un perfil público más completo, con un
**feed** de novedades (ofertas, servicios, trabajos hechos, logros del equipo)
que quien busca puede seguir. El perfil básico sigue gratis; el feed y las
secciones extra van en el plan de pago.

## 8. Servicios de emprendedores y oficios

Además de ofertas de empleo, **emprendedores y oficios** (electricistas,
plomeros, diseño, clases, etc.) publican sus servicios en JobIt: qué hacen, en
qué zona y cómo contactarlos. Publicar un servicio pide cuenta; buscarlos no.
Las fases y los issues están en la fase 5 de
[`estado-y-expansion.md`](estado-y-expansion.md) (#26, #38, #32, #33).

## 9. Proveedores de IA

Toda la IA de JobIt, LearnIt y WeGraph pasa a **laboratorios de Estados Unidos**:
Anthropic (Claude) y xAI (Grok) primero, y otros laboratorios estadounidenses
si ganan en costo o calidad. **OpenAI queda fuera.** DeepSeek (China), que hoy
usa LearnIt, se reemplaza.

- Una sola capa de proveedor por producto, para poder cambiar de modelo sin
  tocar cada herramienta.
- Sin retención de datos del lado del proveedor cuando el plan lo permita, y
  nunca datos de quien busca sin que lo sepa.
- El costo por token entra en el precio del plan de pago (sección 4).
