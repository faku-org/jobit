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
  'settings.profile.devices': 'Dispositivos',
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
  'settings.privacy.sync.label': 'Sincronizar entre navegadores y dispositivos',
  'settings.privacy.sync.hint':
    'Lleva guardadas, postulaciones, preferencias, fuentes y perfil: por tu cuenta (el servidor guarda un JSON opaco) o entre dispositivos vinculados con un QR (el servidor solo guarda un bloque cifrado que no puede leer).',
  'settings.privacy.sync.sends':
    'Mientras esté prendido, este navegador lee y escribe en tu cuenta y en los dispositivos vinculados.',
  'settings.privacy.sync.loses':
    'Si lo apagás, este navegador no lee ni escribe nada, ni en tu cuenta ni en los dispositivos vinculados, y no se pueden vincular otros. Lo que ya está guardado allá se borra desde Cuenta y sincronización o desde Dispositivos.',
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
  /* Sueldo líquido: del nominal de una oferta a lo que queda por mes. */
  'net.title': 'Sueldo líquido',
  'net.lead':
    'Del sueldo que publica la oferta a lo que te queda cada mes, con los aportes y el viaje al trabajo descontados.',
  'net.privacy':
    'Lo que escribís acá no se guarda ni sale de tu navegador: la cuenta se hace mientras escribís y se va al cerrar la página.',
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

  'changelog.title': 'Novedades de JobIt',
  'changelog.lead': 'Lo que cambió en cada versión y dónde probarlo.',
  'changelog.new': 'Nuevo',
  'deviceSync.hint':
    'Llevá tus datos de la PC al celular con un QR o un código. Sin cuenta y sin correo.',
  'deviceSync.blockedOff':
    'La sincronización está apagada en Privacidad: este navegador no manda ni baja nada.',
  'deviceSync.blockedZdr':
    'El modo ZDR tiene la sincronización apagada y bloqueada. Apagalo en Privacidad para vincular dispositivos.',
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
  'changelog.agent.title': 'Llevalo a tu agente',
  'changelog.agent.lead':
    'La misma búsqueda de JobIt, adentro de Claude, Cursor o VS Code: por MCP y sin cuenta.',

  'tabs.label': 'Listas del tablero',

  'tabs.all': 'Ofertas',

  'tabs.services': 'Servicios',

  'tabs.saved': 'Guardadas',

  'tabs.market': 'Mercado',

  'tabs.savedGroup': 'Guardadas y seguimiento',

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
    'La clave no sale de este navegador salvo hacia el reenvío de JobIt, que no la guarda ni registra la consulta.',
  'apiSource.error.sinClave': 'Falta la clave',
  'apiSource.error.claveInvalida': 'La clave no sirve o venció',
  'apiSource.error.sinCupo': 'La fuente no tiene saldo',
  'apiSource.error.sinRespuesta': 'No respondió',
  'apiSource.error.sinOfertas': 'No devolvió ofertas',
  'apiSource.error.formatoRaro': 'La respuesta no se entendió',
  'tabs.tracking': 'Seguimiento',

  'tabs.chips.all': 'Todos',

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

  'search.label': 'Buscar ofertas',

  'search.placeholder':
    'Buscar por puesto, empresa, ciudad o palabra de la descripción',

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

  'board.discarded.one': 'Estás viendo la oferta que descartaste.',

  'board.discarded.other': 'Estás viendo las {n} ofertas que descartaste.',

  'board.discarded.hint':
    'Tocá el ícono de deshacer en cualquiera para devolverla a la lista.',

  'board.discarded.back': 'Volver',

  'board.feed': 'De tus fuentes',

  'board.more': 'Ver más ofertas',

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

  'states.error.unknown': 'Error desconocido',

  'card.match': 'Para vos',

  'card.save': 'Guardar oferta',

  'card.unsave': 'Quitar de guardadas',

  'card.dismiss': 'Descartar oferta',

  'card.restore': 'Recuperar oferta',

  'card.describe': 'Ver descripción y tips',

  'card.worked': 'Ya trabajaste acá',

  'card.tracking': 'En seguimiento',

  'card.compose': 'Armar mensaje',

  'card.apply': 'Postularme',

  'card.viewPost': 'Ver el aviso',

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

  'message.preview': 'Vista previa',

  'message.previewLead': 'Así lo ve quien recibe tu postulación.',

  'message.to': 'Para',

  'message.subject': 'Asunto',

  'message.noEmail': 'El aviso original: lo pegás ahí',

  'message.empty': 'El mensaje está vacío: escribilo a la izquierda.',

  'message.attachmentsLabel': 'Adjuntos:',

  'message.send.mail': 'Abrir en mi correo',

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

  'svc.mine.edit': 'Editar {title}',

  'svc.mine.delete': 'Borrar {title}',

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
    'La clave no sale de este navegador salvo hacia el reenvío de JobIt, que no la guarda ni registra la consulta.',
  'apiSource.error.sinClave': 'Falta la clave',
  'apiSource.error.claveInvalida': 'La clave no sirve o venció',
  'apiSource.error.sinCupo': 'La fuente no tiene saldo',
  'apiSource.error.sinRespuesta': 'No respondió',
  'apiSource.error.sinOfertas': 'No devolvió ofertas',
  'apiSource.error.formatoRaro': 'La respuesta no se entendió',

  'ai.providerFallback': 'un proveedor de IA',
  'ai.thirdPartyFallback': 'un tercero',
  'ai.faq.title': 'Preguntale a {company}',
  'ai.faq.intro':
    'Un asistente responde con lo que {company} publicó, sin inventar. Tu pregunta se envía a {who} para generar la respuesta. No se guarda ni se suma a tus datos.',
  'ai.faq.accept': 'Entiendo que {provider} procesa mi pregunta.',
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

  'message.preview': 'Vista previa',

  'message.previewLead': 'Así lo ve quien recibe tu postulación.',

  'message.to': 'Para',

  'message.subject': 'Asunto',

  'message.noEmail': 'El aviso original: lo pegás ahí',

  'message.empty': 'El mensaje está vacío: escribilo a la izquierda.',

  'message.attachmentsLabel': 'Adjuntos:',

  'message.send.mail': 'Abrir en mi correo',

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

  'svc.mine.edit': 'Editar {title}',

  'svc.mine.delete': 'Borrar {title}',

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
    'La clave no sale de este navegador salvo hacia el reenvío de JobIt, que no la guarda ni registra la consulta.',
  'apiSource.error.sinClave': 'Falta la clave',
  'apiSource.error.claveInvalida': 'La clave no sirve o venció',
  'apiSource.error.sinCupo': 'La fuente no tiene saldo',
  'apiSource.error.sinRespuesta': 'No respondió',
  'apiSource.error.sinOfertas': 'No devolvió ofertas',
  'apiSource.error.formatoRaro': 'La respuesta no se entendió',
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
    'Nada de IP, user agent ni historial de inicios: las filas se estampan con el día y nunca con la hora. El email y la clave del segundo paso van cifrados.',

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

  'account.policy': 'Política de privacidad',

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
} as const

export type MessageKey = keyof typeof es
export type Messages = Record<MessageKey, string>
