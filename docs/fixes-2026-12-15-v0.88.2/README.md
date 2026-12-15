# Auditoría UI · v0.88.2

Revisión del sistema con el design system de JobIt
(`C:\Users\Father\Pictures\DesignSystems\JobIt`), `audit-ui`, `audit-slop`
(`wefaber-slop` + fallback) y `ui-ux-pro-max`.

## Accesibilidad y teclado

- [x] Foco visible de la casa en todos los controles: regla global
      `:focus-visible` con anillo `brand` de 2 px y offset de 2 px; se quitaron
      los `outline-none` que lo anulaban en 43 componentes y en las clases
      compartidas.
- [x] Enlace «Saltar al contenido» al primer Tab en la app, con `main`
      enfocable y `scroll-padding-top` para que la isla fija no tape el foco.
- [x] Tamaños táctiles de 40 px en el teléfono para título y empresa de la
      oferta, chips interactivos, toggles de filtros y estrellas de calificación;
      el botón de cerrar chips agranda su área con pseudo-elemento.
- [x] Skip link también en `/admin` y en el panel de empresa; botones de la
      isla, pastillas, pestañas, áreas de Configuración y filtros del admin de
      40 px en pantallas táctiles.
- [x] Menús flotantes (`ShareMenu`, `TagChip`): al abrir el foco va al primer
      ítem, flechas para recorrer, Home/End, Escape cierra y devuelve el foco
      al botón que abrió; cada opción mide 40 px.

## Color y temas

- [x] Clases crudas de Tailwind (`red/amber/emerald/rose/green/sky-*`) pasadas a
      tokens (`danger`, `danger-solid`, `ondanger`, `wash`, `ink`, `link`,
      `sky`, `brand`): avisos, errores, estados y contraseñas se leen en claro,
      oscuro y alto contraste.
- [x] Utilidad `text-danger-onpanel` derivada de tokens para errores sobre
      paneles azules, sin rojos sueltos.
- [x] Gráfico de métricas de la empresa con un solo tono (`brand` a fuerza
      decreciente) en lugar de naranja/verde; leyenda y trazos en tokens.
- [x] Círculos de pasos y botones sobre el panel usan `panel`/`onpanel`;
      se quitó `text-white` suelto.
- [x] Badges del admin conservan jerarquía con tokens: pendiente `wash`,
      publicado/aprobado `brand/15`, borrador/archivado/suspendido `wash` apagado.

## Diseño y contenido

- [x] Sin kickers en mayúsculas con tracking: preguntas de la oferta, sección
      de postulaciones, métricas del admin, cabecera de tabla del mercado y
      títulos de columnas del pie.
- [x] Respuestas de calificación sin franja lateral (`border-l-2`) y sin caja
      dentro de caja: bloque `bg-wash` plano.
- [x] Texto fijo «Borrar» en calificaciones pasado al diccionario.
- [x] Ejemplo de feed propio con un nombre creíble en vez de `Acme`.
- [x] `Chart.tsx`: etiquetas del selector, tabla, «Otros», unidad y vacío por
      diccionario; números y porcentajes con el idioma activo (antes fijos en
      `es-UY`).

## Formularios y validación

- [x] Calificaciones: el submit valida la nota al apretar (muestra error y
      enfoca la primera estrella), sin deshabilitarse por falta de nota; la
      respuesta valida texto vacío y enfoca el campo.
- [x] Postulación con preguntas: el envío ya no se deshabilita por respuestas
      faltantes; al apretar enfoca la primera pregunta pendiente. La copia local
      valida la frase y enfoca el campo.
- [x] Copia local en Postulaciones: valida la frase vacía con error en vivo y
      foco al campo, sin botón deshabilitado.

## Feedback y vidrio (segunda ronda)

- [x] El botón flotante de Feedback salió de la esquina inferior: ahora se
      abre desde Preferencias («Enviar feedback»). Ya no queda pegado ni tapa
      tarjetas ni acciones.
- [x] El panel de Feedback pasó a diálogo modal con scrim `--scrim`, foco
      inicial en el comentario, foco atrapado, Esc y clic afuera; el submit
      valida comentario vacío con error en vivo y foco en el campo.
- [x] Vidrio más robusto en Safari/iOS: la isla sin `overflow-hidden` en la
      misma capa del blur; la barra inferior limpia su `transform` en reposo;
      el velo de abajo separa la máscara (contenedor) del `backdrop-filter`
      (hijo) porque Safari no aplica blur a capas enmascaradas.
- [x] El tinte del vidrio va en `::before` (isla, barra y cabecera de las
      páginas del servidor) en vez de `background` en la misma capa que
      `backdrop-filter`: en Safari de iOS 18 esa combinación deja el fondo a la
      vista sin desenfocar.
- [x] El velo inferior y el vidrio usan el mismo blur `18px saturate(1.4)`.

## Pendientes detectados para próximas rondas

- [ ] Formularios del panel de empresa y admin que todavía deshabilitan el
      submit por campos vacíos (miembros, correos, seguridad, ofertas, etc.).
- [ ] Textos de `Market.tsx` que no pasan por el diccionario, incluidos los
      `unit`/`empty` que recibe `Chart` (sus textos internos ya están cubiertos).
- [ ] `ReportMenu` y otros desplegables chicos sin foco inicial ni flechas.
