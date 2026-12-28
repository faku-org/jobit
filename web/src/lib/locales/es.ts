/**
 * El diccionario de origen: toda clave existe acá primero, y los demás idiomas
 * se tipan contra este. Las claves van por zona (`island.*`, `settings.*`) y los
 * huecos se escriben `{nombre}`.
 *
 * Por ahora cubre la isla, su menú y Preferencias. El resto de la interfaz
 * sigue con el texto en el componente y se va pasando acá por zonas (ver
 * `docs/i18n.md`).
 */
export const es = {
  'island.tagline': 'Ofertas de trabajo en Uruguay',
  'island.news': 'Novedades',
  'island.help': 'Ayuda',
  'island.filters': 'Filtros',
  'island.preferences': 'Preferencias',
  'island.menu': 'Menú',
  'island.menuLabel': 'Menú: preferencias, novedades y ayuda',
  'island.beta': 'JobIt está en beta: lo que veas puede cambiar.',
  'island.publish': '¿Contratás? Publicá gratis',

  'menu.theme': 'Tema',
  'menu.language': 'Idioma',
  'menu.pages': 'Páginas',
  'menu.more': 'Más',
  'menu.settings': 'Configuración',
  'menu.settingsHint': 'Escala, accesibilidad y más',
  'menu.newsHint': 'Lo que encaja con vos y lo que se viene',
  'menu.helpHint': 'Cómo buscar, atajos y qué hay en cada sección',
  'menu.business': 'Emprendedores',
  'menu.businessHint': 'Impuestos, dólar y sueldos por rubro',
  'menu.beta': 'Beta',
  'menu.feedback': 'Enviar feedback',
  'menu.feedbackHint': 'Problemas, ideas o comentarios',
  'menu.install': 'Instalar JobIt',
  'menu.installHint': 'Queda como una app, con su ícono.',
  'menu.installDone': 'Listo, JobIt quedó instalado.',
  'menu.soon': 'pronto',

  'header.nav': 'Navegación principal',
  'header.search': 'Buscar ofertas',
  'header.companies': 'Empresas',
  'header.publish': 'Publicar ofertas',
  'header.home': 'JobIt — Buscar ofertas',
  'header.count': '{offers} hoy',
  'header.viewPage': 'Ver mi página',
  'a11y.skip': 'Saltar al contenido',

  'footer.promise':
    'El buscador de ofertas de trabajo de Uruguay para quien busca su primer empleo.',
  'footer.zeroData':
    'Buscar trabajo no deja nada en el servidor: sin IP, sin historial, sin cuenta.',
  'footer.credit': '© {year} JobIt · un producto de WeFaber',
  'footer.col.search': 'Buscar trabajo',
  'footer.search.offers': 'Buscar ofertas',
  'footer.search.where': 'Dónde buscar trabajo',
  'footer.search.market': 'Mercado',
  'footer.search.news': 'Novedades',
  'footer.col.companies': 'Empresas',
  'footer.companies.directory': 'Directorio',
  'footer.companies.publish': 'Publicar ofertas',
  'footer.companies.business': 'Emprender en Uruguay',
  'footer.companies.panel': 'Entrar al panel',
  'footer.companies.services': 'Servicios y oficios',
  'footer.col.jobit': 'JobIt',
  'footer.jobit.about': 'Qué es JobIt',
  'footer.jobit.agents': 'MCP para agentes',
  'footer.jobit.privacy': 'Privacidad',
  'footer.jobit.terms': 'Términos',
  'footer.jobit.contact': 'Contacto',
  'footer.legalNav': 'WeFaber',
  'footer.legal.design': 'Diseño',
  'footer.legal.press': 'Prensa',
  'footer.legal.investors': 'Inversores',

  'theme.light': 'Claro',
  'theme.dark': 'Oscuro',
  'theme.system': 'Sistema',

  'settings.title': 'Configuración',
  'settings.nav': 'Grupos de Configuración',
  'settings.navInPage': 'En este grupo',
  'settings.back': 'Volver a las ofertas',
  'settings.group.about': 'Sobre vos',
  'settings.group.looking': 'Qué buscás',
  'settings.group.self': 'Autoconocimiento',
  'settings.group.account': 'Cuenta y privacidad',
  'settings.group.app': 'Esta app',
  'settings.app.title': 'Esta app',
  'settings.app.hint': 'Cómo se ve y cómo se mueve JobIt en este dispositivo.',
  'settings.card.perfil': 'Datos básicos',
  'settings.card.perfilHint':
    'Tus estudios y tu experiencia: ordenan el listado y avisan cuando una oferta pide más.',
  'settings.card.cv': 'Tu CV',
  'settings.card.cvHint':
    'Importá un CV que ya tengas: se lee en tu navegador y vos elegís qué se usa.',
  'settings.card.cvData': 'Tus datos',
  'settings.card.cvDataHint':
    'Foto, dónde vivís e idiomas. Quedan en este navegador.',
  'settings.card.cvLinks': 'Tus redes',
  'settings.card.cvLinksHint':
    'Links que se leen solo si los marcás, y solo cuando vos querés.',
  'settings.card.cvExtra': 'Referencias y más',
  'settings.card.cvExtraHint': 'Referencias y, si querés, discapacidad.',
  'settings.card.buscojobs': 'Copiar para BuscoJobs',
  'settings.card.buscojobsHint':
    'Tu perfil en el orden de sus formularios, para pegar campo por campo.',
  'settings.card.cvRole': 'El puesto que buscás',
  'settings.card.cvRoleHint':
    'Con esto el tablero filtra y ordena las ofertas.',
  'settings.card.search': 'Preferencias de búsqueda',
  'settings.card.searchHint':
    'Cómo se ordena el listado y qué rubros y zonas te interesan.',
  'settings.card.sources': 'Fuentes',
  'settings.card.sourcesHint':
    'De dónde salen las ofertas, y fuentes propias si querés sumar una.',
  'settings.card.test': 'Autoconocimiento',
  'settings.card.account': 'Cuenta y sincronización',
  'settings.card.accountHint':
    'Es lo único de la app que vive en el servidor, y es opcional.',
  'settings.card.devices': 'Dispositivos',
  'settings.card.agents': 'Agentes',
  'settings.card.agentsHint':
    'Conectá un agente (Claude, Cursor o cualquier cliente MCP) a la búsqueda.',
  'settings.card.privacy': 'Privacidad y borrado',
  'settings.card.privacyHint':
    'Qué se guarda, qué se comparte y cómo borrarlo todo.',
  'settings.card.ai': 'Claves de IA',
  'settings.card.aiHint':
    'Usá tu propia clave para las funciones de IA, sin consumir la de JobIt. Queda solo en este navegador.',
  'settings.privacyNote':
    'Nada de lo que escribís acá sale de tu navegador, salvo que prendas la sincronización de tu cuenta.',
  'settings.ai.localOnly':
    'Las claves viven solo en este navegador: no se sincronizan ni se guardan en el servidor. Viajan en cada pedido para usarlas en esa llamada y no se registran en logs.',
  'settings.ai.anthropic': 'Anthropic (texto)',
  'settings.ai.anthropicHint':
    'Se usa en el asistente de preguntas de las ofertas.',
  'settings.ai.elevenlabs': 'ElevenLabs (voz)',
  'settings.ai.elevenlabsHint':
    'Se usa en las funciones con voz cuando las pidas.',
  'settings.ai.placeholder': 'Pegá tu clave acá',
  'settings.ai.stored': 'Guardada en este navegador.',
  'settings.ai.notStored': 'Sin clave: se usa la que tenga la oferta.',
  'settings.ai.saving': 'Guardando…',
  'settings.ai.saved': 'Guardado.',
  'settings.ai.invalid': 'La clave no tiene un formato válido.',
  'settings.ai.storageError': 'No se pudo guardar en este navegador.',
  'settings.ai.retry': 'Reintentar',
  'settings.ai.remove': 'Quitar clave',

  'settings.privacy.zdr.label':
    'Modo privado total: nada opcional sale de este navegador',
  'settings.privacy.zdr.hint':
    'Apaga y bloquea los interruptores de abajo. La búsqueda, el perfil y las ofertas siguen funcionando igual: lo único que deja de viajar es lo opcional. Al salir del modo vuelve lo que habías elegido.',
  'settings.privacy.zdr.locked':
    'Los interruptores están bloqueados mientras el modo privado total esté prendido.',
  'settings.replay.title': 'Volver a ver el onboarding',
  'settings.replay.hint':
    'Recorré otra vez las preguntas con tus datos actuales. No borra nada.',
  'settings.replay.action': 'Empezar el recorrido',
  'settings.privacy.stats.label': 'Estadísticas anónimas de uso',
  'settings.privacy.stats.hint':
    'Una vez por día, tu nivel educativo y cuántos títulos, cursos, guardadas y postulaciones tenés. Mientras navegás, el puesto que buscás, los filtros que usás y a qué avisos les diste a “Postularme”. Sin nombre, sin identificador y sin el texto que escribís.',
  'settings.privacy.stats.sends':
    'Se manda en lote y con el día, nunca la hora.',
  'settings.privacy.stats.loses':
    'Si lo apagás, JobIt deja de saber qué puestos se buscan y cuáles no aparecen: no sale el resumen ni los eventos.',
  'settings.privacy.sync.label': 'Sincronizar entre navegadores y dispositivos',
  'settings.privacy.sync.hint':
    'Lleva guardadas, postulaciones, preferencias, fuentes y perfil: por tu cuenta (el servidor guarda un JSON opaco) o entre dispositivos vinculados con un QR (el servidor solo guarda un bloque cifrado que no puede leer).',
  'settings.privacy.sync.sends':
    'Mientras esté prendido, este navegador lee y escribe en tu cuenta y en los dispositivos vinculados.',
  'settings.privacy.sync.loses':
    'Si lo apagás, este navegador no lee ni escribe nada, ni en tu cuenta ni en los dispositivos vinculados, y no se pueden vincular otros. Lo que ya está guardado allá se borra desde Cuenta y sincronización o desde Dispositivos.',
  'settings.privacy.feeds.label': 'Leer tus fuentes propias',
  'settings.privacy.feeds.hint':
    'Las fuentes que agregaste se piden desde el navegador directo a su servidor: ese servidor ve que alguien desde tu conexión las pidió. Las fuentes por API que declares en Fuentes (como Treg) pasan por el proxy de JobIt, que reenvía la consulta sin guardar tu clave.',
  'settings.privacy.feeds.sends':
    'Se piden al abrir el tablero. Las de API pasan por el proxy de JobIt, sin guardar la clave; las propias van directo a su servidor.',
  'settings.privacy.feeds.loses':
    'Si lo apagás, las fuentes quedan guardadas pero sus ofertas no aparecen en el tablero.',
  'settings.privacy.ranking.label': 'Ordenar la lista con tu perfil',
  'settings.privacy.ranking.hint':
    'Para poner primero lo que te sirve, la consulta lleva tus preferencias, tu nivel educativo, tus años de experiencia y el sueldo que buscás. Pasa sin cuenta y sin identificador.',
  'settings.privacy.ranking.sends':
    'Viajan el nivel educativo, los años y el sueldo objetivo.',
  'settings.privacy.ranking.loses':
    'Si lo apagás, la lista se ordena por fecha y no por encaje, y ves todas las destacadas. El resto de la búsqueda no cambia.',
  'settings.privacy.links.label': 'Leer los sitios que enlazás',
  'settings.privacy.links.hint':
    'Si marcás un link de tu perfil con “que JobIt lo lea”, se pide su contenido público para proponerte datos. GitHub se consulta directo desde tu navegador y ve tu conexión; tu web se pide a través de la API de JobIt, que lee la página y no guarda nada.',
  'settings.privacy.links.sends':
    'Solo se lee el link que vos marcaste, y solo cuando tocás “Leer ahora”.',
  'settings.privacy.links.loses':
    'Si lo apagás, los links quedan guardados pero no se lee ninguno ni se proponen datos.',
  'settings.privacy.calendar.label': 'Conectar tu calendario',
  'settings.privacy.calendar.hint':
    'Si conectás Google Calendar u Outlook desde una entrevista, este navegador habla directo con ellos para crear el evento: JobIt no guarda el token ni ve la conexión, y el token vive solo en la sesión de este navegador. Conectar es siempre una acción tuya, entrevista por entrevista.',
  'settings.privacy.calendar.sends':
    'Solo cuando tocás conectar o crear un evento, y solo con esa entrevista.',
  'settings.privacy.calendar.loses':
    'Si lo apagás, no se puede conectar ningún calendario: queda el archivo .ics para bajar.',
  'settings.privacy.search.label': 'Lo que escribís en el buscador',
  'settings.privacy.search.hint':
    'El texto que escribís viaja como la búsqueda misma, sin cuenta y sin guardar historial: no hay interruptor porque es la búsqueda. Para la búsqueda por significado, el servidor le pide a Cloudflare Workers AI que convierta tu texto en un vector (viaja el texto, sin ningún dato tuyo) y lo recuerda una hora, indexado por un hash del texto, sin nada que lo ligue a quien lo pidió. Lo mismo vale para “Ver ofertas con esto” en tu CV.',
  'settings.privacy.showPayload': 'Ver exactamente qué se envía',
  'settings.privacy.syncBlocked':
    'Privacidad lo apaga en este navegador: se prende en Configuración → Privacidad.',
  'settings.privacy.policy': 'Política de privacidad',
  'settings.privacy.terms': 'Términos del servicio',
  'settings.lead': 'Tu perfil, cómo buscás y cómo se ve la app.',
  'settings.tab.appearance': 'Apariencia',
  'settings.tab.language': 'Idioma',
  'settings.tab.accessibility': 'Accesibilidad',
  'settings.profile.title': 'Perfil y configuración',
  'settings.profile.hint':
    'Tu perfil, tu CV, qué buscás, las fuentes, tu cuenta y la privacidad.',
  'settings.language.hint':
    'El idioma de la interfaz. El inglés y el portugués están en beta: la traducción está completa y la seguimos revisando con quien la use. Las ofertas se muestran en el idioma en que se publicaron.',
  'settings.language.group': 'Interfaz',
  'settings.theme.title': 'Tema',
  'settings.theme.hint': 'Claro u oscuro, o el que use tu dispositivo.',
  'settings.theme.group': 'Aspecto',
  'settings.scale.title': 'Escala',
  'settings.scale.hint':
    'Agranda o achica el texto y todo lo que se mide con él: botones, tarjetas y espacios.',
  'settings.scale.group': 'Tamaño',
  'settings.corners.group': 'Esquinas',
  'settings.corners.round': 'Redondeo común',
  'settings.corners.apple': 'Curva de Apple',
  'settings.corners.hint':
    'Cómo se curvan tarjetas, botones y campos. La curva de Apple es más suave, con sus radios continuos; en navegadores que no la soportan queda el redondeo común.',
  'settings.a11y.hint':
    'Suman a lo que ya pide tu sistema operativo: nunca lo quitan.',
  'settings.a11y.motion': 'Reducir movimiento',
  'settings.a11y.motionHint':
    'Sin animaciones ni transiciones: lo que cambia aparece de una.',
  'settings.a11y.contrast': 'Alto contraste',
  'settings.a11y.contrastHint':
    'Texto, bordes y enlaces más marcados, en el tema claro y en el oscuro.',
  'settings.a11y.links': 'Subrayar enlaces',
  'settings.a11y.linksHint':
    'Todos los enlaces van subrayados, no solo los de un párrafo.',
  'skills.label': 'Habilidades',
  'skills.placeholder': 'Buscá: Excel, inglés, React, atención al cliente…',
  'skills.hint':
    'Las que salen de tu CV y tus cursos ya vienen cargadas: quitá las que no. Sirven para decirte qué pide cada oferta que ya tenés. Quedan en este navegador.',
  'recommend.why': 'Por qué te la recomendamos',
  'recommend.missing': 'Lo que te falta',
  'recommend.cardLabel': 'Por qué es para vos',
  'duration.month': '1 mes',
  'duration.months': '{n} meses',
  'duration.year': '1 año',
  'duration.years': '{n} años',
  'duration.label': 'Duración: {duration}',
  'duration.ends': 'Termina en {date} si empezás hoy',
  'duration.range': 'Terminaría entre {from} y {to}',
  'map.label': 'Mapa del lugar de trabajo',
  'map.zoomIn': 'Acercar',
  'map.zoomOut': 'Alejar',
  'map.view': 'Cómo ver las ofertas',
  'map.list': 'Lista',
  'map.map': 'Mapa',
  'map.a11y': 'Mapa de ofertas y empresas',
  'map.area.search': 'Buscar en esta zona',
  'map.area.active': 'Zona del mapa',
  'map.area.clear': 'Quitar zona',
  'map.near': 'Cerca de mí',
  'map.near.locating': 'Buscando tu ubicación…',
  'map.near.clear': 'Quitar ubicación',
  'map.near.radius': 'Radio',
  'map.near.km': 'a menos de {km} km',
  'map.near.using':
    'Usamos tu ubicación solo en este navegador, sin enviarla ni guardarla.',
  'map.near.denied':
    'No diste permiso de ubicación. Podés habilitarlo en el navegador o buscar moviendo el mapa.',
  'map.near.error':
    'No pudimos obtener tu ubicación. Probá de nuevo o buscá moviendo el mapa.',
  'map.near.unavailable':
    'Este navegador no ofrece ubicación. Buscá moviendo el mapa.',
  'map.km': '{km} km',
  'map.salary': 'Sueldo',
  'map.salary.clear': 'Limpiar rango de sueldo',
  'map.onMap': 'en el mapa',
  'map.empty.title': 'No hay ofertas con ubicación en esta zona',
  'map.empty.hint':
    'Probá mover el mapa, ampliar la zona o quitar algún rango.',
  'map.distance': 'a {km} km',
  'map.center': 'Ver en el mapa: {title}',
  'map.company.count': '{n} ofertas',
  'map.company.countOne': '1 oferta',
  'map.company.close': 'Cerrar',
  'map.company.view': 'Ver ofertas de {name}',
  'map.error.title': 'No se pudo cargar el mapa de ofertas',
  'map.notice.tiles':
    'El mapa carga mosaicos de CARTO y OpenStreetMap solo al abrirlo: tu dirección IP va a ese servicio. Tu ubicación, si la usás, se calcula solo en este navegador y no se envía ni se guarda.',
  'map.notice.own':
    'El mapa carga mosaicos desde este mismo sitio. Tu ubicación, si la usás, se calcula solo en este navegador y no se envía ni se guarda.',

  /* Interfaz: el resto del CV, el perfil y el onboarding. */
  'selftest.time.measured': 'Unos {min} min (promedio de {n} personas)',
  'selftest.time.estimated': 'Unos {min} min, aproximado',
  'selftest.intro.lead':
    'Son {sections} secciones cortas ({count} frases). {time}. Elegís cuáles hacer y en qué orden.',
  'selftest.entry.title': 'Test de autoconocimiento laboral',
  'selftest.entry.lead':
    '{count} frases en {sections} secciones a elección. {time}. Las respuestas quedan en este navegador y no se suben a ningún lado.',
  'onboarding.welcome.title': 'Bienvenido a JobIt',
  'onboarding.welcome.lead':
    'Juntamos en un solo lugar las ofertas de trabajo de Uruguay, de todos los rubros y de todos los portales, con y sin experiencia.',
  'onboarding.welcome.privacyLead': 'Lo que hagas acá',
  'onboarding.welcome.privacyStrong': 'no sube a ninguna nube',
  'onboarding.welcome.privacyRest':
    '. Buscar trabajo no pide cuenta ni contraseña: todo queda guardado en este navegador y las empresas no ven nada de esto.',
  'onboarding.welcome.privacyService':
    ' Cuenta pide una sola cosa, publicar un servicio, y es para poder volver a editarlo.',
  'onboarding.welcome.zdr': 'Modo privado total desde el arranque',
  'onboarding.welcome.zdrHint':
    'Deja apagado y bloqueado todo lo opcional: nada de estadísticas, sincronización ni datos del perfil en la consulta. Se cambia cuando quieras en Configuración → Privacidad.',
  'onboarding.welcome.cta': 'Entendido, seguimos',
  'onboarding.reminder.label': 'Ether te cuenta los beneficios de tu perfil',
  'onboarding.reminder.title': '¿Armamos tu perfil?',
  'onboarding.reminder.body':
    'Un minuto de preguntas y las ofertas se ordenan para vos: recomendaciones, «Solo similares» y el test de autoconocimiento. Todo queda en este navegador y lo podés cambiar cuando quieras.',
  'onboarding.reminder.start': 'Armar mi perfil',
  'onboarding.reminder.later': 'Ahora no',
  'onboarding.setup.title': 'Armemos tu lista',
  'onboarding.setup.lead':
    'Un minuto de preguntas y la lista sale ordenada para vos desde la primera vez. Si tenés el CV a mano, lo leo y te salteo la mitad.',
  'onboarding.setup.promise1':
    'Ninguna respuesta es obligatoria: podés saltear y completar después.',
  'onboarding.setup.promise2':
    'Nada se descarta por no coincidir; lo que te calza sube y el resto baja.',
  'onboarding.setup.promise3':
    'Todo se puede cambiar cuando quieras desde Preferencias.',
  'onboarding.setup.cvTitle': 'Subí tu CV y te completo esto',
  'onboarding.setup.answerMyself': 'Prefiero contestar yo',
  'onboarding.setup.skip': 'Ver las ofertas sin configurar',
  'onboarding.waiting': 'Cargando los rubros y las zonas del momento…',
  'onboarding.studies.title': '¿Qué estudiaste?',
  'onboarding.studies.hint':
    'Sirve para bajar las ofertas que piden más de lo que tenés y subir las que te calzan.',
  'onboarding.studies.level': 'Nivel educativo',
  'onboarding.studies.degrees': 'Títulos',
  'onboarding.studies.degreesPlaceholder':
    'Buscá tu título: bachillerato, UTU, licenciatura…',
  'onboarding.skills.title': '¿Y qué sabés hacer?',
  'onboarding.skills.hint':
    'Cursos, certificaciones y carnés cuentan tanto como un título en muchos avisos.',
  'onboarding.skills.courses': 'Cursos y certificaciones',
  'onboarding.skills.coursesPlaceholder':
    'Buscá: inglés, Excel, libreta de conducir, primeros auxilios…',
  'onboarding.skills.noExperience':
    'Perfecto: las ofertas marcadas “sin experiencia” van a quedar arriba de todo.',
  'onboarding.profile.title': 'Tu perfil',
  'onboarding.profile.hint':
    'Opcional. Nombre, zona, idiomas y el puesto que buscás; lo podés cambiar después en Datos y Puesto.',
  'onboarding.areas.title': '¿En qué te gustaría trabajar?',
  'onboarding.areas.hint':
    'Tocá una vez para priorizar el rubro, otra para ocultarlo del todo.',
  'onboarding.areas.detected': 'Detectamos experiencia en estas áreas',
  'onboarding.areas.stanceHint':
    'Elegí los que te interesan. Los que ocultes no vuelven a aparecer en la lista.',
  'onboarding.areas.group': 'Rubros',
  'onboarding.order.title': '¿Cuál preferís?',
  'onboarding.order.hint':
    'El primero pesa más que el segundo, y así con el resto.',
  'onboarding.order.empty': 'Elegí más de un rubro para poder ordenarlos.',
  'onboarding.order.group': 'Tu orden de preferencia',
  'onboarding.where.title': '¿Dónde podés trabajar?',
  'onboarding.where.hint':
    'La zona ordena la lista; solo lo que ocultes queda afuera.',
  'onboarding.where.detected': 'Tu departamento y sus vecinos',
  'onboarding.where.stanceHint':
    'Priorizá tu departamento y sacá los que te quedan lejos.',
  'onboarding.where.group': 'Zona',
  'onboarding.pay.title': '¿Cuánto necesitás ganar?',
  'onboarding.pay.hint':
    'Las que no llegan bajan, y las que no publican sueldo podés dejarlas o sacarlas.',
  'onboarding.shape.title': '¿Cómo querés trabajar?',
  'onboarding.shape.hint': 'Lo último antes del resumen.',
  'onboarding.shape.modes': 'Modalidad',
  'onboarding.shape.jobTypes': 'Jornada',
  'onboarding.shape.levels': 'Nivel del puesto',
  'onboarding.mode.onsite': 'Presencial',
  'onboarding.mode.remote': 'Remoto',
  'onboarding.mode.hybrid': 'Híbrido',
  'onboarding.jobType.full': 'Jornada completa',
  'onboarding.jobType.part': 'Medio horario',
  'onboarding.jobType.internship': 'Pasantía',
  'onboarding.level.entry': 'Junior',
  'onboarding.level.mid': 'Semi senior',
  'onboarding.level.senior': 'Senior',
  'onboarding.education.none': 'Sin estudios formales',
  'onboarding.education.primary': 'Primaria',
  'onboarding.education.secondaryBasic': 'Ciclo básico',
  'onboarding.education.secondary': 'Bachillerato',
  'onboarding.education.technical': 'Técnico o terciario',
  'onboarding.education.university': 'Universitario',
  'onboarding.education.postgrad': 'Posgrado',
  'onboarding.test.title': 'Test de autoconocimiento ({min} min)',
  'onboarding.test.hint':
    'Mejora tus recomendaciones. Podés hacerlo ahora o después.',
  'onboarding.test.body':
    '{count} frases en {sections} secciones a elección. {time}. Con las respuestas ajustamos tus recomendaciones.',
  'onboarding.test.done':
    'Ya hiciste el test de autoconocimiento. Sus resultados ya ordenan tus recomendaciones.',
  'onboarding.test.progress': 'Llevás {done} de {total} secciones.',
  'onboarding.test.now': 'Hacerlo ahora',
  'onboarding.test.later': 'Más tarde',
  'onboarding.devices.title': 'Traé tus datos de otro dispositivo',
  'onboarding.devices.hint':
    'Opcional. Si ya usás JobIt en otro equipo, vinculalos con un QR o un código. Sin cuenta y sin correo.',
  'onboarding.devices.later':
    'Podés saltearlo: queda en Configuración → Dispositivos para cuando quieras.',
  'onboarding.summary.title': 'Así va a quedar tu lista',
  'onboarding.summary.hint':
    'Revisá que sea lo que querías. Se cambia cuando quieras desde Preferencias.',
  'onboarding.summary.empty':
    'No cargaste nada, así que vas a ver todas las ofertas ordenadas por fecha. Podés completarlo cuando quieras desde Preferencias.',
  'onboarding.summary.first': 'Primero, ofertas de {areas}.',
  'onboarding.summary.near': 'Cerca de {zones}.',
  'onboarding.summary.salary': 'Apuntando a $ {amount} o más por mes.',
  'onboarding.summary.education': 'Con lo que pide un nivel {level}.',
  'onboarding.summary.noExperience':
    'Priorizando las que no piden experiencia.',
  'onboarding.summary.hiddenOne': 'Y sin el rubro o la zona que sacaste.',
  'onboarding.summary.hiddenMany': 'Y sin los {n} rubros y zonas que sacaste.',
  'onboarding.done.answered': 'Listo, tu lista está armada',
  'onboarding.done.empty': 'Listo, vamos a las ofertas',
  'onboarding.done.allOffers':
    'Vas a ver todas las ofertas, de la más nueva a la más vieja.',
  'onboarding.step.counter': 'Paso {index} de {total}',
  'onboarding.step.skip': 'Saltear',
  'onboarding.step.back': 'Atrás',
  'onboarding.step.next': 'Siguiente',
  'onboarding.step.seeMine': 'Ver mis ofertas',
  'onboarding.step.seeOffers': 'Ver las ofertas',
  'onboarding.step.more': 'Seguí bajando, hay más',
  'onboarding.cv.missed':
    'Del archivo no salió nada de la lista, así que vamos por las preguntas. Podés volver a probar con otro archivo desde Perfil.',
  'onboarding.cv.answered':
    'Tu CV ya contestó {questions}, así que las salteamos. Lo que cargó queda editable en Perfil y en Preferencias.',
  'onboarding.cv.one': 'una pregunta',
  'onboarding.cv.many': '{n} preguntas',
  'onboarding.ether.label': 'Ether, la guía del recorrido',
  'onboarding.ether.welcome.hello':
    'Hola, soy Ether y te acompaño. Lo que digo está escrito de antemano: no leo lo que contestás.',
  'onboarding.ether.welcome.zdr':
    'Modo privado total prendido: lo respeto en todo el recorrido. Lo cambiás cuando quieras desde Configuración.',
  'onboarding.ether.setup.ask':
    'Elegí cómo arrancar: con tu CV te completo lo básico de un tirón, o contestás de a una pregunta.',
  'onboarding.ether.lead.skipped': 'Sin problema con lo anterior.',
  'onboarding.ether.cv.answered':
    'Tu CV ya contestó {questions}. Veamos solo lo que él no podía saber.',
  'onboarding.ether.cv.missed':
    'Del archivo no salió nada y está bien: seguimos con las preguntas, de a una.',
  'onboarding.ether.studies.ask':
    'Empiezo por los estudios: cada oferta pide un nivel y con esto te muestro primero las que te quedan bien.',
  'onboarding.ether.studies.level':
    'Anotado: nivel {level}. Si tenés un título puntual, sumalo abajo y afino más.',
  'onboarding.ether.studies.degrees':
    'Anotado tu título. Más adelante lo uso para sugerirte rubros.',
  'onboarding.ether.skills.ask':
    'Cursos, certificaciones y años de práctica muestran qué puestos te quedan cerca. Nada es obligatorio.',
  'onboarding.ether.skills.courses':
    'Cursos sumados: {n}. Cada uno abre ofertas que lo piden.',
  'onboarding.ether.skills.experience':
    'Esa práctica cuenta: la tengo en cuenta cuando ordeno tu lista.',
  'onboarding.ether.skills.noExperience':
    'Sin experiencia está bien: JobIt está pensado para el primer empleo y prioriza las ofertas que no la piden.',
  'onboarding.ether.perfil.ask':
    'Nombre, zona, puesto e idiomas sirven para tus postulaciones y para filtrar por título. Todo opcional.',
  'onboarding.ether.perfil.role':
    'Buscás «{role}». Con eso filtro el tablero por título.',
  'onboarding.ether.areas.ask':
    'Los rubros son lo que más cambia tu lista. Marcá los que querés ver y descartá los que no.',
  'onboarding.ether.areas.one':
    'Ya tenés un rubro. Sumá más si querés ver más variedad.',
  'onboarding.ether.areas.many':
    '{n} rubros marcados: tu lista ya toma forma. Después los ordenás por preferencia.',
  'onboarding.ether.order.ask':
    'Ordenalos de más a menos importante: lo de arriba aparece primero en tu lista.',
  'onboarding.ether.where.ask':
    'Decime dónde podés trabajar y pongo primero lo que te queda cerca.',
  'onboarding.ether.where.some':
    'Zonas anotadas: {n}. Las ofertas de ahí van primero.',
  'onboarding.ether.pay.ask':
    'Un piso de sueldo te ahorra ofertas que no sirven. Es opcional y queda en tu navegador.',
  'onboarding.ether.pay.set': 'Anotado. Lo uso como piso al ordenar tu lista.',
  'onboarding.ether.shape.ask':
    'Modalidad, jornada y nivel afinan lo último. Si dudás, dejalo vacío y ves de todo.',
  'onboarding.ether.shape.some':
    'Eso afina la lista. Todo se puede cambiar después desde Configuración.',
  'onboarding.ether.test.ask':
    'Este paso es opcional: {total} secciones cortas que hacés de a una, en el orden que quieras.',
  'onboarding.ether.test.partial':
    'Ya llevás {done} de {total} secciones. Retomás cuando quieras, donde dejaste.',
  'onboarding.ether.test.done':
    'Test completo. Tu resultado y los rubros que suelen encajar quedan en Configuración.',
  'onboarding.ether.devices.ask':
    'Si ya usás JobIt en otro dispositivo, traé tus datos con un QR o un código. Si no, seguí de largo.',
  'onboarding.ether.summary.some':
    'Esto armamos juntos ({n} cosas). Si algo no te cierra, volvé atrás: nada se aplica hasta que termines.',
  'onboarding.ether.summary.empty':
    'No cargaste nada y está bien: ves todas las ofertas. Este recorrido se reabre desde Configuración → Privacidad.',
  'onboarding.ether.done.answered':
    'Listo, tu lista quedó armada con {n} ajustes tuyos. Ahí te la dejo.',
  'onboarding.ether.done.empty':
    'Listo. Vas a ver todas las ofertas y ajustás cuando quieras.',
  'onboarding.map.label': 'Mapa del recorrido',
  'onboarding.map.done': 'Ya vistos',
  'onboarding.map.remainingOne': 'Falta 1 y estás listo',
  'onboarding.map.remainingMany': 'Faltan {n} y estás listo',
  'onboarding.perfil.name': 'Tu nombre',
  'onboarding.perfil.nameHint':
    'Cómo te firmás en una postulación. Podés dejarlo vacío.',
  'onboarding.perfil.department': 'Departamento',
  'onboarding.perfil.city': 'Ciudad o barrio',
  'onboarding.perfil.cityHint': 'Barrio o ciudad. No pongas tu dirección.',
  'onboarding.perfil.role': 'Puesto que buscás',
  'onboarding.perfil.roleHint': 'Con esto el tablero filtra por título.',
  'onboarding.perfil.rolePlaceholder': 'Cajero, desarrolladora, chofer…',
  'onboarding.perfil.languages': 'Idiomas',
  'onboarding.perfil.links': 'Web y redes',
  'priority.up': 'Subir {label}',
  'priority.down': 'Bajar {label}',
  'priority.remove': 'Quitar {label}',
  'salary.title': 'Sueldo pretendido',
  'salary.min': 'Sueldo mínimo',
  'salary.max': 'Sueldo máximo',
  'salary.noCap': 'sin tope',
  'salary.to': 'a',
  'salary.includeUnknown':
    'Incluir ofertas sin sueldo publicado (son la mayoría).',
  'experience.title': 'Años de experiencia',
  'experience.none': 'Ninguna',
  'experience.one': '1 año',
  'experience.years': '{n} años',
  'experience.max': '{n} o más',
  'languages.remove': 'Quitar {name}',
  'languages.level': 'Nivel de {name}',
  'languages.full': 'Ya cargaste {max} idiomas, que es el máximo.',
  'languages.other': 'Otro idioma',
  'languages.add': 'Agregar',
  'language.level.basic': 'Básico',
  'language.level.intermediate': 'Intermedio',
  'language.level.advanced': 'Avanzado',
  'language.level.native': 'Nativo',
  'links.add': 'Agregar',
  'links.blocked': 'Ese sitio no se puede cargar como enlace por seguridad.',
  'links.error.duplicate': 'Ese link ya está cargado.',
  'links.error.url':
    'Ese link no parece una dirección web. Ejemplo: github.com/tu-usuario',
  'links.error.username':
    'Ese usuario no es válido. Usá letras, números, punto, guion o guion bajo.',
  'links.full': 'Ya cargaste {max} links, que es el máximo.',
  'links.kind.other': 'Otro',
  'links.kind.portfolio': 'Portfolio o web',
  'links.link': 'Link',
  'links.linkPlaceholder': 'Pegá el link completo',
  'links.more': 'Más',
  'links.moreNetworks': 'Más redes',
  'links.network': 'Red',
  'links.remove': 'Quitar {label} {link}',
  'links.user': 'Usuario',
  'links.usernamePlaceholder': 'tu-usuario',
  'links.read.optIn':
    'Que JobIt lea este sitio para proponerme datos del perfil',
  'links.read.optIn.github':
    'Se consulta la API pública de GitHub desde tu navegador, sin cuenta: GitHub ve tu conexión. No se guarda nada en JobIt.',
  'links.read.optIn.site':
    'Tu navegador le pide la página a la API de JobIt, que la lee por vos y devuelve solo nombre, puesto, ciudad y links. No se guarda nada.',
  'links.read.notice':
    'Solo se leen los links que marcaste, y solo cuando tocás “Leer ahora”. Lo leído se propone dato por dato: nada cambia en tu perfil hasta que lo aceptás, y lo leído no se guarda.',
  'links.read.off':
    'La lectura de links está apagada en Configuración → Privacidad.',
  'links.read.zdr':
    'El modo privado total bloquea la lectura de links. Se apaga en Configuración → Privacidad.',
  'links.read.toggle': 'Que JobIt lo lea',
  'links.read.now': 'Leer ahora',
  'links.read.reading': 'Leyendo…',
  'links.read.nothing': 'No hay nada nuevo para proponerte de este sitio.',
  'links.read.via.github': 'API pública de GitHub, desde tu navegador',
  'links.read.via.site': 'A través de la API de JobIt, sin guardar nada',
  'links.read.linkedin':
    'LinkedIn no se puede leer: no tiene una API abierta y JobIt no hace scraping. Entrá a tu perfil, “Más” → “Guardar como PDF”, y subí ese archivo en Importar CV. El PDF exportado de BuscoJobs también sirve ahí.',
  'links.read.linkedinGo': 'Ir a Importar CV',
  'links.read.proposals': 'Propuestas',
  'links.read.proposalsHint':
    'Aceptá o descartá cada una. Aceptar solo cambia ese dato.',
  'links.read.current': 'Ahora: {value}',
  'links.read.accept': 'Aceptar',
  'links.read.discard': 'Descartar',
  'links.read.field.name': 'Nombre',
  'links.read.field.role': 'Puesto',
  'links.read.field.place': 'Dónde vivís',
  'links.read.field.link': 'Link',
  'links.read.field.skill': 'Habilidad',
  'links.read.error.off':
    'La lectura está apagada para este link o en Privacidad.',
  'links.read.error.unreadable': 'Este link no se puede leer.',
  'links.read.error.notfound': 'GitHub no encontró ese usuario.',
  'links.read.error.rate':
    'GitHub frenó los pedidos de tu conexión por un rato. Probá más tarde.',
  'links.read.error.blocked':
    'Ese sitio no es público: JobIt solo lee páginas de internet abierto.',
  'links.read.error.invalid':
    'Esa dirección no sirve para leer. Tiene que ser una página http o https pública.',
  'links.read.error.unreachable': 'No se pudo abrir ese sitio.',
  'links.read.error.not_html': 'Ese link no es una página web.',
  'links.read.error.timeout': 'El sitio tardó demasiado en responder.',
  'links.read.error.network':
    'No se pudo leer. Revisá tu conexión y probá de nuevo.',
  'combobox.max': 'Llegaste al máximo de {max}',
  'stance.wanted': 'Lo querés: tocá para ocultarlo',
  'stance.hidden': 'Está oculto: tocá para volver a verlo',
  'stance.neutral': 'Tocá para priorizarlo',
  'stance.others': 'Los demás',
  'mcp.tool.search': 'Buscar ofertas filtradas y paginadas.',
  'mcp.tool.job': 'Una oferta completa, con su descripción.',
  'mcp.tool.market': 'El tablero resumido.',
  'mcp.tool.filters': 'Rubros, departamentos y fuentes.',
  'mcp.intro':
    'Conectá tu agente a JobIt por MCP para que busque ofertas, vea una ficha entera o pida el resumen del mercado sin abrir el buscador.',
  'mcp.oneClick': 'Conectar en un clic',
  'mcp.addTo': 'Agregar a {client}',
  'mcp.copied': 'Copiado',
  'mcp.copy': 'Copiar',
  'mcp.copyUrl': 'Copiar URL',
  'mcp.copyConfig': 'Copiar la configuración',
  'mcp.copyCommand': 'Copiar el comando',
  'mcp.claudeNote':
    'Claude no tiene enlace de instalación: al tocar «Claude» se copia la URL y se abre Configuración de conectores. Ahí, «Agregar conector personalizado» y pegala.',
  'mcp.claudeCode': 'Para Claude Code, un comando en la terminal.',
  'mcp.manual': 'Configuración manual',
  'mcp.tabUrl': 'Por URL',
  'mcp.byUrlHint':
    'Pegá esto en la configuración de servidores MCP de tu cliente (Claude, Cursor, …) y reinicialo. No hace falta clonar nada.',
  'mcp.tabLocal': 'En tu máquina',
  'mcp.localHint':
    'Para quien prefiera el servidor local por stdio. Requiere Bun y el repo clonado; ajustá la ruta. Apunta a la API pública de JobIt.',
  'mcp.tools': 'Qué puede hacer',
  'mcp.readOnly':
    'Son de solo lectura: el agente no escribe nada ni toca lo guardado en este navegador.',
  'mcp.github': 'Ver el servidor MCP en GitHub',
  /* CV: lectura y revisión en el onboarding y en Perfil. */
  'cv.title': 'Importar tu CV',
  'cv.explainBefore': 'Leo el archivo',
  'cv.explainHere': 'en este navegador',
  'cv.explainAfter':
    ' y busco tus títulos, cursos, años de experiencia{extra}. No se sube a ningún lado. También sirven tu perfil de LinkedIn (entrá a tu perfil, “Más” → “Guardar como PDF”) y el PDF exportado de BuscoJobs.',
  'cv.extraLinks': ', idiomas y links',
  'cv.pick': 'Elegir archivo (PDF o texto)',
  'cv.addToProfile': 'Sumar a mi perfil',
  'cv.notLeft': 'El archivo no salió de tu navegador',
  'cv.found': 'Encontré {n} cosas',
  'cv.foundOne': 'Encontré 1 cosa',
  'cv.none': 'No encontré nada de la lista',
  'cv.discard': 'Descartar la lectura',
  'cv.tapHint':
    'Tocá para sacar lo que no corresponda, o “Algo está mal” para corregirlo acá. Se suma a tu perfil, no lo reemplaza.',
  'cv.fixDone': 'Listo',
  'cv.fixOpen': 'Algo está mal',
  'cv.fixAria.open': 'Listo con {title}',
  'cv.fixAria.closed': 'Algo está mal en {title}',
  'cv.corrected': '· corregido',
  'cv.fixNote': 'Lo que dejes acá es lo que se suma a tu perfil.',
  'cv.ether.title': 'Ether está procesando tu CV',
  'cv.ether.found': 'Ether encontró: {text}',
  'cv.beat.uploading': 'Leyendo el archivo…',
  'cv.beat.analyzing': 'Buscando estudios, cursos y experiencia…',
  'cv.beat.answered': 'Ya tengo lo que encontré',
  'cv.bubble.photo': 'Foto del CV',
  'cv.bubble.education': 'Nivel educativo: {value}',
  'cv.bubble.degrees': 'Títulos: {value}',
  'cv.bubble.courses': 'Cursos: {value}',
  'cv.bubble.experience': 'Experiencia: {value}',
  'cv.bubble.languages': 'Idiomas: {value}',
  'cv.bubble.links': 'Links: {value}',
  'cv.bubble.places': 'Zona: {value}',
  'cv.bubble.categories': 'Rubros: {value}',
  'cv.error.scanned':
    'Casi no se pudo leer texto. Si el PDF es una foto escaneada, exportalo de nuevo como PDF de texto.',
  'cv.error.nothing':
    'Se leyó el archivo pero no reconocí títulos ni cursos de la lista. Podés cargarlos a mano.',
  'cv.error.open':
    'No se pudo abrir el archivo. Probá con un PDF de texto o un .txt.',
  'cv.error.size':
    'El archivo pesa más de 8 MB. Probá con el CV solo, sin adjuntos.',
  'cv.group.photo': 'Foto',
  'cv.group.place': 'Ubicación',
  'cv.group.education': 'Nivel educativo',
  'cv.group.degrees': 'Títulos',
  'cv.group.courses': 'Cursos y certificaciones',
  'cv.group.experience': 'Años de experiencia',
  'cv.group.languages': 'Idiomas',
  'cv.group.links': 'Web y redes',
  'cv.group.categories': 'Rubros que sugiere',
  'cv.photo.use': 'Usar la foto del CV',
  'cv.photo.alt': 'Foto del CV',
  'cv.photo.none': 'No encontré una foto en este PDF. Podés cargarla en Datos.',
  'cv.photo.existing':
    'El PDF trae una foto, pero ya tenés una en tu perfil: se mantiene la tuya.',
  'cv.preview.title': 'Así quedaría tu perfil',
  'cv.preview.hint': 'Se suma a lo que ya tenés; destildá lo que no quieras.',
  'cv.preview.photoValue': 'La del CV',
  'cv.preview.photoExisting': 'La que ya tenés',
  'cv.degreesPlaceholder': 'Buscá tu título: bachillerato, UTU, licenciatura…',
  'cv.coursesPlaceholder': 'Buscá: inglés, Excel, libreta, primeros auxilios…',
  'cv.noExperience': 'Sin experiencia',
  /* Copiar para BuscoJobs: el perfil ordenado como sus formularios. */
  'buscojobs.intro':
    'Tu perfil ordenado como los formularios de BuscoJobs. Copiá campo por campo lo que te pida; nada sale de este navegador.',
  'buscojobs.nameHint': 'Se guarda en este navegador y se usa para firmar.',
  'buscojobs.leadership': 'Jefatura',
  'buscojobs.declaredYes': 'Sí',
  'buscojobs.copyAll': 'Copiar todo',
  'buscojobs.copied': 'Copiado.',
  'buscojobs.copy': 'Copiar',
  'buscojobs.copyAria': 'Copiar {field}',
  'buscojobs.copyMessageAria': 'Copiar mensaje de presentación',
  'buscojobs.local': 'No sale de este navegador',
  'buscojobs.copyFailed':
    'No pude copiarlo: seleccioná el texto y copialo a mano.',
  'buscojobs.empty': 'Sin datos: completalo en el perfil y aparece acá.',
  'buscojobs.missingContact':
    'BuscoJobs también pide email y teléfono: JobIt no los guarda, así que los cargás ahí.',
  'buscojobs.messageTitle': 'Mensaje de presentación',
  'buscojobs.messageHint':
    'Para el campo de presentación o una candidatura espontánea.',
  'buscojobs.messageOffers':
    'Para una oferta puntual, «Armar mensaje» en la oferta lo arma con el puesto y la empresa y lo copia con un toque.',
  'buscojobs.field.name': 'Nombre',
  'buscojobs.field.location': 'Ubicación',
  'buscojobs.field.education': 'Nivel educativo',
  'buscojobs.field.degrees': 'Títulos',
  'buscojobs.field.courses': 'Cursos y certificaciones',
  'buscojobs.field.experience': 'Años de experiencia',
  'buscojobs.field.skills': 'Habilidades',
  'buscojobs.field.languages': 'Idiomas',
  'buscojobs.field.links': 'Web y redes',
  'buscojobs.field.role': 'Puesto buscado',
  'buscojobs.field.references': 'Referencias',
  'buscojobs.field.disability': 'Discapacidad (opcional)',
  /* Sueldo líquido: del nominal de una oferta a lo que queda por mes. */
  'net.title': 'Sueldo líquido',
  'net.lead':
    'Del sueldo que publica la oferta a lo que te queda cada mes, con los aportes y el viaje al trabajo descontados.',
  'net.privacy':
    'La cuenta se hace en tu navegador y no sale de ahí. Tu situación familiar y tu viaje se recuerdan en este navegador para la próxima; el sueldo que escribís no se guarda.',
  'net.areas': 'Secciones del sueldo líquido',
  'net.area.calc': 'Calculadora',
  'net.area.compare': 'Comparador',
  'net.form.title': 'Tus datos',
  'net.nominal': 'Sueldo nominal',
  'net.nominalHint': 'El monto mensual antes de descuentos, en pesos.',
  'net.children': 'Hijos a cargo',
  'net.childrenHint': 'Menores de 18 a cargo. Cada uno descuenta IRPF.',
  'net.spouse': 'Cónyuge o concubino',
  'net.spouseHint':
    'Con pareja el aporte a FONASA sube, salvo que la cobertura médica la tengas por tu cuenta.',
  'net.yes': 'Sí',
  'net.no': 'No',
  'net.commute': 'Cómo llegás',
  'net.commuteHint':
    'El boleto y la nafta no salen del sueldo, pero sí del bolsillo.',
  'net.mode.none': 'Sin traslado',
  'net.mode.bus': 'Ómnibus (STM)',
  'net.mode.car': 'Auto',
  'net.trips': 'Viajes por día',
  'net.tripsHint': 'Ida y vuelta son dos.',
  'net.days': 'Días por mes',
  'net.daysHint': 'Los días que vas a trabajar.',
  'net.km': 'Kilómetros por día',
  'net.kmHint': 'Ida y vuelta juntos.',
  'net.consumption': 'Consumo (L/100 km)',
  'net.consumptionHint':
    'El del auto. Si no lo sabés, 8 es un número habitual.',
  'net.result.title': 'Lo que te queda',
  'net.row.nominal': 'Nominal',
  'net.row.bps': 'Aportes BPS',
  'net.row.frl': 'Fondo de reconversión',
  'net.row.fonasa': 'FONASA ({rate})',
  'net.row.irpf': 'IRPF',
  'net.row.contributions': 'Aportes',
  'net.row.net': 'Líquido',
  'net.row.commute': 'Traslado',
  'net.row.left': 'Te queda por mes',
  'net.estimate':
    'Es una estimación con los valores de {year}: no es una liquidación oficial ni reemplaza la que te da tu empresa.',
  'net.notCovered':
    'Supone un mes completo con la situación que elegiste. No incluye aguinaldo, salario vacacional, horas extra ni otras partidas.',
  'net.sources': 'Con qué se calcula',
  'net.source.bpc': 'IMPO: decreto de la BPC 2026',
  'net.source.bps': 'BPS: valores vigentes',
  'net.source.irpf': 'BPS: escala del IRPF 2026',
  'net.source.dgi': 'DGI: IRPF para trabajadores dependientes',
  'net.source.bus': 'Intendencia de Montevideo: tarifas STM',
  'net.source.fuel': 'MIEM: precio de la nafta',
  'net.compare.lead':
    'Hasta {n} ofertas guardadas que publiquen sueldo en pesos, con la misma situación y el mismo viaje que elegiste en la calculadora.',
  'net.compare.empty':
    'Todavía no hay nada para comparar. Guardá ofertas desde la lista y volvé: acá se ponen lado a lado.',
  'net.compare.loading': 'Trayendo tus guardadas…',
  'net.compare.missing': 'Ninguna de tus guardadas publica un sueldo en pesos.',
  'net.compare.caption': 'Sueldo líquido de las ofertas guardadas',
  'net.compare.offer': 'Oferta',
  'net.compare.skipped': 'Quedaron afuera de la tabla {n} guardadas.',
  'net.openFromJob': 'Ver cuánto te queda',
  'net.fromJob.left': 'Te quedan ≈ {amount} al mes',

  'changelog.title': 'Novedades de JobIt',
  'changelog.lead': 'Lo que cambió en cada versión y dónde probarlo.',
  'changelog.new': 'Nuevo',
  'changelog.internal': 'Interno',
  'deviceSync.hint':
    'Llevá tus datos de la PC al celular con un QR o un código. Sin cuenta y sin correo.',
  'deviceSync.blockedOff':
    'La sincronización está apagada en Privacidad: este navegador no manda ni baja nada.',
  'deviceSync.blockedZdr':
    'El modo privado total tiene la sincronización apagada y bloqueada. Apagalo en Privacidad para vincular dispositivos.',
  'deviceSync.blocked':
    'La privacidad de este navegador no deja sincronizar ahora.',
  'deviceSync.linked.title': 'Este navegador está vinculado',
  'deviceSync.linked.body':
    'Lo que guardás, descartás y postulás viaja cifrado entre tus dispositivos. La clave vive solo en ellos: el servidor guarda un bloque que no puede leer.',
  'deviceSync.linked.dormant':
    'Vinculado, en pausa: la privacidad no deja mandar nada ahora. Al volver a permitirlo sigue solo.',
  'deviceSync.show.title': 'Tengo mis datos en este equipo',
  'deviceSync.show.hint':
    'Mostrá un código y un QR; en el otro dispositivo escaneá el QR o tipeá el código.',
  'deviceSync.show.action': 'Mostrar código y QR',
  'deviceSync.show.another': 'Vincular otro dispositivo',
  'deviceSync.code.label': 'Código',
  'deviceSync.code.expires': 'Vence en {time}',
  'deviceSync.code.qrLabel': 'Código QR para vincular otro dispositivo',
  'deviceSync.code.warning':
    'Sirve una sola vez y vence en 5 minutos. Mostralo con el otro dispositivo en la mano: quien lo vea puede usarlo.',
  'deviceSync.code.cancel': 'Cancelar',
  'deviceSync.enter.title': 'Quiero traer los datos de otro dispositivo',
  'deviceSync.enter.hint':
    'Escaneá el QR con la cámara del celular o tipeá el código de 8 caracteres.',
  'deviceSync.enter.label': 'Código de vinculación',
  'deviceSync.enter.action': 'Vincular',

  'deviceSync.enter.missing':
    'Ingresá el código que muestra el otro dispositivo.',
  'deviceSync.unlink.action': 'Desenlazar este navegador',
  'deviceSync.unlink.hint':
    'Borra la clave de este navegador y la copia cifrada del servidor. Tus datos acá no se tocan.',
  'deviceSync.unlink.hintBlocked':
    'Con la sincronización apagada se borra la clave de este navegador. La copia cifrada del servidor no se toca: sin la clave no se puede leer y vence sola a los 90 días sin uso.',
  'deviceSync.notice.joined':
    'Listo: este navegador quedó vinculado y está trayendo tus datos.',
  'deviceSync.notice.claimed':
    'Listo: otro dispositivo se vinculó y ya comparten datos.',
  'deviceSync.notice.expired': 'El código venció. Generá otro para vincular.',
  'deviceSync.error.format':
    'El código tiene 8 letras y números, por ejemplo ABCD-EFGH.',
  'deviceSync.error.claim':
    'El código no existe, venció o ya se usó. Revisalo o generá otro.',
  'deviceSync.error.network': 'No se pudo conectar. Probá de nuevo.',
  'deviceSync.error.unreadable':
    'Lo que hay en el servidor no se pudo descifrar con la clave de este navegador. No se aplicó nada.',

  'changelog.unseen': 'Hay novedades',
  'changelog.where': 'Dónde probarlo',
  'changelog.try': 'Probar',
  'changelog.search': 'Buscar en las novedades',
  'changelog.type.label': 'Tipo',
  'changelog.type.all': 'Todos los tipos',
  'changelog.type.news': 'Novedades',
  'changelog.type.test': 'Test',
  'changelog.type.applications': 'Postulaciones',
  'changelog.type.analyst': 'Analista',
  'changelog.date.label': 'Fecha',
  'changelog.date.all': 'Todas las fechas',
  'changelog.date.month': 'Este mes',
  'changelog.date.last30': 'Últimos 30 días',
  'changelog.sort.label': 'Orden',
  'changelog.sort.newest': 'Más nuevas primero',
  'changelog.sort.oldest': 'Más viejas primero',
  'changelog.onlyNew': 'Solo nuevas',
  'changelog.count': '{n} novedades',
  'changelog.empty': 'Ninguna novedad con esos filtros.',
  'changelog.clear': 'Limpiar filtros',
  'changelog.agent.title': 'Llevalo a tu agente',
  'changelog.agent.lead':
    'La misma búsqueda de JobIt, adentro de Claude, Cursor o VS Code: por MCP y sin cuenta.',

  'feedback.open': 'Feedback',
  'feedback.title': 'Contanos qué pasa',
  'feedback.lead': 'Tu comentario llega a quien hace JobIt.',
  'feedback.kind.label': 'Tipo',
  'feedback.kind.bug': 'Problema',
  'feedback.kind.idea': 'Idea',
  'feedback.kind.other': 'Otro',
  'feedback.kind.report': 'Contenido',
  'feedback.element.attach': 'Marcar un elemento',
  'feedback.element.attached': 'Elemento marcado',
  'feedback.element.remove': 'Quitar el elemento',
  'feedback.element.hint': 'Tocá el elemento de la página que quieras señalar.',
  'feedback.element.cancel': 'Cancelar',
  'feedback.message.label': 'Comentario',
  'feedback.required': 'Escribí un comentario para enviar.',
  'feedback.messagePlaceholder': 'Describí qué pasó o qué te gustaría cambiar…',
  'feedback.contact.label': 'Contacto (opcional)',
  'feedback.contactPlaceholder':
    'Tu correo o usuario, si querés que te respondamos',
  'feedback.send': 'Enviar',
  'feedback.sending': 'Enviando…',
  'feedback.cancel': 'Cancelar',
  'feedback.close': 'Cerrar',
  'feedback.sent': 'Listo, lo recibimos.',
  'feedback.sentLead':
    'Lo vamos a mirar. Si nos dejaste un contacto y hace falta, te respondemos.',
  'feedback.error': 'No se pudo enviar. Probá de nuevo en un rato.',
  'feedback.export': 'Exportar JSON',
  'feedback.note':
    'Se envía tu comentario y la página donde estabas, tus acciones recientes en la página y una captura de pantalla. Sin seguimiento.',
  'feedback.identify': 'Se enviará como @{handle}.',

  'tabs.label': 'Listas del tablero',

  'tabs.all': 'Ofertas',

  'tabs.services': 'Servicios',

  'tabs.saved': 'Guardadas',

  'tabs.market': 'Mercado',

  'market.rubro.label': 'Rubro',
  'market.rubro.hint':
    'Filtra todo lo de esta pestaña, también las descargas: gráficos, tablas y el mapa.',
  'market.rubro.loading': 'Cargando el mercado de este rubro…',
  'market.rubro.error':
    'No se pudo cargar el mercado de este rubro. Probá de nuevo en un rato.',
  'market.filter.label': 'Filtrar lo que se muestra',
  'market.filter.zonas': 'Filtrar por departamento',
  'market.filter.roles': 'Filtrar por puesto o rubro',
  'market.filter.clear': 'Limpiar',
  'market.salary.median': 'Sueldo mediano',
  'chart.bars': 'Barras',
  'chart.donut': 'Torta',
  'chart.table': 'Tabla',
  'chart.others': 'Otros {n}',
  'chart.total': 'Total',
  'chart.donutLabel': 'Distribución por categoría',
  'chart.name': 'Nombre',
  'chart.part': 'Parte',
  'chart.unit.offers': 'Ofertas',
  'chart.empty': 'No hay datos para mostrar.',
  'market.heat.title': 'Dónde se concentra el trabajo',
  'market.heat.hint':
    'Cuántas ofertas se publican en cada departamento. Mapa esquemático, no oficial: sirve para ubicar, no para medir límites.',
  'market.heat.cell': '{name}: {offers}',
  'market.heat.detail': '{name}: {offers} · {share} del país · puesto {rank}',
  'market.heat.attribution':
    '© colaboradores de OpenStreetMap · geoBoundaries (URY ADM1), ODbL 1.0',
  'market.heat.empty': 'Ningún departamento tiene ofertas con este rubro.',
  'market.heat.less': 'Menos',
  'market.heat.more': 'Más',
  'market.heat.ranked': 'Ranking de departamentos',
  'market.trend.help':
    'Usá las flechas para recorrer los días. Pasá el puntero o tocá para ver un día.',

  /* Emprendedores (?view=business). */
  'business.title': 'Emprendedores',
  'business.lead':
    'Los números que mira un negocio en Uruguay: precios, sueldos, impuestos y cuánto se paga en tu rubro. Sin cuenta.',
  'business.nav': 'Secciones de Emprendedores',
  'business.disclaimer':
    'Información general tomada de fuentes oficiales. No reemplaza a tu contador ni lo que diga BPS o DGI sobre tu caso.',
  'business.group.indicators': 'Indicadores',
  'business.group.market': 'Tu mercado',
  'business.group.advisory': 'Asesoría',
  'business.country': 'Uruguay hoy',
  'business.country.lead':
    'Cuántas empresas hay, cómo viene la economía y cuánta gente trabaja.',
  'business.prices': 'Precios y dólar',
  'business.prices.lead':
    'Cuánto subieron los precios y a cuánto cotizan las monedas y la UI.',
  'business.wages': 'Sueldos y aportes',
  'business.wages.lead':
    'El piso legal para contratar y los aportes jubilatorios.',
  'business.taxes': 'Impuestos',
  'business.taxes.lead':
    'Las tasas generales de IVA e IRAE, y la cuota fija para empresas chicas.',
  'business.mono': 'Monotributo',
  'business.mono.lead':
    'Cuánto se paga por mes y hasta cuánto se puede facturar.',
  'business.meta.from': 'Rige desde el {date}',
  'business.meta.period': 'Dato: {date}',
  'business.meta.verified': 'Verificado el {date}',
  'business.meta.stale': 'Puede haber un valor más nuevo: miralo en la fuente.',
  'business.card.companies': 'Empresas',
  'business.card.companies.hint':
    'Empresas activas según el informe trimestral del INE.',
  'business.card.gdp': 'Producto Interno Bruto (PIB)',
  'business.card.gdp.hint': 'Cuánto creció la economía.',
  'business.card.labour': 'Mercado de trabajo',
  'business.card.labour.hint': 'Total del país, estimación mensual del INE.',
  'business.card.population': 'Población',
  'business.card.population.hint': 'Personas contadas en el último censo.',
  'business.card.inflation': 'Inflación (IPC)',
  'business.card.inflation.hint':
    'Variación del Índice de Precios del Consumo.',
  'business.card.wage': 'Salario mínimo nacional',
  'business.card.wage.hint':
    'Es el piso general. Tu rubro puede tener uno más alto en su Consejo de Salarios.',
  'business.card.wageNext': 'Salario mínimo de 2027',
  'business.card.wageNext.hint':
    'Lo anunció el gobierno el 16 de diciembre de 2026. Todavía no encontramos el decreto publicado.',
  'business.card.contributions': 'BPC y aporte jubilatorio',
  'business.card.contributions.hint':
    'Tasas de Industria y Comercio, sobre el sueldo nominal.',
  'business.card.iva': 'IVA',
  'business.card.iva.hint':
    'La tasa mínima alcanza solo a los bienes y servicios que lista la ley.',
  'business.card.irae': 'IRAE',
  'business.card.irae.hint':
    'Impuesto a la renta de las empresas, sobre la renta neta fiscal.',
  'business.card.literalE': 'IVA mínimo (literal E)',
  'business.card.literalE.hint':
    'Cuota mensual fija para empresas que no pasan el tope de ingresos. La cuota reducida no corre para reinicios ni para todas las formas de empresa.',
  'business.card.monotributoCaps': 'Topes anuales',
  'business.card.monotributoCaps.hint':
    'Pasado el tope, ya no corresponde monotributo.',
  'business.ind.population': 'Habitantes',
  'business.ind.gdpYear': 'Contra el mismo trimestre del año anterior',
  'business.ind.gdpQuarter':
    'Contra el trimestre anterior, sin efecto de estación',
  'business.ind.labourActivity': 'Tasa de actividad',
  'business.ind.labourEmployment': 'Tasa de empleo',
  'business.ind.labourUnemployment': 'Tasa de desempleo',
  'business.ind.labourInformal': 'Trabajan sin registro en la seguridad social',
  'business.ind.companiesActive': 'Empresas activas',
  'business.ind.companiesGrowth': 'Variación en un año',
  'business.ind.companiesBorn': 'Abrieron en el trimestre',
  'business.ind.companiesClosed': 'Cerraron en el trimestre',
  'business.ind.ipcMonth': 'En el mes',
  'business.ind.ipcYear': 'Acumulado del año',
  'business.ind.ipc12': 'Últimos 12 meses',
  'business.ind.wageMonth': 'Por mes',
  'business.ind.wageDay': 'Por jornal',
  'business.ind.wageHour': 'Por hora',
  'business.ind.wageNextJanuary': 'Por mes, desde el 1 de enero',
  'business.ind.wageNextJuly': 'Por mes, desde el 1 de julio',
  'business.ind.bpc': 'BPC (base de cálculo de aportes e IRPF)',
  'business.ind.pensionWorker': 'Jubilatorio, a cargo de quien trabaja',
  'business.ind.pensionEmployer': 'Jubilatorio, a cargo de la empresa',
  'business.ind.ivaBasic': 'Tasa básica',
  'business.ind.ivaMinimum': 'Tasa mínima',
  'business.ind.irae': 'Tasa',
  'business.ind.literalE': 'Cuota mensual',
  'business.ind.literalEFirst': 'Primeros 12 meses (25 %)',
  'business.ind.literalESecond': 'Segundos 12 meses (50 %)',
  'business.ind.literalEInvoice':
    'Si facturás solo con e-factura: máximo sobre los ingresos del mes',
  'business.ind.literalECap': 'Tope de ingresos por año',
  'business.ind.monotributoSolo': 'Ingresos, empresa unipersonal',
  'business.ind.monotributoPartners': 'Ingresos, sociedad de hecho',
  'business.ind.monotributoAssets': 'Activos',
  'business.sectors.title': 'Datos por sector',
  'business.sectors.hint':
    'Comercio, construcción, gastronomía, tecnología y más: cuántas empresas hay, cómo cambió y qué actividades tiene cada uno.',
  'business.sectors.link': 'Elegir un sector',
  'business.rates.title': 'Tipo de cambio',
  'business.rates.hint':
    'Pesos uruguayos por unidad, según el Banco Central. Es la referencia oficial, no el precio de una casa de cambio.',
  'business.rates.loading': 'Cargando las cotizaciones…',
  'business.rates.error':
    'El Banco Central no respondió. Probá de nuevo o miralo en su página.',
  'business.rate.USD': 'Dólar',
  'business.rate.EUR': 'Euro',
  'business.rate.BRL': 'Real',
  'business.rate.ARS': 'Peso argentino',
  'business.rate.UI': 'Unidad Indexada (UI)',
  'business.irpf': 'IRPF',
  'business.irpf.lead':
    'Cuánto se le retiene por mes a quien tenés en planilla.',
  'business.irpf.title': 'IRPF de quien trabaja en relación de dependencia',
  'business.irpf.hint':
    'Escala mensual: cada tasa se aplica solo a la parte del sueldo que cae en su franja, y después se restan las deducciones.',
  'business.irpf.band': 'Franja mensual',
  'business.irpf.rate': 'Tasa',
  'business.irpf.upTo': 'Hasta {to}',
  'business.irpf.between': '{from} a {to}',
  'business.irpf.above': 'Más de {from}',
  'business.irpf.calc': 'Calcular un sueldo líquido',
  'business.pay.title': 'Cuánto se paga por mes',
  'business.pay.hint':
    'Empresa unipersonal sin empleados, régimen general, empezada desde 2021. Los primeros dos años se paga menos.',
  'business.pay.cover': 'Cobertura de salud',
  'business.pay.first': 'Meses 1 a 12',
  'business.pay.second': 'Meses 13 a 24',
  'business.pay.third': 'Desde el mes 25',
  'business.cover.none': 'Sin Fonasa',
  'business.cover.alone': 'Fonasa, sin cónyuge ni hijos',
  'business.cover.aloneChildren': 'Fonasa, con hijos',
  'business.cover.couple': 'Fonasa, con cónyuge',
  'business.cover.coupleChildren': 'Fonasa, con cónyuge e hijos',
  'business.pending.title': 'Pendiente de verificar',
  'business.pending.hint':
    'Todavía no lo confirmamos contra la fuente oficial, así que no ponemos un número.',
  'business.pending.employerRest':
    'Fonasa, FRL y Fondo de Garantía a cargo de la empresa',
  'business.pending.monotributoPartnerPayments':
    'Aportes de monotributo para sociedades de hecho',
  'business.market': 'Rubro y zona',
  'business.market.lead':
    'Cuánto se ofrece y cuánta gente se busca, según las ofertas publicadas hoy.',
  'business.market.department': 'Departamento',
  'business.market.allCategories': 'Todos los rubros',
  'business.market.country': 'Todo el país',
  'business.market.empty': 'No hay ofertas con ese cruce',
  'business.market.emptyHint':
    'Probá con otro departamento o con todos los rubros.',
  'business.market.fig.offers': 'Ofertas publicadas',
  'business.market.fig.fresh': '{n} en 30 días',
  'business.market.fig.band': 'La mitad, de {min} a {max}',
  'business.market.fig.noSalary': 'Muy pocos sueldos publicados',
  'business.market.fig.publish': 'Dicen el sueldo',
  'business.market.fig.entry': 'No piden experiencia',
  'business.market.fig.of': '{n} de {total}',
  'business.market.chart': 'Contra quién competís por gente',
  'business.market.cut.pay': 'Sueldo por puesto',
  'business.market.cut.roles': 'Puestos',
  'business.market.cut.departments': 'Departamentos',
  'business.market.cut.categories': 'Rubros',
  'business.market.payHint':
    'Sueldo mediano que publican las ofertas de cada puesto, si hay al menos cinco. Tocá uno para verlas.',
  'business.market.countHint':
    'Cantidad de ofertas publicadas. Tocá una fila para verlas.',
  'business.market.payNote': '{median} · {n} ofertas',
  'business.market.noPay':
    'Ningún puesto tiene cinco sueldos publicados con este cruce.',
  'business.market.source':
    'Sale de las ofertas que reúne JobIt, las mismas de Mercado. No es una encuesta de sueldos.',
  'business.advisory': 'Asesoría con IA',
  'business.advisory.lead':
    'Preguntas sobre tu negocio, respondidas con estos mismos números.',
  'business.advisory.soon': 'En preparación',
  'business.advisory.soonHint':
    'Todavía no funciona y no se cobra nada. La idea es que sea un servicio pago; el precio no está definido.',
  'business.advisory.what': 'Qué haría',
  'business.advisory.whatHint':
    'Contestar con los indicadores y el mercado de esta sección, citando la fuente de cada número. No reemplazaría a un contador.',
  'business.advisory.data': 'Qué guardaría',
  'business.advisory.dataHint':
    'La propuesta: el plan y cuántas consultas se usaron por día, nunca la pregunta ni la respuesta. Hoy no pedimos ni guardamos nada.',

  'tabs.savedGroup': 'Guardadas y seguimiento',

  /* Perfil: foto y fuentes propias del tablero. */
  'profile.photo.title': 'Foto',
  'profile.photo.pick': 'Elegir una foto',
  'profile.photo.preview': 'Vista previa de la foto',
  'profile.photo.zoom': 'Acercar',
  'profile.photo.moveX': 'Mover a los costados',
  'profile.photo.moveY': 'Mover arriba y abajo',
  'profile.photo.use': 'Usar esta foto',
  'profile.photo.change': 'Cambiar foto',
  'profile.photo.upload': 'Subir foto',
  'profile.photo.remove': 'Quitar',
  'profile.photo.alt': 'Tu foto',
  'profile.photo.note':
    'La recortás y se achica acá mismo. La original no se guarda y nada se sube.',
  'profile.photo.errorType': 'Usá una foto JPG, PNG o WebP.',
  'profile.photo.errorSize': 'Esa foto pesa demasiado. Probá con otra.',
  'profile.photo.errorOpen': 'No pude abrir esa foto. Probá con otra.',
  'profile.photo.errorProcess': 'No pude procesar la foto en este navegador.',

  'profile.sources.title': 'Fuentes propias',
  'profile.sources.hintBefore':
    'Para quien pueda publicar un feed propio: una URL que devuelva JSON con un array de ofertas, o un objeto con',
  'profile.sources.hintAfter':
    '. Se lee desde tu navegador, así que tiene que estar servida por https y con CORS abierto. No pasa por la API de JobIt.',
  'profile.sources.use': 'Usar {label}',
  'profile.sources.remove': 'Quitar {label}',
  'profile.sources.loading': 'Leyendo…',
  'profile.sources.count': '{n} ofertas',
  'profile.sources.error.url': 'La dirección tiene que empezar con https://',
  'profile.sources.error.http': 'Respondió {status}',
  'profile.sources.error.shape':
    'Esperaba un array de ofertas o un objeto con "jobs"',
  'profile.sources.error.empty': 'Ninguna entrada tenía title y apply_url',
  'profile.sources.error.timeout': 'Tardó demasiado en responder',
  'profile.sources.error.network':
    'No se pudo leer. ¿Está publicada con CORS abierto?',
  'profile.sources.full': 'Llegaste al máximo de {max} fuentes propias.',
  'profile.sources.urlLabel': 'URL del feed',
  'profile.sources.urlPlaceholder': 'https://mi-servidor/jobs.json',
  'profile.sources.nameLabel': 'Nombre de la fuente',
  'profile.sources.namePlaceholder': 'Nombre (opcional)',
  'profile.sources.add': 'Agregar',
  'profile.sources.formatToggle': 'Ver el formato esperado',
  'profile.sources.formatOnly': 'Solo',
  'profile.sources.formatAnd': 'y',
  'profile.sources.formatRequired':
    'son obligatorios. El resto sigue los mismos valores que la API:',
  'profile.sources.formatCategory': 'como slug de rubro,',
  'profile.sources.formatLevel': 'entry/mid/senior,',
  'profile.sources.formatRemote': 'remote/hybrid,',
  'profile.sources.formatJobType': 'full_time/part_time/internship.',

  'apiSource.title': 'Fuentes por API',
  'apiSource.hint':
    'Con la clave de una fuente, sus ofertas entran en tu tablero como las demás. La clave queda en este navegador: no viaja por la cuenta ni se guarda en el servidor.',
  'apiSource.getKey': 'Sacar clave',
  'apiSource.enable': 'Usar {name}',
  'apiSource.keyLabel': 'Clave de {name}',
  'apiSource.keyPlaceholder': 'Pegá tu clave',
  'apiSource.loading': 'Leyendo…',
  'apiSource.count': '{n} ofertas',
  'apiSource.private':
    'La clave queda en este navegador. Las fuentes que no se pueden consultar directo pasan por el reenvío de JobIt, que no la guarda ni registra la consulta.',
  'apiSource.countryNote':
    'Mostrando las fuentes para {country}. Las fuentes exclusivas de Uruguay no aparecen cuando el país activo es otro.',
  'apiSource.treg.ownKey': 'Usás tu propia clave: no gasta el cupo compartido.',
  'apiSource.treg.quota':
    'Clave compartida: quedan {remaining} de {limit} búsquedas hoy.',
  'apiSource.treg.premium':
    'Premium: {limit} búsquedas por día con la clave compartida.',
  'apiSource.treg.premiumHint': 'Con Premium tenés más búsquedas por día.',
  'apiSource.treg.sharedSignedOut':
    'Iniciá sesión para usar la clave compartida de JobIt, o agregá tu propia clave.',
  'apiSource.error.sinClave': 'Falta la clave',
  'apiSource.error.sinClaveCuenta': 'Iniciá sesión o agregá tu propia clave',
  'apiSource.error.claveInvalida': 'La clave no sirve o venció',
  'apiSource.error.sinCupo': 'Tu clave no tiene saldo',
  'apiSource.error.sinCupoDiario':
    'Se terminó tu cupo de hoy. Agregá tu clave o pasate a Premium.',
  'apiSource.error.sinRespuesta': 'No respondió',
  'apiSource.error.sinOfertas': 'No devolvió ofertas',
  'apiSource.error.formatoRaro': 'La respuesta no se entendió',
  'tabs.tracking': 'Seguimiento',

  'tabs.chips.all': 'Todos',

  'filters.open': 'Abrir filtros',
  'filters.openActive': 'Abrir filtros ({n} activos)',
  'filters.more': 'Más filtros',
  'filters.moreActive': 'Más filtros ({n} activos)',
  'filters.category': 'Rubro',

  'filters.categoryAll': 'Todos los rubros',

  'filters.department': 'Departamento',

  'filters.departmentAll': 'Todo el país',

  'filters.company': 'Empresa',

  'filters.companyAll': 'Todas las empresas',

  'filters.jobType': 'Jornada',

  'filters.jobTypeAll': 'Cualquier jornada',

  'filters.level': 'Nivel',

  'filters.levelAll': 'Cualquier nivel',

  'filters.mode': 'Modalidad',

  'filters.modeAll': 'Cualquier modalidad',

  'filters.days': 'Publicadas',

  'filters.daysAll': 'Cualquier fecha',

  'filters.days3': 'Últimos 3 días',

  'filters.days7': 'Últimos 7 días',

  'filters.days14': 'Últimos 14 días',

  'filters.days30': 'Últimos 30 días',

  'filters.state': 'Estado',

  'filters.similar': 'Solo similares',

  'filters.noExperience': 'Sin experiencia',

  'filters.myCompanies': 'De mi experiencia',

  'filters.reviewDiscarded': 'Ver las que descartaste ({n})',

  'filters.backToOffers': 'Volver a las ofertas',

  'filters.clear': 'Limpiar filtros',

  'filters.removeToken': 'Quitar {label}',
  'filters.sheetTitle': 'Filtros',
  'filters.sheetClose': 'Cerrar filtros',
  'filters.showAll': 'Ver ofertas',
  'filters.showResults': 'Ver {label}',

  'search.label': 'Buscar ofertas',

  'search.placeholder':
    'Buscar por puesto, empresa, ciudad o palabra de la descripción',

  'search.placeholderShort': 'Puesto o empresa',
  'search.clear': 'Limpiar búsqueda',

  'search.shortcuts': 'Atajos del buscador',

  'search.helpLead':
    'Escribilos en el buscador; el texto suelto sigue buscando como siempre. Podés mezclar varios, por ejemplo',

  'search.close': 'Cerrar',

  'search.short.mention': 'Las ofertas de esa empresa.',

  'search.short.title': 'Solo el título del puesto.',

  'search.short.location': 'Ciudad o departamento.',

  'search.short.category': 'El rubro.',

  'search.short.level': 'Junior, semi o senior.',

  'search.short.mode': 'Presencial, remoto o híbrido.',

  'search.short.jobType': 'Completa, medio horario o pasantía.',

  'search.short.salary': 'Desde ese sueldo.',

  'search.short.noExperience': 'Que no pidan experiencia.',

  'search.short.days': 'Publicadas en los últimos N días.',

  /* Paleta Ctrl+K: comandos y búsqueda semántica. */
  'command.open': 'Abrir búsqueda y comandos',
  'command.trigger': 'Buscar',
  'command.kbd': 'Ctrl K',
  'command.kbd.esc': 'Esc',
  'command.title': 'Buscar ofertas o ir a…',
  'command.inputLabel': 'Buscar ofertas o comandos',
  'command.placeholder': 'Buscá ofertas por significado o escribí un comando',
  'command.results': 'Resultados y comandos',
  'command.close': 'Cerrar',
  'command.back': 'Volver a la búsqueda',
  'command.premium': 'Premium',
  'command.group.views': 'Ir a',
  'command.group.actions': 'Acciones',
  'command.group.settings': 'Configuración',
  'command.group.offers': 'Ofertas',
  'command.empty': 'No hay comandos para eso.',
  'command.minChars':
    'Escribí al menos 2 letras para buscar ofertas por significado.',
  'command.search.loading': 'Buscando ofertas por significado…',
  'command.search.empty': 'No encontramos ofertas para eso.',
  'command.search.unavailable':
    'La búsqueda semántica no está disponible en este momento. Los comandos siguen funcionando.',
  'command.search.error': 'No se pudo buscar. Probá de nuevo.',
  'command.search.viewAll': 'Ver todos los resultados',
  'command.search.count': '{n} ofertas',
  'command.hint.navigate': 'Navegar',
  'command.hint.select': 'Elegir',
  'command.hint.close': 'Cerrar',
  'command.view.offers': 'Ofertas',
  'command.view.saved': 'Guardadas',
  'command.view.tracking': 'Seguimiento',
  'command.view.applications': 'Mis postulaciones',
  'command.view.services': 'Servicios',
  'command.view.market': 'Mercado',
  'command.view.business': 'Emprendedores',
  'command.view.news': 'Novedades',
  'command.view.analyst': 'Analista de mercado',
  'command.view.test': 'Test de autoconocimiento',
  'command.view.salary': 'Calculadora de sueldo',
  'command.view.help': 'Ayuda',
  'command.view.changelog': 'Novedades de JobIt',
  'command.action.ether': 'Preguntale a Ether',
  'command.action.etherHint': 'Asistente con plan premium',
  'command.action.replayOnboarding': 'Volver a ver el onboarding',
  'command.action.replayOnboardingHint':
    'Repetir las preguntas sin borrar tus datos',
  'command.settings.profile': 'Perfil y datos básicos',
  'command.settings.cv': 'Tu CV',
  'command.settings.search': 'Preferencias de búsqueda',
  'command.settings.sources': 'Fuentes de ofertas',
  'command.settings.self': 'Autoconocimiento',
  'command.settings.account': 'Cuenta y sincronización',
  'command.settings.devices': 'Dispositivos',
  'command.settings.privacy': 'Privacidad y borrado',
  'command.settings.ai': 'Claves de IA',
  'command.settings.appearance': 'Apariencia',
  'command.settings.language': 'Idioma',
  'command.settings.accessibility': 'Accesibilidad',

  /* Ether en la paleta: chat efímero y aviso de proveedor externo. */
  'ether.chat.title': 'Ether',
  'ether.chat.subtitle': 'Asistente de JobIt',
  'ether.chat.intro':
    'Preguntame lo que quieras sobre búsqueda laboral, CV, entrevistas o cómo usar JobIt.',
  'ether.chat.messages': 'Conversación con Ether',
  'ether.chat.youLabel': 'Tu mensaje',
  'ether.chat.etherLabel': 'Respuesta de Ether',
  'ether.chat.loadingStatus': 'Consultando el estado de Ether…',
  'ether.chat.statusError': 'No se pudo consultar el estado de Ether.',
  'ether.chat.needSignIn':
    'Entrá a tu cuenta para usar Ether. El asistente está incluido en el plan premium.',
  'ether.chat.needPremium':
    'Ether es un asistente para cuentas con plan premium. Podés seguir usando la búsqueda semántica y los comandos de la paleta.',
  'ether.chat.unavailable':
    'Ether no está disponible en este momento. Probá más tarde.',
  'ether.chat.retry': 'Reintentar',
  'ether.chat.limitReached':
    'Llegaste al tope diario de Ether ({limit} preguntas). Probá mañana.',
  'ether.chat.limitInline': 'Llegaste al tope diario. Esto se reinicia mañana.',
  'ether.chat.remaining': 'Te quedan {remaining} de {limit} preguntas hoy',
  'ether.chat.consentTitle': 'Antes de preguntar',
  'ether.chat.consent':
    'Anthropic procesa tu mensaje para generar la respuesta. No se guarda ni se suma a tus datos; no escribas datos sensibles.',
  'ether.chat.accept': 'Entiendo que Anthropic procesa mi mensaje.',
  'ether.chat.providerNote':
    'Anthropic procesa tu mensaje. No se guarda la conversación.',
  'ether.chat.placeholder':
    'Preguntale a Ether sobre búsqueda, CV o entrevistas…',
  'ether.chat.send': 'Enviar',
  'ether.chat.sending': 'Ether está pensando…',
  'ether.chat.keyHint': 'Enter envía · Shift+Enter hace una línea nueva',
  'ether.chat.new': 'Nueva conversación',
  'ether.chat.error.signedOut':
    'Tu sesión no está activa. Volvé a entrar para usar Ether.',
  'ether.chat.error.premium': 'Ether requiere un plan premium vigente.',
  'ether.chat.error.limit': 'Llegaste al tope diario de Ether. Probá mañana.',
  'ether.chat.error.invalid':
    'El mensaje tiene que tener entre 1 y 1000 letras.',
  'ether.chat.error.unavailable': 'Ether no está disponible en este momento.',
  'ether.chat.error.provider':
    'El proveedor de Ether no respondió. Probá de nuevo en un rato.',
  'ether.chat.error.timeout':
    'Ether tardó demasiado en responder. Probá de nuevo.',
  'ether.chat.error.generic':
    'No se pudo obtener la respuesta. Probá de nuevo.',

  'board.count.showing': 'mostrando {n}',

  'board.count.discarded': '{n} descartadas',

  'board.count.match': 'ordenadas para vos',

  'board.count.closing': 'las que cierran primero',

  'board.hint.state':
    'Llamados públicos de Uruguay Concursa, ordenados por el que cierra primero.',

  'board.hint.tracking':
    'Las que ya mandaste, con el estado de cada una. Tocá una para ver la oferta.',

  'board.hint.saved':
    'Las que marcaste para pensar. Cuando te postulás pasan solas a Seguimiento.',

  'board.compare.start': 'Comparar',
  'board.compare.pick': 'Elegir',
  'board.compare.region': 'Comparar guardadas',
  'board.compare.hint':
    'Elegí de 2 a {n} guardadas para compararlas lado a lado.',
  'board.compare.limit':
    'Llegaste al máximo de {n} ofertas para comparar. Quitá una para elegir otra.',
  'board.compare.cancel': 'Cancelar',
  'board.compare.action': 'Comparar ({n})',

  'board.discarded.one': 'Estás viendo la oferta que descartaste.',

  'board.discarded.other': 'Estás viendo las {n} ofertas que descartaste.',

  'board.discarded.hint':
    'Tocá el ícono de deshacer en cualquiera para devolverla a la lista.',

  'board.discarded.back': 'Volver',

  'board.feed': 'De tus fuentes',

  'board.more': 'Ver más ofertas',

  'board.loadingMore': 'Cargando más ofertas…',

  'board.prep.title': 'Prepará tu entrevista de {label}',

  'board.prep.link': 'Ver la guía completa de {label}',

  'board.resources.title': 'Recursos para practicar en {label}',

  'board.resources.link': 'Ver la página de recursos de {label}',

  'states.loading': 'Cargando ofertas',

  'states.empty.saved.title': 'Todavía no guardaste ninguna oferta',

  'states.empty.saved.hint':
    'Usá el marcador en cada oferta para armar tu lista.',

  'states.empty.state.title': 'No hay llamados del Estado para estos filtros',

  'states.empty.state.hidden':
    'Puede ser por los rubros o las zonas que ocultaste en Preferencias.',

  'states.empty.state.hint':
    'Uruguay Concursa publica por tandas: probá sin filtros o volvé en unos días.',

  'states.empty.similar.title': 'Ninguna oferta coincide con tus preferencias',

  'states.empty.similar.hint':
    'Ajustá las preferencias en el encabezado o apagá “Solo similares”.',

  'states.empty.title': 'No hay ofertas para estos filtros',

  'states.empty.hidden.one':
    'Ojo que tenés 1 rubro o zona oculta en Preferencias.',

  'states.empty.hidden.other':
    'Ojo que tenés {n} rubros o zonas ocultas en Preferencias.',

  'states.empty.hint': 'Probá ampliar la búsqueda o quitar filtros.',

  'states.error.title': 'No se pudieron cargar las ofertas',

  'states.error.market': 'No se pudieron cargar las estadísticas del mercado',

  'states.error.retry': 'Reintentar',

  'states.error.unknown': 'Error desconocido',

  'list.backToTop': 'Volver arriba',

  'card.match': 'Para vos',

  'card.save': 'Guardar oferta',

  'card.unsave': 'Quitar de guardadas',

  'card.dismiss': 'Ocultar oferta',

  'card.restore': 'Restaurar oferta',

  'card.describe': 'Ver descripción y tips',

  'card.worked': 'Ya trabajaste acá',

  'card.tracking': 'En seguimiento',

  'card.compose': 'Armar mensaje',

  'card.apply': 'Postularme',

  'card.viewPost': 'Ver el aviso',
  'card.featuredHint':
    'Esta oferta aparece primero porque está destacada. Dentro de cada grupo, el orden es el de siempre.',

  'card.emailFromSite':
    'Correo de la empresa · {email} (encontrado en su sitio)',

  'card.emailFromSiteDomain':
    'Correo de la empresa · {email} (encontrado en su sitio · {detail})',

  'card.emailFromOffer':
    'Correo de la empresa · {email} (encontrado en el aviso)',

  'card.emailLine': 'Correo de la empresa · {email}',

  'card.companyQuestionsOne': 'Esta empresa pide 1 pregunta',

  'card.companyQuestionsMany': 'Esta empresa pide {count} preguntas',

  'card.asked': '¿Te postulaste finalmente?',

  'card.askedYes': 'Sí, seguir esta',

  'card.askedNo': 'Todavía no',

  'card.chip.filter': 'Ver ofertas así',

  'card.chip.prefer': 'Priorizar este tag',

  'card.chip.unprefer': 'Quitar de prioridades',

  'card.education.meets': 'Cumplís con el nivel educativo pedido',

  'card.education.missing':
    'Pide más nivel educativo del que cargaste en tu perfil',

  'card.noExperience': 'Sin experiencia',

  'employer.offersOne': '1 oferta publicada',
  'employer.offersMany': '{count} ofertas publicadas',
  'employer.loading': 'Cargando…',
  'employer.close': 'Cerrar',
  'employer.salaryTitle': 'Sueldo publicado',
  'employer.median': 'mediana',
  'employer.salaryRange': '{min} a {max}',
  'employer.noticeOne': '1 aviso',
  'employer.notices': '{count} avisos',
  'employer.rolesTitle': 'Puestos más pedidos',
  'employer.categoriesTitle': 'Rubros',
  'employer.note':
    'Es lo que JobIt ve en sus ofertas; no hay dato de empleados ni de la empresa por fuera del tablero.',
  'employer.publicPage': 'Página pública de la empresa',
  'employer.searching': 'Buscando las ofertas de esta empresa…',
  'employer.worked': 'Ya trabajé acá',
  'employer.workedAsk': '¿Trabajaste acá?',
  'employer.onlyOffers': 'Ver solo sus ofertas',

  'tracking.empty.title': 'Todavía no seguís ninguna postulación',

  'tracking.empty.hint':
    'Cuando le des a “Postularme” te pregunto si finalmente mandaste el CV, y la oferta aparece acá.',

  'tracking.empty.savedStrong': 'Guardadas',

  'tracking.empty.savedRest': ' son las que estás pensando;',

  'tracking.empty.trackingStrong': 'Seguimiento',

  'tracking.empty.trackingRest':
    ' son las que ya mandaste, con el estado de cada una. Una oferta pasa sola de una lista a la otra cuando te postulás.',

  'tracking.appliedOn': 'postulado el {date}',

  'tracking.gone':
    'El aviso ya no está publicado. Queda acá lo que guardamos cuando te postulaste.',

  'tracking.open': 'Ver la oferta completa',

  'tracking.apply': 'Abrir el aviso',

  'tracking.remove': 'Quitar del seguimiento',

  'tracking.notes': 'Notas y entrevistas',

  'tracking.practice': 'Practicar',

  'tracking.confirm':
    'Con la postulación se borran sus {n} notas y entrevistas, y no hay copia. ¿Quitarla?',
  'applications.title': 'Mis postulaciones',
  'applications.lead':
    'Las que mandaste desde JobIt con preguntas. Lo que escribiste está cifrado en el servidor y se borra solo.',
  'applications.empty':
    'Todavía no te postulaste a ninguna oferta con preguntas.',
  'applications.loading': 'Cargando…',
  'applications.error': 'No se pudieron cargar tus postulaciones.',
  'applications.login': 'Entrá a tu cuenta para ver tus postulaciones.',
  'applications.sentOn': 'Enviada el {day}',
  'applications.open':
    'Se conserva mientras la oferta esté abierta y 30 días después de que cierre.',
  'applications.until': 'Se borra después del {day}.',
  'applications.kept': 'Conversación guardada por las dos partes.',
  'applications.withdraw': 'Retirar',
  'applications.withdrawSure': 'Confirmar: se borra del servidor',
  'applications.notices': 'Avisos',
  'applications.discarded':
    'La empresa descartó tu postulación a "{title}". Se borró del servidor.',
  'applications.dismiss': 'Entendido',
  'applications.link': 'Mis postulaciones con preguntas',
  'applications.exportMd': 'Descargar Markdown',
  'applications.printPdf': 'Imprimir / guardar PDF',
  'applications.exportError': 'No se pudo preparar la exportación.',
  'applications.conversation': 'Conversación',
  'applications.state': 'Estado',
  'applications.localTitle': 'Tu copia en este dispositivo',
  'applications.localHint':
    'Una copia cifrada de tus respuestas, solo en este navegador. La abre la frase que elegiste al guardarla; JobIt no la guarda.',
  'applications.localPassphrase': 'Frase de tu copia',
  'applications.localPassphraseRequired':
    'Escribí la frase para abrir tu copia local.',
  'applications.localOpen': 'Abrir la copia',
  'applications.localEmpty':
    'Todavía no guardaste ninguna copia en este dispositivo.',
  'applications.localWrong':
    'La frase no abre la copia guardada. No se tocó nada.',
  'applications.localUnavailable':
    'Este navegador no tiene cifrado disponible (WebCrypto).',
  'conversation.title': 'Conversación',
  'conversation.loading': 'Cargando la conversación…',
  'conversation.error': 'No se pudo cargar la conversación.',
  'conversation.empty': 'Todavía no hay mensajes en esta conversación.',
  'conversation.you': 'Vos',
  'conversation.other': 'La otra parte',
  'conversation.placeholder': 'Escribí un mensaje…',
  'conversation.send': 'Enviar',
  'conversation.propose': 'Proponer conservar la conversación',
  'conversation.accept': 'Aceptar conservar la conversación',
  'conversation.decline': 'Rechazar la propuesta',
  'conversation.retract': 'Retirar mi propuesta',
  'conversation.cut': 'Cortar y borrar la conversación',
  'conversation.cutSure': 'Confirmar: se borran los mensajes',
  'conversation.waiting':
    'Propusiste conservarla y estás esperando que la otra parte acepte.',
  'conversation.proposed': 'La otra parte propuso conservarla.',
  'conversation.keptNote':
    'Las dos partes aceptaron conservarla: sobrevive a la purga de los 30 días.',
  'conversation.blocked':
    'Esta conversación está bloqueada y no recibe mensajes.',

  'followup.calendar.connectGoogle': 'Conectar Google',
  'followup.calendar.connectOutlook': 'Conectar Outlook',
  'followup.calendar.disconnect': 'Desconectar',
  'followup.calendar.connected': 'Conectado con {provider}',
  'followup.calendar.addDirect': 'Crear en {provider}',
  'followup.calendar.created': 'Se creó en tu calendario.',
  'followup.calendar.expired': 'La conexión venció: conectá de nuevo.',
  'followup.calendar.forbidden':
    'El calendario rechazó la creación, sin permiso para ese evento.',
  'followup.calendar.network': 'No se pudo hablar con el calendario.',
  'followup.calendar.error': 'No se pudo crear el evento.',
  'followup.interview.edit': 'Editar la entrevista',
  'followup.interview.delete': 'Borrar la entrevista',
  'followup.interview.editTitle': 'Editar entrevista',
  'followup.interview.newTitle': 'Nueva entrevista',
  'followup.interview.add': 'Agendar entrevista',
  'followup.interview.dateLabel': 'Día',
  'followup.interview.timeLabel': 'Hora',
  'followup.interview.placeLabel': 'Lugar',
  'followup.interview.placeHelp':
    'Dirección o sala. Si es a distancia, dejalo vacío.',
  'followup.interview.linkLabel': 'Enlace de la videollamada',
  'followup.interview.linkPlaceholder': 'https://',
  'followup.interview.linkHelp':
    'Meet, Zoom, Teams. Si es presencial, dejalo vacío.',
  'followup.interview.contactLabel': 'Con quién',
  'followup.interview.contactHelp':
    'El nombre y el cargo de quien te entrevista, para tenerlo a mano.',
  'followup.interview.pickDate': 'Elegí el día.',
  'followup.interview.pickTime': 'Elegí la hora.',
  'followup.interview.invalidLink': 'El enlace tiene que empezar con https://.',
  'followup.interview.invalidValue': 'No es un valor válido.',
  'followup.interview.field.date': 'el día',
  'followup.interview.field.time': 'la hora',
  'followup.interview.field.link': 'el enlace',
  'followup.interview.and': 'y',
  'followup.interview.missing': 'Falta {fields}.',
  'followup.interview.invalid': 'No cierra {fields}.',
  'followup.interview.goTo': 'Ir a {field}',
  'followup.interview.save': 'Guardar entrevista',
  'followup.interview.joinCall': 'Entrar a la videollamada',
  'followup.interview.addCalendar': 'Agregar al calendario',
  'followup.interview.downloaded':
    'Se bajó el archivo. Abrilo y se suma a tu calendario.',
  'followup.interview.icsHelp':
    'Baja un archivo .ics, con un aviso el día anterior.',
  'followup.interview.deleteQuestion':
    '¿Borrar esta entrevista? No se puede deshacer.',
  'followup.interview.empty':
    'Sin entrevistas todavía. Cuando te llamen, anotá el día y la hora acá y llevala a tu calendario con un aviso el día anterior.',

  'followup.notes.emptyError': 'Escribí algo antes de guardar.',
  'followup.notes.save': 'Guardar nota',
  'followup.notes.label': 'Nueva nota',
  'followup.notes.help': 'Qué preguntaron, con quién hablaste, próximos pasos.',
  'followup.notes.empty':
    'Todavía no anotaste nada de esta postulación. Lo que escribas queda acá, para repasarlo antes de la próxima entrevista.',
  'followup.notes.saveEdit': 'Guardar cambios',
  'followup.notes.editLabel': 'Editar nota',
  'followup.notes.editAria': 'Editar la nota',
  'followup.notes.deleteAria': 'Borrar la nota',
  'followup.notes.edited': '· editada el {date}',
  'followup.notes.deleteQuestion': '¿Borrar esta nota? No se puede deshacer.',

  'followup.mail.tab': 'Respuestas',
  'followup.mail.title': 'Pegar una respuesta',
  'followup.mail.hint':
    'Pegá el texto completo del correo. El análisis es local, en tu navegador, sin IA generativa: revisá el resumen antes de guardar.',
  'followup.mail.pasteLabel': 'Texto del correo',
  'followup.mail.analyze': 'Analizar',
  'followup.mail.kind.rejection': 'Parece un rechazo',
  'followup.mail.kind.interview': 'Parece una invitación a una entrevista',
  'followup.mail.kind.other': 'Sin clasificar',
  'followup.mail.summaryLabel': 'Resumen (lo podés editar)',

  'followup.mail.summaryMissing':
    'Escribí un resumen para guardar la respuesta.',
  'followup.mail.suggested': 'Fecha sugerida: {when}',
  'followup.mail.save': 'Guardar respuesta',
  'followup.mail.createInterview': 'Crear entrevista con esta fecha',
  'followup.mail.noteOnApplication': 'Anotar como nota de la postulación',
  'followup.mail.empty':
    'Todavía no pegaste ninguna respuesta de esta postulación.',
  'followup.mail.delete': 'Borrar esta respuesta',
  'followup.mail.deleteQuestion':
    '¿Borrar esta respuesta? No se puede deshacer.',

  'confirm.yes': 'Sí, borrar',

  'confirm.cancel': 'Cancelar',

  'status.applied': 'Postulado',

  'status.interview': 'En proceso',

  'status.closed': 'Cerrada',

  'share.open': 'Compartir…',

  'share.link': 'Copiar enlace',

  'share.whatsapp': 'Mandar por WhatsApp',

  'share.embed': 'Copiar código para embeber',

  'share.linkCopied': 'Enlace copiado',

  'share.embedCopied': 'Código copiado',

  'share.failed': 'No se pudo copiar',

  'dates.today': 'hoy',

  'dates.yesterday': 'ayer',

  'dates.daysAgo': 'hace {n} días',

  'dates.weekAgo': 'hace 1 semana',

  'dates.weeksAgo': 'hace {n} semanas',

  'dates.monthAgo': 'hace 1 mes',

  'dates.monthsAgo': 'hace {n} meses',

  'dates.closed': 'cerrada',

  'dates.closesToday': 'cierra hoy',

  'dates.closesTomorrow': 'cierra mañana',

  'dates.closesInDays': 'cierra en {n} días',

  'dates.closesOn': 'cierra {date}',

  'dates.opensOn': 'Abre el {date}',

  'salary.range': '{symbol} {min} a {max}',

  'dates.offers.one': '1 oferta',

  'dates.offers.other': '{n} ofertas',

  'dates.years.one': '1 año',

  'dates.years.other': '{n} años',

  'reason.category': 'Es de {category}, tu rubro',

  'reason.department': 'Es en {department}, tu zona',

  'reason.mode': 'Es {mode}, como preferís',

  'reason.levelWanted': 'Es nivel {level}, el que buscás',

  'reason.jobType': 'Es la jornada que preferís',

  'reason.noExperience': 'No pide experiencia previa',

  'reason.experience': 'Pide {asks} y tenés {have}',

  'reason.experienceNone': 'Pide {asks} y tenés ninguno',

  'reason.levelFit': 'Es nivel {level}, acorde a tus años',

  'reason.levelFar': 'Es nivel {level} y queda lejos de tus años',

  'reason.education': 'Pide {asks} y tenés {yours}',

  'reason.educationShort': 'Pide {asks} y cargaste {yours}',

  'reason.skill.cv': 'Pide {skill}, que está en tu CV',

  'reason.skill.manual': 'Pide {skill}, que sumaste a tu perfil',

  'reason.skillMissing': 'Pide {skill} y no lo tenés cargado',

  'offer.close': 'Cerrar',

  'offer.description': 'Descripción',

  'offer.requirements': 'Requisitos',

  'offer.noDescription':
    'Esta oferta todavía no tiene la descripción descargada. Suele aparecer en la próxima actualización; mientras tanto podés abrir el aviso original.',

  'offer.prepare': 'Para prepararte',

  'offer.roleGuide': 'Ver la guía de entrevista para este puesto',

  'offer.applications': 'Tus postulaciones',

  'offer.appliedCompany.one': 'Ya te postulaste a 1 puesto en {company}',

  'offer.appliedCompany.other': 'Ya te postulaste a {n} puestos en {company}',

  'offer.appliedCategory.one': '1 postulación en {category}',

  'offer.appliedCategory.other': '{n} postulaciones en {category}',

  'offer.source': 'Fuente: {source}',

  'offer.vacancies': '{n} vacantes',

  'offer.duplicates': '{n} publicación repetida',

  'offer.inTracking': 'Está en tu lista de seguimiento.',

  'offer.askOnReturn': 'Te pregunto si te postulaste al volver.',

  'offer.perks': 'Puntos a favor',

  'offer.contact': 'Contacto',

  'offer.matchHint': 'Lo pide y vos lo tenés en tu perfil',

  'offer.matchHintYou': 'Lo pide y lo tenés en tu perfil',

  'offer.practice.title': 'Ya la seguís. ¿Practicamos?',

  'offer.practice.loading': 'Buscando ejercicios y preguntas de tu rubro…',

  'offer.practice.empty':
    'Todavía no tenemos preguntas ni ejercicios para este rubro. Cuando los tengamos, van a aparecer acá y en la ficha de la oferta.',

  'offer.practice.always':
    'Mostrar ejercicios siempre al postular. También podés practicar cuando quieras desde',

  'offer.practice.tracking': 'Seguimiento',

  'offer.tips.heading': 'Antes de postularte',

  'offer.tips.exercises': 'Para practicar',

  'offer.tips.openResource': 'Abrir el recurso',

  'offer.tips.faq': 'Preguntas frecuentes del área',

  'offer.commute.title': 'Cómo llegar',

  'offer.commute.privacy':
    'Tu ubicación se usa solo en este navegador para estimar distancia, tiempo y costo. No se guarda ni se envía a JobIt.',

  'offer.commute.fromHere': 'Calcular desde mi ubicación',

  'offer.commute.locating': 'Buscando tu ubicación…',

  'offer.commute.errorDenied':
    'El navegador no dio permiso para usar tu ubicación. Igual podés abrir las indicaciones en los enlaces de abajo.',

  'offer.commute.errorUnavailable':
    'No pudimos obtener tu ubicación ahora. Probá de nuevo o abrí las indicaciones de abajo.',

  'offer.commute.noGeo':
    'No tenemos el punto exacto de esta oferta. Abrí las indicaciones en los enlaces de abajo.',

  'offer.commute.bus': 'Ómnibus',

  'offer.commute.car': 'Auto',

  'offer.commute.taxi': 'Taxi',

  'offer.commute.bus.one': '~{minutes} min · 1 boleto STM · {cost}',

  'offer.commute.bus.other': '~{minutes} min · {n} boletos STM · {cost}',

  'offer.commute.carMeta': '~{minutes} min · {cost} de nafta',

  'offer.commute.taxiMeta': '~{minutes} min · {cost} (tarifa diurna)',

  'offer.commute.transitLink': 'Líneas de ómnibus y horario',

  'offer.commute.drivingLink': 'En auto',

  'offer.commute.uberLink': 'Pedir un Uber',

  'offer.commute.fares':
    'Referencia: boleto STM (1 hora) {bus} · taxi diurna {taxiFlag} de bajada + {taxiFicha} cada 100 m · nafta {fuel}/L (8 L/100 km). Estimación para Montevideo; los tiempos son aproximados.',

  'questions.title': 'Preguntas de la empresa',
  'questions.lead':
    'Mirálas antes de postularte. Buscar ofertas y abrir el aviso original no piden cuenta.',
  'questions.required': 'Obligatoria',
  'questions.yesNo': 'Sí o no',
  'questions.choice': 'Elegir una opción',
  'questions.text': 'Respuesta corta',
  'questions.needYes': 'Piden que la respuesta sea "Sí".',
  'questions.needNo': 'Piden que la respuesta sea "No".',
  'questions.needOne': 'Piden una de estas: {list}.',
  'questions.account':
    'Para postularte desde acá necesitás una cuenta. Para ir al aviso original, no.',
  'apply.title': 'Postularte',
  'apply.yes': 'Sí',
  'apply.no': 'No',
  'apply.message': 'Mensaje para la empresa (opcional)',
  'apply.messageHint':
    'Hasta {max} caracteres. Se guarda cifrado y se borra 30 días después de que cierre la oferta, o antes si la empresa te descarta.',
  'apply.send': 'Enviar postulación',
  'apply.sending': 'Enviando…',
  'apply.unmet':
    'Con esa respuesta la empresa puede descartar tu postulación. Igual podés enviarla.',
  'apply.missing': 'Respondé las obligatorias para poder enviar.',
  'apply.sent': 'Postulación enviada.',
  'apply.mine': 'Ver mis postulaciones',
  'apply.login':
    'Entrá o creá tu cuenta desde Configuración para postularte con estas preguntas.',
  'apply.settings': 'Ir a Configuración',
  'apply.localTitle': 'Guardar una copia en este dispositivo',
  'apply.localHint':
    'Queda cifrada con una frase que elegís vos, solo en este navegador. JobIt no guarda esa frase: si la olvidás, la copia no se puede abrir. No es la contraseña de tu cuenta (la app no la conserva después de entrar).',
  'apply.localPassphrase': 'Frase para la copia',
  'apply.localPassphraseRequired':
    'Escribí una frase para guardar la copia local.',
  'apply.localSave': 'Guardar copia cifrada',
  'apply.localSaved': 'Copia guardada en este dispositivo.',
  'apply.localSkip': 'Ahora no',
  'apply.localWrong':
    'La frase no abre la copia que ya estaba guardada. No se tocó nada.',
  'apply.localUnavailable':
    'Este navegador no tiene cifrado disponible (WebCrypto).',

  'fit.headline.short': 'Te falta algo de lo que pide',

  'fit.unknownProfile':
    'Cargá tus estudios y tu experiencia en Perfil y esto pasa a decirte, en cada oferta, si llegás a lo que piden.',

  'fit.headline.okMatched':
    'Cumplís lo que se puede verificar, y pide cosas que tenés',

  'fit.headline.ok': 'Cumplís lo que se puede verificar',

  'fit.headline.unknownMatched': 'Pide cosas que tenés en tu perfil',

  'fit.headline.unknown': 'No hay datos para saber si cumplís',

  'fit.asks.noEducation': 'No cargaste tu nivel educativo',

  'fit.years.none': 'No cargaste tus años de experiencia',

  'fit.years.zero': 'No tenés experiencia',

  'fit.years.some': 'Tenés {years}',

  'fit.asks.noExperience': 'No pide experiencia previa',

  'fit.asks.experience': '{years} de experiencia',

  'fit.gap':
    'Pide {asks} y cargaste {yours}. Igual podés postularte: muchos avisos lo ponen como deseable.',

  'tips.noExperience':
    'No piden experiencia previa: contá estudios, cursos y trabajos informales, alcanza para entrar.',

  'tips.experience.one':
    'Piden 1 año de experiencia. Si te falta poco, postulate igual y contá lo más parecido que hiciste.',

  'tips.experience.other':
    'Piden {n} años de experiencia. Si te falta poco, postulate igual y contá lo más parecido que hiciste.',

  'tips.requirements':
    'Repetí en tu CV las mismas palabras que usan en los requisitos: muchos filtros buscan texto exacto.',

  'tips.fresh':
    'Se publicó recién. Postularte hoy te deja entre los primeros currículums.',

  'tips.old':
    'La oferta es de {when}: puede estar cubierta, no te desanimes si no contestan.',

  'tips.remote':
    'Es remoto: aclará tu disponibilidad horaria y que tenés equipo e internet estable.',

  'tips.hybrid':
    'Es híbrido: confirmá que podés ir a la oficina los días que pidan.',

  'tips.schedule':
    'El horario es {schedule}. Chequeá que te sirva antes de mandar el CV.',

  'tips.salary':
    'Publican el sueldo: si te preguntan pretensiones, no pidas menos de ese rango.',

  'tips.noSalary':
    'No publican sueldo para esta {jobType}: llevá una pretensión pensada por las dudas.',

  'tips.vacancies': 'Hay {n} vacantes, así que suelen responder más rápido.',

  'tips.duplicates':
    'La misma búsqueda está publicada en otro portal: postulate una sola vez.',

  'tips.noCompany':
    'El aviso no dice la empresa: averiguá quién publica antes de dar datos personales.',

  'tips.generic.pdf':
    'Mandá el CV en PDF, con el nombre del puesto y el tuyo en el asunto.',

  'tips.generic.why':
    'Sumá dos o tres líneas contando por qué te interesa: casi nadie las escribe.',

  'message.kind.formal': 'Formal',

  'message.kind.short': 'Corta',

  'message.kind.first': 'Primer empleo',

  'message.panel.edit': 'Editar',

  'message.panel.preview': 'Vista previa',

  'message.panels': 'Qué ver',

  'message.section.edit': 'Armar el mensaje',

  'message.section.preview': 'Vista previa del mensaje',

  'message.copied': 'Mensaje copiado.',

  'message.copyFailed':
    'No pude copiarlo: seleccioná el texto y copialo a mano.',

  'message.savedHere': 'Guardada en este dispositivo.',

  'message.variant': 'Variante',

  'message.name': 'Tu nombre',

  'message.namePlaceholder': 'Como querés firmar',

  'message.nameMissing': 'Poné tu nombre: es con el que firmás.',

  'message.attachments': 'Qué adjuntás',

  'message.attachmentsPlaceholder': 'mi CV',

  'message.attachmentsHint':
    'Separalos con coma: aparecen como adjuntos a la derecha.',

  'message.template': 'Plantilla',

  'message.templateHint':
    'Se completa sola: podés usar {nombre} {puesto} {empresa} {adjuntos} {idiomas} {links}.',

  'message.keep': 'Guardar como mi versión',

  'message.restore': 'Volver al original',

  'message.questions.title': 'Preguntas de la empresa',

  'message.questions.hint':
    'Respondé las obligatorias: quedan al final del mensaje.',

  'message.questions.required': 'obligatoria',

  'message.questions.missingOne': 'Falta 1 respuesta obligatoria.',

  'message.questions.missingMany': 'Faltan {count} respuestas obligatorias.',

  'message.fromSite': 'Encontrado en su sitio',

  'message.fromSiteDomain': 'Encontrado en su sitio · {detail}',

  'message.fromOffer': 'Encontrado en el aviso',

  'message.fromCompany': 'Correo de la empresa',

  'message.preview': 'Vista previa',

  'message.previewLead': 'Así lo ve quien recibe tu postulación.',

  'message.to': 'Para',

  'message.subject': 'Asunto',

  'message.noEmail': 'El aviso original: lo pegás ahí',

  'message.empty': 'El mensaje está vacío: escribilo a la izquierda.',

  'message.attachmentsLabel': 'Adjuntos:',

  'message.send.mail': 'Enviar con mi correo',

  'message.send.copy': 'Copiar y abrir el aviso',

  'message.send.missingName': 'Falta tu nombre para poder mandarlo.',

  'message.send.copyButton': 'Copiar',

  'message.send.copySr': ' mensaje',

  'message.status.noEmail':
    'Sin mail en el aviso: se copia y se abre el aviso.',

  'message.status.long':
    'Es largo para el correo: copialo y pegalo en un mail.',

  'message.status.to': 'Va a {email}.',

  'message.hint.noEmail':
    'Este aviso no trae un mail: se copia el mensaje y se abre el aviso, donde lo pegás.',

  'message.hint.long':
    'Es demasiado largo para abrirlo en el correo. Copialo y pegalo en un mail a {email}.',

  'message.hint.attachments':
    'Los adjuntos los sumás vos en tu correo: un enlace de mail no puede llevarlos.',

  'message.back': 'Volver a la ficha',

  'message.backShort': 'Volver',

  'message.close': 'Cerrar',

  'perk.efectivo': 'Contrato efectivo',

  'perk.capacitacion': 'Capacitación paga',

  'perk.crecimiento': 'Posibilidad de crecer',

  'perk.salud': 'Cobertura de salud',

  'perk.comisiones': 'Comisiones o incentivos',

  'perk.flexible': 'Horario flexible',

  'perk.remoto': 'Trabajo remoto o híbrido',

  'perk.viaticos': 'Viáticos o transporte',

  'perk.comida': 'Comida o comedor',

  'perk.beneficios': 'Beneficios adicionales',

  'perk.estudio': 'Apoyo al estudio',

  'perk.sin-experiencia': 'No pide experiencia',

  'perk.capacita-sin-experiencia': 'Te enseñan el puesto',

  'perk.buen-clima': 'Buen ambiente de trabajo',

  'perk.estabilidad': 'Puesto estable',

  'perk.have': 'Lo tenés: {label}',

  'svc.featured.label': 'Destacado',

  'svc.featured.hint':
    'Este servicio aparece primero porque está destacado. Dentro de cada grupo, el orden es el de siempre.',

  'svc.sort.recent': 'Lo último',

  'svc.sort.rating': 'Mejor calificados',

  'svc.sort.price': 'Más baratos',

  'svc.status.draft': 'Borrador',

  'svc.status.pending': 'En revisión',

  'svc.status.published': 'Publicado',

  'svc.status.suspended': 'Suspendido',

  'svc.style.individual': 'Por cuenta propia',

  'svc.style.equipo': 'Con equipo',

  'svc.style.empresa': 'Empresa',

  'svc.response.mismo-dia': 'Contesta el mismo día',

  'svc.response.48-horas': 'Contesta en 48 horas',

  'svc.response.semana': 'Contesta en la semana',

  'svc.unit.hora': 'por hora',

  'svc.unit.jornada': 'por jornada',

  'svc.unit.semana': 'por semana',

  'svc.unit.mes': 'por mes',

  'svc.unit.proyecto': 'por proyecto',

  'svc.unit.unidad': 'por unidad',

  'svc.weekday.0': 'Domingo',

  'svc.weekday.1': 'Lunes',

  'svc.weekday.2': 'Martes',

  'svc.weekday.3': 'Miércoles',

  'svc.weekday.4': 'Jueves',

  'svc.weekday.5': 'Viernes',

  'svc.weekday.6': 'Sábado',

  'svc.report.spam': 'Es spam o publicidad',

  'svc.report.enganoso': 'Engaña sobre lo que ofrece',

  'svc.report.inapropiado': 'Tiene contenido inapropiado',

  'svc.report.no-es-un-servicio': 'No es un servicio',

  'svc.report.done': 'Gracias: alguien lo va a mirar.',

  'svc.rating.1': 'Muy malo',

  'svc.rating.2': 'Malo',

  'svc.rating.3': 'Regular',

  'svc.rating.4': 'Bueno',

  'svc.rating.5': 'Muy bueno',

  'svc.price.from': 'desde {price}',

  'svc.price.agree': 'Precio a convenir',

  'svc.price.fixed': 'Precio cerrado',

  'svc.price.reference':
    'El precio es de referencia: se termina de acordar con la persona.',

  'svc.location.remote': 'A distancia',

  'svc.hours.range': '{from} a {to}',

  'svc.count.one': '1 servicio',

  'svc.count.other': '{n} servicios',

  'svc.years.one': '1 año de experiencia',

  'svc.years.other': '{n} años de experiencia',

  'svc.rating.none': 'Todavía sin calificaciones',

  'svc.rating.summary': '{average} de {max}, {count} {opinions}',

  'svc.rating.opinion.one': 'opinión',

  'svc.rating.opinion.other': 'opiniones',

  'svc.rating.pick': 'Elegí una nota',

  'svc.rating.stars.one': '{n} estrella: {label}',

  'svc.rating.stars.other': '{n} estrellas: {label}',

  'svc.rating.of': '{rating} de {max}',

  'svc.list.lead':
    'Lo que la gente ofrece hacer: oficios, clases, trabajo por cuenta propia. Se revisa antes de publicarse.',

  'svc.list.publish': 'Publicar un servicio',

  'svc.list.logout': 'Cerrar sesión',

  'svc.list.count.showing': 'mostrando {n}',

  'svc.list.loading': 'Cargando servicios',

  'svc.list.error': 'No se pudieron cargar los servicios',

  'svc.list.empty.title': 'Todavía no hay servicios',

  'svc.list.empty.hint':
    'La sección recién arranca. Si ofrecés algo, podés ser el primero.',

  'svc.list.emptyFiltered.title': 'No hay servicios para estos filtros',

  'svc.list.more': 'Ver más servicios',

  'svc.list.saved.pending':
    'Quedó en revisión. Cuando alguien lo apruebe aparece en la lista.',

  'svc.list.saved.published': 'Quedó publicado.',

  'svc.list.saved.draft':
    'Quedó guardado como borrador: nadie lo ve hasta que lo mandes a revisión.',

  'svc.account.publish':
    'Publicar necesita una cuenta: es lo que te deja volver a editar lo tuyo.',

  'svc.account.review':
    'Calificar necesita una cuenta: es lo que evita que la misma persona vote diez veces.',

  'svc.filters.search': 'Buscar servicios',

  'svc.filters.placeholder':
    'Buscar por oficio, habilidad o palabra de la descripción',

  'svc.filters.clearSearch': 'Limpiar búsqueda',

  'svc.filters.price': 'Precio',

  'svc.filters.currency': 'Moneda del tope',

  'svc.filters.rating': 'Calificación',

  'svc.filters.sort': 'Ordenar',

  'svc.filters.department': 'Departamento',

  'svc.filters.mode': 'Modalidad',

  'svc.filters.priceAny': 'Cualquier precio',

  'svc.filters.priceUpTo': 'Hasta {price}',

  'svc.filters.pesos': 'En pesos',

  'svc.filters.dolares': 'En dólares',

  'svc.filters.ratingAny': 'Cualquier calificación',

  'svc.filters.rating3': '3 estrellas o más',

  'svc.filters.rating4': '4 estrellas o más',

  'svc.filters.rating45': '4 y media o más',

  'svc.filters.rate':
    'Los precios en dólares se comparan a $ {rate} por dólar. Es aproximado y solo para ordenar: cada servicio cobra en la moneda que publicó.',

  'svc.card.open': 'Ver el servicio',

  'svc.support.text':
    'Publicar en JobIt es gratis y no vende tu información. Si querés, podés apoyar el proyecto. No te da nada a cambio: ni distintivo, ni lugar en la lista.',

  'svc.support.cta': 'Apoyar a JobIt',

  'svc.embed.gone': 'Este servicio ya no está disponible.',

  'svc.embed.search': 'Buscar en JobIt',

  'svc.modal.report': 'Denunciar',

  'svc.modal.close': 'Cerrar',

  'svc.modal.what': 'Qué hace',

  'svc.modal.skills': 'Habilidades',

  'svc.modal.prices': 'Precios',

  'svc.modal.extras': 'Extras',

  'svc.modal.hours': 'Horarios',

  'svc.modal.features': 'Características',

  'svc.modal.rating': 'Calificación',

  'svc.modal.owner': 'Quién lo ofrece',

  'svc.modal.noContact':
    'JobIt no guarda datos de contacto de quien publica: lo que haya para escribirle está en la ficha.',

  'svc.modal.publishedAt': 'Publicado el {date}',

  'svc.reviews.write': 'Calificar este servicio',

  'svc.reviews.comment': 'Contá cómo fue (opcional)',

  'svc.reviews.commentLabel': 'Contá cómo fue',

  'svc.reviews.save': 'Guardar la corrección',

  'svc.reviews.publish': 'Publicar calificación',

  'svc.reviews.once': 'Se puede corregir una sola vez.',

  'svc.reviews.deleted': 'Cuenta borrada',

  'svc.reviews.edited': 'corregida',

  'svc.reviews.own': 'tuya',

  'svc.reviews.replyBy': 'Respuesta de {name}',

  'svc.reviews.edit': 'Corregir',

  'svc.reviews.delete': 'Borrar',

  'svc.reviews.reply': 'Responder',
  'svc.reviews.replyRequired': 'Escribí una respuesta.',
  'svc.reviews.ratingRequired': 'Elegí una calificación de 1 a 5.',

  'svc.reviews.replyOnce': 'Responder una vez',

  'svc.reviews.replyLabel': 'Tu respuesta',

  'svc.reviews.replyPlaceholder': 'Tu versión, una sola vez.',

  'svc.reviews.reportAria': 'Denunciar esta calificación',

  'svc.reviews.thanks': 'Gracias: tu calificación ya está.',

  'svc.reviews.fixed': 'Quedó corregida.',

  'svc.reviews.deletedMine': 'Borraste tu calificación.',

  'svc.reviews.replied': 'Quedó tu respuesta.',

  'svc.reviews.loadError': 'No se pudieron cargar',

  'svc.reviews.failed': 'No se pudo, probá de nuevo',

  'svc.reviews.hidden':
    'Tu calificación la bajó la moderación, así que no se ve en la ficha.',

  'svc.reviews.owner':
    'Un servicio propio no se califica. Podés responder una vez cada opinión.',

  'svc.mine.title': 'Lo que publicaste',

  'svc.mine.loading': 'Cargando lo tuyo…',

  'svc.mine.new': 'Publicar otro',

  'svc.mine.full':
    'Llegaste al tope de {n} servicios por cuenta. Borrá alguno para publicar otro.',

  'svc.mine.empty': 'Todavía no publicaste nada.',

  'svc.mine.featuredUntil': '{label} hasta el {date}',

  'svc.mine.boost': 'Destacar',

  'svc.mine.boostAria': 'Destacar {title}',

  'svc.mine.edit': 'Editar {title}',

  'svc.mine.delete': 'Borrar {title}',

  'svc.mine.metrics': 'Métricas',

  'svc.mine.metricsEmpty': 'Todavía sin vistas ni contactos en este período.',

  'svc.mine.metricsViews': '{n} vistas',

  'svc.mine.metricsContacts': '{n} contactos',

  'svc.form.newTitle': 'Publicar un servicio',

  'svc.form.editTitle': 'Editar el servicio',

  'svc.form.lead':
    'Lo que mandes a revisión lo mira alguien antes de que se vea. Mientras tanto podés guardarlo como borrador y seguir después.',

  'svc.form.title': 'Qué ofrecés',

  'svc.form.titlePlaceholder': 'Electricista a domicilio',

  'svc.form.summary': 'En una línea',

  'svc.form.summaryPlaceholder': 'Tableros, tomas y luces en el día',

  'svc.form.description': 'Contalo en detalle',

  'svc.form.descriptionPlaceholder': 'Qué hacés, cómo trabajás y qué incluye.',

  'svc.form.category': 'Rubro',

  'svc.form.department': 'Departamento',

  'svc.form.departmentAll': 'Todo el país',

  'svc.form.city': 'Ciudad o barrio',

  'svc.form.mode': 'Modalidad',

  'svc.form.style': 'Cómo trabajás',

  'svc.form.response': 'Cuánto tardás en contestar',

  'svc.form.responseNone': 'Sin decir',

  'svc.form.responseSameDay': 'El mismo día',

  'svc.form.response48': 'En 48 horas',

  'svc.form.responseWeek': 'En la semana',

  'svc.form.experience': 'Años de experiencia',

  'svc.form.skills': 'Habilidades, separadas por coma',

  'svc.form.skillsPlaceholder': 'Tableros, luminarias, domótica',

  'svc.form.prices': 'Precios',

  'svc.form.priceLabel': 'Qué incluye',

  'svc.form.priceBasePlaceholder': 'Hora de trabajo',

  'svc.form.priceExtraPlaceholder': 'Salida fuera de zona',

  'svc.form.amount': 'Monto',

  'svc.form.currency': 'Moneda',

  'svc.form.unit': 'Unidad',

  'svc.form.unitNone': 'Sin unidad',

  'svc.form.pesos': 'Pesos',

  'svc.form.dolares': 'Dólares',

  'svc.form.removePrice': 'Quitar precio',

  'svc.form.addPrice': 'Agregar precio',

  'svc.form.addExtra': 'Agregar extra',

  'svc.form.fixed': 'El precio es cerrado, no una referencia',

  'svc.form.hours': 'Horarios',

  'svc.form.day': 'Día',

  'svc.form.from': 'Desde',

  'svc.form.to': 'Hasta',

  'svc.form.removeHour': 'Quitar horario',

  'svc.form.addDay': 'Agregar día',

  'svc.form.availability': 'Aclaración sobre la disponibilidad',

  'svc.form.availabilityPlaceholder':
    'Fuera de ese horario, urgencias con recargo.',

  'svc.form.submit': 'Mandar a revisión',

  'svc.form.draft': 'Guardar borrador',

  'svc.form.cancel': 'Cancelar',

  'ai.providerFallback': 'un proveedor de IA',
  'ai.thirdPartyFallback': 'un tercero',
  'ai.faq.title': 'Preguntale a {company}',
  'ai.faq.intro':
    'Un asistente responde con lo que {company} publicó, sin inventar. Tu pregunta se envía a {who} para generar la respuesta. No se guarda ni se suma a tus datos.',
  'ai.faq.accept': 'Entiendo que {provider} procesa mi pregunta.',
  'ai.faq.ownKey':
    'Usás tu propia clave de {provider}, guardada solo en este navegador.',
  'ai.faq.placeholder': '¿Qué querés saber del puesto?',
  'ai.faq.send': 'Preguntar',
  'ai.faq.sources': 'Sale de: {sources}',
  'ai.faq.credit':
    'Respuesta automática de {who}. Puede equivocarse: ante la duda, confirmalo con la empresa.',
  'ai.faq.failed': 'No se pudo responder.',
  'ai.draft.description': 'Redactar descripción',
  'ai.draft.requirements': 'Sugerir requisitos',
  'ai.draft.intro':
    'Al pedir un borrador, el puesto y los datos que cargaste se envían a {who}. Lo revisás vos antes de usarlo.',
  'ai.draft.inactive':
    'Las herramientas de IA son parte del plan de IA de la empresa, que hoy no está vigente.',
  'ai.draft.needTitle': 'Escribí el puesto primero.',
  'ai.draft.empty': 'No hay avisos parecidos con requisitos para sugerir.',
  'ai.draft.truncated':
    'El texto se cortó por largo: revisalo antes de usarlo.',
  'ai.draft.sources': 'Sale de: {sources}',
  'ai.draft.use': 'Usar este texto',
  'ai.draft.discard': 'Descartar',
  'ai.error.notConfigured':
    'Las herramientas de IA no están configuradas todavía.',
  'ai.error.noPlan': 'Tu empresa no tiene un plan de IA vigente.',
  'ai.error.dailyLimit': 'Tu empresa llegó al tope diario de esta herramienta.',
  'ai.error.providerFailed':
    'El proveedor de IA falló o tardó demasiado. Probá de nuevo en un rato.',
  'ai.error.keyNoEncryption':
    'No se puede guardar la clave: falta la clave de cifrado del servidor.',
  'ai.error.keyInvalid': 'La clave no tiene un formato válido.',
  'ai.video.title': 'Video del puesto',
  'ai.video.intro':
    'Un guion corto del aviso, leído en voz alta. Lo generás, lo revisás, escuchás la voz y recién ahí se publica.',
  'ai.video.noScript': 'Todavía no hay guion. Generarlo no publica nada.',
  'ai.video.generateScript': 'Generar guion',
  'ai.video.regenerateScript': 'Volver a generar el guion',
  'ai.video.narration': 'Lo que dice la voz',
  'ai.video.editHint':
    'Si cambiás una narración, se borra el audio y el video se despublica.',
  'ai.video.invalidated':
    'Guardaste cambios en el guion: el audio anterior se borró y hay que generarlo de nuevo.',
  'ai.video.saveScript': 'Guardar cambios',
  'ai.video.generateAudio': 'Generar la voz',
  'ai.video.regenerateAudio': 'Volver a generar la voz',
  'ai.video.listen': 'Escuchá antes de publicar',
  'ai.video.needAudio': 'Primero generá el audio y escuchalo.',
  'ai.video.publish': 'Publicar video',
  'ai.video.unpublish': 'Despublicar',
  'ai.video.published': 'Publicado',
  'ai.video.remove': 'Borrar video',
  'ai.video.models': 'Guion: {text} · Voz: {voice}',
  'ai.video.voiceModel': 'Voz: {model}',
  'ai.video.publicNote':
    'Video armado por la empresa a partir de lo que dice el aviso.',
  'ai.key.title': 'Claves propias de IA',
  'ai.key.description':
    'Tu empresa puede usar su propia clave de Anthropic para el texto y de ElevenLabs para la voz, en vez de la de JobIt. Se guarda cifrada y nunca se vuelve a mostrar.',
  'ai.key.textLabel': 'Clave de texto (Anthropic)',
  'ai.key.voiceLabel': 'Clave de voz (ElevenLabs)',
  'ai.key.placeholder': 'Nueva clave',
  'ai.key.save': 'Guardar clave',
  'ai.key.remove': 'Quitar clave',
  'ai.key.stored': 'Hay una clave propia guardada.',
  'ai.key.notStored': 'No hay una clave propia guardada.',
  'ai.key.usingOwn': 'En uso: tu clave propia ({model})',
  'ai.key.usingPlatform': 'En uso: la clave de JobIt ({model})',
  'ai.key.unavailable': 'Sin proveedor configurado.',
  'ai.key.planInactive':
    'Para usar las herramientas hace falta el plan de IA vigente, incluso con clave propia.',
  'ai.key.saved': 'Clave guardada.',
  'ai.key.removed': 'Clave quitada.',
  'page.back': 'Volver a las ofertas',

  'help.title': 'Ayuda',

  'help.lead':
    'JobIt reúne las ofertas de trabajo de Uruguay en un solo lugar y las ordena según lo que buscás. Nada de esto hace falta aprenderlo de memoria: está acá cuando lo necesites.',

  'help.search.title': 'Cómo buscar',

  'help.search.body':
    'Escribí lo que buscás en el buscador (puesto, empresa, ciudad o una palabra de la descripción) y sumá filtros con los botones. Los dos se combinan: el filtro acota y el texto busca.',

  'help.shortcuts.title': 'Atajos del buscador',

  'help.shortcuts.body':
    'Para quien los conozca, se pueden escribir directamente, combinados entre sí y con el texto. Por ejemplo',

  'help.sections.title': 'Las secciones',

  'help.sections.offers': 'Ofertas',

  'help.sections.offersWhat':
    'Todo lo que se publica, filtrable por rubro, zona y más. El filtro “Estado” deja solo los llamados públicos de Uruguay Concursa, por cierre.',

  'help.sections.services': 'Servicios',

  'help.sections.servicesWhat':
    'Trabajos por proyecto, para quien ofrece lo que sabe hacer.',

  'help.sections.saved': 'Guardadas',

  'help.sections.savedWhat':
    'Lo que marcaste para pensar. No es postularse. La pestaña “Seguimiento” trae lo que ya mandaste, con el estado de cada postulación.',

  'help.sections.market': 'Mercado',

  'help.sections.marketWhat':
    'El tablero entero en números: puestos, sueldos y zonas.',

  'help.sections.news': 'Novedades',

  'help.sections.newsWhat':
    'La campana de arriba: lo reciente que encaja con vos y los cierres que se vienen.',

  'help.sections.profile': 'Perfil',

  'help.sections.profileWhat':
    'El botón de preferencias de arriba: tus estudios, tu CV, cómo se ordena el listado, la cuenta y el borrado.',

  'help.privacy.title': 'Qué se guarda y dónde',

  'help.privacy.body':
    'Tus preferencias, guardadas, postulaciones y perfil viven en este navegador, no en nuestros servidores. Si creás una cuenta y prendés la sincronización, esos datos también viajan cifrados para que los tengas en otro navegador; apagarla los borra.',

  'help.privacy.stats':
    'Lo demás que sale son estadísticas anónimas de uso, que no llevan nada que te identifique.',

  'help.privacy.policy': 'Política de privacidad',

  'help.privacy.terms': 'Términos',

  'help.beta.title': 'JobIt está en beta',
  'help.beta.body':
    'Todo lo de esta página funciona y se sigue afinando con quien lo usa. Si algo se rompe o falta, contanos: es lo que más rápido mejora la app.',

  'help.install.title': 'Instalalo como app',
  'help.install.body':
    'JobIt se instala desde el navegador y queda con su ícono, sin barra de direcciones. En Android o en la computadora, elegí "Instalar app" en el menú del navegador; en iPhone o iPad, Compartir → "Agregar a pantalla de inicio".',
  'help.install.button': 'Instalar JobIt',
  'help.install.ios':
    'En iPhone y iPad se instala desde Compartir → "Agregar a pantalla de inicio".',

  'help.contact.title': 'Contacto',

  'help.contact.body':
    'Si algo no anda, si una oferta está vencida o si querés publicar, escribinos a',

  'help.contact.more':
    'No hace falta cuenta ni formulario. Si es por una oferta, mandá el enlace: alcanza con eso.',

  'account.loading': 'Cargando tu cuenta…',

  'account.onlyServer':
    'Esta cuenta es lo único del panel que vive en el servidor; todo lo demás queda en este navegador. Se guarda lo mínimo y se puede borrar entero cuando quieras.',

  'account.forPublish': 'Para publicar',

  'account.forPublishHint':
    'Publicar servicios va a pedir una cuenta: un handle, tu nombre visible y una contraseña. El email es opcional y solo sirve para recuperarla.',

  'account.create': 'Crear cuenta',

  'account.enter': 'Entrar',

  'account.confirm': 'Confirmar',

  'account.recover': 'Recuperar',

  'account.save': 'Guardar',

  'account.enable': 'Activar',

  'account.disable': 'Desactivar',

  'account.deleteAll': 'Borrar todo',

  'account.codesKept': 'Ya los guardé',

  'account.noAccess': '¿No podés entrar?',

  'account.noAccessHint':
    'Si perdiste la contraseña se entra con un código de respaldo. Sin email cargado no hay otra forma de recuperar la cuenta.',

  'account.lostAccess': 'Perdí el acceso',

  'account.since': 'cuenta desde {date}',

  'account.totpOn': '2FA activo',

  'account.totpOff': 'Sin 2FA',

  'account.serverData': 'Datos guardados en el servidor',

  'account.row.handle': 'Handle',

  'account.row.name': 'Nombre visible',

  'account.row.email': 'Email de recuperación',

  'account.row.totp': 'Segundo paso (TOTP)',

  'account.row.codes': 'Códigos de respaldo',

  'account.row.created': 'Creada',

  'account.loaded': 'Cargado',

  'account.notLoaded': 'Sin cargar',

  'account.enabled': 'Activado',

  'account.disabled': 'Apagado',

  'account.codesLeft': '{n} sin usar',

  'account.privacyNote':
    'Nunca se guarda la IP ni el user agent. De cada sesión solo queda el navegador, el sistema y el país, y se va cuando se cierra. Las fechas llevan el día y nunca la hora. El email y la clave del segundo paso van cifrados.',

  'account.security': 'Seguridad y acceso',

  'account.changePassword': 'Cambiar contraseña',

  'account.changeEmail': 'Cambiar email',

  'account.addEmail': 'Cargar email',

  'account.totpDisable': 'Desactivar segundo paso',

  'account.totpEnable': 'Activar segundo paso',

  'account.logout': 'Cerrar sesión',

  'account.sync': 'Sincronización',

  'account.syncBefore':
    'Llevar mis datos entre navegadores. Guarda en tu cuenta lo que marcaste, tus postulaciones, tus preferencias y tu perfil, para tenerlos en cualquier navegador donde entres. En el servidor va',

  'account.syncCipher': 'cifrado',

  'account.syncAfter': ', y apagarlo lo borra.',

  'account.danger': 'Zona peligrosa',

  'account.dangerBody':
    'Borrar la cuenta se lleva del servidor tu usuario, tus sesiones, tus códigos y lo que hayas publicado. No se puede deshacer.',

  'account.delete': 'Borrar mi cuenta',

  'account.export': 'Descargar los datos de mi cuenta',

  'account.policy': 'Política de privacidad',

  'account.terms.accept': 'Leí y acepto los',

  'account.terms.terms': 'Términos',

  'account.terms.and': 'y la',

  'account.terms.privacy': 'Política de Privacidad',

  'account.terms.missing':
    'Para crear la cuenta hace falta aceptar los Términos y la Política de Privacidad.',

  'account.view.register.title': 'Crear cuenta',

  'account.view.register.hint':
    'Se guarda lo mínimo: un handle, tu nombre visible y una contraseña.',

  'account.view.login.title': 'Entrar',

  'account.view.login.hint': 'Con tu handle y tu contraseña.',

  'account.view.totp.title': 'Segundo paso',

  'account.view.totp.hint':
    'Poné el código de seis dígitos de tu app de autenticación.',

  'account.view.recover.title': 'Recuperar el acceso',

  'account.view.recover.hint':
    'Con tu handle y uno de los códigos de respaldo que guardaste.',

  'account.view.codes.title': 'Tus códigos de respaldo',

  'account.view.codes.hint':
    'Se muestran una sola vez. Guardalos en un lugar seguro.',

  'account.view.password.title': 'Cambiar contraseña',

  'account.view.password.hint': 'Para cambiarla hace falta la actual.',

  'account.view.email.title': 'Email de recuperación',

  'account.view.email.hint':
    'Solo sirve para recuperar la cuenta. Va cifrado en el servidor.',

  'account.view.totpOn.title': 'Activar el segundo paso',

  'account.view.totpOn.hint':
    'Escaneá el código con tu app de autenticación y confirmá con el código que te muestre.',

  'account.view.totpOff.title': 'Desactivar el segundo paso',

  'account.view.totpOff.hint':
    'Pide tu contraseña. Después vas a poder entrar solo con ella.',

  'account.view.export.title': 'Descargar los datos de mi cuenta',

  'account.view.export.hint':
    'Un archivo JSON con lo que el servidor guarda de tu cuenta.',

  'account.view.delete.title': 'Borrar mi cuenta',

  'account.view.delete.hint': 'Se borra de verdad y no se puede deshacer.',

  'account.field.handle': 'Handle',

  'account.field.handleRegister': 'Handle (tu usuario para entrar)',

  'account.field.visibleName': 'Nombre visible (como te van a ver)',

  'account.field.handleHint':
    'El handle es tu usuario para entrar: único y con @. El nombre visible es lo que ve la gente.',

  'account.field.password': 'Contraseña',

  'account.field.repeat': 'Repetí la contraseña',

  'account.field.recoveryCode': 'código de respaldo',

  'account.field.emailRegister': 'Email (opcional, para recuperar)',

  'account.field.passwordMismatch': 'Las contraseñas no coinciden.',

  'account.forgot': 'Olvidé mi contraseña o mi handle',

  'account.codesHint':
    'Cada uno sirve para entrar una vez, si perdés la contraseña. No se vuelven a mostrar.',

  'account.field.currentPassword': 'contraseña actual',

  'account.field.newPassword': 'contraseña nueva',

  'account.field.email': 'email',

  'account.emailReplace': 'Cargar uno nuevo reemplaza el anterior.',

  'account.emailOnlyCodes':
    'Sin email, los códigos de respaldo siguen siendo la única salida.',

  'account.scan':
    'Escaneá este código con tu app de autenticación y después poné el código que te muestre.',

  'account.cantScan': '¿No podés escanear? Cargá esta clave a mano:',

  'account.otpauth': 'Ver el enlace otpauth',

  'account.generating': 'Generando tu clave…',

  'account.field.yourPassword': 'tu contraseña',

  'account.exportBody':
    'Trae tu cuenta y tu correo, tus dispositivos, lo sincronizado, tus servicios y reseñas, tus postulaciones con sus conversaciones y el feedback que mandaste. No trae contraseñas ni códigos. Lo que está solo en este navegador se descarga desde tu perfil. Guardalo en un lugar seguro: no va cifrado.',

  'account.deleteBody':
    'Se borran tu cuenta, tus sesiones, tus códigos de respaldo y todo lo que hayas publicado en el servidor. Lo que guardaste en este navegador no se toca.',

  'account.deleteConfirm': 'Entiendo que no se puede deshacer',

  'account.busy': 'Un momento…',

  'account.download': 'Descargar',

  'account.copy': 'Copiar',

  'account.back': 'Volver',

  'account.close': 'Cerrar',

  'account.file.title': 'JobIt — códigos de respaldo',

  'account.file.account': 'Cuenta: @{handle}',

  'account.file.line1':
    'Cada código sirve para entrar una sola vez si perdés la contraseña.',

  'account.file.line2':
    'No se vuelven a mostrar: guardá este archivo en un lugar seguro.',

  'account.minChars': 'Mínimo {n} caracteres.',

  'account.rule.length': 'Al menos {n} caracteres',

  'account.rule.classes':
    'Mayúsculas, minúsculas, números o símbolos (dos tipos)',

  'account.rule.noCi': 'Sin número de cédula uruguayo',

  'account.rule.noDate': 'Sin fechas (nada de cumpleaños)',

  'account.rule.noPersonal':
    'Sin el nombre de la empresa ni la parte local de tu correo',

  'account.rule.noCommon': 'Que no esté entre las más usadas',

  'account.strength.weak': 'débil',

  'account.strength.fair': 'regular',

  'account.strength.good': 'buena',

  'account.strength.strong': 'fuerte',

  'account.panel.codesTitle': 'Guardá estos códigos',

  'account.panel.codesHint':
    'Son la única forma de volver a entrar si perdés la contraseña. Se muestran una sola vez: de acá en adelante solo queda su huella.',

  'account.panel.register': 'Creá tu cuenta',

  'account.panel.totp': 'Segundo paso',

  'account.panel.recover': 'Recuperar la cuenta',

  'account.panel.login': 'Entrá a tu cuenta',

  'account.panel.code': 'Código',

  'account.panel.codeHint': 'Los seis dígitos de tu app de autenticación.',

  'account.panel.user': 'Usuario',

  'account.panel.userHint':
    'De 3 a 24 letras, números o guiones. Es lo que se ve junto a tu servicio.',

  'account.panel.name': 'Nombre para mostrar',

  'account.panel.recoveryCode': 'Código de respaldo',

  'account.panel.recoveryHint':
    'Uno de los que se muestran una sola vez, al crear la cuenta.',

  'account.panel.email': 'Correo',

  'account.panel.emailHint':
    'Opcional, y solo para recuperar la cuenta. Sin correo, los códigos de respaldo son la única vuelta: si los perdés, la cuenta no se recupera.',

  'account.panel.haveAccount': 'Ya tengo cuenta',

  'account.panel.noAccount': 'No tengo cuenta',

  'account.panel.backToLogin': 'Volver a entrar',

  'account.panel.lostPassword': 'Perdí la contraseña',

  'account.qr.aria': 'Código QR para la app de autenticación',

  'account.qr.expand': 'Ampliar el código QR',

  'account.qr.collapse': 'Código QR ampliado',

  'account.devices.title': 'Dispositivos con la sesión abierta',

  'account.devices.hint':
    'Cada navegador donde entraste a tu cuenta. Se guarda el navegador, el sistema y el país, nunca la IP ni el user agent, y se borra cuando se cierra la sesión.',

  'account.devices.loading': 'Buscando tus dispositivos…',

  'account.devices.sort': 'Ordenar por',

  'account.devices.sort.lastSeen': 'Último uso',

  'account.devices.sort.created': 'Inicio de sesión',

  'account.devices.sort.name': 'Nombre',

  'account.devices.sort.browser': 'Navegador',

  'account.devices.sort.country': 'País',

  'account.devices.current': 'Este dispositivo',

  'account.devices.unknown': 'Dispositivo sin identificar',

  'account.devices.created': 'Entró el {date}',

  'account.devices.lastSeen': 'Último uso: {date}',

  'account.devices.rename': 'Ponerle nombre',

  'account.devices.renameField': 'Nombre del dispositivo',

  'account.devices.renameHint':
    'Opcional: algo como "mi celu" o "la PC del trabajo".',

  'account.devices.renameSave': 'Guardar nombre',

  'account.devices.revoke': 'Cerrar sesión',

  'account.devices.revokeOthers': 'Cerrar las demás sesiones',

  'account.devices.revokedOthers': 'Sesiones cerradas: {n}',

  'account.devices.alone': 'Solo este dispositivo tiene la sesión abierta.',

  'account.emailState.verified': 'Confirmado',

  'account.emailState.pending': 'Falta confirmar',

  'account.confirmEmail': 'Confirmar correo',

  'account.view.emailCode.title': 'Confirmá tu correo',

  'account.view.emailCode.hint':
    'Te mandamos un código de seis cifras a esa casilla. Vence en 15 minutos.',

  'account.field.emailCode': 'código de seis cifras',

  'account.emailNotice':
    'Mientras no lo confirmes, el correo no se usa para nada.',

  'account.emailResend': 'Reenviar el código',

  'account.emailResent': 'Te mandamos un código nuevo.',
  'panel.area.ai': 'IA',

  'panel.area.emails': 'Correos',

  'panel.area.identity': 'Identidad',

  'panel.area.image': 'Imagen',

  'panel.area.members': 'Miembros',

  'panel.area.privacy': 'Privacidad',

  'panel.area.security': 'Seguridad',

  'panel.area.socials': 'Redes',

  'panel.areas': 'Áreas de la empresa',

  'panel.cancel': 'Cancelar',

  'panel.company.approved': 'Aprobada',

  'panel.company.pending': 'Pendiente de aprobación',

  'panel.company.pendingShort': 'Pendiente',

  'panel.company.suspended': 'Suspendida',

  'panel.confirm': 'Confirmá',

  'panel.continue': 'Continuar',

  'panel.delete': 'Borrar',

  'panel.desc.bold': '**negrita**',

  'panel.desc.empty': 'Todavía no escribiste nada.',

  'panel.desc.forLists': 'para listas,',

  'panel.desc.format': 'Formato:',

  'panel.desc.heading': '## Título',

  'panel.desc.item': '- ítem',

  'panel.desc.keepWriting': 'Seguir escribiendo',

  'panel.desc.links': 'Los enlaces se arman solos.',

  'panel.desc.preview': 'Vista previa',

  'panel.desc.previewOf': 'Vista previa: {label}',

  'panel.done': 'Listo',

  'panel.email.billing': 'Facturación',

  'panel.email.billingHint': 'Donde te llegan las facturas.',

  'panel.email.contact': 'Contacto',

  'panel.email.contactHint':
    'El primero que ve la gente. Puede ser el mismo del alta.',

  'panel.email.recovery': 'Recuperación',

  'panel.email.recoveryHint':
    'El alterno para recuperar la cuenta si perdés el acceso.',

  'panel.email.support': 'Soporte',

  'panel.email.supportHint': 'Al que escribe quien necesita ayuda.',

  'panel.emails.hint':
    'Cada uno cumple una función distinta. Se confirman por mail: hasta que no se verifica, el panel lo marca.',

  'panel.emails.placeholder': 'correo@empresa.com',

  'panel.emails.remove': 'Quitar {kind}',

  'panel.emails.resend': 'Reenviar',

  'panel.emails.sent': 'Listo. Revisá ese correo.',

  'panel.emails.title': 'Correos',

  'panel.emails.unverified': 'Sin verificar',

  'panel.emails.verified': 'Verificado',

  'panel.failed': 'algo falló',

  'panel.form.applyUrl': 'https://… enlace para postularse',

  'panel.form.city': 'Ciudad o barrio',

  'panel.form.closes': 'Cierra',

  'panel.form.create': 'Crear borrador',

  'panel.form.department': 'Departamento',

  'panel.form.description': 'Descripción del puesto',

  'panel.form.new': 'Nueva publicación',

  'panel.form.noExperience': 'No pide experiencia',

  'panel.form.requirements': 'Requisitos',

  'panel.form.requirementsHint': 'Requisitos (opcional)',

  'panel.form.salaryMax': 'Sueldo hasta',

  'panel.form.salaryMin': 'Sueldo desde',

  'panel.form.save': 'Guardar cambios',

  'panel.form.title': 'Puesto',

  'panel.form.titleMissing': 'Falta el puesto de la oferta.',

  'panel.identity.description':
    'El nombre, el teléfono con su país y el sitio. El sitio se verifica por DNS para que sea de verdad tuyo.',

  'panel.identity.brandColorCurrent': 'Color actual {color}',

  'panel.identity.brandColor': 'Color de marca',

  'panel.identity.brandColorHex': 'Hexadecimal del color de marca',

  'panel.identity.brandColorHue': 'Tono',

  'panel.identity.brandColorHueValue': 'Tono {hue}°',

  'panel.identity.brandColorError':
    'El color va como #rrggbb, por ejemplo #2196f3, o vacío.',

  'panel.identity.brandColorHelp':
    'El fondo de tu tarjeta en el directorio cuando no tenés banner. Sin color va el fondo neutro.',

  'panel.identity.brandColorPreview': 'Vista previa de tu tarjeta',

  'panel.identity.brandColorSaturationValueLabel': 'Saturación y brillo',

  'panel.identity.brandColorSaturationValue':
    'Saturación {saturation}%, brillo {value}%',

  'panel.identity.brandColorSuggested': 'Colores de tu marca',

  'panel.identity.brandColorSwatch': 'Usar el color {color}',

  'panel.identity.brandColorNoneLabel': 'Sin color de marca',

  'panel.identity.brandColorOpen': 'Elegir un color de marca',

  'panel.identity.brandColorNone': 'Sin color',

  'panel.identity.highlights': 'Proyectos o productos destacados',

  'panel.identity.highlightsError':
    'Van hasta 3 destacados, de 1 a 24 caracteres cada uno.',

  'panel.identity.highlightsRemove': 'Quitar {item}',

  'panel.identity.highlightsPlaceholder':
    'Escribí un destacado y cortá con Enter o una coma',

  'panel.identity.highlightsHelp':
    'Si lo dejás vacío, tu tarjeta del directorio muestra tus ofertas abiertas en su lugar.',

  'panel.identity.name': 'Nombre',

  'panel.identity.nameError': 'Poné el nombre de la empresa.',

  'panel.identity.phoneError': 'El número solo lleva dígitos y separadores.',

  'panel.identity.size': 'Tamaño',

  'panel.identity.size1': '1 persona',

  'panel.identity.size1000': 'Más de 1000 personas',

  'panel.identity.size2': '2 a 10 personas',

  'panel.identity.size11': '11 a 50 personas',

  'panel.identity.size51': '51 a 200 personas',

  'panel.identity.size201': '201 a 1000 personas',

  'panel.identity.sizeNone': 'No especificar',

  'panel.identity.tagline': 'Bajada',

  'panel.identity.taglineError': 'La bajada va hasta 60 caracteres.',

  'panel.identity.taglineHelp':
    'Una línea corta sobre la empresa, para tu tarjeta del directorio. Si queda vacía se muestra el rubro y el departamento.',

  'panel.identity.websiteError':
    'Tiene que ser una dirección completa, con https://.',

  'panel.image.banner': 'Banner',

  'panel.image.change': 'Cambiar',

  'panel.image.description':
    'El logo y el banner de la empresa. Se guardan solos al subirlos. PNG, JPG, WEBP o GIF, hasta 8 MB el logo y 15 MB el banner. Se achican solos y se publican sin datos de ubicación.',

  'panel.image.logo': 'Logo',

  'panel.image.logoAt': 'Logo a {size} píxeles',

  'panel.image.removeBanner': 'Quitar el banner',

  'panel.image.removeLogo': 'Quitar el logo',

  'panel.image.sizes': 'Así se ve a cada tamaño:',

  'panel.image.upload': 'Subir',

  'panel.jobType.fullTime': 'Jornada completa',

  'panel.jobType.internship': 'Pasantía',

  'panel.jobType.partTime': 'Medio horario',

  'panel.leave': 'Salir',

  'panel.vis.visible': 'Visible',
  'panel.vis.visibleHint':
    'Tu página y tus ofertas aparecen en el directorio y en el tablero.',
  'panel.vis.domain': 'Oculta: falta verificar el dominio',
  'panel.vis.domainHint':
    'Publicá el registro TXT de tu sitio (Empresa › Identidad) y verificalo para salir en público.',
  'panel.vis.totp': 'Oculta: falta el 2FA',
  'panel.vis.totpHint':
    'Activá el segundo paso en Empresa › Seguridad para salir en público.',
  'panel.vis.pending': 'Pendiente de aprobación',
  'panel.vis.pendingHint':
    'Revisamos cada cuenta a mano. Hasta entonces tus ofertas quedan como borrador.',
  'panel.vis.suspended': 'Suspendida',
  'panel.vis.suspendedHint':
    'La cuenta está suspendida: no aparece en público. Escribinos para revisarlo.',

  'panel.level.entry': 'Junior',

  'panel.level.mid': 'Semi senior',

  'panel.level.none': 'Sin nivel definido',

  'panel.level.senior': 'Senior',

  'panel.loading': 'Cargando…',

  'panel.codes.copied': 'Códigos copiados.',

  'panel.codes.copy': 'Copiar',

  'panel.codes.download': 'Descargar (.txt)',

  'panel.codes.fileName': 'codigos-de-respaldo.txt',

  'panel.codes.print': 'Imprimir',

  'panel.login.back': 'Atrás',

  'panel.login.badEmail': 'El correo no parece válido.',

  'panel.login.code': 'Código',

  'panel.login.codes':
    'Guardá estos códigos de respaldo: sirven para entrar una vez si perdés el teléfono. No se vuelven a mostrar.',

  'panel.login.codesSaved': 'Ya los guardé, entrar',

  'panel.login.dupEmail': 'Ese correo ya tiene una empresa registrada.',

  'panel.login.dupWebsite': 'Ese sitio ya tiene una empresa registrada.',

  'panel.login.dupRecover': '¿Es tuya? Recuperá el acceso',

  'panel.login.enterPanel': 'Entrar al panel',

  'panel.login.noTotpBody':
    'Este servidor todavía no tiene activada la verificación en dos pasos, así que tu empresa no es visible y no puede publicar ofertas. En cuanto esté disponible, el panel te ofrece activarla.',

  'panel.login.noTotpTitle': 'Tu empresa quedó creada, sin publicar',

  'panel.login.offline': 'Sin conexión: se envía cuando vuelva.',

  'panel.login.strength': 'Fuerza de la contraseña: {level}',

  'panel.login.verifyDomainHint':
    'Antes de que tu empresa sea visible, verificá el dominio de tu sitio con el registro TXT que muestra el panel, en Identidad.',

  'panel.login.companyName': 'Nombre de la empresa',

  'panel.login.create': 'Crear la cuenta',

  'panel.login.fieldMissing': 'Falta completar este campo.',

  'panel.login.forgot': 'Olvidé la contraseña o perdí el segundo paso',

  'panel.login.generating': 'Generando tu clave…',

  'panel.login.goBack': 'Volver',

  'panel.login.hasAccount': 'Ya tengo cuenta',

  'panel.login.hint.codes': 'Tus códigos de respaldo.',

  'panel.login.hint.login':
    'Entrá para administrar tus publicaciones y ver cómo rinden.',

  'panel.login.hint.recover':
    'Con un código de respaldo, o te mandamos un enlace al correo de recuperación.',

  'panel.login.hint.register':
    'Creá la cuenta de tu empresa. El alta queda pendiente hasta que la aprobemos.',

  'panel.login.hint.sent': 'Revisá tu correo.',

  'panel.login.hint.setup':
    'Activá el segundo paso. Es obligatorio para las cuentas de empresa.',

  'panel.login.hint.totp':
    'Tu cuenta tiene segundo paso: además de la contraseña hace falta este código.',

  'panel.login.identifier': 'Correo o nombre en la URL',

  'panel.login.intro':
    'En el panel de tu empresa publicás ofertas, ves las postulaciones que recibís y seguís cómo rinden, con sus métricas.',

  'panel.login.linkSent':
    'Si esa empresa tiene un correo de recuperación verificado, te va a llegar un enlace para elegir una contraseña nueva. Vence en 30 minutos.',

  'panel.login.minimum': 'Mínimo {n} caracteres.',

  'panel.login.missingSummary': 'Falta:',

  'panel.login.next': 'Siguiente',

  'panel.login.noAccount': '¿Todavía no tenés cuenta? Registrate',

  'panel.login.phone': 'Teléfono (opcional)',

  'panel.login.recoverByCode': 'Con un código de respaldo',

  'panel.login.recoverByEmail': 'Sin código, por correo',

  'panel.login.recoverEmailHint':
    'Te mandamos un enlace a ese correo para elegir una contraseña nueva. Necesita que la cuenta tenga un correo de recuperación verificado.',

  'panel.login.recoverLead':
    'Con un código de respaldo entrás directo; sin código, te mandamos un enlace al correo de recuperación.',

  'panel.login.recoverOr': 'o',

  'panel.login.recoverTitle': 'Recuperar acceso',

  'panel.login.resetMissingSummary': 'Falta completar:',

  'panel.login.recovery': 'Correo de recuperación (opcional)',

  'panel.login.recoveryCode': 'Código de respaldo',

  'panel.login.recoveryHint':
    'Alterno al de contacto. Te mandamos un enlace para confirmarlo.',

  'panel.login.sendLink': 'Mandarme un enlace al correo de recuperación',

  'panel.login.stepOf': 'Paso {n} de {total}: {section}',

  'panel.login.steps': 'Pasos del alta',

  'panel.login.submit.close': 'Cerrar',

  'panel.login.submit.codes': 'Entrar',

  'panel.login.submit.login': 'Entrar',

  'panel.login.submit.recover': 'Recuperar con el código',

  'panel.login.submit.setup': 'Activar y entrar',

  'panel.login.submit.totp': 'Confirmar',

  'panel.login.title': 'Panel de empresa',

  'panel.login.totpCode':
    'Poné el código de seis dígitos de tu app de autenticación.',

  'panel.login.totpRequired':
    'El segundo paso es obligatorio. Escaneá el código con tu app de autenticación.',

  'panel.login.weakPassword': 'La contraseña no cumple los mínimos.',

  'panel.login.website': 'Sitio web (opcional)',

  'panel.members.add': 'Designar',

  'panel.members.empty': 'Todavía no hay nadie designado.',

  'panel.members.hint':
    'Quiénes de JobIt forman parte de tu empresa. Figuran en la ficha; no entran al panel ni publican por estar acá.',

  'panel.members.placeholder': '@handle de JobIt',

  'panel.members.remove': 'Quitar a {name}',

  'panel.members.title': 'Miembros',

  'panel.metrics.alerts':
    'Alertas por correo: te avisamos si una oferta tiene un pico de vistas y nadie sale al aviso, o si lleva una semana sin una visita.',

  'panel.metrics.alertsNoEmail':
    'No tenés ningún correo verificado: sin uno no podemos avisarte.',

  'panel.metrics.alertsOff': 'Apagar alertas',

  'panel.metrics.alertsOn': 'Prender alertas',

  'panel.metrics.applies': 'Postulaciones',

  'panel.metrics.appliesHint': 'Postulaciones confirmadas',

  'panel.metrics.before': 'Antes: {n} · sin base para comparar',

  'panel.metrics.byCategory': 'Por rubro',

  'panel.metrics.byOffer': 'Por publicación',

  'panel.metrics.chart': 'Vistas, clics y postulaciones por día',

  'panel.metrics.clicks': 'Clics al aviso',

  'panel.metrics.clicksHint': 'Clics al aviso original',

  'panel.metrics.days': '{n} días',

  'panel.metrics.emptyActivity': 'Sin actividad en esta ventana.',

  'panel.metrics.emptyWindow': 'Todavía no hay actividad en esta ventana.',

  'panel.metrics.funnel': 'Embudo: vistas → clics al aviso → postulaciones',

  'panel.metrics.funnelHint':
    'El porcentaje es la parte que pasó al paso siguiente. Un clic es salir al aviso original; la postulación cuenta solo si la persona confirma que la mandó, así que es un piso y no un total.',

  'panel.metrics.keywords': 'Palabras clave de tus publicaciones',

  'panel.metrics.keywordsHint':
    'Las habilidades que nombran tus avisos. Son las que va a usar el recomendador para acercarte a quien busca lo que ofrecés.',

  'panel.metrics.mostApplied': 'Más postulaciones',

  'panel.metrics.mostViewed': 'Tus puestos más vistos',

  'panel.metrics.noApplies': 'Todavía no hay postulaciones en esta ventana.',

  'panel.metrics.noBefore': 'Sin datos del período anterior',

  'panel.metrics.noBeforeRange':
    'No hay actividad registrada entre {from} y {to}, así que no hay variación para mostrar.',

  'panel.metrics.noSearches':
    'Todavía no hay búsquedas registradas en esta ventana.',

  'panel.metrics.noViews': 'Todavía no hay vistas en esta ventana.',

  'panel.metrics.offersOne': '{n} oferta',

  'panel.metrics.offersOther': '{n} ofertas',

  'panel.metrics.perDay': 'Actividad por día',

  'panel.metrics.previousValue': '(antes {n})',

  'panel.metrics.privacy':
    'Estos números son contadores agregados —por oferta y por día— y búsquedas anónimas: dicen cuántas veces, nunca quién. Salen del mismo envío anónimo de estadísticas que la persona puede apagar, así que son una muestra de quien lo tiene prendido.',

  'panel.metrics.published': 'Publicadas',

  'panel.metrics.searched': 'Puestos más buscados en JobIt',

  'panel.metrics.views': 'Vistas',

  'panel.metrics.viewsBefore': 'vistas antes',

  'panel.metrics.viewsHint': 'Vistas de la ficha',

  'panel.offer.archived': 'Archivada',

  'panel.offer.draft': 'Borrador',

  'panel.offer.published': 'Publicada',

  'panel.offers.all': 'Todas',

  'panel.offers.archive': 'Archivar',

  'panel.offers.backToDraft': 'Volver a borrador',

  'panel.offers.edit': 'Editar',

  'panel.offers.empty': 'Todavía no publicaste nada.',

  'panel.offers.emptyFilter': 'Nada en ese estado.',

  'panel.offers.noExperience': 'sin experiencia',

  'panel.offers.notApproved': 'Tu empresa todavía no está aprobada',

  'panel.offers.publish': 'Publicar',
  'panel.offers.questions': 'Preguntas',
  'panel.offers.applications': 'Postulaciones',
  'panel.offers.boost': 'Destacar {days} días ($ {price})',
  'panel.offers.featuredUntil': 'Destacada hasta el {date}',
  'panel.apps.intro':
    'Descartar borra la postulación del servidor y le avisa a la persona. Las respuestas se guardan cifradas hasta 30 días después de cerrar la oferta.',
  'panel.apps.any': 'Cualquiera',
  'panel.apps.emptyFilter': 'Nadie respondió así.',
  'panel.apps.empty': 'Todavía nadie se postuló desde JobIt.',
  'panel.apps.discardPicked': 'Descartar marcadas ({n})',
  'panel.apps.discardPickedSure': 'Confirmá: descartar {n}',
  'panel.apps.discardUnmet': 'Descartar las que no cumplen ({n})',
  'panel.apps.discardUnmetSure': 'Confirmá: descartar las que no cumplen',
  'panel.apps.unmetSuffix': ' · no cumple',
  'panel.apps.loadError': 'No se pudo cargar.',
  'panel.apps.discardError': 'No se pudo descartar.',
  'panel.q.title': 'Preguntas y requisitos',
  'panel.q.intro':
    'Quien busca las ve antes de postularse. Una respuesta que descarta es un requisito: te deja filtrar sin leer de a una.',
  'panel.q.typeLabel': 'Tipo de pregunta',
  'panel.q.typeYesNo': 'Sí / No',
  'panel.q.typeChoice': 'Opción',
  'panel.q.typeText': 'Texto corto',
  'panel.q.removeQuestion': 'Quitar pregunta',
  'panel.q.questionPlaceholder': 'La pregunta',
  'panel.q.optionPlaceholder': 'Opción {n}',
  'panel.q.discards': 'Descarta',
  'panel.q.removeOption': 'Quitar opción',
  'panel.q.addOption': 'Opción',
  'panel.q.discardIf': 'Descarta si responde',
  'panel.q.nothing': 'Nada',
  'panel.q.addQuestion': 'Agregar pregunta',
  'panel.q.save': 'Guardar preguntas',
  'panel.q.saved': 'Guardadas.',
  'panel.q.failed': 'no se pudo',

  'panel.offers.salaryFrom': 'desde {value}',

  'panel.offers.salaryRange': '{from} a {to}',

  'panel.offers.salaryUpTo': 'hasta {value}',

  'panel.pending':
    'Tu cuenta está pendiente de aprobación. Podés cargar tus ofertas como borrador y van a salir al tablero en cuanto la aprobemos.',

  'panel.phone.country': 'País del teléfono',

  'panel.phone.noMatch': 'Ningún país con ese nombre.',

  'panel.phone.search': 'Buscar país',

  'panel.phone.searchPlaceholder': 'Buscar país…',

  'panel.privacy.description':
    'Qué se muestra en la ficha pública de la empresa. Lo que apagues no se publica, aunque esté cargado.',

  'panel.privacy.email': 'Correo de contacto',

  'panel.privacy.emailHint': 'El correo público de la empresa.',

  'panel.privacy.members': 'Miembros',

  'panel.privacy.membersHint': 'Quiénes de JobIt forman parte de la empresa.',

  'panel.privacy.phone': 'Teléfono',

  'panel.privacy.phoneHint': 'El número de contacto.',

  'panel.privacy.website': 'Sitio web',

  'panel.privacy.websiteHint': 'Solo si el dominio está verificado.',

  'panel.qr.expand': 'Ampliar el código QR',

  'panel.qr.expanded': 'Código QR ampliado',

  'panel.qr.label': 'Código QR para la app de autenticación',

  'panel.register.contacto': 'Contacto',

  'panel.register.contactoHint':
    'Por dónde te escribimos para avisarte cuando aprobemos el alta.',

  'panel.register.empresa': 'Empresa',

  'panel.register.empresaHint': 'Cómo se llama tu empresa y dónde encontrarla.',

  'panel.register.seguridad': 'Seguridad',

  'panel.register.seguridadHint':
    'La contraseña con la que vas a entrar al panel.',

  'panel.remote.hybrid': 'Híbrido',

  'panel.remote.onSite': 'Presencial',

  'panel.remote.remote': 'Remoto',

  'panel.reset.failed': 'no se pudo cambiar',

  'panel.reset.hint':
    'Con la contraseña nueva vas a tener que activar el segundo paso otra vez.',

  'panel.reset.submit': 'Guardar y entrar',

  'panel.reset.title': 'Elegí una contraseña nueva',

  'panel.route.otherCompany':
    'Esta dirección es de otra empresa: te trajimos a la tuya.',

  'panel.url': 'https://…',

  'panel.save': 'Guardar',

  'panel.save.error': 'No se pudo guardar.',

  'panel.save.pending': 'Sin conexión. Se guarda cuando vuelva.',

  'panel.save.retry': 'Reintentar',

  'panel.save.saving': 'Guardando…',

  'panel.saved': 'Guardado.',

  'panel.security.noTotpBody':
    'El servidor todavía no tiene activada la verificación en dos pasos: tu empresa no es visible y no puede publicar ofertas hasta que esté activa. Se te va a ofrecer activarla en cuanto el servidor lo soporte.',

  'panel.security.noTotpTitle': 'Falta activar la verificación en dos pasos',

  'panel.security.appCode': 'Código de la app (2FA)',

  'panel.security.codes':
    'Guardá estos códigos de respaldo. No se vuelven a mostrar.',

  'panel.security.confirmPassword': 'Confirmá con tu contraseña',

  'panel.security.deactivate.after':
    ' para elegir una contraseña nueva y volver a entrar. Vence en 30 minutos.',

  'panel.security.deactivate.afterEmails': ': es la única puerta para volver.',

  'panel.security.deactivate.before':
    'La cuenta quedó desactivada. Te mandamos un enlace a',

  'panel.security.deactivate.beforeEmails':
    'Para desactivar la cuenta primero cargá y verificá un correo de recuperación en la sección',

  'panel.security.deactivate.description':
    'Apaga la cuenta y sus publicaciones hasta que la recuperes por el correo alterno. No borra nada: podés volver cuando quieras.',

  'panel.security.deactivate.submit': 'Desactivar la cuenta',

  'panel.security.deactivate.title': 'Desactivar cuenta',

  'panel.security.deactivate.warning':
    'Tus publicaciones dejan de verse y no vas a poder entrar hasta recuperar la cuenta.',

  'panel.security.enterAgain': 'Volver a entrar',

  'panel.security.lockdown.description':
    'Si creés que alguien más tiene acceso, cerrá la sesión en todos los dispositivos y renová tus códigos de respaldo.',

  'panel.security.lockdown.done':
    'Se cerró la sesión en todos los dispositivos, incluida esta. Volvé a entrar con tu contraseña y tu segundo paso.',

  'panel.security.lockdown.open': 'Cerrar sesión en todos los dispositivos',

  'panel.security.lockdown.submit': 'Cerrar todo y renovar códigos',

  'panel.security.lockdown.title': 'Sesiones y emergencia (lockdown)',

  'panel.security.password.change': 'Cambiar contraseña',

  'panel.security.password.current': 'Contraseña actual',

  'panel.security.password.description':
    'Para cambiarla hacen falta tu contraseña actual, el código de tu app de autenticación y un código que mandamos al correo verificado.',

  'panel.security.password.done': 'Contraseña cambiada.',

  'panel.security.password.emailCode': 'Código del correo',

  'panel.security.password.mismatch': 'Las contraseñas no coinciden.',

  'panel.security.password.next': 'Contraseña nueva',

  'panel.security.password.repeat': 'Repetí la contraseña nueva',

  'panel.security.password.resend': 'Reenviar',

  'panel.security.password.sendCode': 'Mandar código',

  'panel.security.password.sentHint':
    'Se manda al primer correo verificado de la empresa.',

  'panel.security.password.sentTo': 'Código enviado a {email}.',

  'panel.security.password.title': 'Contraseña',

  'panel.security.passwordLabel': 'Contraseña',

  'panel.security.totp.active': 'segundo paso está activo',

  'panel.security.totp.after':
    'y es obligatorio. Te quedan {n} códigos de respaldo sin usar.',

  'panel.security.totp.before': 'El',

  'panel.security.totp.change': 'Cambiar 2FA',

  'panel.security.totp.confirm': 'Confirmar cambio',

  'panel.security.totp.description':
    'El código de tu app de autenticación. Cambialo si querés pasarlo a otro teléfono o si creés que alguien más lo tiene.',

  'panel.security.totp.done':
    'Segundo paso cambiado. Se cerró la sesión en los demás dispositivos y se renovaron tus códigos de respaldo.',

  'panel.security.totp.manual': '¿No podés escanear? Cargá esta clave a mano:',

  'panel.security.totp.newCode': 'Código de la app nueva',

  'panel.security.totp.off':
    'El segundo paso todavía no está activo en esta cuenta.',

  'panel.security.totp.scan':
    'Escaneá el código con la app de autenticación y poné el de seis dígitos para confirmar el cambio. El código viejo sigue andando hasta que confirmes.',

  'panel.security.totp.title': 'Segundo paso (2FA)',

  'panel.service.draft': 'Borrador',

  'panel.service.pending': 'Esperando',

  'panel.service.published': 'Publicado',

  'panel.service.suspended': 'Suspendido',

  'panel.socials.description':
    'Poné el usuario o el enlace completo, da igual: nos fijamos cuál es y armamos la dirección.',

  'panel.socials.placeholder': '{network}: usuario o enlace',

  'panel.socials.title': 'Redes sociales',

  'panel.tab.account': 'Empresa',

  'panel.tab.metrics': 'Resumen',

  'panel.tab.offers': 'Publicaciones',

  'panel.verify.billing': 'Correo de facturación verificado.',

  'panel.verify.contact': 'Correo de contacto verificado.',

  'panel.verify.error':
    'No pudimos verificar el correo: el enlace venció o no vale.',

  'panel.verify.ok': 'Correo verificado.',

  'panel.verify.recovery': 'Correo de recuperación verificado.',

  'panel.verify.support': 'Correo de soporte verificado.',

  'panel.verifyDomain.after':
    '. El sitio queda verificado mientras el registro exista; se vuelve a comprobar cada 24 horas.',

  'panel.verifyDomain.before': 'Cargá este registro TXT en el DNS de',

  'panel.verifyDomain.check': 'Verificar ahora',

  'panel.verifyDomain.copy': 'Copiar el valor',

  'panel.verifyDomain.name': 'Nombre',

  'panel.verifyDomain.notFound': 'No encontramos el registro.',

  'panel.verifyDomain.ok': 'Listo: el dominio quedó verificado.',

  'panel.verifyDomain.notPublic':
    'Hasta verificarlo, tu empresa no es pública: no aparece en el directorio, no tiene página pública y no publica ofertas.',

  'panel.verifyDomain.value': 'Valor',

  'panel.verifyDomain.verified': 'Dominio verificado',

  'admin.admins.cancel': 'Cancelar',
  'admin.admins.copied': 'Copiado',
  'admin.admins.copy': 'Copiar',
  'admin.admins.created': 'Alta {date}',
  'admin.admins.hint':
    'Quién puede entrar al panel. Cada cuenta tiene su contraseña y su propio segundo paso. Un enlace de invitación sirve una sola vez y vence a las 48 horas.',
  'admin.admins.invite': 'Crear enlace de invitación',
  'admin.admins.inviteExpires': 'Vence el {date} (UTC) y sirve una sola vez.',
  'admin.admins.inviteLink': 'Enlace de invitación',
  'admin.admins.inviteReady':
    'Enlace creado. Se muestra una sola vez: copialo ahora y mandáselo a quien invitás.',
  'admin.admins.invitedBy': 'invitó {name}',
  'admin.admins.revoke': 'Revocar',
  'admin.admins.revokeConfirm':
    'Revocar cierra todas sus sesiones y esa cuenta no vuelve a entrar. No se puede deshacer.',
  'admin.admins.revokeYes': 'Sí, revocar',
  'admin.admins.revoked': 'Revocado el {date}',
  'admin.admins.title': 'Admins',
  'admin.admins.you': 'vos',
  'admin.company.add': 'Agregar empresa',

  'admin.company.approve': 'Aprobar',

  'admin.company.create': 'Crear',

  'admin.company.email': 'Correo',

  'admin.company.name': 'Nombre',

  'admin.company.notes': 'Notas internas',

  'admin.company.pendingHint': 'Entra como pendiente',

  'admin.company.saveNote': 'Guardar nota',

  'admin.company.site': 'Sitio',

  'admin.company.website': 'https://sitio.com',

  'admin.company.websiteLabel': 'Sitio web',

  'admin.company.suspend': 'Suspender',

  'admin.count': '{n} empresas',

  'admin.countOne': '1 empresa',

  'admin.empty': 'Todavía no hay empresas. Agregá la primera.',

  'admin.emptyFilter': 'Nada que coincida con eso.',

  'admin.form.invalidCode': 'El código tiene seis dígitos.',
  'admin.form.invalidPassword':
    'La contraseña necesita al menos 10 caracteres.',
  'admin.form.missing': 'Falta completar este campo.',
  'admin.form.summaryInvalid': 'No cierra:',
  'admin.form.summaryMissing': 'Falta completar:',
  'admin.gsc.clicks': 'Clics',

  'admin.gsc.empty': 'Google todavía no devolvió consultas para {from} a {to}.',

  'admin.gsc.failed': 'no se pudo leer',

  'admin.gsc.hint':
    'Consultas que llevaron a JobIt desde Google Search Console. Opcional.',

  'admin.gsc.impressions': 'Impr.',

  'admin.gsc.off':
    'Apagado. Se prende con GSC_SITE_URL y GSC_SERVICE_ACCOUNT_FILE en api/.env; la guía está en docs/search-console.md.',

  'admin.gsc.position': 'Pos.',

  'admin.gsc.ctr': 'CTR',

  'admin.gsc.query': 'Consulta',

  'admin.gsc.pagesTitle': 'Páginas',

  'admin.gsc.page': 'Página',

  'admin.gsc.title': 'Búsquedas en Google',

  'admin.gsc.totals':
    '{from} a {to} · {clicks} clics y {impressions} impresiones en las {rows} consultas de arriba.',

  'admin.invite.hint':
    'Elegí tu usuario y tu contraseña y activá el segundo paso. El enlace sirve una sola vez.',
  'admin.invite.invalid':
    'Este enlace no vale o venció. Pedile uno nuevo a quien te invitó.',
  'admin.invite.title': 'Te invitaron al panel',
  'admin.invite.toLogin': 'Ir al ingreso',
  'admin.login.back': 'Volver',
  'admin.login.code': 'Código de seis dígitos',
  'admin.login.codeHint':
    'Abrí tu app de autenticación y escribí el código de ahora.',
  'admin.login.failed': 'no se pudo entrar',

  'admin.login.hint': 'Administración de empresas. Nada de acá es público.',

  'admin.login.next': 'Continuar',
  'admin.login.password': 'Clave',

  'admin.login.submit': 'Entrar',

  'admin.login.title': 'Panel de JobIt',

  'admin.login.username': 'Usuario',
  'admin.offer.stuck':
    'La empresa no está aprobada, así que esto no sale al tablero.',

  'admin.offers.approveFirst': 'Primero aprobá una empresa',

  'admin.offers.company': 'Empresa…',

  'admin.offers.create': 'Crear',

  'admin.offers.draftHint': 'Nace en borrador',

  'admin.offers.empty': 'Todavía no hay ofertas propias.',

  'admin.offers.noCompany':
    'Aprobá una empresa y vas a poder publicarle ofertas.',

  'admin.offers.publish': 'Publicar oferta',

  'admin.search': 'Buscar',

  'admin.services.approve': 'Aprobar',

  'admin.services.autoRejected':
    'El filtro lo devolvió a borrador solo. Se puede aprobar igual.',

  'admin.services.deleted': 'cuenta borrada',

  'admin.services.demote': 'Bajar',

  'admin.services.edited': ' · corregida',

  'admin.services.empty': 'No hay nada para revisar.',

  'admin.services.extra': 'Extra: ',

  'admin.services.flagged': '{n} calificaciones denunciadas',

  'admin.services.flaggedOne': 'Una calificación denunciada',

  'admin.services.keep': 'Dejarla',

  'admin.services.noText': 'Sin texto: es solo la nota.',

  'admin.services.reject': 'Rechazar',

  'admin.services.reply': 'Respondió: {text}',

  'admin.services.reported': '{n} con denuncias',

  'admin.services.reviewHint':
    'Bajarla la saca del promedio. Dejarla solo cierra la denuncia.',

  'admin.services.waiting': '{n} servicios esperando',

  'admin.services.waitingOne': '1 servicio esperando',

  'admin.boosts.lead':
    'Destacados a mano, sin cobro todavía: aparecer antes en la lista, siempre marcado. Un destacado vence solo el día que dice su fila.',

  'admin.boosts.empty': 'No hay servicios publicados para destacar.',

  'admin.boosts.activeTitle': 'Destacados ahora',

  'admin.boosts.activeEmpty': 'Ninguno ahora.',

  'admin.boosts.allTitle': 'Servicios publicados',

  'admin.boosts.until': 'hasta el {date}',

  'admin.boosts.days': 'Días de destacado',

  'admin.boosts.daysOption': '{n} días',

  'admin.boosts.grant': 'Destacar',

  'admin.boosts.extend': 'Extender',

  'admin.boosts.revoke': 'Quitar',

  'admin.boosts.revokeAria': 'Quitar el destacado a {title}',
  'admin.boosts.services': 'Servicios',
  'admin.boosts.offers': 'Empleos',
  'admin.boosts.offersEmpty': 'No hay ofertas publicadas para destacar.',
  'admin.boosts.offersAll': 'Ofertas publicadas',

  'admin.treg.lead':
    'Plan premium de cuentas de usuario: cupo alto de la clave compartida de Treg. Hasta que haya cobro se otorga a mano; vence solo por fecha.',
  'admin.treg.handle': 'Handle de la cuenta',
  'admin.treg.handlePlaceholder': 'faku',
  'admin.treg.days': 'Días de plan',
  'admin.treg.grant': 'Otorgar plan',
  'admin.treg.until': 'hasta el {date}',
  'admin.treg.activeTitle': 'Planes vigentes',
  'admin.treg.activeEmpty': 'Ninguno ahora.',
  'admin.treg.expiredTitle': 'Planes vencidos',
  'admin.treg.revoke': 'Quitar',
  'admin.treg.revokeAria': 'Quitar el plan a {handle}',
  'admin.treg.empty': 'Todavía no hay planes otorgados.',
  'admin.treg.invalid': 'Escribí el handle de una cuenta',

  'admin.setup.finish': 'Crear la cuenta',
  'admin.setup.hint':
    'Todavía no hay administradores. Para reclamar el panel hay que demostrar que se tiene acceso al servidor.',
  'admin.setup.manual': 'O cargá esta clave a mano en la app:',
  'admin.setup.notReady':
    'El panel está apagado: al servidor le falta JOBIT_SECRET_KEY_FILE. Sin la clave de cifrado no se puede entrar ni configurar.',
  'admin.setup.password': 'Elegí una contraseña',
  'admin.setup.passwordHint':
    'Al menos 10 caracteres, con más de un tipo (mayúsculas, minúsculas, números o símbolos).',
  'admin.setup.proof': 'Token del servidor o clave heredada',
  'admin.setup.proofHint':
    'El token está en el archivo admin-setup.token, junto a la base de datos. En un despliegue que ya tenía panel también vale la clave de ADMIN_PASSWORD_HASH.',
  'admin.setup.qrHint':
    'Escaneá el QR con tu app de autenticación y escribí el código. La cuenta se crea recién con el código.',
  'admin.setup.start': 'Continuar',
  'admin.setup.title': 'Primera configuración',
  'admin.setup.username': 'Elegí un usuario',
  'admin.tab.admins': 'Admins',
  'admin.changelog.lead':
    'Todas las versiones, incluidas las internas que no se muestran en público.',
  'admin.tab.changelog': 'Changelog',
  'admin.tab.companies': 'Empresas',

  'admin.tab.featured': 'Destacados',
  'admin.tab.feedback': 'Feedback',

  'admin.tab.metrics': 'Métricas',

  'admin.tab.offers': 'Ofertas',

  'admin.tab.services': 'Servicios',

  'admin.tab.treg': 'Treg',

  'admin.tab.usage': 'Uso',
  'admin.feedback.lead':
    'Lo que reporta quien usa la app: bugs, ideas u otra cosa.',
  'admin.feedback.empty': 'Todavía no llegó feedback.',
  'admin.feedback.loading': 'Cargando feedback…',
  'admin.feedback.refresh': 'Actualizar',
  'admin.feedback.failed': 'No se pudo cargar el feedback.',
  'admin.feedback.open': 'Abierto',
  'admin.feedback.resolved': 'Resuelto',
  'admin.feedback.times': '{count} veces',
  'admin.feedback.reports': 'Ver {count} reportes',
  'admin.feedback.resolve': 'Marcar resuelto',
  'admin.feedback.reopen': 'Reabrir',
  'admin.feedback.status.open': 'Abierto',
  'admin.feedback.status.in_progress': 'En curso',
  'admin.feedback.status.resolved': 'Resuelto',
  'admin.feedback.status.dismissed': 'Descartado',
  'admin.feedback.changeStatus': 'Cambiar estado',
  'admin.feedback.columnEmpty': 'Sin reportes.',
  'admin.feedback.boardLabel': 'Tablero de feedback por estado',
  'admin.feedback.userStatus.active': 'Cuenta activa',
  'admin.feedback.userStatus.suspended': 'Cuenta suspendida',
  'admin.feedback.userStatus.unknown': 'Cuenta en otro estado',
  'admin.feedback.tab.report': 'Reporte',
  'admin.feedback.tab.context': 'Contexto',
  'admin.feedback.tab.person': 'Persona',
  'admin.feedback.tab.comments': 'Comentarios',
  'admin.feedback.detailSections': 'Secciones del reporte',
  'admin.feedback.contextEmpty': 'Sin contexto adicional.',
  'admin.feedback.screenshotZoom': 'Ampliar captura',
  'admin.feedback.screenshotClose': 'Cerrar captura',
  'admin.feedback.kind.bug': 'Problema',
  'admin.feedback.kind.idea': 'Idea',
  'admin.feedback.kind.other': 'Otro',
  'admin.feedback.kind.report': 'Contenido',
  'admin.feedback.contact': 'Contacto',
  'admin.feedback.url': 'Página',
  'admin.feedback.element': 'Elemento marcado',
  'admin.feedback.openDetail': 'Abrir',
  'admin.feedback.close': 'Cerrar',
  'admin.feedback.detailTitle': 'Detalle del reporte',
  'admin.feedback.profile': 'Perfil',
  'admin.feedback.anonymous': 'Reporte anónimo',
  'admin.feedback.anonymousHint':
    'La persona no tenía sesión iniciada al reportar.',
  'admin.feedback.userLabel': 'Usuario',
  'admin.feedback.displayName': 'Nombre',
  'admin.feedback.statusLabel': 'Estado',
  'admin.feedback.accountCreated': 'Cuenta creada',
  'admin.feedback.email': 'Email',
  'admin.feedback.emailVerified': 'Verificado',
  'admin.feedback.emailNotVerified': 'Sin verificar',
  'admin.feedback.hasEmail': 'Email cargado',
  'admin.feedback.noEmail': 'Sin email cargado',
  'admin.feedback.twoFactor': 'Verificación en dos pasos',
  'admin.feedback.twoFactorOn': 'Activada',
  'admin.feedback.twoFactorOff': 'Desactivada',
  'admin.feedback.activity': 'Actividad',
  'admin.feedback.lastSeen': 'Última actividad',
  'admin.feedback.neverSeen': 'Sin actividad registrada',
  'admin.feedback.devices': 'Dispositivos',
  'admin.feedback.deviceEmpty': 'Sin dispositivos registrados.',
  'admin.feedback.services': 'Servicios',
  'admin.feedback.servicesCount': '{published} de {total} publicados',
  'admin.feedback.reviews': 'Reseñas',
  'admin.feedback.applications': 'Postulaciones',
  'admin.feedback.feedbackSent': 'Reportes enviados',
  'admin.feedback.syncedAt': 'Datos sincronizados',
  'admin.feedback.notSynced': 'Sin sincronizar',
  'admin.feedback.context': 'Contexto',
  'admin.feedback.pageTitle': 'Título de la página',
  'admin.feedback.viewport': 'Pantalla',
  'admin.feedback.viewportSize': '{width}×{height}',
  'admin.feedback.scroll': 'Scroll',
  'admin.feedback.scrollPosition': '{x}, {y}',
  'admin.feedback.actions': 'Acciones recientes',
  'admin.feedback.actionsEmpty': 'Sin acciones registradas.',
  'admin.feedback.selector': 'Selector',
  'admin.feedback.role': 'Rol',
  'admin.feedback.tag': 'Etiqueta',
  'admin.feedback.elementText': 'Texto',
  'admin.feedback.rect': 'Rectángulo',
  'admin.feedback.screenshot': 'Captura',
  'admin.feedback.screenshotAlt': 'Captura enviada con el reporte',
  'admin.feedback.screenshotEmpty': 'Sin captura.',
  'admin.feedback.screenshotOpen':
    'Tocá la captura para verla en tamaño completo.',
  'admin.feedback.comments': 'Comentarios',
  'admin.feedback.commentsCount': '{count} comentarios',
  'admin.feedback.commentsCountOne': '1 comentario',
  'admin.feedback.commentsCountMany': '{count} comentarios',
  'admin.feedback.commentsEmpty': 'Todavía no hay comentarios.',
  'admin.feedback.commentLabel': 'Agregar un comentario',
  'admin.feedback.commentPlaceholder': 'Escribí un comentario para el equipo…',
  'admin.feedback.commentSend': 'Enviar comentario',
  'admin.feedback.commentSending': 'Enviando…',
  'admin.feedback.commentEmptyError': 'Escribí un comentario antes de enviar.',
  'admin.feedback.commentFailed': 'No se pudo enviar el comentario.',

  'admin.title': 'JobIt · Panel',

  'admin.usage.activity': 'Actividad',

  'admin.usage.activityNote':
    'Una franja por conteo; pasá por un día para ver sus números.',

  'admin.usage.applications': 'Postulaciones',

  'admin.usage.applies': 'Clicks en postular',

  'admin.usage.categories': 'Rubros que se postulan',

  'admin.usage.categoriesNote': 'El rubro de la oferta que se clickeó.',

  'admin.usage.channels': 'Medios de contacto',

  'admin.usage.channelsEmpty': 'Ningún contacto.',

  'admin.usage.channelsNote': 'Por dónde se contacta, nunca quién.',

  'admin.usage.closed': 'Cerradas',

  'admin.usage.dayTitle':
    '{day} · {summaries} resúmenes · {searches} búsquedas · {applies} postular',

  'admin.usage.demand': 'Rubros con más demanda',

  'admin.usage.demandNote': 'Búsquedas, vistas y contactos por rubro.',

  'admin.usage.education': 'Nivel educativo',

  'admin.usage.educationEmpty': 'Nadie cargó su nivel.',

  'admin.usage.educationNote': 'Lo que cargó quien mandó el resumen.',

  'admin.usage.empty': 'Sin resultados',

  'admin.usage.emptyRoles': 'Búsquedas sin resultados',

  'admin.usage.emptyRolesEmpty': 'Toda búsqueda devolvió algo.',

  'admin.usage.emptyRolesNote': 'Lo que se busca y el tablero no tiene.',

  'admin.usage.filter.category': 'Rubro',

  'admin.usage.filter.days': 'Antigüedad',

  'admin.usage.filter.department': 'Departamento',

  'admin.usage.filter.jobType': 'Jornada',

  'admin.usage.filter.level': 'Nivel',

  'admin.usage.filter.noExperience': 'Sin experiencia',

  'admin.usage.filter.q': 'Texto',

  'admin.usage.filter.remote': 'Modalidad',

  'admin.usage.filter.salary': 'Sueldo',

  'admin.usage.filter.sort': 'Orden',

  'admin.usage.filter.source': 'Fuente',

  'admin.usage.filters': 'Filtros usados',

  'admin.usage.filtersEmpty': 'Nadie filtró todavía.',

  'admin.usage.filtersNote': 'Cuáles se usan, nunca con qué valor.',

  'admin.usage.interviews': 'Entrevistas',

  'admin.usage.jobs': 'Ofertas más clickeadas',

  'admin.usage.jobsEmpty': 'Ningún click en postular.',

  'admin.usage.jobsNote': 'Cuántas veces se abrió el aviso original.',

  'admin.usage.notLoaded': 'Sin cargar',

  'admin.usage.nothing': 'Nada todavía.',

  'admin.usage.ofTotal': 'de {n}',

  'admin.usage.privacy':
    'Sale de stats.jsonl y events.jsonl, que se escriben sin identificador y con el día y nunca la hora: son filas contadas, no personas.',

  'admin.usage.quiet':
    'Todavía no llegó nada en esta ventana. Se llena solo cuando alguien usa la app con el interruptor de estadísticas prendido.',

  'admin.usage.refresh': 'Actualizar',

  'admin.usage.roles': 'Qué se busca',

  'admin.usage.rolesEmpty': 'Nadie buscó todavía.',

  'admin.usage.rolesNote': 'El puesto que nombra lo que se escribió.',

  'admin.usage.saved': 'Guardadas',

  'admin.usage.searches': 'Búsquedas',

  'admin.usage.sections': 'Áreas más vistas',

  'admin.usage.sectionsEmpty': 'Nadie abrió secciones todavía.',

  'admin.usage.sectionsNote':
    'Qué sección principal se abrió, sin URL ni filtros.',

  'admin.usage.serviceContacted': 'Contactados',

  'admin.usage.serviceContacts': '{n} contactos',

  'admin.usage.servicePublished': 'Publicados',

  'admin.usage.serviceSearches': 'Búsquedas de servicios',

  'admin.usage.serviceViewed': 'Vistos',

  'admin.usage.serviceViews': '{n} vistas',

  'admin.usage.sources': 'Fuentes',

  'admin.usage.sourcesEmpty': 'Nadie guardó ofertas todavía.',

  'admin.usage.sourcesNote': 'Las fuentes de lo que quedó guardado.',

  'admin.usage.summaries': 'Resúmenes diarios',

  'admin.usage.summariesNote': 'uno por navegador por día',

  'admin.usage.top': 'Servicios más vistos',

  'admin.usage.topEmpty': 'Ninguno recibió visitas.',

  'admin.usage.topNote': 'Por contactos y después por vistas.',

  'admin.usage.tracking.apply': 'Postular',

  'admin.usage.unmet': 'Rubros sin servicios',

  'admin.usage.unmetEmpty': 'Todo rubro buscado tiene servicios.',

  'admin.metrics.offers': 'Oferta',
  'admin.metrics.offersActive': 'Ofertas activas hoy',
  'admin.metrics.offersNew': 'Nuevas en el rango',
  'admin.metrics.newPerDay': 'Nuevas por día',
  'admin.metrics.bySource': 'Por fuente',
  'admin.metrics.byCategory': 'Por rubro',
  'admin.metrics.byDepartment': 'Por departamento',
  'admin.metrics.noExperience': 'Sin experiencia',
  'admin.metrics.withSalary': 'Con sueldo publicado',
  'admin.metrics.salaryMedian': 'Sueldo mediano (punto medio del rango)',
  'admin.metrics.companies': 'Empresas',
  'admin.metrics.companiesTotal': 'En el directorio',
  'admin.metrics.withAccount': 'Con cuenta del panel',
  'admin.metrics.directoryOnly': 'Solo en el directorio',
  'admin.metrics.verifiedDomain': 'Con dominio verificado',
  'admin.metrics.publishedByCompanies': 'Ofertas propias publicadas',
  'admin.metrics.newCompanies': 'Empresas nuevas en el rango',
  'admin.metrics.demand': 'Demanda',
  'admin.metrics.method':
    'Eventos por día, sin usuarios únicos: JobIt no identifica personas, así que nadie puede contar cuántas fueron.',
  'admin.metrics.offerViews': 'Vistas de ofertas',
  'admin.metrics.offerClicks': 'Clics al aviso original',
  'admin.metrics.confirmedApplies': 'Postulaciones confirmadas',
  'admin.metrics.topRoles': 'Puestos más buscados',
  'admin.metrics.topCategories': 'Rubros más postulados',
  'admin.metrics.funnelPerDay':
    'Embudo por día (vistas, clics, confirmaciones)',
  'admin.metrics.services': 'Servicios',
  'admin.metrics.providers': 'Cuentas que publican',
  'admin.metrics.newServices': 'Nuevos en el rango',
  'admin.metrics.serviceViews': 'Vistas de servicios',

  'admin.metrics.summaryTitle': 'JobIt · Resumen',
  'admin.metrics.whatIs':
    'JobIt reúne las ofertas de trabajo de Uruguay en un solo lugar y las ordena según lo que buscás.',
  'admin.metrics.period': 'Período',
  'admin.metrics.generatedOn': 'Generado el',
  'admin.metrics.servicesPublished': 'Servicios publicados',
  'admin.metrics.servicesPendingReview': 'Servicios pendientes de revisión',
  'admin.metrics.demandEventsPerDay': 'Eventos de demanda por día',
  'admin.metrics.health': 'Salud',
  'admin.metrics.lastScrape': 'Último scrapeo',
  'admin.metrics.uptime': 'API encendida hace',
  'admin.metrics.uptimeUnit': 'segundos',
  'admin.metrics.growthWeek': 'vs. semana anterior',
  'admin.metrics.growthMonth': 'vs. mes anterior',
  'admin.metrics.noPrevious': 'sin período anterior',
  'admin.metrics.rangeAll': 'Todo',
  'admin.metrics.downloadCsv': 'Descargar CSV',
  'admin.metrics.printSummary': 'Resumen imprimible',
  'admin.metrics.printNote':
    'JobIt no identifica personas: las cifras de uso son eventos por día. Este resumen no incluye correos ni datos de empresas.',
  'admin.metrics.generatedAt': 'Corte del',
  'admin.econ.nav': 'Secciones de métricas',
  'admin.econ.summary': 'Resumen',
  'admin.econ.health': 'Servicios y salud',
  'admin.econ.market': 'Mercado',
  'admin.econ.unit': 'Economía unitaria',
  'admin.econ.market.note':
    'Solo el lado que paga: buscar trabajo es gratis. Ingreso anual si las empresas de cada nivel pagaran el plan.',
  'admin.econ.market.tam': 'TAM: todas las empresas',
  'admin.econ.market.sam': 'SAM: las que contratan',
  'admin.econ.market.som': 'SOM: alcanzables en 3 años',
  'admin.econ.market.companies': '{n} empresas',
  'admin.econ.market.source': 'Empresas activas: {n}. {label}.',
  'admin.econ.market.registered': 'Cuentas de empresa hoy: {n}.',
  'admin.econ.unit.note':
    'Lo marcado como dato real sale de tus pagos; el resto son supuestos.',
  'admin.econ.unit.ltv': 'LTV',
  'admin.econ.unit.cac': 'CAC',
  'admin.econ.unit.ratio': 'LTV / CAC',
  'admin.econ.unit.payback': 'Recupero',
  'admin.econ.unit.months': '{n} meses',
  'admin.econ.unit.noData': 'Falta gasto y altas',
  'admin.econ.assumptions': 'Supuestos',
  'admin.econ.field.monthlyPriceUsd': 'Precio mensual (US$)',
  'admin.econ.field.hiringSharePct': 'Empresas que contratan (%)',
  'admin.econ.field.reachSharePct': 'Alcance en 3 años (%)',
  'admin.econ.field.grossMarginPct': 'Margen bruto (%)',
  'admin.econ.field.monthlyChurnPct': 'Bajas por mes (%)',
  'admin.econ.field.acquisitionSpendUsd': 'Gasto en captación del mes (US$)',
  'admin.econ.field.newPayingCompanies': 'Altas pagas del mes',
  'admin.econ.improve': 'Qué mejorar',
  'admin.econ.improve.note':
    'Lo que hay hoy, contado en vivo, y qué conviene hacer.',
  'admin.econ.glossary': 'Glosario',
  'admin.econ.glossary.note': 'Qué es cada término y cuánto da hoy.',
  'admin.econ.assumed': 'Supuesto',
  'admin.econ.measured': 'Dato real',
  'admin.econ.now.companies': 'Cuentas de empresa',
  'admin.econ.now.pro': 'Empresas con plan Pro',
  'admin.econ.now.premium': 'Usuarios premium',
  'admin.econ.now.paying': 'Pagaron en 30 días',
  'admin.econ.now.revenue': 'Ingresos en 30 días',
  'admin.econ.tip.noPayments':
    'Todavía no entró ningún pago: lo primero es cobrarle a una empresa y validar el precio.',
  'admin.econ.tip.cacCap':
    'Cargá gasto y altas para ver el CAC. Conviene que no pase de {n} por cliente.',
  'admin.econ.tip.ratioLow':
    'Cada cliente cuesta demasiado: LTV / CAC está por debajo de 3.',
  'admin.econ.tip.paybackLong':
    'Tardás más de un año en recuperar lo que cuesta un cliente.',
  'admin.econ.tip.churnHigh':
    'Las bajas pasan de 5 % por mes: preguntá por qué se van antes de captar más.',
  'admin.econ.tip.somGap':
    'Tenés {n} empresas registradas de las {total} que plantea el SOM.',
  'admin.econ.term.tam': 'TAM',
  'admin.econ.term.tam.def':
    'Mercado total: lo que entraría por año si todas las empresas del país pagaran el plan.',
  'admin.econ.term.sam': 'SAM',
  'admin.econ.term.sam.def':
    'La parte del TAM a la que le sirve el producto: las empresas que contratan.',
  'admin.econ.term.som': 'SOM',
  'admin.econ.term.som.def':
    'La parte del SAM que es realista conseguir en 3 años. Es la meta.',
  'admin.econ.term.ltv': 'LTV',
  'admin.econ.term.ltv.def':
    'Ganancia que deja un cliente en todo el tiempo que se queda.',
  'admin.econ.term.cac': 'CAC',
  'admin.econ.term.cac.def':
    'Lo que cuesta conseguir un cliente nuevo: gasto de captación dividido altas.',
  'admin.econ.term.ratio': 'LTV / CAC',
  'admin.econ.term.ratio.def':
    'Cuánto devuelve cada peso puesto en captar. Bien: 3 o más.',
  'admin.econ.term.payback': 'Recupero',
  'admin.econ.term.payback.def':
    'Meses hasta recuperar el CAC. Bien: menos de 12.',
  'admin.econ.term.churn': 'Churn (bajas)',
  'admin.econ.term.churn.def':
    'Porcentaje de clientes que deja de pagar cada mes. Bien: menos de 5 %.',
  'admin.econ.term.margin': 'Margen bruto',
  'admin.econ.term.margin.def':
    'Lo que queda de cada venta después del costo de dar el servicio.',
  'admin.econ.term.mrr': 'MRR (ingreso mensual)',
  'admin.econ.term.mrr.def': 'Plata que entró en los últimos 30 días.',

  'admin.usage.unmetNote': 'Se buscaron y no hay ni un servicio publicado.',

  'selftest.answer.1': 'Nada',

  'selftest.answer.2': 'Poco',

  'selftest.answer.3': 'Más o menos',

  'selftest.answer.4': 'Bastante',

  'selftest.answer.5': 'Del todo',

  'selftest.item.e1': 'Soy el alma de la fiesta.',

  'selftest.item.n1': 'Me estreso con facilidad.',

  'selftest.item.a1': 'Me preocupo poco por los demás.',

  'selftest.item.c1': 'Siempre llego con todo preparado.',

  'selftest.item.o1': 'Tengo un vocabulario amplio.',

  'selftest.item.e2': 'No soy de hablar mucho.',

  'selftest.item.n2': 'Casi siempre me siento en calma.',

  'selftest.item.a2': 'Me interesan las personas.',

  'selftest.item.c2': 'Dejo mis cosas tiradas por cualquier lado.',

  'selftest.item.o2': 'Me cuesta entender ideas abstractas.',

  'selftest.item.e3': 'Me siento a gusto entre la gente.',

  'selftest.item.n3': 'Me preocupo por las cosas.',

  'selftest.item.a3': 'Digo cosas que ofenden a las personas.',

  'selftest.item.c3': 'Presto atención a los detalles.',

  'selftest.item.o3': 'Tengo una imaginación vívida.',

  'selftest.item.e4': 'Prefiero quedarme en un segundo plano.',

  'selftest.item.n4': 'Rara vez me siento triste.',

  'selftest.item.a4': 'Me pongo en el lugar de los demás.',

  'selftest.item.c4': 'Desordeno todo lo que toco.',

  'selftest.item.o4': 'No me interesan las ideas abstractas.',

  'selftest.item.e5': 'Suelo iniciar las conversaciones.',

  'selftest.item.n5': 'Me inquieto con facilidad.',

  'selftest.item.a5': 'No me interesan los problemas de otras personas.',

  'selftest.item.c5': 'Hago las tareas enseguida.',

  'selftest.item.o5': 'Tengo muy buenas ideas.',

  'selftest.item.e6': 'Tengo poco para decir.',

  'selftest.item.n6': 'Me disgusto con facilidad.',

  'selftest.item.a6': 'Tengo buen corazón.',

  'selftest.item.c6': 'Me olvido seguido de guardar las cosas en su lugar.',

  'selftest.item.o6': 'No tengo buena imaginación.',

  'selftest.item.e7': 'En las fiestas hablo con muchas personas distintas.',

  'selftest.item.n7': 'Mi estado de ánimo cambia mucho.',

  'selftest.item.a7': 'En realidad no me interesan los demás.',

  'selftest.item.c7': 'Me gusta el orden.',

  'selftest.item.o7': 'Entiendo las cosas rápido.',

  'selftest.item.e8': 'No me gusta llamar la atención.',

  'selftest.item.n8': 'Tengo cambios de humor frecuentes.',

  'selftest.item.a8': 'Dedico tiempo a los demás.',

  'selftest.item.c8': 'Esquivo mis obligaciones.',

  'selftest.item.o8': 'Uso palabras difíciles.',

  'selftest.item.e9': 'No me molesta ser el centro de atención.',

  'selftest.item.n9': 'Me irrito con facilidad.',

  'selftest.item.a9': 'Percibo lo que sienten los demás.',

  'selftest.item.c9': 'Sigo un horario.',

  'selftest.item.o9': 'Me tomo tiempo para reflexionar sobre las cosas.',

  'selftest.item.e10': 'Me quedo en silencio frente a personas desconocidas.',

  'selftest.item.n10': 'A menudo me siento triste.',

  'selftest.item.a10': 'Hago que la gente se sienta cómoda.',

  'selftest.item.c10': 'Soy exigente con mi trabajo.',

  'selftest.item.o10': 'Se me ocurren muchas ideas.',

  'selftest.trait.extroversion': 'Extroversión',

  'selftest.trait.extroversion.low': 'Reserva',

  'selftest.trait.extroversion.high': 'Sociabilidad',

  'selftest.trait.amabilidad': 'Amabilidad',

  'selftest.trait.amabilidad.low': 'Franqueza',

  'selftest.trait.amabilidad.high': 'Cooperación',

  'selftest.trait.responsabilidad': 'Responsabilidad',

  'selftest.trait.responsabilidad.low': 'Flexibilidad',

  'selftest.trait.responsabilidad.high': 'Método',

  'selftest.trait.estabilidad': 'Estabilidad emocional',

  'selftest.trait.estabilidad.low': 'Sensibilidad',

  'selftest.trait.estabilidad.high': 'Serenidad',

  'selftest.trait.apertura': 'Apertura a lo nuevo',

  'selftest.trait.apertura.low': 'Practicidad',

  'selftest.trait.apertura.high': 'Curiosidad',

  'selftest.phrase.mid': 'En el medio',

  'selftest.phrase.side': 'Más cerca de {trait}',

  'selftest.reading.extroversion.low':
    'Rendís mejor con calma y de a pocos. Te cuesta menos trabajar solo o con un grupo chico, y la entrevista suele pedirte un poco más de energía de la que ponés a diario.',

  'selftest.reading.extroversion.mid':
    'Te movés bien tanto con gente como a solas. Podés adaptarte a un trabajo de mucho trato o a uno más tranquilo sin que te pese.',

  'selftest.reading.extroversion.high':
    'Ganás energía con el trato con otras personas. Te resulta natural hablar, presentarte y tomar la iniciativa en un equipo.',

  'selftest.reading.amabilidad.low':
    'Decís las cosas como son y ponés el resultado por delante. Sirve donde hay que decidir, negociar o marcar un límite; conviene cuidar el tono con el equipo.',

  'selftest.reading.amabilidad.mid':
    'Sabés ceder cuando hace falta y también defender tu postura. Tenés un punto medio entre colaborar y marcar tu opinión.',

  'selftest.reading.amabilidad.high':
    'Te importa cómo está la gente y tendés a colaborar y ayudar. Es una ventaja donde hay que cuidar, escuchar o sostener un buen clima de trabajo.',

  'selftest.reading.responsabilidad.low':
    'Te manejás con flexibilidad y te adaptás rápido a los cambios. Te cuesta más sostener rutinas y papeles muy estrictos; ayudan las listas y los recordatorios.',

  'selftest.reading.responsabilidad.mid':
    'Combinás orden con margen para improvisar. Cumplís con lo importante sin necesitar que todo esté planificado al detalle.',

  'selftest.reading.responsabilidad.high':
    'Tendés al método: planificás, cumplís con los plazos y cuidás los detalles. Los trabajos con procedimientos claros y que piden constancia te van a resultar naturales.',

  'selftest.reading.estabilidad.low':
    'Sentís las cosas con intensidad y los imprevistos te mueven. Eso también te vuelve atento a lo que puede salir mal; ayuda elegir ambientes con apoyo y ritmos previsibles.',

  'selftest.reading.estabilidad.mid':
    'Llevás bien la presión del día a día, aunque hay situaciones que te pesan más que otras. Es una base pareja para casi cualquier trabajo.',

  'selftest.reading.estabilidad.high':
    'Mantenés la calma bajo presión y te recuperás rápido de un mal día. Es útil en trabajos con apuro, reclamos o mucha incertidumbre.',

  'selftest.reading.apertura.low':
    'Preferís lo conocido y lo concreto: lo que ya se probó y funciona. Rendís bien donde hay que hacer las cosas con método y sin vueltas.',

  'selftest.reading.apertura.mid':
    'Te interesan las ideas nuevas sin dejar de lado lo práctico. Podés aprender algo distinto o seguir un procedimiento, según lo que pida el trabajo.',

  'selftest.reading.apertura.high':
    'Te atrae aprender, imaginar y probar formas distintas de hacer las cosas. Te vas a aburrir antes en un trabajo siempre igual que en uno que cambia.',

  'selftest.notice.strong': 'No es un psicotécnico ni un diagnóstico.',

  'selftest.notice.body':
    'Es una guía para conocerte mejor y pensar qué tipo de trabajo te queda cómodo. Ninguna empresa lo ve ni lo pide, y no reemplaza la opinión de una persona profesional.',

  'selftest.intro.saved.before': 'Tus respuestas se guardan',

  'selftest.intro.saved.strong': 'solo en este dispositivo',

  'selftest.intro.saved.after':
    ', para que puedas pausar y seguir otro día. No se suben a ningún servidor, y si borrás los datos del navegador se van con ellos.',

  'selftest.start': 'Empezar',

  'selftest.resume': 'Seguir donde dejé',

  'selftest.restart': 'Empezar de cero',

  'selftest.repeat': 'Repetir el test',

  'selftest.answered': '{n} de {total} respondidas',

  'selftest.part': 'Parte {n} de {total}',

  'selftest.questions.hint':
    'Contestá qué tanto te describe cada frase, pensando en cómo sos en general y no en un día puntual. No hay respuestas correctas.',

  'selftest.progress': 'Avance del test',

  'selftest.missing.one': 'Esta falta contestar.',

  'selftest.missing.prefixOne':
    'Todavía falta {n} por contestar en esta parte:',

  'selftest.missing.prefixOther':
    'Todavía faltan {n} por contestar en esta parte:',

  'selftest.missing.item': 'la {n}',

  'selftest.previous': 'Anterior',

  'selftest.next': 'Siguiente',

  'selftest.seeResult': 'Ver mi resultado',

  'selftest.pauseHint':
    'Al pausar, lo que contestaste queda guardado en este dispositivo.',

  'selftest.section.gente.title': 'Con la gente',

  'selftest.section.gente.hint':
    'Qué tan cómodo te sentís entre personas: hablar, atender, hacerte notar.',

  'selftest.section.equipo.title': 'En equipo',

  'selftest.section.equipo.hint':
    'Cómo te llevás con los demás: cooperar, escuchar, ponerte en el lugar del otro.',

  'selftest.section.orden.title': 'Orden y constancia',

  'selftest.section.orden.hint':
    'Cómo te organizás: cumplir con lo que tenés que hacer, cuidar los detalles, mantener el orden.',

  'selftest.section.presion.title': 'Bajo presión',

  'selftest.section.presion.hint':
    'Cómo te afectan el estrés, los apuros y los cambios de humor.',

  'selftest.section.ideas.title': 'Ideas y aprendizaje',

  'selftest.section.ideas.hint':
    'Tu curiosidad: imaginar, entender cosas nuevas y probar otras formas de hacer las cosas.',

  'selftest.section.nav': 'Secciones del test',

  'selftest.section.home': 'Inicio',

  'selftest.section.result': 'Tu resultado',

  'selftest.section.of': 'Sección {n} de {total}',

  'selftest.section.status.empty': 'Sin empezar',

  'selftest.section.status.partial': '{n} de {total} respondidas',

  'selftest.section.status.complete': 'Completa',

  'selftest.section.time': 'Unos {min} min · {total} frases',

  'selftest.section.start': 'Empezar',

  'selftest.section.continue': 'Seguir',

  'selftest.section.redo': 'Rehacer',

  'selftest.section.pause': 'Pausar y elegir otra',

  'selftest.section.finish': 'Terminar sección',

  'selftest.section.back': 'Todas las secciones',

  'selftest.section.next': 'Seguir con «{title}»',

  'selftest.section.done.title': 'Completaste «{title}»',

  'selftest.section.done.lead': 'Ya podemos leer este rasgo en tu resultado.',

  'selftest.section.done.left':
    'Llevás {done} de {total} secciones. Cuantas más hagas, más completo es tu resultado.',

  'selftest.section.done.all':
    'Hiciste las cinco secciones: tu perfil está completo.',

  'selftest.hub.more.strong': 'Cuantas más secciones hagas, mejor.',

  'selftest.hub.more.body':
    'Cada sección suma un rasgo a tu perfil y afina los rubros que te sugerimos.',

  'selftest.hub.overall': '{done} de {total} secciones completas',

  'selftest.hub.seePartial': 'Ver mi resultado parcial',

  'selftest.hub.list': 'Elegí una sección',

  'selftest.hub.listHint':
    'En el orden que quieras y a tu ritmo. Cada una son diez frases y lleva unos {min} min.',

  'selftest.save.idle': 'Se guarda solo, en este dispositivo.',

  'selftest.save.saved': 'Guardado en este dispositivo.',

  'selftest.save.error':
    'No pude guardar en este navegador: tus respuestas siguen acá mientras no cierres la pestaña.',

  'selftest.redo.title': '¿Rehacer «{title}»?',

  'selftest.redo.body':
    'Se borran las {n} respuestas de esta sección y su rasgo no aparece en tu resultado hasta que la completes de nuevo. Las otras secciones no cambian.',

  'selftest.redo.confirm': 'Sí, rehacer',

  'selftest.restart.title': '¿Empezar de cero?',

  'selftest.restart.body':
    'Se borran las {n} respuestas y el resultado, de todas las secciones. No queda copia.',

  'selftest.restart.confirm': 'Sí, empezar de cero',

  'selftest.result.partialTitle': 'Tu resultado parcial',

  'selftest.result.partialLead':
    'Sale de las {done} de {total} secciones que completaste: solo los rasgos que se pudieron medir, sin inventar el resto. Cuantas más secciones hagas, más completo y más justo es.',

  'selftest.result.pending.title': 'Para completar tu perfil',

  'selftest.result.pending.hint':
    'Cada sección que falta suma un rasgo al gráfico y afina las sugerencias de rubros.',

  'selftest.result.pending.trait': 'Mide: {trait}',

  'selftest.chart.pending': 'Sin completar',

  'selftest.chart.partialHint':
    'Los rasgos de las secciones que faltan quedan sin punto: no se calculan hasta que las completes.',

  'selftest.rubros.partialHint': 'Con más secciones se afinan.',

  'selftest.rubros.partialEmpty':
    'Con lo que respondiste todavía no alcanza para sugerir rubros. Completá otra sección y se arma la lista.',

  'selftest.badge.locked':
    'El badge se arma cuando completás las cinco secciones.',

  'selftest.result.title': 'Tu resultado',

  'selftest.result.lead':
    'Cinco rasgos, cada uno de 0 a 100 sobre la escala del propio test. No hay uno mejor que otro: cada punto del medio o de los extremos le queda cómodo a trabajos distintos.',

  'selftest.chart.card': 'Tu perfil en un gráfico',

  'selftest.chart.title': 'Tu perfil de un vistazo',

  'selftest.chart.hint':
    'Cuanto más lejos del centro, más cerca del extremo que nombra el rasgo. No hay una forma mejor que otra.',

  'selftest.chart.caption':
    'Tus cinco rasgos de 0 a 100 en un gráfico de radar. El mismo contenido, en tabla.',

  'selftest.chart.trait': 'Rasgo',

  'selftest.chart.score': 'Puntaje de 0 a 100',

  'selftest.chart.reading': 'Lectura',

  'selftest.traits.card': 'Los cinco rasgos',

  'selftest.traits.highlight': 'Se nota más',

  'selftest.rubros.card': 'Rubros sugeridos',

  'selftest.rubros.title': 'Rubros que suelen encajar con este perfil',

  'selftest.rubros.hint':
    'Son orientaciones de sentido común, no una lista de lo que podés o no podés hacer. Tocá uno para ver sus ofertas.',

  'selftest.rubros.empty':
    'Tu perfil queda parejo y ningún rubro se despega de los demás. Mirá todas las ofertas y elegí por lo que más te interese.',

  'selftest.badge.card': 'Tu badge',

  'selftest.badge.hint':
    'Una imagen con tu rasgo más marcado, para guardarla o mandarla. Se arma en tu navegador: no se sube a ningún lado y JobIt no se entera. Lo que muestra lo ve quien la reciba, así que compartila si querés.',

  'selftest.badge.alt':
    'Mi perfil laboral en JobIt. Lo que más se nota en mí: {trait}, {percent} de 100. {phrase}.',

  'selftest.erase': 'Borrar mis respuestas',

  'selftest.erase.confirm': 'Sí, borrar',

  'selftest.erase.title': '¿Borrar tus respuestas?',

  'selftest.import.title': 'Importar un resultado',

  'selftest.import.hint':
    'Pegá el resultado de otro test o subí un archivo .txt, .md o .json: tiene que traer los cinco rasgos con su puntaje, por ejemplo “Apertura: 72%”. Se lee en este navegador y no se sube a ningún lado.',

  'selftest.import.label': 'Resultado pegado',

  'selftest.import.placeholder':
    'Extroversión: 70\nAmabilidad: 60\nResponsabilidad: 80\nEstabilidad: 50\nApertura: 90',

  'selftest.import.file': 'Elegir archivo',

  'selftest.import.button': 'Importar resultado',

  'selftest.import.error':
    'No pude leer ese resultado: tienen que estar los cinco rasgos con su puntaje (por ejemplo “Apertura: 72”). No se cambió nada.',

  'selftest.short.extroversion': 'Extroversión',

  'selftest.short.amabilidad': 'Amabilidad',

  'selftest.short.responsabilidad': 'Responsabilidad',

  'selftest.short.estabilidad': 'Estabilidad',

  'selftest.short.apertura': 'Apertura',

  'selftest.badge.test': 'Test de autoconocimiento',

  'selftest.badge.top': 'Lo que más se nota en mí',

  'selftest.badge.score': '{phrase} · {n} de 100',

  'selftest.badge.footer': 'Una guía para conocerme mejor.',

  'selftest.badge.share':
    'Mi perfil laboral, del test de autoconocimiento de JobIt.',

  'selftest.badge.shareTitle': 'Mi perfil laboral',

  'selftest.badge.shared': 'Listo, se abrió el menú para compartir.',

  'selftest.badge.copied': 'Imagen copiada. Pegala donde quieras compartirla.',

  'selftest.badge.downloaded':
    'Tu navegador no deja compartir ni copiar: se descargó la imagen.',

  'selftest.badge.failed': 'No se pudo armar la imagen. Probá de nuevo.',

  'selftest.badge.downloadedNow': 'Se descargó la imagen en tu dispositivo.',

  'selftest.badge.shareButton': 'Compartir',

  'selftest.badge.download': 'Descargar PNG',

  'selftest.badge.cancelled': '',

  'selftest.itemOf': 'Frase {n} de {total}: {text}',

  'selftest.traitAria': '{trait}: {percent} de 100. {phrase}',

  'selftest.radarSummary': '{trait} {percent} de 100',

  'selftest.erase.body':
    'Se borran las {n} respuestas y el resultado de este dispositivo, y no se pueden recuperar: JobIt no guarda una copia. Para volver a verlo tenés que hacer el test de nuevo.',

  'rubro.ventas': 'Ventas y comercial',

  'rubro.atencionCliente': 'Atención al cliente',

  'rubro.administracion': 'Administración y gestión',

  'rubro.oficios': 'Oficios y construcción',

  'rubro.produccion': 'Producción e industria',

  'rubro.logistica': 'Logística y distribución',

  'rubro.contabilidadFinanzas': 'Contabilidad y finanzas',

  'rubro.tecnologia': 'Tecnología',

  'rubro.datosAnalisis': 'Análisis e investigación',

  'rubro.salud': 'Salud',

  'rubro.ingenieria': 'Ingeniería',

  'rubro.marketing': 'Marketing y publicidad',

  'rubro.rrhh': 'Recursos humanos',

  'rubro.educacion': 'Educación',

  'rubro.diseno': 'Diseño y creatividad',

  'rubro.otros': 'Otros',

  'language.español': 'Español',

  'language.inglés': 'Inglés',

  'language.portugués': 'Portugués',

  'language.francés': 'Francés',

  'language.italiano': 'Italiano',

  'language.alemán': 'Alemán',

  'language.lenguaSenas': 'Lengua de señas uruguaya',
} as const

export type MessageKey = keyof typeof es
export type Messages = Record<MessageKey, string>
