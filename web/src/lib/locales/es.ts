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
  'island.preferences': 'Preferencias',

  'menu.theme': 'Tema',
  'menu.language': 'Idioma',
  'menu.settings': 'Configuración',
  'menu.settingsHint': 'Escala, accesibilidad y más',
  'menu.soon': 'pronto',

  'theme.light': 'Claro',
  'theme.dark': 'Oscuro',
  'theme.system': 'Sistema',

  'settings.title': 'Configuración',
  'settings.tab.profile': 'Perfil',
  'settings.subsections': 'Secciones del perfil',
  'settings.profile.basics': 'Perfil',
  'settings.profile.cv': 'CV',
  'settings.profile.cvData': 'Datos',
  'settings.profile.cvRole': 'Puesto',
  'settings.profile.cvExtra': 'Extras',
  'settings.profile.search': 'Búsqueda',
  'settings.profile.sources': 'Fuentes',
  'settings.profile.test': 'Autoconocimiento',
  'settings.profile.account': 'Cuenta',
  'settings.profile.agents': 'Agentes',
  'settings.profile.privacy': 'Privacidad',
  'settings.privacyNote':
    'Nada de lo que escribís acá sale de tu navegador, salvo que prendas la sincronización de tu cuenta.',

  'settings.privacy.zdr.label':
    'Modo ZDR: nada opcional sale de este navegador',
  'settings.privacy.zdr.hint':
    'Apaga y bloquea los interruptores de abajo. La búsqueda, el perfil y las ofertas siguen funcionando igual: lo único que deja de viajar es lo opcional. Al salir del modo vuelve lo que habías elegido.',
  'settings.privacy.zdr.locked':
    'Los interruptores están bloqueados mientras el modo ZDR esté prendido.',
  'settings.privacy.stats.label': 'Estadísticas anónimas de uso',
  'settings.privacy.stats.hint':
    'Una vez por día, tu nivel educativo y cuántos títulos, cursos, guardadas y postulaciones tenés. Mientras navegás, el puesto que buscás, los filtros que usás y a qué avisos les diste a “Postularme”. Sin nombre, sin identificador y sin el texto que escribís.',
  'settings.privacy.stats.sends':
    'Se manda en lote y con el día, nunca la hora.',
  'settings.privacy.stats.loses':
    'Si lo apagás, JobIt deja de saber qué puestos se buscan y cuáles no aparecen: no sale el resumen ni los eventos.',
  'settings.privacy.sync.label': 'Sincronizar con tu cuenta',
  'settings.privacy.sync.hint':
    'Lleva guardadas, postulaciones, preferencias, fuentes y perfil de un navegador al otro. El servidor guarda un JSON opaco que no interpreta.',
  'settings.privacy.sync.sends':
    'Mientras esté prendido, este navegador lee y escribe en tu cuenta.',
  'settings.privacy.sync.loses':
    'Si lo apagás, este navegador no lee ni escribe nada en tu cuenta. Lo que ya está guardado allá se borra desde Cuenta y sincronización.',
  'settings.privacy.feeds.label': 'Leer tus fuentes propias',
  'settings.privacy.feeds.hint':
    'Las fuentes que agregaste se piden desde el navegador directo a su servidor: ese servidor ve que alguien desde tu conexión las pidió.',
  'settings.privacy.feeds.sends':
    'Se piden al abrir el tablero, sin pasar por la API.',
  'settings.privacy.feeds.loses':
    'Si lo apagás, las fuentes quedan guardadas pero sus ofertas no aparecen en el tablero.',
  'settings.privacy.ranking.label': 'Ordenar la lista con tu perfil',
  'settings.privacy.ranking.hint':
    'Para poner primero lo que te sirve, la consulta lleva tu nivel educativo, tus años de experiencia y el sueldo que buscás. Pasa sin cuenta y sin identificador.',
  'settings.privacy.ranking.sends':
    'Viajan el nivel educativo, los años y el sueldo objetivo.',
  'settings.privacy.ranking.loses':
    'Si lo apagás, la lista se ordena por fecha y no por encaje. El resto de la búsqueda no cambia.',
  'settings.privacy.links.label': 'Leer los sitios que enlazás',
  'settings.privacy.links.hint':
    'Si marcás un link de tu perfil con “que JobIt lo lea”, se pide su contenido público para proponerte datos. GitHub se consulta directo desde tu navegador y ve tu conexión; tu web se pide a través de la API de JobIt, que lee la página y no guarda nada.',
  'settings.privacy.links.sends':
    'Solo se lee el link que vos marcaste, y solo cuando tocás “Leer ahora”.',
  'settings.privacy.links.loses':
    'Si lo apagás, los links quedan guardados pero no se lee ninguno ni se proponen datos.',
  'settings.privacy.showPayload': 'Ver exactamente qué se envía',
  'settings.privacy.syncBlocked':
    'Privacidad lo apaga en este navegador: se prende en Configuración → Privacidad.',
  'settings.privacy.policy': 'Política de privacidad',
  'settings.privacy.terms': 'Términos del servicio',
  'settings.lead': 'Tu perfil, cómo buscás y cómo se ve la app.',
  'settings.sections': 'Secciones de Configuración',
  'settings.tab.appearance': 'Apariencia',
  'settings.tab.language': 'Idioma',
  'settings.tab.accessibility': 'Accesibilidad',
  'settings.profile.title': 'Perfil y configuración',
  'settings.profile.hint':
    'Tu perfil, tu CV, qué buscás, las fuentes, tu cuenta y la privacidad.',
  'settings.language.hint':
    'El idioma de la interfaz. Las ofertas se muestran en el idioma en que se publicaron.',
  'settings.language.group': 'Interfaz',
  'settings.theme.title': 'Tema',
  'settings.theme.hint': 'Claro u oscuro, o el que use tu dispositivo.',
  'settings.theme.group': 'Aspecto',
  'settings.scale.title': 'Escala',
  'settings.scale.hint':
    'Agranda o achica el texto y todo lo que se mide con él: botones, tarjetas y espacios.',
  'settings.scale.group': 'Tamaño',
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

  /* Interfaz: el resto del CV, el perfil y el onboarding. */
  'selftest.time.measured': 'Unos {min} min (promedio de {n} personas)',
  'selftest.time.estimated': 'Unos {min} min, aproximado',
  'selftest.intro.lead':
    '{count} frases. {time}. Contestás qué tanto te describe cada una y al final ves cinco rasgos con una lectura en criollo y los rubros del tablero que suelen encajar.',
  'selftest.entry.title': 'Test de autoconocimiento laboral',
  'selftest.entry.lead':
    '{count} frases. {time}. Las respuestas quedan en este navegador y no se suben a ningún lado.',
  'onboarding.welcome.title': 'Bienvenido a JobIt',
  'onboarding.welcome.lead':
    'Juntamos en un solo lugar las ofertas de trabajo de Uruguay, de todos los rubros y de todos los portales, con y sin experiencia.',
  'onboarding.welcome.privacyLead': 'Lo que hagas acá',
  'onboarding.welcome.privacyStrong': 'no sube a ninguna nube',
  'onboarding.welcome.privacyRest':
    '. Buscar trabajo no pide cuenta ni contraseña: todo queda guardado en este navegador y las empresas no ven nada de esto. Cuenta pide una sola cosa, publicar un servicio, y es para poder volver a editarlo.',
  'onboarding.welcome.zdr': 'Modo ZDR desde el arranque',
  'onboarding.welcome.zdrHint':
    'Deja apagado y bloqueado todo lo opcional: nada de estadísticas, sincronización ni datos del perfil en la consulta. Se cambia cuando quieras en Configuración → Privacidad.',
  'onboarding.welcome.cta': 'Entendido, seguimos',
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
    '{count} frases. {time}. Con las respuestas ajustamos tus recomendaciones.',
  'onboarding.test.done':
    'Ya hiciste el test de autoconocimiento. Sus resultados ya ordenan tus recomendaciones.',
  'onboarding.test.now': 'Hacerlo ahora',
  'onboarding.test.later': 'Más tarde',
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
    'El modo ZDR bloquea la lectura de links. Se apaga en Configuración → Privacidad.',
  'links.read.toggle': 'Que JobIt lo lea',
  'links.read.now': 'Leer ahora',
  'links.read.reading': 'Leyendo…',
  'links.read.nothing': 'No hay nada nuevo para proponerte de este sitio.',
  'links.read.via.github': 'API pública de GitHub, desde tu navegador',
  'links.read.via.site': 'A través de la API de JobIt, sin guardar nada',
  'links.read.linkedin':
    'LinkedIn no se puede leer: no tiene una API abierta y JobIt no hace scraping. Entrá a tu perfil, “Más” → “Guardar como PDF”, y subí ese archivo en Importar CV.',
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
  'mcp.byUrl': 'Conectar por URL',
  'mcp.byUrlHint':
    'Pegá esto en la configuración de servidores MCP de tu cliente (Claude, Cursor, …) y reinicialo. No hace falta clonar nada.',
  'mcp.local': 'Correrlo en tu máquina',
  'mcp.localHint':
    'Para quien prefiera el servidor local por stdio. Requiere Bun y el repo clonado; ajustá la ruta. Apunta a esta misma API.',
  'mcp.tools': 'Qué puede hacer',
  'mcp.readOnly':
    'Son de solo lectura: el agente no escribe nada ni toca lo guardado en este navegador.',
  'mcp.github': 'Ver el servidor MCP en GitHub',
  /* CV: lectura y revisión en el onboarding y en Perfil. */
  'cv.title': 'Importar tu CV',
  'cv.explainBefore': 'Leo el archivo',
  'cv.explainHere': 'en este navegador',
  'cv.explainAfter':
    ' y busco tus títulos, cursos, años de experiencia{extra}. No se sube a ningún lado. También sirve tu perfil de LinkedIn: entrá a tu perfil, “Más” → “Guardar como PDF”, y subí ese archivo.',
  'cv.extraLinks': ', idiomas y links',
  'cv.pick': 'Elegir archivo (PDF o texto)',
  'cv.addToProfile': 'Sumar a mi perfil',
  'cv.notLeft': 'El archivo no salió de tu navegador',
  'cv.found': 'Encontré {n} cosas',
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
  'cv.beat.uploading': 'Subiendo archivo…',
  'cv.beat.analyzing': 'Analizando CV…',
  'cv.beat.answered': 'CV analizado',
  'cv.error.scanned':
    'Casi no se pudo leer texto. Si el PDF es una foto escaneada, exportalo de nuevo como PDF de texto.',
  'cv.error.nothing':
    'Se leyó el archivo pero no reconocí títulos ni cursos de la lista. Podés cargarlos a mano.',
  'cv.error.open':
    'No se pudo abrir el archivo. Probá con un PDF de texto o un .txt.',
  'cv.error.size':
    'El archivo pesa más de 8 MB. Probá con el CV solo, sin adjuntos.',
  'cv.group.place': 'Ubicación',
  'cv.group.education': 'Nivel educativo',
  'cv.group.degrees': 'Títulos',
  'cv.group.courses': 'Cursos y certificaciones',
  'cv.group.experience': 'Años de experiencia',
  'cv.group.languages': 'Idiomas',
  'cv.group.links': 'Web y redes',
  'cv.group.categories': 'Rubros que sugiere',
  'cv.degreesPlaceholder': 'Buscá tu título: bachillerato, UTU, licenciatura…',
  'cv.coursesPlaceholder': 'Buscá: inglés, Excel, libreta, primeros auxilios…',
  'cv.noExperience': 'Sin experiencia',
  'changelog.title': 'Novedades de JobIt',
  'changelog.lead': 'Lo que cambió en cada versión y dónde probarlo.',
  'changelog.where': 'Dónde probarlo',
  'changelog.try': 'Probar',
  'changelog.new': 'Nuevo',
  'changelog.unseen': 'Hay novedades',
  'changelog.agent.title': 'Llevalo a tu agente',
  'changelog.agent.lead':
    'La misma búsqueda de JobIt, adentro de Claude, Cursor o VS Code: por MCP y sin cuenta.',

  'changelog.v0400.title': 'Tu perfil, desde tu GitHub o tu web',
  'changelog.v0400.summary':
    'Marcá un link de GitHub o de tu portfolio con “que JobIt lo lea” y proponemos tu nombre, puesto, lugar, links y habilidades. Aceptás o descartás cada dato; nada cambia solo y lo leído no se guarda. LinkedIn sigue por el PDF en Importar CV.',
  'changelog.v0400.note':
    'GitHub se consulta por su API pública desde tu navegador; tu web se lee a través de un proxy de la API con defensa SSRF (solo http/https públicos, IPs revisadas, redirecciones revisadas, tope de tamaño y de tiempo). Nueva categoría de privacidad “links”, bloqueada con ZDR.',
  'changelog.v0400.check':
    'En Perfil → CV → Datos, agregá un link de GitHub marcando la casilla de lectura y tocá “Leer ahora”. Mirá también el interruptor nuevo en Privacidad.',
  'changelog.v0300.title': 'Tus datos, interruptor por interruptor',
  'changelog.v0300.summary':
    'Configuración → Privacidad muestra todo lo opcional que sale de tu navegador, con un interruptor por categoría y lo que perdés al apagarlo. Y un modo ZDR que lo apaga y lo bloquea todo, que también se ofrece al arrancar.',
  'changelog.v0300.note':
    'La decisión vive en un solo módulo y la consultan todos los envíos: estadísticas, sincronización, fuentes propias y el perfil en la consulta. Un envío apagado no llega a hacer el pedido.',
  'changelog.v0300.check':
    'Abrí Privacidad, prendé el modo ZDR y mirá cómo quedan los interruptores.',

  'changelog.v0291.title': 'La pestaña dice JobIt',
  'changelog.v0291.summary':
    'Con la app abierta, la pestaña del navegador ya no arrastra el título largo: dice JobIt. Las páginas que se comparten y se indexan siguen con el título descriptivo.',
  'changelog.v0291.note':
    'El título largo se queda en las páginas que sirve la API, que son las que lee un buscador; el armazón de la app es solo para quien ya está adentro.',
  'changelog.v0291.check':
    'Mirá la pestaña del navegador: dice JobIt y entra entera.',
  'changelog.v0290.title': 'El changelog, acá adentro',
  'changelog.v0290.summary':
    'Cada versión de JobIt queda anotada con lo que trae y dónde probarla. Lo que llegó después de tu última visita aparece marcado, y desde acá también conectás un agente.',
  'changelog.v0290.note':
    'Las entradas son datos tipados: el check del repo exige que la versión de package.json tenga la suya y que cada destino exista.',
  'changelog.v0290.check':
    'Estás en el changelog. En desarrollo, elegí una versión anterior y tocá «Probar».',

  'changelog.v0270.title': 'JobIt en el iPhone',
  'changelog.v0270.summary':
    'Instalada como app web respeta la isla y el borde del iPhone. El onboarding arma el perfil y ofrece el test, las redes se cargan con tu usuario y el servidor MCP se agrega en un clic.',
  'changelog.v0270.note':
    'Los HTML llevan viewport-fit=cover y la barra y el contenido respetan el safe area; el onboarding y la carga del CV pasaron al diccionario.',
  'changelog.v0270.check':
    'Abrí Configuración → Agentes y probá «Agregar a Cursor» o copiar la URL del servidor.',

  'changelog.v0280.title': 'Cada oferta sabe dónde queda',
  'changelog.v0280.summary':
    'La ubicación de las ofertas se resuelve con Google Places o Serper, por empresa o por dirección: la zona sale del aviso y no del texto libre.',
  'changelog.v0280.note':
    'La clave vive en el servidor y el worker guarda lo que resolvió para no repetir consultas.',
  'changelog.v0280.check': 'Filtrá Ofertas por zona y mirá cómo se ordenan.',

  'changelog.v0240.title': 'Descripción legible y encaje a la vista',
  'changelog.v0240.summary':
    'La ficha y el modal muestran la descripción con formato y suman «En qué encajás», que compara la oferta con tu perfil sin salir de la página.',
  'changelog.v0240.note':
    'La isla del encaje se arma con el manifest de Vite; sin él la ficha sale igual, sin la isla.',
  'changelog.v0240.check':
    'Abrí una oferta con el perfil cargado y mirá el bloque del encaje.',

  'changelog.v0230.title': 'Dónde se trabaja, cuánto dura y qué leyes aplican',
  'changelog.v0230.summary':
    'La dirección y el horario salen del texto de la oferta, el lugar enlaza en OpenStreetMap, el cargo muestra su duración y las leyes citadas llevan a su texto en IMPO.',
  'changelog.v0230.note':
    'Las leyes sin año quedan sin enlace: la dirección de IMPO necesita el año.',
  'changelog.v0230.check':
    'Abrí una oferta con dirección y mirá el bloque «Dónde se trabaja».',

  'changelog.v0220.title': 'La ficha de la oferta se lee como una página',
  'changelog.v0220.summary':
    'Cabecera con empresa, lugar y fecha; los chips del tablero; sueldo y cierre destacados; los requisitos en su propia caja y el botón de postularse fijo abajo.',
  'changelog.v0220.note':
    'La portada también bajó de peso en la auditoría de PageSpeed.',
  'changelog.v0220.check': 'Abrí cualquier oferta desde Ofertas.',
} as const

export type MessageKey = keyof typeof es
export type Messages = Record<MessageKey, string>
