# Funciones

Todo lo que hace JobIt hoy, agrupado por quién lo usa. Cada punto enlaza el
documento que lo explica en detalle. Sale del código y del
[changelog](changelog.md) de la versión 0.94.0.

- [Quien busca trabajo](#quien-busca-trabajo)
- [Empresas](#empresas)
- [Emprendedores y oficios](#emprendedores-y-oficios)
- [Administración](#administración)
- [Agentes y desarrolladores](#agentes-y-desarrolladores)
- [Qué depende de una clave o está apagado](#qué-depende-de-una-clave-o-está-apagado)
- [Qué no está construido](#qué-no-está-construido)

## Quien busca trabajo

Nada de esto pide cuenta, salvo donde se dice.

### Encontrar ofertas

- **Un solo tablero.** Junta BuscoJobs, Uruguay Concursa, Empleo.com.uy,
  Computrabajo, Gallito, Randstad y las ofertas publicadas en JobIt. Las de los
  portales se actualizan cuando corre el scraper, no en tiempo real.
  [`worker.md`](worker.md#fuentes)
- **Filtros.** Rubro, departamento, jornada, modalidad, nivel, fuente y "sin
  experiencia", con la búsqueda guardada en la dirección. [`web.md`](web.md)
- **Primer empleo primero.** Sin perfil cargado, el orden pone adelante lo que
  no pide experiencia, las pasantías y los puestos junior.
  [`recomendador.md`](recomendador.md)
- **Para vos.** Con perfil, ordena por cuánto te sirve cada oferta y muestra las
  razones. El cálculo corre en el navegador, sin modelo de IA.
  [`recomendador.md`](recomendador.md#cómo-puntúa)
- **Búsqueda por significado.** Ctrl+K abre una paleta que encuentra ofertas
  aunque no digan la misma palabra, y también lleva a cada pantalla.
  [`api.md`](api.md)
- **Mapa.** La lista se puede ver como mapa, con "Cerca de mí" y "Buscar en esta
  zona". Tu ubicación no sale del navegador.
  [`web.md`](web.md#mapa-de-búsqueda-ofertas)
- **Tus propias fuentes.** Podés sumar búsquedas de treg.to con tu clave, o con
  la de JobIt y una cuenta, dentro de un cupo diario. [`api.md`](api.md)
- **Páginas por tema.** Hay páginas por rubro, departamento y puesto, y para
  primer empleo, estudiantes, part-time y llamados públicos.
  [`paginas-indexables.md`](paginas-indexables.md)

### Decidir si te sirve

- **En qué encajás.** Compara lo que pide la oferta con tu perfil y dice qué
  tenés y qué te falta. [`recomendador.md`](recomendador.md)
- **Cuánto te queda.** Calcula el sueldo líquido a partir del nominal y compara
  de dos a cuatro ofertas guardadas. [`sueldo.md`](sueldo.md)
- **Cómo llegar.** Líneas de ómnibus, tiempo y costo estimados, con enlaces para
  abrir el recorrido. [`traslado.md`](traslado.md)
- **La empresa.** Página con sus datos y ofertas, y la marca "Ya trabajaste acá"
  si está en tu perfil.
  [`empresas-conocida-y-pagina.md`](empresas-conocida-y-pagina.md)
- **Mercado.** Informe de sueldos, rubros y demanda con historia, mapa de calor
  y descarga en CSV o XLSX. [`api.md`](api.md)

### Prepararte

- **Perfil y CV.** Se completa a mano o importando un PDF, que se lee en el
  navegador, y se descarga como CV en PDF. [`perfil.md`](perfil.md)
- **Perfil desde un sitio.** Lee tu GitHub o tu web y propone datos, que aceptás
  de a uno. [`perfil-desde-sitios.md`](perfil-desde-sitios.md)
- **Test de autoconocimiento.** Las 50 preguntas del IPIP-50, en cinco
  secciones. El resultado queda en el navegador.
  [`autoconocimiento.md`](autoconocimiento.md)
- **Guías de entrevista.** Preguntas y consejos por rubro y por puesto.
  [`entrevista-puesto.md`](entrevista-puesto.md)
- **Recursos.** Cursos y material por rubro. [`recursos.md`](recursos.md)
- **Bienvenida.** Un recorrido corto con Ether, el personaje de JobIt, que se
  puede saltear y volver a ver. [`onboarding.md`](onboarding.md)

### Postularte y seguir

- **Postular por correo.** Arma el mensaje con tu perfil y una plantilla, y lo
  abre en tu programa de correo. [`postulacion.md`](postulacion.md)
- **Postular dentro de JobIt.** Para las ofertas con preguntas publicadas por
  una empresa aprobada. Pide cuenta. Las respuestas y la conversación se guardan
  cifradas y se borran 30 días después de cerrada la oferta, salvo que las dos
  partes acepten conservarlas.
  [`postulacion.md`](postulacion.md#postulaciones-con-preguntas-ofertas-de-jobit)
- **Seguimiento.** Guardar, descartar, anotar en qué etapa está cada postulación
  y agendar entrevistas, con archivo `.ics`.
  [`web.md`](web.md#notas-y-entrevistas)
- **Pegar una respuesta.** Pegás el correo que te mandaron y JobIt reconoce si es
  un rechazo o una entrevista, y propone la fecha. Corre en el navegador.
  [`postulacion.md`](postulacion.md#pegar-una-respuesta-etapa-2-del-74)

### Tus datos

- **Interruptores de privacidad.** Seis categorías que se apagan por separado y
  un modo privado total que las bloquea todas. Vienen prendidas; el modo privado
  se elige. [`privacidad.md`](privacidad.md)
- **Varios dispositivos sin cuenta.** Se emparejan con un QR o un código. El
  contenido viaja cifrado con una clave que el servidor no ve.
  [`sync-dispositivos.md`](sync-dispositivos.md)
- **Cuenta opcional.** Usuario y contraseña, con correo y segundo paso
  opcionales, sincronización, lista de dispositivos, descarga de tus datos y
  borrado. [`../Architecture.md`](../Architecture.md#identidad-y-sesiones)
- **Feedback.** Un botón para reportar algo, que puede llevar el elemento
  marcado y una captura. [`legal.md`](legal.md)
- **Idiomas y app.** Español, con inglés y portugués en beta, y se instala en el
  teléfono. [`i18n.md`](i18n.md)

## Empresas

- **Alta y panel propio.** La empresa se registra sola y queda pendiente hasta
  que un admin la aprueba. El segundo paso es obligatorio.
  [`company-panel.md`](company-panel.md)
- **Página pública.** Logo, banner, bajada, tamaño, color y redes en
  `/empresas/<slug>`. [`company-panel.md`](company-panel.md#las-áreas-del-panel)
- **Sitio verificado.** Con un registro DNS TXT que se vuelve a revisar cada 24
  horas.
  [`company-panel.md`](company-panel.md#verificación-del-sitio-dns-txt)
- **Ofertas con preguntas.** Hasta 10 preguntas de sí o no, de opciones o de
  texto. [`postulacion.md`](postulacion.md#postulaciones-con-preguntas-ofertas-de-jobit)
- **Postulaciones.** Bandeja con las respuestas y conversación con cada persona,
  más exportación.
  [`postulacion.md`](postulacion.md#el-flujo-punta-a-punta)
- **Métricas.** Vistas, clics y postulaciones por oferta, comparadas con el
  período anterior, con CSV, XLSX y alertas por correo. Son contadores: dicen
  cuántas veces, nunca quién. [`metricas-empresa.md`](metricas-empresa.md)
- **Herramientas de IA.** Borrador del aviso, asistente que responde preguntas en
  la oferta citando de dónde lo sacó, y guion con voz para presentar el puesto.
  [`ia-empresas.md`](ia-empresas.md)
- **Oferta destacada.** Siempre lleva la marca "Destacada". Hoy la otorga un
  admin a mano y no se cobra.
  [`destacados-y-apoyo.md`](destacados-y-apoyo.md)

## Emprendedores y oficios

- **Indicadores.** País, precios, sueldos, IRPF, impuestos, monotributo y el
  mercado por rubro y zona, cada dato con su fuente. También en páginas
  `/emprender` por sector. [`emprendedores.md`](emprendedores.md)
- **Servicios.** Quien tiene un oficio publica su ficha con precios, horarios y
  reseñas. Está hecho, pero se enciende aparte: ver
  [la tabla de abajo](#qué-depende-de-una-clave-o-está-apagado).
  [`servicios.md`](servicios.md)

## Administración

El panel está en `/admin`. Se entra con una cuenta de admin y segundo paso
obligatorio, y puede ir detrás de Cloudflare Access.

- **Métricas.** Oferta, empresas, demanda, servicios, salud y mercado, con
  resumen imprimible y CSV. [`metricas-admin.md`](metricas-admin.md)
- **Uso y Search Console.** La analítica propia y los datos de Google.
  [`analytics.md`](analytics.md) · [`search-console.md`](search-console.md)
- **Moderación.** Aprobar empresas, editar ofertas y revisar servicios.
  [`company-panel.md`](company-panel.md) · [`servicios.md`](servicios.md)
- **Feedback.** Los reportes en un tablero por estado, con comentarios internos.
  [`database.md`](database.md#tablas)
- **Permisos.** Invitar o revocar admins y otorgar destacados, planes y claves de
  API. [`../Architecture.md`](../Architecture.md#decisiones-que-conviene-no-revertir-sin-pensar)
- **Changelog.** Todas las entradas, también las internas.
  [`changelog.md`](changelog.md#las-dos-caras)

## Agentes y desarrolladores

- **Servidor MCP.** Solo lectura, con `search_jobs`, `get_job`,
  `market_overview` y `list_filters`. Corre por stdio o en
  `https://jobs.wefaber.net/mcp`, y la página `/agentes` explica cómo
  conectarlo. [`../mcp/README.md`](../mcp/README.md)
- **API pública.** Se lee sin clave, con límite por dirección. Con una clave, que
  otorga un admin, el límite es más alto. [`api.md`](api.md)
- **Terminal.** `curl https://jobs.wefaber.net` devuelve el tablero en texto.
  [`web.md`](web.md#rutas-y-cli)
- **Buscadores y asistentes.** Páginas HTML con datos estructurados,
  `sitemap.xml`, `llms.txt` y aviso a los buscadores por IndexNow.
  [`paginas-indexables.md`](paginas-indexables.md) · [`aeo/`](aeo/README.md)
- **Tu propia instancia.** Guía y plantillas para levantar JobIt en otro
  servidor. [`../deploy/selfhost/README.md`](../deploy/selfhost/README.md)

## Qué depende de una clave o está apagado

Está construido, pero necesita configuración. Sin ella, el resto funciona igual.

| Función                            | Qué necesita                                                                                                  | Sin eso                                                  |
| ---------------------------------- | ------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------- |
| Servicios                          | `VITE_SERVICES_ENABLED=true` al compilar ([`servicios.md`](servicios.md#a-encender-la-sección-en-producción)) | No se muestra. Al 21/12/2026 seguía así en producción    |
| Cobro de destacados (dLocal Go)    | Credenciales y encenderlo ([`destacados-y-apoyo.md`](destacados-y-apoyo.md))                                  | Los destacados se otorgan a mano y no se cobra           |
| IA para empresas                   | Clave de la plataforma o propia, y plan de IA otorgado                                                        | La web no la muestra                                     |
| Ether, el asistente                | `ANTHROPIC_API_KEY`, cuenta y plan premium otorgado ([`ether.md`](ether.md))                                  | No responde preguntas                                    |
| IA de quien busca                  | Una clave propia, que se guarda en el navegador                                                               | Queda el asistente de la oferta, si la empresa lo activó |
| Búsqueda por significado           | Un servicio de embeddings ([`api.md`](api.md))                                                                | Queda la búsqueda por texto                              |
| treg.to con la clave de JobIt      | `TREG_DEFAULT_TOKEN` y cuenta                                                                                 | Solo con clave propia                                    |
| JSearch, treg y sitios de empresas | Variables del worker ([`worker.md`](worker.md#fuentes))                                                       | Quedan las seis fuentes fijas                            |
| Correos de verificación y alertas  | Cloudflare Email Service o Resend                                                                             | No se mandan                                             |
| Search Console en el panel         | Conectarlo ([`search-console.md`](search-console.md))                                                         | El panel no muestra esos datos                           |

## Qué no está construido

- La asesoría para emprendedores figura "En preparación".
- El cobro de planes: hoy se otorgan a mano. Lo que falta decidir está en
  [`pricing.md`](pricing.md#qué-falta-decidir).
- Lo pensado para más adelante está en [`roadmap.md`](roadmap.md).
