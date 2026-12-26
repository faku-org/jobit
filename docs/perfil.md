# Perfil completo (CV)

Lo que la persona carga además de estudios y experiencia: foto, dónde vive,
idiomas, qué busca, links, referencias y, si quiere, discapacidad. Vive en
Configuración → Sobre vos → Tu CV (`?view=settings#cv`, `ProfileSections` +
`ResumeSections`); `?view=profile#cv` sigue abriendo ahí.

## Dónde se guarda

Sólo en este navegador, en `localStorage` (`jobit.prefs.v1`, campo `resume`).
Es un objeto aparte de `Profile` a propósito: `Profile` viaja con la
sincronización de cuenta y las estadísticas anónimas, y esto no.

| Dato                  | Se sincroniza | Va a las estadísticas | Sale del navegador                                     |
| --------------------- | ------------- | --------------------- | ------------------------------------------------------ |
| Foto                  | No            | No                    | Sólo en el JSON que descargás                          |
| Departamento y ciudad | No            | No                    | Sólo en el JSON                                        |
| Idiomas               | No            | No                    | Sólo en el JSON                                        |
| Puesto y jefatura     | No            | No                    | Sólo en el JSON                                        |
| Links                 | No            | No                    | Sólo en el JSON, y el que marcás para leer (ver abajo) |
| Referencias           | No            | No                    | Sólo en el JSON                                        |
| Discapacidad (y nota) | No            | No                    | Sólo en el JSON, y se puede dejar afuera               |

"Borrar todos mis datos de este navegador" también vacía el `resume`.
Ningún campo nuevo llega a la API (Zero Data Policy).

## Campos

- **Foto**: se elige un archivo (JPG, PNG o WebP, hasta 15 MB), se recorta a un
  cuadrado con zoom y desplazamiento y se comprime en el navegador a 400 px,
  JPEG calidad 0,82. Lo que se guarda es un data URL de hasta 250 000
  caracteres (`lib/photo.ts`).
- **Ubicación**: departamento de una lista cerrada (el mismo vocabulario del
  tablero) y ciudad o barrio en texto libre.
- **Idiomas**: hasta 8, con nivel básico, intermedio, avanzado o nativo. Un
  curso de idioma del catálogo (inglés en sus tres niveles, portugués, italiano,
  francés, alemán, lengua de señas) suma su idioma acá (`lib/languages.ts`):
  "Inglés intermedio" en Perfil deja "Inglés · Intermedio" en Datos. Nunca pisa
  un nivel que la persona ya cargó ni vuelve a traer un idioma que quitó en
  Datos: sólo corre cuando un curso se agrega. Los cursos sin nivel (portugués,
  italiano, francés, alemán, lengua de señas) entran como básico, y se corrige
  desde Datos. Los cursos que ya estaban cargados antes de esto se pasan una
  sola vez al leer (`languagesBridged` en `useJobPrefs`).
- **Puesto y preferencias**: el puesto va al filtro de título. Jerarquía,
  jornada y modalidad son las mismas `Preferences` que ya ordenan "Para vos";
  no hay un segundo estado. Jefatura es lo único que vive en el `resume`,
  porque las ofertas no traen ese dato y no filtra.
- **Web y redes** (Configuración → Perfil → CV: tus redes): hasta 6. Sólo
  `http` y `https`; el tipo (LinkedIn, GitHub,
  portfolio, otro) se adivina por el dominio. Un link de GitHub o de un sitio
  propio puede llevar la marca "que JobIt lo lea" (`read`): con ella y la
  categoría `links` de privacidad, **Leer ahora** propone datos del perfil, uno
  por uno y sin guardar lo leído. Ver [`perfil-desde-sitios.md`](perfil-desde-sitios.md).
- **Referencias**: hasta 4. El formulario avisa que hay que pedirle permiso a la
  persona antes de cargarla.
- **Discapacidad**: opcional y apagada por defecto. Sin la marca no se guarda la
  nota.
- **Nombre**: también se pide en el paso opcional "Tu perfil" del onboarding (ver
  "Onboarding" abajo). El formulario de Datos no lo tiene.
- **Nombre, adjuntos y mensajes**: los usa el mensaje de postulación (ver
  [`postulacion.md`](postulacion.md)). Se piden al armar el mensaje, no en el
  formulario del perfil.

## El botón "Ver ofertas con esto"

`filtersFromSearch(resume, preferences)` arma los filtros del tablero: el
puesto va a `title`, y jerarquía, jornada y modalidad sólo filtran cuando se
eligió una sola opción en el grupo (el tablero filtra por un valor, no por una
lista). Con varias opciones esas siguen ordenando "Para vos" pero no recortan.

## Importar CV

`CvImport` (`components/profile/CvImport.tsx`) lee el archivo en el navegador
y pasa por etapas: `uploading` → `analyzing` → `answered` → `review`. Mientras
procesa, **Ether** (`components/ether/EtherCompanion.tsx`, orbe de la casa
paleta ether, ánimo `think`) aparece en el bloque con el latido de la etapa, y
van saliendo **burbujas** con lo que el lector encontró (foto, nivel
educativo, títulos, cursos, experiencia, idiomas, links, zona y rubros). Las
burbujas salen de `cvBubbles` (`lib/cvImport.ts`) y sólo muestran datos que
`readCv` devolvió; con «Reducir movimiento» aparecen todas juntas. Hay una
sola región viva (`role="status"`, `aria-live="polite"`) que anuncia cada
burbuja una vez y el resultado final, no una por burbuja.

En `review` se ve «Así quedaría tu perfil» (`cvPreviewRows`): lo que ya estaba
más lo tildado, con la foto si la hay. Se recalcula al destildar chips o
corregir con **Algo está mal**, y recién **Sumar a mi perfil** aplica
(`applyCvReading`). La importación es una acción puntual, no autosave.

### Foto del CV

`extractPdf` (`lib/pdf.ts`) lee el texto y, además, las imágenes incrustadas
del PDF en el mismo recorrido (primeras 2 páginas, sin servicios externos,
todo en el navegador). `pickCvPhoto` ignora íconos y banners y elige la imagen
más grande con forma de foto; `imageToRgba` convierte los píxeles que expone
pdf.js (`ImageKind` 1, 2 y 3) o se dibuja el `ImageBitmap` si pdf.js lo
decodificó, y `encodePhoto` (`lib/photo.ts`) la recorta cuadrada a 400 px y la
comprime a JPEG 0,82, igual que el campo Foto. El resultado es un data URL que
pasa la validación de `sanitizeResume` (`MAX_PHOTO_CHARS`, prefijo JPEG/WebP).

En la revisión se previsualiza y se puede destildar («Usar la foto del CV»);
al confirmar viaja en `ResumeFound.photo` y `mergeReading` la guarda sólo si
`resume.photo` estaba vacío (no pisa la que ya tenías). Si el PDF ya traía foto
y tenías una, se avisa; si el PDF no trae foto o la imagen no se puede
decodificar, se avisa («No encontré una foto en este PDF») y el flujo sigue
igual. Un PDF escaneado sin texto pero con foto se puede sumar por la foto; el
error de lectura se muestra igual. Límite real: no se recorta la foto de un
PDF vectorial o dibujado (no hay imagen incrustada que pdf.js exponga como
`paintImageXObject`/inline) ni de páginas después de la segunda.

`readCv` también devuelve `languages` y `links`. Un idioma sin nivel en el
texto no se anota. La ubicación detectada completa `department` y `city` sólo
si estaban vacíos. Todo se suma sin pisar lo que ya estaba (`mergeReading`).
El onboarding no guarda idiomas ni links ahí todavía, así que `CvImport` corre
con `withResume={false}` y no ofrece esas dos cosas; la foto sí se aplica al
`draftResume` con `mergeReading`.

### Corregir lo que leyó ("Algo está mal")

En la revisión, cada grupo detectado (nivel educativo, títulos, cursos, años de
experiencia, idiomas y links) tiene un botón **Algo está mal**. Abre ahí mismo
el control que usa el perfil: las pastillas de `EDUCATION_LEVELS`, el
`Combobox` de títulos y de cursos, `ExperienceField`, `LanguagesField` y
`LinksField`. Lo que se corrige reemplaza a lo leído, queda tildado y es lo que
`Sumar a mi perfil` agrega. El grupo se marca "corregido" al cerrarlo con
**Listo**. No hace falta desmarcar, importar y editar el perfil después.

Todo pasa en el estado local de `CvImport`: no hay llamadas a la API ni
eventos nuevos (Zero Data Policy). Ubicación y rubros todavía sólo se tildan o
destildan.

### Nivel educativo: por qué no mira cursos ni estudios en curso

Antes, una línea como "Curso de Arquitectura de Software, Universidad ORT"
dentro de Formación llevaba el nivel a universitario por la palabra
"arquitect" (o "ingenier", "universitari"), aunque la persona tuviera sólo
bachillerato. Ahora `readCv` descarta, antes de buscar títulos y nivel
(`withoutNonTitles`), las líneas que no son un título terminado: cursos,
talleres, seminarios, certificaciones y diplomados, lo "dictado en" algún
lado, y lo que está "cursando", "en curso", "incompleto" o "trunco". Los
cursos se siguen leyendo igual, desde su propio bloque. Si la heurística se
equivoca, se corrige con **Algo está mal**.

## Onboarding

El recorrido completo (pantallas, mapa de pasos y Ether, la guía que lo
acompaña) está en [`onboarding.md`](onboarding.md). Acá, lo que toca al perfil.

El recorrido de la primera vez (`components/profile/Onboarding.tsx`) tiene,
en este orden: estudios, habilidades, **Tu perfil**, rubros, orden, zona,
sueldo, modalidad, **test de autoconocimiento** y resumen.

- **Tu perfil** es opcional. Pide nombre, departamento, ciudad o barrio, puesto
  buscado e idiomas, y escribe en el mismo `resume` que Datos y Puesto. Es la
  versión corta de esas secciones (`onboarding/PerfilStep.tsx`). Los idiomas de
  los cursos elegidos en el paso anterior ya llegan cargados acá
  (`bridgeCourses` en `Onboarding.tsx`), igual que los que trae un CV, para no
  preguntar dos veces lo mismo.
- **Test de autoconocimiento (10 min)** también es opcional. "Hacerlo ahora"
  guarda lo contestado y abre el test (`changeView('test')`); "Más tarde" sigue
  con el resumen. Si el test ya está hecho en este navegador, el paso lo dice y
  no lo vuelve a ofrecer (`onboarding/SelfTestStep.tsx`).
- El paso de rubros y el de zona **muestran primero lo que el perfil sugiere**,
  bajo el título "Detectamos experiencia en estas áreas" (rubros) y "Tu
  departamento y sus vecinos" (zona). Lo demás sigue después, como antes. No
  marca nada solo: sólo cambia el orden.

### Qué sugiere el perfil (`lib/detect.ts`)

- **Rubros**: `detectRubros` cuenta cuántas fuentes nombran cada rubro. Las
  fuentes son los títulos (peso 3), el puesto buscado (3), los cursos (2) y las
  habilidades sumadas a mano (2). Las palabras de cada rubro son
  `CATEGORY_HINTS`, la misma tabla que usa la lectura de CV (`lib/cv.ts`).
  Ordena por puntaje; empates por el orden de la tabla.
- **Zona**: `detectDepartments` pone el departamento de la persona primero y
  después sus vecinos. La tabla de vecinos es a mano, por frontera terrestre,
  y es simétrica (un test lo cuida). Sin departamento no hay orden que aplicar.

## Copiar para BuscoJobs (#76)

Configuración → Sobre vos → **Copiar para BuscoJobs** (`?view=settings#cv-buscojobs`)
ordena el perfil como los formularios de candidato de BuscoJobs y lo deja
listo para pegar campo por campo (`components/profile/BuscoJobsCopy.tsx`,
`lib/buscojobs.ts`). Se arma en el navegador; no hay llamadas a la API.

- **Orden de los campos:** datos personales (nombre y ubicación), estudios
  (nivel, títulos y cursos), experiencia (años y habilidades), idiomas, web y
  redes, puesto buscado y referencias. La discapacidad solo aparece si la
  persona la declaró. BuscoJobs también pide email y teléfono, que JobIt no
  guarda: la tarjeta lo dice.
- **Copiar por campo** copia solo el valor; **Copiar todo** arma una línea por
  campo con su etiqueta. Los campos vacíos se muestran como «Sin datos» y no
  entran en el copiado.
- **Nombre:** se edita en la misma tarjeta y se guarda en `resume.name` (el
  mismo que usan el onboarding y el mensaje de postulación).
- **Mensaje de presentación:** `presentationMessage` (`lib/message.ts`) reusa
  el formato de idiomas y links del mensaje de postulación (#71). Para una
  oferta puntual, «Armar mensaje» en la oferta arma y copia el mensaje con el
  puesto y la empresa.

### Importar el CV de BuscoJobs

`CvImport` ya explica que sirve el PDF exportado de BuscoJobs
(`cv.explainAfter` en los tres idiomas, y el aviso de LinkedIn en
`lib/locales/*.ts`); el lector acepta cualquier PDF con texto, venga de donde
venga. **Pendiente de verificar con una cuenta real**: no se pudo confirmar
desde la web pública si BuscoJobs exporta el CV en PDF (la opción está detrás
del login de candidato) ni el orden exacto de los formularios de su perfil.

### Pendiente de #76 (fuera de este PR)

- Verificar con una cuenta de BuscoJobs que el CV se exporte en PDF y que el
  orden de los formularios coincida con el de la tarjeta; si cambia, se ajusta
  en `lib/buscojobs.ts`.
- Contactar a BuscoJobs para proponer la integración o el acuerdo de
  postulación (tráfico calificado a cambio de API de postulación): es de Faku
  y todavía no se hizo. Nunca pedir usuario y contraseña de BuscoJobs.

## Export JSON

"Descargar mis datos (JSON)" arma el archivo en el navegador
(`buildExport`) y lo baja como `jobit-perfil-AAAA-MM-DD.json`. No pasa por
ningún servidor. Trae `formacion`, `busqueda`, `contacto`, `idiomas`,
`referencias`, `foto` y `discapacidad`; esta última se puede dejar afuera con
la casilla que aparece cuando está marcada. No incluye `shareStats` ni
`onboardedAt`.

## Pendiente (fuera de este PR)

- Sincronización entre dispositivos del `resume`. Requiere decidir qué se cifra
  y cómo, por la foto y la discapacidad.
- Export a PDF.
- Que CvImport del onboarding también rellene idiomas y links.

## Web y redes

Los links del CV (`web/src/lib/links.ts`, `LinksField.tsx`) se cargan así:

- Se elige la red (LinkedIn, GitHub, Behance, Instagram, X y Portfolio; "Más"
  suma GitLab, Dribbble, YouTube, TikTok, Medium, Stack Overflow y Otro) y se
  escribe sólo el usuario. El prefijo (`github.com/`) es fijo.
- O se pega el link completo: la red se detecta por el dominio y, si es un
  perfil, el usuario se extrae y el campo pasa a modo usuario.
- Lo que se guarda es la URL normalizada: https, sin parámetros de seguimiento
  (`utm_*`, `fbclid`, `gclid`, etc.), sin barra final. Sin usuario o contraseña
  embebidos.
- Stack Overflow y Portfolio/Otro no tienen plantilla por usuario: se pega la
  URL completa.
- La lista muestra el nombre de la red y el usuario; el link sigue llevando a la
  URL completa.
- Las marcas de las redes (`web/src/lib/brandIcons.tsx`) son monocromáticas,
  con `currentColor` y sin fondo: heredan el color del chip que las contiene y
  mantienen contraste en claro y oscuro.
- Los desplegables de títulos y cursos (`Combobox`) dejan aire arriba y abajo
  del primer y último ítem (`p-2` y `scroll-p-2` en la lista).
- Los links guardados antes (tipos `linkedin`, `github`, `portfolio`, `other`)
  siguen siendo válidos. Un tipo desconocido al leer cae al que sugiere la URL.

Para el tipo de link vale esta sección, no el bullet "Web y redes" de Campos:
hay más redes y el tipo se detecta por dominio (`detectNetwork`).
